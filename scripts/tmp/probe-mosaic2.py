import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import inspect
import matplotlib.figure as mfig

# the actual parser source
print("=== _make_array source ===")
print(inspect.getsource(mfig._make_array))

# ragged rows -> exact error
try:
    plt.subplot_mosaic("AB\nC")
except Exception as e:
    print("ragged ->", type(e).__name__ + ":", str(e).splitlines()[-1])

# inconsistent indentation
try:
    fig, p = plt.subplot_mosaic("""
    AB
      CD
    """)
    print("inconsistent indent ok:", list(p.keys()))
except Exception as e:
    print("inconsistent ->", type(e).__name__ + ":", str(e).splitlines()[-1][:140])

# blank lines inside
fig, p = plt.subplot_mosaic("""
AB

CD
""")
print("blank line ok:", list(p.keys()), len(fig.axes))
