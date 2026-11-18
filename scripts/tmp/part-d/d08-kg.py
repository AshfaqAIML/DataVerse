"""A knowledge graph is just a set of (subject, predicate, object)
triples.  Querying is pattern matching: None is a wildcard."""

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
    """All triples matching (s, p, o); None means 'anything'."""
    s, p, o = pattern
    return [t for t in TRIPLES
            if (s is None or t[0] == s)
            and (p is None or t[1] == p)
            and (o is None or t[2] == o)]

# Which courses does Ben Ferro teach?
for course, _, teacher in match((None, "taughtBy", "Ben Ferro")):
    print(f"{teacher} teaches {course}")

# A two-hop join: who are Dev Rana's advisor's co-authors, and on what?
for advisor, _, student in match((None, "advises", "Dev Rana")):
    for _, _, paper in match((advisor, "authorOf", None)):
        for coauthor, _, same in match((None, "authorOf", paper)):
            if coauthor != advisor:
                print(f"{coauthor} co-authored '{same}' with {advisor}, Dev Rana's advisor")
