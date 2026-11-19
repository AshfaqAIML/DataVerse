"""Lab exercise solutions — every expected output below is captured by
running THIS FILE through the exact vendored Pyodide engine
(bun scripts/pyodide-node.ts). The lab-data.ts embeds those outputs."""

__marker__("py-receipt")
# Exercise: Receipt formatter — variables and f-strings
item = "Mechanical keyboard"
price = 89.99
qty = 2
print(f"{item} x{qty}")
print(f"Unit price: {price:.2f}")
print(f"Total: {price * qty:.2f}")

__marker__("py-celsius")
# Exercise: Temperature converter — arithmetic and rounding
def to_fahrenheit(c):
    return c * 9 / 5 + 32

print(round(to_fahrenheit(0), 1))
print(round(to_fahrenheit(37), 1))
print(round(to_fahrenheit(-40), 1))

__marker__("py-fizzbuzz")
# Exercise: FizzBuzz, one line each, 1..15
for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)

__marker__("py-words")
# Exercise: Word frequency — dictionaries
def word_counts(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts

freq = word_counts("the cat saw the dog and the cat ran")
for word in sorted(freq):
    print(word, freq[word])

__marker__("py-primes")
# Exercise: Primes below 50
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

primes = [n for n in range(2, 50) if is_prime(n)]
print(len(primes))
print(primes)

__marker__("np-anatomy")
import numpy as np
# Exercise: Array anatomy
sales = np.array([[120, 140, 160], [200, 180, 220], [90, 110, 130], [150, 170, 190]])
print(sales.shape)
print(sales.dtype)
print(sales.size)

__marker__("np-broadcast")
# Exercise: Broadcast arithmetic — apply a 10% rise then subtract a 5 flat fee
prices = np.array([19.99, 42.50, 7.25, 100.00, 63.75])
risen = np.round(prices * 1.10 - 5, 2)
print(risen.tolist())
print(round(float(risen.mean()), 3))

__marker__("np-slice")
# Exercise: Slice the matrix
m = np.arange(1, 13).reshape(3, 4)
print(m[1, :].tolist())
print(m[:, -1].tolist())
print(m[:2, 1:3].tolist())

__marker__("np-stats")
# Exercise: Row statistics
temps = np.array([18.5, 21.0, 24.5, 19.0, 25.5, 23.0])
print(round(float(temps.mean()), 2))
print(round(float(temps.std()), 3))
print(int(temps.argmax()))

__marker__("np-normalize")
# Exercise: Z-score normalize a vector
v = np.array([3.0, 7.0, 11.0, 15.0, 19.0])
z = (v - v.mean()) / v.std()
print(np.round(z, 4).tolist())
print(round(float(z.mean()), 6))

__marker__("pd-build")
import pandas as pd
# Exercise: Build a DataFrame and report its shape + dtypes count
df = pd.DataFrame({
    "city": ["Paris", "Lyon", "Marseille", "Lille", "Nice"],
    "revenue": [120.0, 80.5, 95.25, 60.0, 130.75],
    "staff": [12, 8, 9, 5, 11],
})
print(df.shape[0], "rows,", df.shape[1], "columns")
print(df["revenue"].sum())
print(df.dtypes.value_counts().to_dict())

__marker__("pd-filter")
# Exercise: Select and filter
orders = pd.DataFrame({
    "id": [101, 102, 103, 104, 105, 106],
    "customer": ["Ann", "Ben", "Ann", "Cleo", "Ben", "Dara"],
    "status": ["shipped", "pending", "shipped", "cancelled", "shipped", "pending"],
    "total": [250.00, 89.90, 320.50, 45.00, 129.99, 75.25],
})
shipped = orders[orders["status"] == "shipped"]
print(len(shipped))
print(round(shipped["total"].sum(), 2))
big = orders[(orders["total"] > 100) & (orders["status"] != "cancelled")]
print(big["id"].tolist())

__marker__("pd-clean")
# Exercise: Clean the gaps
raw = pd.DataFrame({
    "sku": ["A1", "A2", "A3", "A4", "A5"],
    "price": [9.99, None, 14.50, None, 22.00],
    "stock": [10, 0, None, 7, 2],
})
print(int(raw.isna().sum().sum()))
filled = raw.assign(price=raw["price"].fillna(raw["price"].median()), stock=raw["stock"].fillna(0))
print(filled["price"].tolist())
print(int(filled["stock"].sum()))

__marker__("pd-group")
# Exercise: Group and aggregate
regions = pd.DataFrame({
    "region": ["North", "South", "North", "East", "South", "East", "North"],
    "sales": [200, 150, 300, 120, 180, 90, 250],
    "units": [10, 8, 15, 6, 9, 4, 12],
})
g = regions.groupby("region")[["sales", "units"]].sum()
print(g.loc["North", "sales"])
print(g["units"].sort_values(ascending=False).to_dict())

__marker__("pd-merge")
# Exercise: Merge orders with customers
orders2 = pd.DataFrame({
    "order_id": [1, 2, 3, 4],
    "customer_id": [10, 11, 10, 12],
    "total": [120.0, 80.0, 60.0, 200.0],
})
customers = pd.DataFrame({
    "customer_id": [10, 11, 12],
    "name": ["Ann", "Ben", "Cleo"],
    "tier": ["gold", "silver", "gold"],
})
merged = orders2.merge(customers, on="customer_id", how="left")
print(merged["name"].tolist())
print(merged.groupby("tier")["total"].sum().to_dict())

__marker__("st-centre")
import statistics
# Exercise: Centre and spread
data = [4, 8, 15, 16, 23, 42]
print(statistics.mean(data))
print(statistics.median(data))
print(round(statistics.stdev(data), 3))
print(round(statistics.variance(data), 2))

__marker__("st-normal")
from statistics import NormalDist
# Exercise: The normal curve
nd = NormalDist(mu=100, sigma=15)
print(round(nd.cdf(115), 4))
print(round(nd.inv_cdf(0.975), 4))
# P(70 <= X <= 130) — the within-2-sigma band, as raw values
print(round(nd.cdf(130) - nd.cdf(70), 4))

__marker__("st-ttest")
from scipy import stats
# Exercise: One-sample t-test
sample = [102.5, 98.0, 101.5, 99.5, 103.0, 100.5, 97.5]
t_stat, p_val = stats.ttest_1samp(sample, popmean=100.0)
print(round(float(t_stat), 4))
print(round(float(p_val), 4))
print(bool(p_val > 0.05))

__marker__("st-corr")
# Exercise: Correlation
study = [2, 4, 6, 8, 10]
score = [55, 62, 70, 75, 90]
r, p = stats.pearsonr(study, score)
print(round(float(r), 4))
print(round(float(r) ** 2, 4))

__marker__("st-ci")
import numpy as np
# Exercise: 95% confidence interval for the mean
prices = np.array([12.5, 13.2, 11.8, 12.9, 13.05, 12.4])
n = len(prices)
sem = prices.std(ddof=1) / np.sqrt(n)
t_crit = stats.t.ppf(0.975, df=n - 1)
lo = prices.mean() - t_crit * sem
hi = prices.mean() + t_crit * sem
print(round(float(prices.mean()), 3))
print(round(float(lo), 3), round(float(hi), 3))

__marker__("ml-line")
from sklearn.linear_model import LinearRegression
# Exercise: Fit a line (fixed data, no randomness)
X = np.array([[1], [2], [3], [4], [5], [6]])
y = np.array([2.1, 3.9, 6.2, 8.0, 9.8, 12.1])
model = LinearRegression().fit(X, y)
print(round(float(model.coef_[0]), 3))
print(round(float(model.intercept_), 3))
print(round(float(model.predict(np.array([[10]]))[0]), 3))

__marker__("ml-kmeans")
from sklearn.cluster import KMeans
# Exercise: KMeans on fixed points, k=2
pts = np.array([[0, 0], [0.5, 0], [0, 0.5], [10, 10], [10.5, 10], [10, 10.5]])
km = KMeans(n_clusters=2, n_init=10, random_state=0).fit(pts)
labels = km.labels_
print(labels.tolist())
print(np.round(km.cluster_centers_, 2).tolist())

__marker__("ml-split")
from sklearn.model_selection import train_test_split
# Exercise: A fair split
X2 = np.arange(20).reshape(-1, 1)
y2 = np.arange(20) * 2 + 1
X_tr, X_te, y_tr, y_te = train_test_split(X2, y2, test_size=0.25, random_state=42)
print(X_te.ravel().tolist())
print(len(X_tr))

__marker__("ml-knn")
from sklearn.neighbors import KNeighborsClassifier
# Exercise: K-Nearest Neighbors on fixed points
train_X = np.array([[1, 1], [1.2, 0.8], [0.8, 1.2], [4, 4], [4.2, 3.9], [3.9, 4.1]])
train_y = np.array(["A", "A", "A", "B", "B", "B"])
knn = KNeighborsClassifier(n_neighbors=3).fit(train_X, train_y)
print(knn.predict(np.array([[1.1, 1.0], [4.1, 4.0]])).tolist())
print(round(float(knn.predict_proba(np.array([[1.1, 1.0]]))[0][0]), 3))

__marker__("ml-tree")
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score
# Exercise: A decision tree measured honestly
X3 = np.array([[2, 2], [2.5, 1.5], [1.5, 2.5], [7, 7], [7.5, 6.5], [6.5, 7.5], [2.2, 2.1], [7.2, 7.3]])
y3 = np.array([0, 0, 0, 1, 1, 1, 0, 1])
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X3, y3)
preds = tree.predict(X3)
print(accuracy_score(y3, preds))
print(preds.tolist())

__marker__("viz-line")
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
# Exercise: Your first line chart
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
revenue = [12.5, 14.2, 13.8, 16.0, 18.4, 19.1]
fig, ax = plt.subplots(figsize=(6, 3.5))
ax.plot(months, revenue, marker="o", linewidth=2)
ax.set_title("Monthly revenue (thousands)")
ax.set_xlabel("Month")
ax.set_ylabel("Revenue")
print("max month:", months[revenue.index(max(revenue))])
print("growth:", round(revenue[-1] - revenue[0], 1))
plt.close(fig)

__marker__("viz-bar")
# Exercise: Bars of category totals
cats = ["Laptops", "Audio", "Wearables"]
sales = [420, 260, 180]
fig, ax = plt.subplots(figsize=(6, 3.5))
ax.bar(cats, sales, color=["#4A4CC2", "#7C5CC4", "#2D62C8"])
ax.set_title("Sales by category")
for i, v in enumerate(sales):
    ax.text(i, v + 6, str(v), ha="center", fontsize=10)
print("total:", sum(sales))
print("top:", cats[sales.index(max(sales))])
plt.close(fig)

__marker__("viz-hist")
# Exercise: Histogram of a fixed distribution
values = [62, 65, 67, 68, 70, 71, 71, 73, 74, 74, 75, 76, 78, 79, 82, 85, 88, 91]
fig, ax = plt.subplots(figsize=(6, 3.5))
ax.hist(values, bins=6, color="#7C5CC4", edgecolor="white")
ax.set_title("Distribution of scores")
ax.set_xlabel("Score")
ax.set_ylabel("Count")
print("bins chosen: 6")
print("median:", sorted(values)[len(values) // 2 - 1] / 1 + (sorted(values)[len(values) // 2] - sorted(values)[len(values) // 2 - 1]) / 2)
plt.close(fig)

__marker__("viz-scatter")
# Exercise: Scatter with a trend line
xs = np.array([1, 2, 3, 4, 5, 6, 7, 8])
ys = np.array([1.9, 4.1, 5.8, 8.2, 10.1, 11.7, 14.3, 15.8])
coef = np.polyfit(xs, ys, 1)
fig, ax = plt.subplots(figsize=(6, 3.5))
ax.scatter(xs, ys, label="observed")
ax.plot(xs, np.polyval(coef, xs), linestyle="--", label="trend")
ax.set_title("Miles vs fare")
ax.legend()
print("slope:", round(float(coef[0]), 3))
print("intercept:", round(float(coef[1]), 3))
plt.close(fig)

__marker__("viz-panel")
# Exercise: A two-panel figure
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8, 3.5))
years = [2021, 2022, 2023, 2024]
profits = [3.2, 4.1, 3.9, 5.0]
ax1.bar(years, profits)
ax1.set_title("Profit")
ax2.pie([45, 30, 25], labels=["A", "B", "C"], autopct="%1.0f%%")
ax2.set_title("Mix")
print("panels: 2")
print("best year:", years[profits.index(max(profits))])
plt.close(fig)
