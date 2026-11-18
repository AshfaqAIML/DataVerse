class Problem:
    """The five parts of a search problem, as one reusable object."""

    def __init__(self, initial, goal, successors, step_cost):
        self.initial = initial        # part 1: the initial state
        self.successors = successors  # part 2: (action, state') pairs, generated
        self.goal = goal              # part 3: a goal test - set OR predicate
        self.step_cost = step_cost    # part 4: c(s, a, s') > 0, additive

    def is_goal(self, s):
        if callable(self.goal):
            return self.goal(s)       # a predicate: Goal(s) in {True, False}
        return s in self.goal         # an explicit set: membership

    def expand(self, s):
        """(action, state', step cost) triples - the space, generated on demand."""
        for action, nxt in self.successors(s):
            yield action, nxt, self.step_cost(s, action, nxt)


ROMANIA = {
    "Arad":      [("Zerind", 75), ("Sibiu", 140), ("Timișoara", 118)],
    "Zerind":    [("Arad", 75), ("Oradea", 71)],
    "Oradea":    [("Zerind", 71), ("Sibiu", 151)],
    "Timișoara": [("Arad", 118), ("Lugoj", 111)],
    "Lugoj":     [("Timișoara", 111), ("Mehadia", 70)],
    "Mehadia":   [("Lugoj", 70), ("Drobeta", 75)],
    "Drobeta":   [("Mehadia", 75), ("Craiova", 120)],
    "Craiova":   [("Drobeta", 120), ("R. Vâlcea", 146), ("Pitești", 138)],
    "R. Vâlcea": [("Sibiu", 80), ("Craiova", 146), ("Pitești", 97)],
    "Sibiu":     [("Arad", 140), ("Oradea", 151), ("Făgăraș", 99), ("R. Vâlcea", 80)],
    "Făgăraș":   [("Sibiu", 99), ("Bucharest", 211)],
    "Pitești":   [("R. Vâlcea", 97), ("Craiova", 138), ("Bucharest", 101)],
    "Bucharest": [("Făgăraș", 211), ("Pitești", 101), ("Giurgiu", 90)],
    "Giurgiu":   [("Bucharest", 90)],
}
KM = {(a, b): km for a, roads in ROMANIA.items() for b, km in roads}

route = Problem(
    initial="Arad",
    goal={"Bucharest"},                          # one goal state: an explicit set
    successors=lambda city: ((f"drive to {other}", other) for other, _ in ROMANIA[city]),
    step_cost=lambda s, a, s2: KM[(s, s2)],
)

print(f"initial state: {route.initial}")
print(f"goal test:     state in {sorted(route.goal)}")
print("successors of Arad (action, state', step cost):")
for action, state, cost in route.expand("Arad"):
    print(f"  {action:<20} {state:<12} {cost}")

print("the goal test, applied:")
print(f"  is_goal('Sibiu')     -> {route.is_goal('Sibiu')}")
print(f"  is_goal('Bucharest') -> {route.is_goal('Bucharest')}")

# path cost is additive: the cost of a path is the sum of its step costs
path = ["Arad", "Sibiu", "R. Vâlcea", "Pitești", "Bucharest"]
steps = [KM[(a, b)] for a, b in zip(path, path[1:])]
print("path cost:", " + ".join(map(str, steps)), "=", sum(steps))
