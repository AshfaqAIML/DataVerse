"""First-order resolution: the d-04 loop lifted with the d-06 unifier.

Terms:    "X"  a variable (capitalized),  "tom"  a constant,
          ("sk", "X")  a function application.
Literals: (sign, atom) with sign "+" or "-", atom a term tuple.
Clauses:  lists of literals.

The search uses a set-of-support strategy: every resolution
involves a descendant of the negated goal, which keeps the proof
search near the thing being proved (and is refutation-complete
whenever the KB on its own is satisfiable, as ours is).
"""

from collections import deque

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

def subst(t, s):
    """Apply substitution s to term t."""
    t = walk(t, s)
    if isinstance(t, str):
        return t
    return (t[0],) + tuple(subst(a, s) for a in t[1:])

def rename(clause, suffix=""):
    """Standardize apart: suffix every variable.  Clauses are stored
    with positional W-names, so suffixing cannot cause capture."""
    def ren(t):
        if isinstance(t, str):
            return t + suffix if is_var(t) else t
        return (t[0],) + tuple(ren(a) for a in t[1:])
    return [(sign, ren(atom)) for sign, atom in clause]

def normalize(clause):
    """Rename variables positionally (W1, W2, ...) so clauses that
    differ only in variable names compare equal."""
    mapping = {}
    def ren(t):
        if isinstance(t, str):
            if not is_var(t):
                return t
            if t not in mapping:
                mapping[t] = f"W{len(mapping) + 1}"
            return mapping[t]
        return (t[0],) + tuple(ren(a) for a in t[1:])
    return [(sign, ren(atom)) for sign, atom in clause]

def resolve(c1, c2):
    """All resolvents of clauses c1, c2 as (sigma, resolvent) pairs."""
    out = []
    for i, (s1, a1) in enumerate(c1):
        for j, (s2, a2) in enumerate(c2):
            if s1 == s2 or a1[0] != a2[0]:
                continue                  # need opposite signs, same predicate
            sigma = unify(a1, a2, {})
            if sigma is None:
                continue
            rest = ([l for k, l in enumerate(c1) if k != i]
                    + [l for k, l in enumerate(c2) if k != j])
            resolvent = []
            for sign, atom in rest:
                lit = (sign, subst(atom, sigma))
                if lit not in resolvent:
                    resolvent.append(lit)
            positives = {atom for sign, atom in resolvent if sign == "+"}
            if any(sign == "-" and atom in positives for sign, atom in resolvent):
                continue                  # tautology: skip
            out.append((sigma, resolvent))
    return out

def show(t):
    if isinstance(t, str):
        return t
    return f"{t[0]}({', '.join(show(a) for a in t[1:])})"

def fmt(clause):
    return "{" + ", ".join(sign + show(atom) for sign, atom in clause) + "}"

def show_sigma(sigma):
    if not sigma:
        return "no bindings"
    return ", ".join(f"{v} -> {show(t)}" for v, t in sigma.items())

def canon(clause):
    """Canonical form for dedup: literals sorted, in a tuple."""
    return tuple(sorted(clause, key=repr))

def refute(kb, negated_goal, max_resolutions=500, trace=False):
    """Set-of-support refutation.  Returns (True, log) if the empty
    clause is derived (kb entails the goal); (False, log) if the
    support closure saturates (kb does NOT entail the goal);
    (None, log) if the step cap is hit first."""
    kb_clauses = [canon(normalize(c)) for c in kb]
    support = deque(canon(normalize(c)) for c in negated_goal)
    seen = set(kb_clauses) | set(support)
    partners = []                        # support clauses already popped
    log, budget = [], max_resolutions
    while support and budget > 0:
        goal_clause = support.popleft()
        partners.append(goal_clause)
        for k in kb_clauses + partners[:-1]:
            a = rename(goal_clause)       # standardize the pair apart:
            b = rename(k, "'")            # second clause gets primed names
            for sigma, r in resolve(a, b):
                budget -= 1
                r = normalize(r)
                if not r:
                    if trace:
                        log.append(f"  {fmt(goal_clause)} + {fmt(k)}"
                                   f"  [{show_sigma(sigma)}]  -> EMPTY CLAUSE")
                    return True, log
                key = canon(r)
                if key not in seen:
                    seen.add(key)
                    support.append(key)
                    if trace:
                        log.append(f"  {fmt(goal_clause)} + {fmt(k)}"
                                   f"  [{show_sigma(sigma)}]  ->  {fmt(r)}")
    return (None if support else False), log

def run(name, kb, goal):
    ok, log = refute(kb, goal, trace=True)
    verdict = {True: "REFUTED - the argument is VALID",
               False: "SATURATED - the argument is NOT VALID",
               None: "GAVE UP - no answer within the step cap"}[ok]
    print(f"{name}: {verdict}")
    for line in log:
        print(line)
    print()

# --- Argument 1: the worked example of this lesson ----------------------
# A parent is an ancestor; a parent of an ancestor is an ancestor;
# Parent(tom,mary), Parent(mary,ann)  |-  Ancestor(tom,ann).
KB_ANCESTOR = [
    [("-", ("Parent", "X", "Y")), ("+", ("Ancestor", "X", "Y"))],
    [("-", ("Parent", "X", "Y")), ("-", ("Ancestor", "Y", "Z")),
     ("+", ("Ancestor", "X", "Z"))],
    [("+", ("Parent", "tom", "mary"))],
    [("+", ("Parent", "mary", "ann"))],
]
GOAL_1 = [[("-", ("Ancestor", "tom", "ann"))]]    # the goal, negated
run("ancestor chain", KB_ANCESTOR, GOAL_1)

# --- Argument 2: a Skolem function inside the proof ---------------------
# Everyone has a parent (forall x exists y Parent(y, x)) Skolemizes
# to the clause Parent(sk(X), X) -- a FUNCTION, because the witness
# depends on x.  Parents are ancestors.
# Goal: someone is an ancestor of ann; negated: forall Z not Ancestor(Z, ann).
KB_SKOLEM = [
    [("+", ("Parent", ("sk", "X"), "X"))],
    [("-", ("Parent", "X", "Y")), ("+", ("Ancestor", "X", "Y"))],
]
GOAL_2 = [[("-", ("Ancestor", "Z", "ann"))]]
run("Skolem witness", KB_SKOLEM, GOAL_2)

# --- Argument 3: an honest non-theorem ----------------------------------
# Parent(tom, ann) does NOT follow from KB_ANCESTOR: its rules derive
# ancestors, never new parent links.
GOAL_3 = [[("-", ("Parent", "tom", "ann"))]]
run("non-theorem", KB_ANCESTOR, GOAL_3)
