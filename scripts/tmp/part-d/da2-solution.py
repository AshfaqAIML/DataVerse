# d-a2 (advanced, write-code) SOLUTION: paper rosters + a negation query.
TRIPLES = [
    ("Ada Quill", "affiliatedWith", "Northgate University"),
    ("Ben Ferro", "affiliatedWith", "Northgate University"),
    ("Cleo Marsh", "affiliatedWith", "Northgate University"),
    ("Dev Rana", "affiliatedWith", "Northgate University"),
    ("Knowledge Representation", "taughtBy", "Ada Quill"),
    ("Machine Learning", "taughtBy", "Ben Ferro"),
    ("Algorithms", "taughtBy", "Ben Ferro"),
    ("Ada Quill", "advises", "Cleo Marsh"),
    ("Ben Ferro", "advises", "Dev Rana"),
    ("Ada Quill", "authorOf", "Resolution at Scale"),
    ("Cleo Marsh", "authorOf", "Resolution at Scale"),
    ("Ben Ferro", "authorOf", "Embedding Ontologies"),
    ("Cleo Marsh", "authorOf", "Embedding Ontologies"),
    ("Dev Rana", "authorOf", "Fair Graph Queries"),
]

def match(pattern):
    s, p, o = pattern
    return [t for t in TRIPLES
            if (s is None or t[0] == s)
            and (p is None or t[1] == p)
            and (o is None or t[2] == o)]

# Part 1: authors of every paper, papers in alphabetical order.
papers = sorted({t[2] for t in match((None, "authorOf", None))})
for paper in papers:
    authors = [a for a, _, p2 in match((None, "authorOf", None)) if p2 == paper]
    print(f"Authors of '{paper}': {', '.join(authors)}")

# Part 2: advisee-advisor pairs with no shared paper (a negation query).
for advisor, _, student in match((None, "advises", None)):
    shared = [p for _, _, p in match((advisor, "authorOf", None))
              if match((student, "authorOf", p))]
    if not shared:
        print(f"no shared paper: {advisor} / {student}")
