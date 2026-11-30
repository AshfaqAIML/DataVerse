import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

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
    print("inconsistent ->", type(e).__name__ + ":", str(e).splitlines()[-1][:150])

# blank lines inside
try:
    fig, p = plt.subplot_mosaic("""
AB

CD
""")
    print("blank line ok:", list(p.keys()), len(fig.axes))
except Exception as e:
    print("blank inside ->", type(e).__name__ + ":", str(e).splitlines()[-1][:150])
