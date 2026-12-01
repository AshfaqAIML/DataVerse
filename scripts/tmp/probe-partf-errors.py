"""Probe exact error lines for Part F mistake teaching (fixed)."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

def show(label, fn):
    try:
        fn()
        print(label, "-> NO ERROR")
    except Exception as e:
        print(label, "->", type(e).__name__ + ":", str(e).splitlines()[-1][:130])

def f1():
    fig, ax = plt.subplots()
    ax.boxplot([[1, 2], [3, 4]], labels=["only_one"])

def f2():
    np.polyfit([1, 2, 3], [1, 2], 1)

def f3():
    fig, ax = plt.subplots()
    ax.hist([1, 2, 3], bins=0)

def f4():
    fig, ax = plt.subplots()
    ax.violinplot([])

def f5():
    fig, ax = plt.subplots()
    ax.errorbar([1, 2, 3], [1, 2, 3], yerr=[1, 2])

def f6():
    fig, ax = plt.subplots()
    ax.ecdf([[1, 2], [3, 4]])

def f7():
    fig, ax = plt.subplots()
    ax.boxplot([[1, 2], [3, 4]], labels=["a", "b", "c"])

show("boxplot labels too few", f1)
show("polyfit length mismatch", f2)
show("hist bins=0", f3)
show("violinplot empty list", f4)
show("errorbar yerr wrong length", f5)
show("ecdf on 2-D array", f6)
show("boxplot labels too many", f7)
