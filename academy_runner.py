"""Bounded CPython evaluation used by the local academy worker."""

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
