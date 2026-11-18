"""The Diagnostic Advisor - starter skeleton.

Runs as-is; every function returns a placeholder until you implement it.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Rule:
    rid: str
    conditions: tuple
    conclusion: str


RULES: tuple = (
    # TODO (step 2): at least 15 rules in your domain, e.g.
    # Rule("R1", ("fever", "stiff-neck"), "consider-meningitis"),
)

ASKABLE: frozenset = frozenset()   # TODO (step 1): base facts you may ask about


def forward_chain(facts, rules=RULES, choose=None):
    """Run the recognize-act cycle to fixpoint.

    TODO (step 4): each cycle, collect the conflict set (unfired rules whose
    conditions hold and whose conclusion is new), pick ONE with `choose`
    (recommended: specificity, ties by rule number), fire it, log the cycle.
    Return the list of (rid, conclusion) firings, in order.
    """
    return []  # TODO


def backward_chain(goal, facts, rules=RULES):
    """Prove `goal` or fail; return a proof tree (dict goal -> (rid, conds)).

    TODO (step 5): depth-first over the rules that conclude `goal`;
    askable facts come from `facts`; record the goal stack for WHY
    and the establishing rule of each goal for HOW.
    """
    return None  # TODO


def explain(goal, proof):
    """TODO (step 5): print the HOW trace for `goal` from `proof`."""
    print(f"(no proof yet for {goal})")


def bayes(prior, like_h, like_not_h):
    """TODO (step 7): P(H|E) = like_h * prior / (like_h * prior + like_not_h * (1 - prior))."""
    return 0.0  # TODO


if __name__ == "__main__":
    print(f"advisor skeleton runs - {len(RULES)} rules loaded")
    # TODO (steps 3-8): audits, scenarios, agreement check, uncertainty analysis
