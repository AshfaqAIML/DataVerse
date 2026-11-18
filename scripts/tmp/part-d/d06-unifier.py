"""Unification over term tuples.

A term is:
  "X"                 a variable (capitalized first letter)
  "tom"               a constant
  ("father", "X")     father(X) -- a function application
Substitutions are dicts {variable: term}; unify extends a
substitution until the two terms become identical, or fails
(returns None) when no substitution can.
"""

def is_var(t):
    return isinstance(t, str) and t[:1].isupper()

def walk(t, s):
    """Follow variable bindings to the term t currently denotes."""
    while is_var(t) and t in s:
        t = s[t]
    return t

def occurs(v, t, s):
    """Does variable v occur inside term t (after applying s)?"""
    t = walk(t, s)
    if is_var(t):
        return t == v
    return any(occurs(v, a, s) for a in t[1:])

def unify(x, y, s):
    """Extend substitution s to make x and y identical, or return None."""
    x, y = walk(x, s), walk(y, s)
    if x == y:
        return s
    if is_var(x):
        if occurs(x, y, s):
            return None                      # occurs check
        return {**s, x: y}
    if is_var(y):
        if occurs(y, x, s):
            return None
        return {**s, y: x}
    if (isinstance(x, tuple) and isinstance(y, tuple)
            and x[0] == y[0] and len(x) == len(y)):
        for a, b in zip(x[1:], y[1:]):
            s = unify(a, b, s)
            if s is None:
                return None
        return s
    return None                              # distinct constants/functors

def show(t):
    if isinstance(t, str):
        return t
    return f"{t[0]}({', '.join(show(a) for a in t[1:])})"

PAIRS = [
    (("P", "X"), ("P", "tom")),                            # variable vs constant
    (("Parent", "X", "Y"), ("Parent", "tom", "mary")),     # two variables
    (("P", "X"), ("P", ("f", "X"))),                       # occurs check
    (("Parent", ("father", "X"), "Y"), ("Parent", "Z", "tom")),  # function term
]

for a, b in PAIRS:
    s = unify(a, b, {})
    if s is None:
        print(f"{show(a)}  vs  {show(b)}  ->  no unifier")
    else:
        bindings = ", ".join(f"{v} -> {show(t)}" for v, t in s.items())
        print(f"{show(a)}  vs  {show(b)}  ->  {bindings}")
