# d-08 e3 (write-code) SOLUTION: advisee-advisor pairs that co-authored.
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

# every advisor-student pair where the student co-authored with the advisor
for advisor, _, student in match((None, "advises", None)):
    for _, _, paper in match((advisor, "authorOf", None)):
        if match((student, "authorOf", paper)):
            print(f"{advisor} advises {student}, and both authored '{paper}'")
