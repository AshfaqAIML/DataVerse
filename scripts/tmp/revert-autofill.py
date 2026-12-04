# Revert filled output/exampleOutput/expectedOutput fields to AUTOFILL
import re

path = "/home/z/my-project/src/content/matplotlib/part-r.ts"
src = open(path, encoding="utf-8").read()
pattern = re.compile(r'((?:output|exampleOutput|expectedOutput): )`[^`]*`,')
src2, n = pattern.subn(r'\1"AUTOFILL",', src)
open(path, "w", encoding="utf-8").write(src2)
print("reverted fields:", n)
