"""Reset all output fields in part-o.ts to AUTOFILL for a clean re-fill."""
import re

path = "src/content/matplotlib/part-o.ts"
with open(path) as f:
    text = f.read()

pattern = re.compile(r'(output|exampleOutput|expectedOutput): `[^`]*`', re.DOTALL)
text2, n = pattern.subn(r'\1: "AUTOFILL"', text)
with open(path, "w") as f:
    f.write(text2)
print(f"reset {n} filled output fields to AUTOFILL")
