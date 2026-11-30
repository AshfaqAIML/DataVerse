import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# 1. explicit \n string
fig, p = plt.subplot_mosaic("AB\nA.", figsize=(7, 4))
print("explicit ok:", list(p.keys()), len(fig.axes))

# 2. left-justified triple-quoted, equal rows
fig2, p2 = plt.subplot_mosaic("""ABB
AC.""", figsize=(8, 4))
print("left-justified ok:", list(p2.keys()), len(fig2.axes))

# 3. indented triple-quoted (the way I wrote it in the content)
try:
    fig3, p3 = plt.subplot_mosaic("""
                          ABB
                          AC.
                          """, figsize=(8, 4))
    print("indented ok:", list(p3.keys()), len(fig3.axes))
except Exception as e:
    print("indented ->", type(e).__name__ + ":", str(e).splitlines()[-1][:140])

# 4. internal spaces in a row
try:
    fig4, p4 = plt.subplot_mosaic("A B")
    print("spaces ok:", list(p4.keys()), len(fig4.axes))
except Exception as e:
    print("spaces ->", type(e).__name__ + ":", str(e).splitlines()[-1][:140])

# 5. tab-indented
try:
    fig5, p5 = plt.subplot_mosaic("\tAB\n\tCD")
    print("tab ok:", list(p5.keys()))
except Exception as e:
    print("tab ->", type(e).__name__ + ":", str(e).splitlines()[-1][:140])
