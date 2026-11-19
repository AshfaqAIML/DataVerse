"""Engine smoke test — verifies every vendored package the labs need actually
loads and produces deterministic output in the exact browser engine."""
__marker__("pandas")
import pandas as pd

df = pd.DataFrame({
    "city": ["Paris", "Lyon", "Paris", "Marseille"],
    "revenue": [120.0, 80.5, 95.25, 60.0],
})
print(df.shape)
print(df["revenue"].sum())
print(round(df["revenue"].mean(), 3))
print(df.groupby("city")["revenue"].mean().sort_values().to_string())

__marker__("statistics")
import statistics
from scipy import stats

data = [2, 4, 6, 8, 10, 12]
print(round(statistics.mean(data), 2))
print(round(statistics.stdev(data), 4))
print(round(stats.tstd(data), 4))
t_stat, p_val = stats.ttest_1samp(data, popmean=4.0)
print(round(float(t_stat), 4), round(float(p_val), 6))
print(round(float(stats.norm.cdf(1.96)), 6))

__marker__("sklearn")
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

rng = np.random.RandomState(42)
X = rng.rand(60, 1) * 10
y = 3.0 * X[:, 0] + 2.0 + rng.randn(60) * 0.5
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
model = LinearRegression()
model.fit(X_train, y_train)
print(round(float(model.coef_[0]), 4))
print(round(float(model.intercept_), 4))
preds = model.predict(X_test)
print(round(float(mean_absolute_error(y_test, preds)), 4))

__marker__("matplotlib")
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4, 3))
xs = [1, 2, 3, 4, 5]
ax.plot(xs, [x * x for x in xs], marker="o", label="x^2")
ax.set_title("Squares")
ax.set_xlabel("x")
ax.set_ylabel("x squared")
ax.legend()
import io, base64
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=80)
png_b64 = base64.b64encode(buf.getvalue()).decode()
print("figure bytes:", len(png_b64))
plt.close(fig)

__marker__("numpy")
import numpy as np

a = np.arange(12).reshape(3, 4)
print(a.sum(), a.mean().round(4), a.std().round(4))
print((a @ a.T).diagonal().tolist())
