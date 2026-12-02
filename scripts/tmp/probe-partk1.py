"""Probe 1 — mp-47 date locators & formatters on matplotlib 3.8.4.

Questions:
  1. What does AutoDateLocator pick (tick count / interval) for hourly,
     daily, multi-month and multi-year spans?
  2. What do ConciseDateFormatter labels actually look like for each span?
  3. What are the real signatures/defaults of the locator family?
  4. Do ticks appear in get_xticks() before draw()? Labels in
     get_xticklabels() text before draw()?
  5. DateFormatter format directives and date2num/num2date round-trip.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import inspect

print("=== AutoDateLocator / ConciseDateFormatter signatures ===")
print("AutoDateLocator :", inspect.signature(mdates.AutoDateLocator.__init__))
print("ConciseDFmt     :", inspect.signature(mdates.ConciseDateFormatter.__init__))
print("DateFormatter   :", inspect.signature(mdates.DateFormatter.__init__))
print("DayLocator      :", inspect.signature(mdates.DayLocator.__init__))
print("WeekdayLocator  :", inspect.signature(mdates.WeekdayLocator.__init__))
print("MonthLocator    :", inspect.signature(mdates.MonthLocator.__init__))
print("YearLocator     :", inspect.signature(mdates.YearLocator.__init__))
print("HourLocator     :", inspect.signature(mdates.HourLocator.__init__))
print("MinuteLocator   :", inspect.signature(mdates.MinuteLocator.__init__))
print("RRuleLocator    :", inspect.signature(mdates.RRuleLocator.__init__))

def probe_span(name, index, values):
    fig, ax = plt.subplots(figsize=(6.4, 3.2))
    ax.plot(index, values, marker="o", markersize=3)
    locator = mdates.AutoDateLocator()
    formatter = mdates.ConciseDateFormatter(locator)
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(formatter)
    fig.canvas.draw()
    ticks = ax.get_xticks()
    labels = [t.get_text() for t in ax.get_xticklabels() if t.get_text()]
    print(f"--- {name}: n={len(index)} span ---")
    print("tick count :", len(ticks))
    print("labels     :", labels)
    print("locator    :", type(ax.xaxis.get_major_locator()).__name__)
    print("interval   :", getattr(ax.xaxis.get_major_locator(), "_interval", None))
    plt.close(fig)

# hourly: 2 days of hourly readings
hours = pd.date_range("2026-07-06 00:00", periods=48, freq="h")
cpu = 32 + 18 * np.abs(np.sin(np.arange(48) * np.pi / 12.0))
probe_span("hourly-48", hours, cpu)

# daily: 4 months of daily temperatures
days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = 24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0) + rng.normal(0, 1.2, 120)
probe_span("daily-120", days, temp)

# multi-year: 8 yearly values
years = pd.date_range("2019-01-01", periods=8, freq="YE")
ann = np.array([3.1, 3.4, 3.2, 3.8, 4.0, 3.9, 4.3, 4.6])
probe_span("yearly-8", years, ann)

print()
print("=== ticks before draw() ===")
fig, ax = plt.subplots()
ax.plot(pd.date_range("2026-03-02", periods=5, freq="D"), [1, 3, 2, 4, 5])
loc = mdates.AutoDateLocator()
fmt = mdates.ConciseDateFormatter(loc)
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(fmt)
print("xticks before draw:", [round(float(x), 2) for x in ax.get_xticks()[:5]])
print("label texts before draw:",
      [t.get_text() for t in ax.get_xticklabels()][:5])
fig.canvas.draw()
print("label texts after draw :",
      [t.get_text() for t in ax.get_xticklabels()][:5])
print("num2date of first ticks:",
      [mdates.num2date(x).strftime("%Y-%m-%d") for x in ax.get_xticks()[:3]])
plt.close(fig)

print()
print("=== date2num round trip / floats ===")
ts = pd.Timestamp("2026-03-02")
print("date2num('2026-03-02')     :", mdates.date2num(ts))
print("date2num('2026-03-03')     :", mdates.date2num(pd.Timestamp("2026-03-03")))
print("num2date(20514.0)          :", mdates.num2date(20514.0))
print("num2date roundtrip         :",
      mdates.num2date(mdates.date2num(ts)) == ts.to_pydatetime())
print("date2num accepts datetime  :",
      mdates.date2num(ts.to_pydatetime()) == mdates.date2num(ts))

print()
print("=== manual locators on a 3-month daily series ===")
fig, ax = plt.subplots()
ax.plot(days, temp, lw=1)
ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y-%m-%d"))
fig.canvas.draw()
print("MonthLocator(bymonthday=1) ticks:",
      [mdates.num2date(x).strftime("%Y-%m-%d") for x in ax.get_xticks()])
plt.close(fig)

fig, ax = plt.subplots()
ax.plot(days, temp, lw=1)
ax.xaxis.set_major_locator(mdates.WeekdayLocator(byweekday=mdates.MO))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %d"))
fig.canvas.draw()
wk = [mdates.num2date(x).strftime("%a %Y-%m-%d") for x in ax.get_xticks()]
print("WeekdayLocator(MO) count:", len(wk), "first 3:", wk[:3])
plt.close(fig)

fig, ax = plt.subplots()
ax.plot(hours, cpu, lw=1)
ax.xaxis.set_major_locator(mdates.HourLocator(byhour=[0, 6, 12, 18]))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
fig.canvas.draw()
print("HourLocator(0,6,12,18):",
      [t.get_text() for t in ax.get_xticklabels()][:6])
plt.close(fig)

fig, ax = plt.subplots()
ax.plot(years, ann, marker="o")
ax.xaxis.set_major_locator(mdates.YearLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))
fig.canvas.draw()
print("YearLocator labels:", [t.get_text() for t in ax.get_xticklabels()])
plt.close(fig)

print()
print("=== DayLocator on a 2-week slice ===")
fig, ax = plt.subplots()
wk14 = pd.date_range("2026-03-02", periods=14, freq="D")
ax.plot(wk14, np.arange(14) * 0.5, marker="o")
ax.xaxis.set_major_locator(mdates.DayLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter("%d %b"))
fig.canvas.draw()
print("DayLocator count:", len(ax.get_xticks()),
      "labels:", [t.get_text() for t in ax.get_xticklabels()][:5])
plt.close(fig)

print()
print("=== ConciseDateFormatter internals ===")
loc = mdates.AutoDateLocator()
fmt = mdates.ConciseDateFormatter(loc)
print("formats (default)      :", fmt.formats)
print("zero_formats (default) :", fmt.zero_formats)
print("show_offset            :", fmt.show_offset)
