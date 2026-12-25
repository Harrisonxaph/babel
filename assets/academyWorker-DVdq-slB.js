(function(){var e={"words-complete":{parameters:[`text`],cases:[{args:[`turn scan turn`],why:`The second turn increases the first count.`,visible:!0,expected:{turn:2,scan:1},display:`{'turn': 2, 'scan': 1}`},{args:[`  pause	 pause  move `],why:`Extra whitespace separates words.`,visible:!1,expected:{pause:2,move:1},display:`{'pause': 2, 'move': 1}`},{args:[``],why:`An empty message has no words.`,visible:!1,expected:{},display:`{}`},{args:[`Go go`],why:`Letter case stays as written.`,visible:!1,expected:{Go:1,go:1},display:`{'Go': 1, 'go': 1}`}]},"words-debug":{parameters:[`text`],cases:[{args:[`bark click bark`],why:`A repeat should accumulate.`,visible:!0,expected:{bark:2,click:1},display:`{'bark': 2, 'click': 1}`},{args:[`whine click`],why:`Distinct sounds should still count once.`,visible:!0,expected:{whine:1,click:1},display:`{'whine': 1, 'click': 1}`},{args:[`Bark bark Bark`],why:`Case remains significant.`,visible:!1,expected:{Bark:2,bark:1},display:`{'Bark': 2, 'bark': 1}`},{args:[`bark! bark`],why:`Punctuation remains in the word.`,visible:!1,expected:{"bark!":1,bark:1},display:`{'bark!': 1, 'bark': 1}`},{args:[` `],why:`Whitespace-only input has no words.`,visible:!1,expected:{},display:`{}`}]},"words-implement":{parameters:[`text`],cases:[{args:[`SCAN scan Turn`],why:`The two spellings of scan share a key.`,visible:!0,expected:{scan:2,turn:1},display:`{'scan': 2, 'turn': 1}`},{args:[`  PAUSE	Pause pause!`],why:`Whitespace and punctuation have different jobs.`,visible:!1,expected:{pause:2,"pause!":1},display:`{'pause': 2, 'pause!': 1}`},{args:[`KELVIN kelvin CAFÉ café`],why:`Python lowercase handles these Unicode letters.`,visible:!1,expected:{kelvin:2,café:2},display:`{'kelvin': 2, 'café': 2}`},{args:[`
`],why:`A blank report has no counts.`,visible:!1,expected:{},display:`{}`}]},"words-transfer":{parameters:[`first`,`second`],cases:[{args:[`lag jump LAG`,`Jump win`],why:`Keep alerts repeated within a session or across sessions.`,visible:!0,expected:{lag:2,jump:2},display:`{'lag': 2, 'jump': 2}`},{args:[``,`shield shield drop`],why:`One session may be empty.`,visible:!1,expected:{shield:2},display:`{'shield': 2}`},{args:[`lag`,`tag`],why:`Session boundaries must keep adjacent alerts separate.`,visible:!1,expected:{},display:`{}`},{args:[`ping! Ping ping`,` PING `],why:`Punctuation separates keys and case does not.`,visible:!1,expected:{ping:3},display:`{'ping': 3}`},{args:[``,``],why:`Empty input returns an empty dictionary.`,visible:!1,expected:{},display:`{}`}]},"spans-complete":{parameters:[`text`,`start`,`end`],cases:[{args:[`Role: pilot`,6,11],why:`The slice starts at p and stops after t.`,visible:!0,expected:`pilot`,display:`'pilot'`},{args:[`🚀 Role`,2,6],why:`Python counts the rocket as one code point.`,visible:!1,expected:`Role`,display:`'Role'`},{args:[`Dog`,1,1],why:`Equal positions give an empty string.`,visible:!1,expected:``,display:`''`},{args:[`a.b`,0,2],why:`A slice preserves punctuation.`,visible:!1,expected:`a.`,display:`'a.'`}]},"spans-debug":{parameters:[`text`,`start`,`end`],cases:[{args:[`heat! reset`,0,4],why:`The exclamation mark starts at the excluded position.`,visible:!0,expected:`heat`,display:`'heat'`},{args:[`heat! reset`,6,11],why:`At the end of the string the same bug can be invisible.`,visible:!0,expected:`reset`,display:`'reset'`},{args:[`🌙 OK!`,2,4],why:`Emoji still count as one position.`,visible:!1,expected:`OK`,display:`'OK'`},{args:[`loop`,3,3],why:`The empty slice should stay empty.`,visible:!1,expected:``,display:`''`},{args:[`logs`,0,4],why:`The full length may be the end position.`,visible:!1,expected:`logs`,display:`'logs'`}]},"spans-implement":{parameters:[`text`,`phrase`],cases:[{args:[`SQL and SQL`,`SQL`],why:`Take the first occurrence.`,visible:!0,expected:[0,3],display:`[0, 3]`},{args:[`🚀 test 🚀`,`test`],why:`The match starts after an emoji and a space.`,visible:!1,expected:[2,6],display:`[2, 6]`},{args:[`python`,`Python`],why:`Differently cased words do not match.`,visible:!1,expected:null,display:`None`},{args:[`alert`,``],why:`An empty phrase has no useful evidence.`,visible:!1,expected:null,display:`None`},{args:[`é and é`,`é`],why:`Search uses the exact code points in each form.`,visible:!1,expected:[7,8],display:`[7, 8]`}]},"spans-transfer":{parameters:[`log`,`alert`],cases:[{args:[`clear | cloud | clear`,`clear`],why:`The earlier clear is historical.`,visible:!0,expected:[16,21],display:`[16, 21]`},{args:[`aaa`,`aa`],why:`The rightmost match can overlap the first match.`,visible:!1,expected:[1,3],display:`[1, 3]`},{args:[`🌌 dry
🌌 dry`,`🌌`],why:`Count line breaks and Unicode code points.`,visible:!1,expected:[6,7],display:`[6, 7]`},{args:[`CLEAR`,`clear`],why:`Do not ignore case in evidence.`,visible:!1,expected:null,display:`None`},{args:[``,``],why:`Empty alerts have no evidence.`,visible:!1,expected:null,display:`None`}]}},t={version:`0.27.7`,files:[`pyodide.mjs`,`pyodide.asm.js`,`pyodide.asm.wasm`,`pyodide-lock.json`,`python_stdlib.zip`]};let n=`/babel/python/`+t.version+`/`;``+t.version,t.files.map(e=>n+e);let r,i=e=>self.postMessage(e);self.onmessage=async t=>{let a=t.data;try{if(a.type===`load`){r=await(await import(
/* @vite-ignore */
new URL(n+`pyodide.mjs`,self.location.origin).href)).loadPyodide({indexURL:new URL(n,self.location.origin).href,jsglobals:Object.create(null)}),r.runPython(`"""Bounded CPython evaluation used by the local academy worker."""

import ast
import json
import sys

MAX_SOURCE = 1600
MAX_NODES = 220
MAX_STEPS = 4000
BUILTINS = {"len": len, "enumerate": enumerate}
METHODS = {
    "count", "endswith", "find", "get", "index", "items", "lower", "rfind",
    "split", "startswith", "strip", "upper",
}
NODES = {
    ast.Module, ast.FunctionDef, ast.arguments, ast.arg, ast.Assign, ast.Return,
    ast.If, ast.For, ast.Break, ast.Continue, ast.Pass, ast.Expr,
    ast.Name, ast.Load, ast.Store, ast.Constant, ast.Dict, ast.List, ast.Tuple,
    ast.Call, ast.Attribute, ast.Subscript, ast.Slice, ast.Compare,
    ast.BoolOp, ast.UnaryOp, ast.BinOp, ast.Add, ast.Sub, ast.USub, ast.Not,
    ast.And, ast.Or, ast.In, ast.NotIn, ast.Is, ast.IsNot,
    ast.Eq, ast.NotEq, ast.Lt, ast.LtE, ast.Gt, ast.GtE,
}


class CourseError(Exception):
    """A supported-language or resource limit."""


class LimitAddition(ast.NodeTransformer):
    def visit_BinOp(self, node):
        self.generic_visit(node)
        operation = "academy_add" if isinstance(node.op, ast.Add) else "academy_subtract"
        return ast.copy_location(
            ast.Call(ast.Name(operation, ast.Load()), [node.left, node.right], []),
            node,
        )


def checked_add(left, right):
    if type(left) is type(right) and type(left) in (str, list, tuple):
        if len(left) + len(right) > 1024:
            raise CourseError("Keep intermediate strings and sequences to 1,024 items.")
    result = left + right
    if type(result) is int and abs(result) > 100_000:
        raise CourseError("Keep intermediate integers between -100,000 and 100,000.")
    return result


def checked_subtract(left, right):
    result = left - right
    if type(result) is int and abs(result) > 100_000:
        raise CourseError("Keep intermediate integers between -100,000 and 100,000.")
    return result


def compile_solution(source, parameters):
    if len(source) > MAX_SOURCE or len(source.splitlines()) > 35:
        raise CourseError("Use at most 35 lines and 1,600 characters.")
    tree = ast.parse(source, filename="<academy>")
    if len(tree.body) != 1 or not isinstance(tree.body[0], ast.FunctionDef):
        raise CourseError("Write one function named solve with the requested parameters.")
    fn = tree.body[0]
    args = fn.args
    if (
        fn.name != "solve"
        or [arg.arg for arg in args.args] != parameters
        or args.posonlyargs or args.kwonlyargs or args.vararg or args.kwarg
        or args.defaults or fn.decorator_list or fn.returns
        or any(arg.annotation for arg in args.args)
    ):
        raise CourseError("Use this function header: def solve(" + ", ".join(parameters) + "):")

    nodes = list(ast.walk(tree))
    if len(nodes) > MAX_NODES:
        raise CourseError("Use a shorter solution with at most 220 syntax elements.")
    calls = {node.func for node in nodes if isinstance(node, ast.Call)}
    for node in nodes:
        if type(node) not in NODES or (isinstance(node, ast.FunctionDef) and node is not fn):
            raise CourseError("This exercise runner does not support " + type(node).__name__ + ".")
        if isinstance(node, ast.Name) and (
            node.id.startswith("_") or node.id.startswith("academy_") or node.id == "solve"
        ):
            raise CourseError("Use ordinary variable names inside solve.")
        if isinstance(node, ast.Attribute) and (
            node not in calls or node.attr not in METHODS or not isinstance(node.ctx, ast.Load)
        ):
            raise CourseError("Use the supported string and dictionary methods listed with the editor.")
        if isinstance(node, ast.Call) and (
            node.keywords or not (
                isinstance(node.func, ast.Attribute)
                or (isinstance(node.func, ast.Name) and node.func.id in BUILTINS)
            )
        ):
            raise CourseError("Call len, enumerate or a supported method with positional arguments.")
        if isinstance(node, ast.Constant):
            value = node.value
            if (
                type(value) not in (str, int, bool, type(None))
                or (type(value) is str and len(value) > 160)
                or (type(value) is int and abs(value) > 10_000)
            ):
                raise CourseError("Use short text literals, small whole numbers, True, False or None.")
        if isinstance(node, ast.Dict) and None in node.keys:
            raise CourseError("Write dictionary entries explicitly.")
    guarded = ast.fix_missing_locations(LimitAddition().visit(tree))
    return compile(guarded, "<academy>", "exec")


def run_case(code, args):
    scope = {
        "__builtins__": BUILTINS.copy(),
        "academy_add": checked_add,
        "academy_subtract": checked_subtract,
    }
    exec(code, scope)
    remaining = MAX_STEPS

    def tick(frame, event, arg):
        nonlocal remaining
        if frame.f_code.co_filename == "<academy>" and event == "line":
            remaining -= 1
            if remaining < 0:
                raise CourseError("This solution took too many steps. Try a smaller loop.")
        return tick

    previous = sys.gettrace()
    try:
        sys.settrace(tick)
        return scope["solve"](*args)
    finally:
        sys.settrace(previous)


def return_value(value):
    """Accept the small output shapes these exercises request."""
    if value is None or (type(value) is str and len(value) <= 1024):
        return value
    if type(value) is list and len(value) <= 2 and all(type(n) is int for n in value):
        return value
    if type(value) is dict and len(value) <= 100 and all(
        type(key) is str and len(key) <= 1024 and type(count) is int
        for key, count in value.items()
    ):
        return value
    raise CourseError("Check the required return type and shape in the task.")


def judge(source, parameters, cases):
    """Return only safe summaries. Additional cases report outcomes without inputs."""
    try:
        code = compile_solution(source, parameters)
    except SyntaxError as error:
        return {"issue": f"Line {error.lineno}: {error.msg}. Check punctuation and indentation."}
    except CourseError as error:
        return {"issue": str(error)}

    outcomes = []
    for case in cases:
        try:
            result = return_value(run_case(code, case["args"]))
            expected = case["expected"]
            outcome = {"pass": type(result) is type(expected) and result == expected}
            if case["visible"]:
                outcome["actual"] = repr(result)[:240]
        except CourseError as error:
            outcome = {"pass": False, **({"actual": str(error)} if case["visible"] else {})}
        except Exception as error:
            outcome = {"pass": False, **(
                {"actual": f"{type(error).__name__}: {str(error)[:160]}"} if case["visible"] else {}
            )}
        outcomes.append(outcome)
    return {"outcomes": outcomes}


def judge_json(source, task_json):
    task = json.loads(task_json)
    return json.dumps(judge(source, task["parameters"], task["cases"]))
`);let e=r.runPython(`sys.version.split()[0]`);i({type:`ready`,version:e})}else if(r&&Object.hasOwn(e,a.task)){let t=e[a.task],n=r.globals.get(`judge_json`);try{let e=JSON.parse(n(a.source,JSON.stringify(t)));i({type:`result`,result:e})}finally{n.destroy()}}}catch(e){a.type===`load`&&console.error(`Babel Python startup`,e),i({type:`error`,stage:a.type})}}})();