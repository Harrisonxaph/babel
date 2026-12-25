"""Record small reviewed lesson scripts at build time. Never pass user input."""
import contextlib
import io
import json
import sys


def record_script(lines, notes, call_note, encode_value=None, branch_notes=True):
    assert len(lines) == len(notes)
    code = compile("\n".join(lines), "<babel-lesson>", "exec")
    steps, pending, output = [], {}, io.StringIO()

    def snapshot(frame, number, explanation, returned=None):
        bindings = {k: v for k, v in frame.f_globals.items() if k != "__builtins__"}
        data = {k: v for k, v in bindings.items() if not callable(v)}
        # Represent references by stable names instead of process addresses.
        for key, func in bindings.items():
            if callable(func):
                if encode_value and not hasattr(func, "__name__"):
                    data[key] = func
                else:
                    data[key] = getattr(func, "__name__", type(func).__name__)
        if frame.f_code is not code:
            data.update({"local " + k: v for k, v in frame.f_locals.items()})
        if returned is not None:
            data["returned"] = returned
        serializable = {key: encode_value(value) for key, value in data.items()} if encode_value else data
        steps.append(dict(number=number, line=lines[number-1], note=explanation,
                          values=json.loads(json.dumps(serializable)), output=output.getvalue(),
                          types={k: type(bindings.get(k, v)).__name__ for k, v in data.items()},
                          display={k: repr(v) for k, v in serializable.items()}))

    def visit(frame, event, arg):
        if frame.f_code.co_filename != code.co_filename:
            return None
        if event == "call" and frame.f_code is not code:
            snapshot(frame, frame.f_back.f_lineno,
                     call_note)
        if event in ("line", "return"):
            previous = pending.pop(frame, None)
            if previous:
                note = notes[previous-1]
                if lines[previous-1].strip().startswith("for ") and frame.f_lineno != previous+1:
                    note = "No more items. Leave the loop and continue at the smaller indentation."
                if branch_notes and lines[previous-1].strip().startswith("if "):
                    note += " Keep this word." if frame.f_lineno == previous+1 else " Skip this word."
                snapshot(frame, previous, note, arg if event == "return" else None)
            if event == "line":
                pending[frame] = frame.f_lineno
        return visit

    previous_trace = sys.gettrace()
    with contextlib.redirect_stdout(output):
        try:
            sys.settrace(visit)
            exec(code, {})
        finally:
            sys.settrace(previous_trace)
    return steps
