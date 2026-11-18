# d-i3 (intermediate, predict-output) SOLUTION: four MGUs.
def is_var(t):
    return isinstance(t, str) and t[:1].isupper()

def walk(t, s):
    while is_var(t) and t in s:
        t = s[t]
    return t

def occurs(v, t, s):
    t = walk(t, s)
    if is_var(t):
        return t == v
    return any(occurs(v, a, s) for a in t[1:])

def unify(x, y, s):
    x, y = walk(x, s), walk(y, s)
    if x == y:
        return s
    if is_var(x):
        return None if occurs(x, y, s) else {**s, x: y}
    if is_var(y):
        return None if occurs(y, x, s) else {**s, y: x}
    if (isinstance(x, tuple) and isinstance(y, tuple)
            and x[0] == y[0] and len(x) == len(y)):
        for a, b in zip(x[1:], y[1:]):
            s = unify(a, b, s)
            if s is None:
                return None
        return s
    return None

def show(t):
    if isinstance(t, str):
        return t
    return f"{t[0]}({', '.join(show(a) for a in t[1:])})"

PAIRS = [
    (("Knows", "X", "X"), ("Knows", "jane", "Y")),
    (("Parent", ("mother", "X"), "Y"), ("Parent", "Z", "tom")),
    (("P", "X", "Y"), ("P", "Y", "X")),
    (("Q", ("f", "Y")), ("Q", "Y")),
]

for a, b in PAIRS:
    s = unify(a, b, {})
    if s is None:
        print(f"{show(a)}  vs  {show(b)}  ->  no unifier")
    else:
        bindings = ", ".join(f"{v} -> {show(t)}" for v, t in s.items())
        print(f"{show(a)}  vs  {show(b)}  ->  {bindings}")
