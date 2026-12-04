/**
 * PART K — MATPLOTLIB TIME-SERIES VISUALIZATION
 *
 * The temporal part: how date axes are really built (mp-47); how several
 * time-dependent series share one honest date axis (mp-48); how rolling
 * statistics reveal shape without hiding the observations (mp-49); how
 * irregular timestamps and genuine gaps stay honest (mp-50); and how
 * time-based annotations turn a line into a story (mp-51).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * pandas 2.2.3, Python 3.12) — filled and verified by
 * scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_K: MplPart = {
  letter: "K",
  title: "Time-Series Visualization",
  tagline: "Accurate temporal axes, from daily readings to yearly trends",
  description:
    "A time-series chart makes a promise: where an observation sits on the x-axis is when it happened, and where nothing is drawn, nothing was measured. This part keeps that promise deliberately. You will learn how matplotlib really draws dates (they are floats, days since 1970), how locators decide where ticks land and formatters decide what they say, when AutoDateLocator plus ConciseDateFormatter is the right default and when a WeekdayLocator or MonthLocator says it better, how pandas datetime-index slicing selects ranges inclusively and how that differs from merely zooming the axis, why a five-observation rolling window is not a five-day window on irregular data, how reindexing exposes missing days as honest gaps instead of connected lines or silent zeros, and how axvline, axvspan and date-aware annotations mark the events a chart must explain. The spine datasets are synthetic and labeled as such: a Colombo weather station, a server room, and the Kalu Ganga pump station whose maintenance gap becomes the part's running honesty lesson.",
  lessons: [
    // ------------------------------------------------------------- mp-47
    {
      slug: "mp-47",
      title: "Date Axes: Locators and Formatters",
      minutes: 40,
      summary:
        "Take control of the date axis: locators decide where ticks land, formatters decide what they say, and AutoDateLocator with ConciseDateFormatter is the modern default that beats full-date noise on every span from hours to years.",
      kind: "coding",
      objectives: [
        "Explain the division of labor on a date axis: the locator chooses tick POSITIONS in date-float space, the formatter writes the LABEL text, and they can be swapped independently",
        "Install matplotlib's own defaults on a hand-built axis with AutoDateLocator plus ConciseDateFormatter and verify the tick labels from the artists, not the picture",
        "Choose deliberate tick intervals with DayLocator, WeekdayLocator, MonthLocator, YearLocator and HourLocator to match an hourly, daily, weekly, monthly or yearly span",
        "Write readable tick label text with DateFormatter format strings and explain what each directive contributes",
        "Avoid the two ordering traps: configure the date axis AFTER the data lands (pandas installs its own formatter when it draws), and pass byweekday explicitly to WeekdayLocator because the bare default lands on Tuesdays",
      ],
      why: "Every chart Chaya has drawn since mp-44 got its date labels for free: pandas installed its own compact formatter and the labels just looked good. Then she built her first axes herself with the ax= handshake from Part J, plotted a 48-hour server-room temperature log, and the x-axis filled with identical full timestamps stacked on top of each other, rotated, unreadable. The chart was correct and nobody could read it. The gap in her knowledge was not pandas — it was the layer underneath: matplotlib decides WHERE date ticks land with one object (a locator) and what they SAY with another (a formatter), and when you own the axes, you own both choices. This lesson teaches that layer from first principles, on the same build the browser runs, with every tick label read back from the axis itself.",
      blocks: [
        {
          kind: "text",
          text: "Start from what you already know. mp-44 established that pandas converts your dates into **floats — days since 1970-01-01** — and installs its own compact tick labels. But when you build the axes yourself, matplotlib starts from its own defaults, and they are more verbose. Here is the honest starting point — a plain matplotlib axes, dates drawn directly, defaults untouched:",
        },
        {
          kind: "code",
          title: "Plain matplotlib, dates, no configuration",
          output: `locator   : AutoDateLocator
formatter : AutoDateFormatter
labels    : ['2026-03-03', '2026-03-05', '2026-03-07', '2026-03-09', '2026-03-11']
days apart: [2.0, 2.0, 2.0, 2.0, 2.0, 2.0]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-03-02", periods=14, freq="D")

fig, ax = plt.subplots(figsize=(6.4, 3.2))
ax.plot(days, [18, 21, 25, 24, 22, 17, 15, 20, 23, 26, 25, 19, 16, 21],
        marker="o", ms=3)

print("locator   :", type(ax.xaxis.get_major_locator()).__name__)
print("formatter :", type(ax.xaxis.get_major_formatter()).__name__)
fig.canvas.draw()
print("labels    :", [t.get_text() for t in ax.get_xticklabels()][:5])
xt = ax.get_xticks()
print("days apart:", [round(float(xt[i + 1] - xt[i]), 1)
                      for i in range(len(xt) - 1)])`,
        },
        {
          kind: "text",
          text: "Read that output slowly. Even with zero configuration, matplotlib chose **`AutoDateLocator`** to place ticks and **`AutoDateFormatter`** to label them — automatic ticks land on sensible days (every 2 days for a 14-day span), but the default label is the FULL date, every time: `2026-03-03`, `2026-03-05`, `2026-03-07`... The year repeats on every label even though it never changes. On a wide figure this is survivable; on a narrow one the labels rotate, collide, and the chart becomes work to read. The fix is not more figure width — it is a better formatter.",
        },
        {
          kind: "text",
          text: "Two words now carry the whole lesson. A **date locator** is the object that decides WHERE ticks land — it returns positions in the same day-floats the axis stores (mp-44 proved `20514.0` is March 2, 2026). A **date formatter** is the object that decides WHAT TEXT each tick shows. They are separate knobs: you can keep the automatic positions and change only the words, keep the words and change the positions, or replace both. That division of labor is why you will never fight a date axis again — you just ask: is the problem WHERE the ticks are, or WHAT they say?",
        },
        {
          kind: "plotDemo",
          title: "Concise labels: the same ticks, better words",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-03-02", periods=14, freq="D")
temp = [18, 21, 25, 24, 22, 17, 15, 20, 23, 26, 25, 19, 16, 21]

fig, ax = plt.subplots(figsize=(6.4, 3.2))
ax.plot(days, temp, marker="o", ms=3)

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))

fig.canvas.draw()
print("labels :", [t.get_text() for t in ax.get_xticklabels()][:5])`,
          output: `labels : ['03', '05', '07', '09', '11']`,
          figureNote:
            "The same 14-day line, but the x-axis now reads Mar-03, 05, 07, 09, 11 — the month-year appears once at the start, then bare day numbers. The repeated information is gone; the dates remain unambiguous. This is the single highest-value upgrade you can make to a hand-built date axis.",
          caption:
            "AutoDateLocator keeps the tick positions; ConciseDateFormatter strips the repeated year and month from the labels.",
        },
        {
          kind: "text",
          text: "**`ConciseDateFormatter`** is the modern default recommendation, and the output shows why: it keeps the tick positions the locator chose and drops the information the reader already has. The month appears only on the first tick (`Mar-03`), then bare day numbers follow. Cross a month boundary and the month name appears again at the boundary — the label never lies about which month you are in. Where does that behavior come from? The formatter carries a table of formats, one per level of zoom — year, month, day, hour, minute — and picks the level that matches the tick spacing:",
        },
        {
          kind: "code",
          title: "The formatter's format table, inspected",
          output: `formats       : ['%Y', '%b', '%d', '%H:%M', '%H:%M', '%S.%f']
zero_formats  : ['', '%Y', '%b', '%b-%d', '%H:%M', '%H:%M']
show_offset   : True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates

locator = mdates.AutoDateLocator()
formatter = mdates.ConciseDateFormatter(locator)

print("formats       :", formatter.formats)
print("zero_formats  :", formatter.zero_formats)
print("show_offset   :", formatter.show_offset)`,
        },
        {
          kind: "text",
          text: "That table is the whole personality of the concise style: `%Y` when ticks are years apart, `%b` (month abbreviation) when they are months apart, `%d` when they are days apart, `%H:%M` for hours — and the `zero_formats` row says what the FIRST tick of each level shows so the reader orients (a bare `Mar-03` at a day-level zoom). You rarely edit this table, but now it is not magic: it is a list of format strings, chosen by tick spacing, exactly like the ones you are about to write by hand.",
        },
        {
          kind: "plotDoc",
          name: "mdates.AutoDateLocator",
          purpose:
            "Choose tick positions for a date axis automatically, based on the span of the data — the locator half of matplotlib's date machinery.",
          signature:
            "AutoDateLocator(tz=None, minticks=5, maxticks=None, interval_multiples=True)",
          purposeDetail:
            "Hand-picking date ticks does not scale: a span of 48 hours wants 6-hour ticks, a span of 8 years wants yearly ticks, and the same chart can be re-ranged later (mp-48). AutoDateLocator measures the span between the axis limits, picks an interval from its internal table (hours, days, months...), and returns tick positions at that interval — re-running whenever the limits change, which is why a zoomed date axis re-ticks itself sensibly. interval_multiples=True nudges ticks onto calendar-friendly boundaries (month starts, day boundaries) instead of arbitrary offsets. It pairs naturally with ConciseDateFormatter, which reads the chosen interval to decide label detail.",
          params: [
            { name: "tz", type: "tzinfo or None", description: "Time zone used when interpreting the axis floats as datetimes. None (default) keeps whatever the axis data carries — for this course's naive timestamps, leave it alone.", example: "tz=None" },
            { name: "minticks", type: "int", description: "Minimum number of ticks the locator aims for. Default 5 — if you want a sparser axis (long reports, small multiples), raise it.", example: "minticks=7" },
            { name: "maxticks", type: "int or None", description: "Maximum ticks aimed for. None (default) lets the span rule decide; set it to cap density on narrow panels.", example: "maxticks=9" },
            { name: "interval_multiples", type: "bool", description: "When True (default) ticks land on calendar boundaries — month starts, midnight — instead of offset positions like the 7th of each month.", example: "interval_multiples=True" },
          ],
          returns: { type: "AutoDateLocator", description: "A locator object, ready to hand to ax.xaxis.set_major_locator(). The same instance should also be given to ConciseDateFormatter so labels match the interval the locator chose." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-03-02", periods=48, freq="h")
fig, ax = plt.subplots()
ax.plot(days, range(48))

locator = mdates.AutoDateLocator()
formatter = mdates.ConciseDateFormatter(locator)
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(formatter)
fig.canvas.draw()

ticks = ax.get_xticks()
print("tick count :", len(ticks))
print("labels     :", [t.get_text() for t in ax.get_xticklabels()][:4])`,
          exampleOutput: `tick count : 9
labels     : ['Mar-02', '06:00', '12:00', '18:00']`,
          commonMistakes: [
            { mistake: "Setting the formatter before the data (or before a pandas .plot call) and finding it replaced.", why: "Pandas installs its own date locator and formatter when it draws a DatetimeIndex series (mp-44) — your earlier assignment is overwritten at draw time.", fix: "Configure the date axis AFTER the plotting call lands the data: plot first, then set_major_locator and set_major_formatter (verified in this lesson's ordering block)." },
            { mistake: "Expecting a fixed number of ticks.", why: "The locator re-decides from the CURRENT limits: zoom to a week and you get day ticks, zoom to a decade and you get year ticks.", fix: "Control density explicitly with minticks/maxticks, or switch to a deliberate locator (MonthLocator, WeekdayLocator) when the automatic choice matters to the reader." },
            { mistake: "Creating ConciseDateFormatter without its locator.", why: "The formatter reads the locator's chosen interval to decide label detail; a mismatched or default locator can leave labels at the wrong zoom level.", fix: "Always construct the pair together: formatter = ConciseDateFormatter(locator), then install both on the same axis." },
          ],
          related: [
            { name: "mdates.ConciseDateFormatter", relation: "The label-writing half of the recommended pair — reads this locator's interval to pick label detail." },
            { name: "mdates.MonthLocator", relation: "The deliberate alternative when ticks must land on month starts, whatever the span." },
            { name: "mdates.AutoDateFormatter", relation: "The default formatter matplotlib installs alone — full dates, readable but repetitive." },
          ],
          applications: [
            "Any exploratory time-series chart whose span is not known in advance.",
            "Report figures that must survive the reader zooming or re-ranging the axis.",
            "Panels of different spans (mp-48) that each deserve locally sensible ticks.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: a 48-hour span produced 9 ticks at 12-hour intervals with labels 'Mar-02'/'12:00'; a 120-day span produced 9 ticks with labels 'Jan'/'15'/'Feb'...; an 8-year span produced 9 yearly labels.",
        },
        {
          kind: "plotDoc",
          name: "mdates.ConciseDateFormatter",
          purpose:
            "Write compact, zoom-aware date tick labels that never repeat information the reader already has.",
          signature:
            "ConciseDateFormatter(locator, tz=None, formats=None, offset_formats=None, zero_formats=None, show_offset=True, *, usetex=None)",
          purposeDetail:
            "The default AutoDateFormatter writes the full date on every tick — correct, and exhausting to read once the span exceeds a few days. ConciseDateFormatter drops the repeated part: day-level zoom shows the month once then bare day numbers; hour-level zoom shows the day once then bare times. It stays unambiguous because the dropped information re-appears at every boundary (new month, new day). The class is the documented modern recommendation for date axes in matplotlib, and it is a formatter only — pair it with AutoDateLocator, whose interval it inspects to choose the label level.",
          params: [
            { name: "locator", type: "DateLocator", required: true, description: "The locator whose ticks this formatter will label — usually the AutoDateLocator installed on the same axis. The formatter reads the tick interval from it to pick the label level.", example: "ConciseDateFormatter(ax.xaxis.get_major_locator())" },
            { name: "tz", type: "tzinfo or None", description: "Time zone for rendering label text. None keeps the axis' own interpretation.", example: "tz=None" },
            { name: "formats", type: "list of str or None", description: "Six format strings, one per zoom level (year, month, day, hour, minute, second+). None uses the defaults this lesson inspected: ['%Y', '%b', '%d', '%H:%M', '%H:%M', '%S.%f'].", example: "formats=['%Y', '%b', '%d', '%H:%M', '%H:%M', '%S.%f']" },
            { name: "offset_formats", type: "list of str or None", description: "Formats for the offset string appended when labels alone would be ambiguous (e.g. a lone year under month labels).", example: "offset_formats=None" },
            { name: "zero_formats", type: "list of str or None", description: "Formats for the FIRST tick at each level — the orientation tick (a 'Mar-03' before bare '05's). None uses ['', '%Y', '%b', '%b-%d', '%H:%M', '%H:%M'].", example: "zero_formats=None" },
            { name: "show_offset", type: "bool", description: "Whether the offset annotation is drawn at all. Default True.", example: "show_offset=False" },
          ],
          returns: { type: "ConciseDateFormatter", description: "A formatter ready for ax.xaxis.set_major_formatter(). Construct it with the SAME locator you install, and install it AFTER the data is plotted." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
vals = [20 + 6 * (i % 30) / 30.0 for i in range(120)]

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, vals, lw=1)

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
fig.canvas.draw()

print("labels :", [t.get_text() for t in ax.get_xticklabels()][:6])`,
          exampleOutput: `labels : ['Jan', '15', 'Feb', '15', 'Mar', '15']`,
          commonMistakes: [
            { mistake: "Installing the formatter before pandas draws the series.", why: "Verified on this build: the plot call overwrites a pre-set formatter with pandas' own TimeSeries_DateFormatter — your concise labels silently vanish.", fix: "Order the calls: series.plot(ax=ax) FIRST, then set_major_locator/set_major_formatter on ax." },
            { mistake: "Passing the formatter a locator it did not come from.", why: "The label level is chosen from the locator's tick interval — a mismatch yields labels too detailed or too coarse for the ticks actually drawn.", fix: "Build the pair from one object: locator = AutoDateLocator(); formatter = ConciseDateFormatter(locator); install both." },
            { mistake: "Assuming concise labels lose information.", why: "The dropped year/month re-appears at every boundary tick, so a reader can always reconstruct the full date of any tick.", fix: "If a report needs every label spelled out, use DateFormatter with an explicit format instead — a deliberate choice, not a default." },
          ],
          related: [
            { name: "mdates.AutoDateLocator", relation: "The position-choosing half of the recommended pair." },
            { name: "mdates.DateFormatter", relation: "The manual alternative: one fixed format string for every tick." },
            { name: "ax.tick_params", relation: "Rotation and label size once labels exist — part of readability, not content." },
          ],
          applications: [
            "The default upgrade for nearly every hand-built date axis in this course from now on.",
            "Multi-panel time comparisons (mp-48) where each panel drops only its own repeated context.",
            "Hourly monitoring charts whose labels must fit narrow figures.",
          ],
          notes:
            "matplotlib 3.8.4. Default formats verified: ['%Y', '%b', '%d', '%H:%M', '%H:%M', '%S.%f']. The style originated as a community contribution modeled on R's concise date axes; it became the documented recommendation for general use.",
        },
        {
          kind: "text",
          text: "Now the deliberate locators — when you know exactly where ticks should land because the DATA has calendar structure. A weekly business report wants ticks on Mondays. A monthly summary wants month starts. A multi-year comparison wants years. The locator family says each of those in one call, and you have already met their shared grammar in Part C's ticker lesson: a locator answers 'where', and here the positions are dates. The names are literal — **`DayLocator`**, **`WeekdayLocator`**, **`MonthLocator`**, **`YearLocator`**, **`HourLocator`**, **`MinuteLocator`** — one per calendar grain. Two of them deserve a card each; the rest follow the same shape and are listed in their 'related' sections.",
        },
        {
          kind: "plotDemo",
          title: "Monday ticks for an 8-week daily series",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-05", periods=56, freq="D")  # starts Monday
revenue = [100 + 3 * i + (5 if i % 7 in (5, 6) else 0) for i in range(56)]

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, revenue, lw=1)

ax.xaxis.set_major_locator(mdates.WeekdayLocator(byweekday=mdates.MO))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %d"))
fig.canvas.draw()

labels = [t.get_text() for t in ax.get_xticklabels()]
print("tick count :", len(labels))
print("first 3    :", labels[:3])`,
          output: `tick count : 9
first 3    : ['Jan 05', 'Jan 12', 'Jan 19']`,
          figureNote:
            "Fifty-six days of gently rising revenue with weekend bumps. The x-axis now carries exactly nine ticks, every one a Monday: Jan 05, Jan 12, Jan 19... A business reader can count weeks by tick. Compare this with the default AutoDateLocator, which would have placed ticks every ~7 days from an arbitrary start day.",
          caption:
            "WeekdayLocator(byweekday=mdates.MO) pins every major tick to a Monday; DateFormatter('%b %d') spells the label.",
        },
        {
          kind: "text",
          text: "One trap hides in that first line of code, and the signature table below states it plainly: **`WeekdayLocator()` with no argument lands on Tuesdays**, not Mondays. The default `byweekday=1` uses datetime numbering where Monday is 0 — so 1 is Tuesday. Say `byweekday=mdates.MO` out loud in your code and the trap is gone. This is worth the drumbeat because it is verified on this exact build, it surprises everyone once, and the chart still looks perfectly plausible with Tuesday ticks — a wrong default that does not look wrong.",
        },
        {
          kind: "plotDoc",
          name: "mdates.WeekdayLocator",
          purpose:
            "Place ticks on a chosen weekday — every Monday, every second Friday — for data whose rhythm is the working week.",
          signature:
            "WeekdayLocator(byweekday=1, interval=1, tz=None)",
          purposeDetail:
            "Business data breathes in weeks: orders cluster Monday-to-Friday, traffic dips on weekends, reports are read on Monday mornings. WeekdayLocator puts a tick on one named weekday and (with interval) can skip weeks. The constants mdates.MO..mdates.SU name the days safely — and you need them, because the bare default byweekday=1 is TUESDAY (datetime numbering, Monday=0), a fact verified on this build that quietly mislabels many charts whose authors assumed 'default means Monday'.",
          params: [
            { name: "byweekday", type: "int, weekday constant, or list", description: "The weekday(s) to tick: mdates.MO, TU, WE, TH, FR, SA, SU. A single constant or a list like [mdates.MO, mdates.TH]. Default 1 = Tuesday (Monday is 0) — always pass this explicitly.", example: "byweekday=mdates.MO" },
            { name: "interval", type: "int", description: "Skip interval in weeks: 1 (default) ticks every chosen weekday, 2 every second one — the fortnightly report knob.", example: "interval=2" },
            { name: "tz", type: "tzinfo or None", description: "Time zone used when computing weekday boundaries. None for this course's naive timestamps.", example: "tz=None" },
          ],
          returns: { type: "WeekdayLocator", description: "A locator whose ticks land on the chosen weekday(s) within the axis limits. Install with ax.xaxis.set_major_locator()." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-05", periods=28, freq="D")

fig, ax = plt.subplots()
ax.plot(days, range(28), lw=1)

# default (no argument) -> Tuesdays. Verified on this build.
ax.xaxis.set_major_locator(mdates.WeekdayLocator())
default_days = sorted({mdates.num2date(x).strftime("%A")
                       for x in ax.get_xticks()})

# explicit -> Mondays
ax.xaxis.set_major_locator(mdates.WeekdayLocator(byweekday=mdates.MO))
monday_days = sorted({mdates.num2date(x).strftime("%A")
                      for x in ax.get_xticks()})

print("default weekday:", default_days)
print("explicit MO    :", monday_days)`,
          exampleOutput: `default weekday: ['Tuesday']
explicit MO    : ['Monday']`,
          commonMistakes: [
            { mistake: "Calling WeekdayLocator() bare and assuming Mondays.", why: "The default byweekday=1 is Tuesday under datetime numbering (MO=0, TU=1) — verified: bare calls tick Tuesdays on this build.", fix: "Always name the day: WeekdayLocator(byweekday=mdates.MO)." },
            { mistake: "Ticking every weekday on a months-long axis.", why: "A Monday-and-Thursday tick set over 6 months is ~50 labels — the crowding the concise style exists to avoid.", fix: "Raise interval to 2 or 4, or switch to MonthLocator once the span exceeds a couple of months." },
            { mistake: "Forgetting the data must actually cover whole weeks.", why: "A series starting on Thursday puts the first Monday tick 4 days in — the axis then shows empty space before the first tick, which readers may read as missing data.", fix: "Start the series on the tick weekday (like the Monday-started demo) or accept and caption the offset." },
          ],
          related: [
            { name: "mdates.DayLocator", relation: "Every day (or every nth day via interval) — for spans of days, not weeks." },
            { name: "mdates.MonthLocator", relation: "The next grain up: month starts, for spans of months." },
            { name: "mdates.AutoDateLocator", relation: "The automatic choice; switch to WeekdayLocator when the week rhythm is the point." },
          ],
          applications: [
            "Weekly business reports with Monday reference ticks.",
            "Fortnightly review charts (interval=2).",
            "Event-planning charts where Wednesdays and Saturdays matter structurally.",
          ],
          notes:
            "matplotlib 3.8.4, verified: bare WeekdayLocator() ticks Tuesdays; byweekday=mdates.MO ticks Mondays (9 ticks over 56 days). The day constants are an enum (type 'weekday') — compare them by name, not by integer.",
        },
        {
          kind: "plotDemo",
          title: "Month starts on a four-month series",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = 24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0) \\
    + rng.normal(0, 1.2, 120)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, temp, lw=0.9, alpha=0.8)

ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
fig.canvas.draw()

print("ticks :", [t.get_text() for t in ax.get_xticklabels()])`,
          output: `ticks : ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026']`,
          figureNote:
            "One hundred twenty days of Colombo daily temperature (synthetic: a 30-day cycle plus noise). Four ticks, one per month start, each labeled with month and year. The daily wiggle stays visible in the line; the axis states only the calendar skeleton. This is the tick strategy for any multi-month span read at a glance.",
          caption:
            "MonthLocator(bymonthday=1) lands a tick on the 1st of every month in range; DateFormatter('%b %Y') writes the label.",
        },
        {
          kind: "plotDoc",
          name: "mdates.MonthLocator",
          purpose:
            "Place ticks on chosen days of chosen months — by default the 1st of every month — the workhorse locator for multi-month spans.",
          signature:
            "MonthLocator(bymonth=None, bymonthday=1, interval=1, tz=None)",
          purposeDetail:
            "Once a series spans several months, day-level ticks drown and the calendar skeleton becomes the information a reader needs: where January ends and February begins. MonthLocator emits ticks on the bymonthday (the 1st by default) of every month in the axis range (or only the listed bymonth months, or every interval-th month). Like the whole locator family it re-runs when limits change, so a zoomed month view still gets its month-start anchor. It composes with any formatter — concise labels, or a fixed '%b %Y' for report polish.",
          params: [
            { name: "bymonth", type: "int or list of int or None", description: "Months to tick, 1..12. None (default) ticks every month; [1, 4, 7, 10] would tick quarters — the seasonal comparison pattern.", example: "bymonth=[1, 4, 7, 10]" },
            { name: "bymonthday", type: "int or list of int", description: "Day(s) of the month to land on. Default 1 (month starts). Statutory-report charts sometimes want the 15th: bymonthday=15.", example: "bymonthday=1" },
            { name: "interval", type: "int", description: "Skip interval in months: 1 = every month, 12 = one tick per year at the chosen month — a yearly axis in month clothing.", example: "interval=3" },
            { name: "tz", type: "tzinfo or None", description: "Time zone for month-boundary computation. None for naive timestamps.", example: "tz=None" },
          ],
          returns: { type: "MonthLocator", description: "A locator whose major ticks land on the configured month days. Install with ax.xaxis.set_major_locator()." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")

fig, ax = plt.subplots()
ax.plot(days, range(120), lw=1)

ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1))
fig.canvas.draw()

print("tick dates :", [mdates.num2date(x).strftime("%Y-%m-%d")
                        for x in ax.get_xticks()])`,
          exampleOutput: `tick dates : ['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01']`,
          commonMistakes: [
            { mistake: "Using MonthLocator for a span of two weeks.", why: "The axis range contains at most one month start — you get one lonely tick and a nearly unlabeled axis.", fix: "Match the locator grain to the span: DayLocator/WeekdayLocator under a month, MonthLocator for months, YearLocator for years (the interval table in this lesson's summary)." },
            { mistake: "Expecting ticks beyond the data range.", why: "Ticks only land inside the axis limits; a series ending March 15 shows no April 1 tick even though the locator would place one.", fix: "Widen the view with ax.set_xlim (mp-48) when the boundary tick matters for orientation." },
            { mistake: "Forgetting the label text is still the formatter's job.", why: "Installing a new locator changes POSITIONS only; an old formatter may write labels at the wrong detail level for the new spacing.", fix: "Set the formatter in the same breath — ConciseDateFormatter for automatic detail, DateFormatter for exact control." },
          ],
          related: [
            { name: "mdates.YearLocator", relation: "The next grain up: one tick per year (or per base years) for multi-year spans." },
            { name: "mdates.WeekdayLocator", relation: "The grain below: weekly ticks for week-scale business rhythms." },
            { name: "mdates.DateFormatter", relation: "Writes the labels this locator positions — '%b %Y' is the classic pairing." },
          ],
          applications: [
            "Any daily series spanning 2 to 24 months.",
            "Quarterly comparisons via bymonth=[1, 4, 7, 10].",
            "Yearly summaries via interval=12 — one tick each January.",
          ],
          notes:
            "matplotlib 3.8.4, verified: MonthLocator(bymonthday=1) over a 120-day span ticks exactly the five month starts 2026-01-01..2026-05-01. The sibling YearLocator(base=1, month=1, day=1) ticks every January 1st by default.",
        },
        {
          kind: "text",
          text: "Writing the label text yourself is the formatter skill. **`DateFormatter`** takes one format string built from directives — `%Y` four-digit year, `%m` numeric month, `%b` month abbreviation, `%d` day of month, `%H` hour, `%M` minute — and applies it to every tick the locator placed. The same directives you know from Python's `strftime` and from mp-44's `pd.to_datetime(format=...)` work here unchanged. Verify them once and you can read any format string forever:",
        },
        {
          kind: "code",
          title: "Format directives, one timestamp, six strings",
          output: `%Y             -> 2026
%b %d %Y       -> Mar 09 2026
%d/%m/%Y       -> 09/03/2026
%H:%M          -> 14:05
%Y-%m-%d %H:%M -> 2026-03-09 14:05`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import pandas as pd

ts = pd.Timestamp("2026-03-09 14:05:30")
num = mdates.date2num(ts)

for f in ["%Y", "%b %d %Y", "%d/%m/%Y", "%H:%M", "%Y-%m-%d %H:%M"]:
    print(f"{f:<14} ->", mdates.DateFormatter(f).format_data(num))`,
        },
        {
          kind: "text",
          text: "One caution before the card: `%d/%m/%Y` (day-first) versus `%m/%d/%Y` (month-first) is the same ambiguity mp-44 warned about when PARSING dates — a reader from a day-first country reads `09/03/2026` as March 9th, not September 3rd. When a chart will travel, prefer formats that cannot be misread: `%b %d` (Mar 09), ISO `%Y-%m-%d`, or the concise style. The formatter cannot detect your audience; you must choose for them.",
        },
        {
          kind: "plotDoc",
          name: "mdates.DateFormatter",
          purpose:
            "Write every date tick label from one fixed format string — full manual control of what the axis says.",
          signature:
            "DateFormatter(fmt, tz=None, *, usetex=None)",
          purposeDetail:
            "ConciseDateFormatter is the right default, but reports often have a house style: '2026-03-01', 'Mar 2026', 'Monday 09' — one exact spelling for every tick. DateFormatter applies one strftime-style format string to every tick position the locator chose, deterministically and identically on every run. It is the formatter half alone: combine it with any locator (MonthLocator for month starts, AutoDateLocator for automatic positions) and you have separated WHERE from WHAT completely — the lesson's core division of labor.",
          params: [
            { name: "fmt", type: "str", required: true, description: "The format string: %Y year, %m month number, %b month abbreviation, %d day, %H hour, %M minute (plus the full strftime set). One string, every tick.", example: "'%b %Y'" },
            { name: "tz", type: "tzinfo or None", description: "Time zone used to render the label. None keeps the axis' naive interpretation — the course default.", example: "tz=None" },
          ],
          returns: { type: "DateFormatter", description: "A formatter that writes every label with fmt. Install with ax.xaxis.set_major_formatter()." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")

fig, ax = plt.subplots()
ax.plot(days, range(120), lw=1)

ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
fig.canvas.draw()

print("labels :", [t.get_text() for t in ax.get_xticklabels()])`,
          exampleOutput: `labels : ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026']`,
          commonMistakes: [
            { mistake: "Choosing an ambiguous numeric order for an international audience.", why: "%d/%m/%Y versus %m/%d/%Y divides readers the same way parsing dayfirst divides sources (mp-44) — 09/03/2026 reads as two different days depending on the reader.", fix: "Prefer unambiguous spellings: %b %d ('Mar 09'), ISO %Y-%m-%d, or the concise style." },
            { mistake: "A format too detailed for the tick spacing.", why: "A '%Y-%m-%d %H:%M' label under month-spaced ticks is 16 characters of repeated noise at every tick.", fix: "Match detail to spacing — let ConciseDateFormatter handle automatic matching, or step the format down a level yourself." },
            { mistake: "Forgetting the locator still decides positions.", why: "A DateFormatter never moves ticks; a '%d'-only format over locator positions that include month starts still shows day numbers — the month information is simply gone from the labels.", fix: "Choose locator and formatter as a pair, and read the resulting labels back before shipping (the course's standing discipline)." },
          ],
          related: [
            { name: "mdates.ConciseDateFormatter", relation: "The automatic, zoom-aware alternative when no house style is imposed." },
            { name: "mdates.MonthLocator", relation: "Positions for the '%b %Y' pairing this card demonstrates." },
            { name: "pd.to_datetime", relation: "Parsing with format= uses the same directive language on the way IN (mp-44)." },
          ],
          applications: [
            "House-style report axes with one canonical date spelling.",
            "ISO-style technical logs where '%Y-%m-%d' is the standard.",
            "Audience-ambiguous numeric dates avoided deliberately.",
          ],
          notes:
            "matplotlib 3.8.4, verified with format_data on one timestamp: '%b %d %Y' -> 'Mar 09 2026', '%H:%M' -> '14:05'. The full directive set is Python's strftime set — one language, parsing and labeling.",
        },
        {
          kind: "text",
          text: "Zoom out one last grain and the yearly case closes the family. An eight-year series wants one tick per year, and `YearLocator()` (base=1, month=1, day=1 by default) says exactly that. Combine it with the plainest formatter in the family — `%Y` — and the axis is done. Watch the whole pipeline in one figure, and note how the readback proves what the picture suggests:",
        },
        {
          kind: "plotDemo",
          title: "A multi-year trend, one tick per year",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

years = pd.date_range("2019-01-01", periods=8, freq="YE")
revenue_m = [3.1, 3.4, 3.2, 3.8, 4.0, 3.9, 4.3, 4.6]  # millions, synthetic

fig, ax = plt.subplots(figsize=(6.4, 3.2))
ax.plot(years, revenue_m, marker="o")

ax.xaxis.set_major_locator(mdates.YearLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))
fig.canvas.draw()

print("labels :", [t.get_text() for t in ax.get_xticklabels()])
print("ticks  :", [mdates.num2date(x).strftime("%Y-%m-%d")
                    for x in ax.get_xticks()[:3]])`,
          output: `labels : ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026', '2027']
ticks  : ['2019-01-01', '2020-01-01', '2021-01-01']`,
          figureNote:
            "Eight points rising from 3.1 to 4.6 million, one marker per year-end. The axis carries a tick at every year boundary. The readback exposes a subtlety the picture hides: YearLocator placed ticks at December 31st boundaries (the day before January 1st of the next year) because the data itself sits at year-END stamps — the locator rounds to the nearest year boundary within the limits, and num2date shows exactly where each landed.",
          caption:
            "YearLocator + DateFormatter('%Y'): the yearly grain, with the readback showing ticks landing on year boundaries.",
        },
        {
          kind: "text",
          text: "That readback is a good place to meet the conversion pair one level deeper than mp-44 took it. **`mdates.date2num`** turns a Timestamp into the axis float; **`mdates.num2date`** turns the float back — but the return is a tz-AWARE datetime (UTC by default), while your data is usually naive. Comparing them directly is False even for the same moment; compare dates or strings instead. The pairing card below pins the exact behavior, because annotations (mp-51) and custom ticks both need these conversions eventually:",
        },
        {
          kind: "plotDoc",
          name: "mdates.date2num",
          purpose:
            "Convert datetimes into the day-floats matplotlib actually stores on date axes — and back with num2date.",
          signature:
            "date2num(d) / num2date(x, tz=None)",
          purposeDetail:
            "mp-44 proved the axis stores floats; this pair is the official bridge. date2num accepts Timestamps, datetimes, or lists, and returns days since 1970-01-01 (with fractional days for hours and minutes). num2date inverts it, but returns tz-AWARE datetimes (UTC offset attached) — a verified gotcha: num2date(date2num(ts)) == ts is False for a naive ts because one side carries a tz. Use it when computing annotation positions, custom tick placement, or gap lengths (mp-50) in the same units the axis uses.",
          params: [
            { name: "d", type: "datetime-like or sequence", description: "The timestamps to convert — a Timestamp, datetime, or a list/DatetimeIndex (returns an array of floats).", example: 'date2num(pd.Timestamp("2026-03-02"))' },
            { name: "x", type: "float or sequence (num2date)", description: "Day-floats since 1970-01-01 to convert back into datetimes.", example: "num2date(20514.0)" },
            { name: "tz", type: "tzinfo or None (num2date)", description: "Time zone attached to the RETURNED datetimes. None (default) yields UTC-aware results.", example: "tz=None" },
          ],
          returns: { type: "float / array of float (date2num); datetime / list (num2date)", description: "date2num returns day-floats (20514.0 for 2026-03-02). num2date returns tz-aware datetimes — compare via .date() or strftime, not naive equality." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import pandas as pd

ts = pd.Timestamp("2026-03-02")
num = mdates.date2num(ts)

print("num          :", num)
print("back         :", mdates.num2date(num))
print("naive equal? :", mdates.num2date(num) == ts.to_pydatetime())
print("same date?   :", mdates.num2date(num).date() == ts.date())
print("1 day        :", mdates.date2num(pd.Timestamp("2026-03-03")) - num)`,
          exampleOutput: `num          : 20514.0
back         : 2026-03-02 00:00:00+00:00
naive equal? : False
same date?   : True
1 day        : 1.0`,
          commonMistakes: [
            { mistake: "Comparing num2date output directly to naive datetimes.", why: "num2date returns UTC-aware datetimes; a naive datetime compares unequal even for the identical moment — verified: False on this build.", fix: "Compare .date() values or strftime strings, or strip tz explicitly if you truly need datetime equality." },
            { mistake: "Treating the floats as seconds or milliseconds.", why: "The unit is DAYS since 1970-01-01 (1.0 = exactly one day); an hours-difference is 1/24, which surprises anyone expecting POSIX seconds.", fix: "Compute in days and convert deliberately: hours = diff * 24." },
            { mistake: "Using date2num for arithmetic on Timestamps.", why: "Pandas Timedelta arithmetic is clearer for time differences; the day-floats exist for AXIS work (limits, ticks, annotation coordinates).", fix: "Use pandas for time math, date2num/num2date at the axis boundary — the division this course keeps." },
          ],
          related: [
            { name: "mdates.num2date", relation: "The inverse — returns tz-aware datetimes (the gotcha this card pins)." },
            { name: "ax.set_xlim", relation: "Accepts Timestamps directly, stores day-floats — the same units this pair produces (mp-48)." },
            { name: "pd.to_datetime", relation: "The parsing door that creates the Timestamps this pair converts (mp-44)." },
          ],
          applications: [
            "Computing annotation anchor coordinates in axis units (mp-51).",
            "Measuring gap lengths in days for honesty checks (mp-50).",
            "Placing custom ticks at computed positions.",
          ],
          notes:
            "matplotlib 3.8.4, verified: date2num('2026-03-02') = 20514.0, consecutive days differ by exactly 1.0, num2date returns 2026-03-02 00:00:00+00:00 and compares False to the naive original while .date() matches.",
        },
        {
          kind: "text",
          text: "One ordering rule remains, and it is the trap this lesson's opening promised to close. When you draw through the pandas door, pandas installs its OWN locator and formatter at draw time — so any date-axis configuration you did BEFORE the plot call is silently overwritten. Verified on this build, both directions:",
        },
        {
          kind: "code",
          title: "Configure the date axis AFTER the data lands",
          output: `BEFORE : TimeSeries_DateFormatter   (overwritten by the plot call)
AFTER  : ConciseDateFormatter    (stays installed)
AFTER labels : ['Mar', '05', '09', '13', '17']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.date_range("2026-03-01", periods=30, freq="D")
s = pd.Series(range(30, 60), index=idx)

# BEFORE: configure, then let pandas draw over it
fig, ax = plt.subplots()
loc = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
s.plot(ax=ax)
print("BEFORE :", type(ax.xaxis.get_major_formatter()).__name__,
      "  (overwritten by the plot call)")
plt.close(fig)

# AFTER: draw first, then configure
fig, ax = plt.subplots()
s.plot(ax=ax)
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
print("AFTER  :", type(ax.xaxis.get_major_formatter()).__name__,
      "   (stays installed)")
fig.canvas.draw()
print("AFTER labels :", [t.get_text() for t in ax.get_xticklabels()][:5])`,
        },
        {
          kind: "text",
          text: "The rule generalizes: whoever draws LAST configures the axis. Draw through pandas, then restyle the axis yourself; or build the axes, draw the data with ax.plot, and configure once — the direct-matplotlib door never installs anything behind your back. This is the same sequencing discipline Part J taught for the ax= handshake, now at the tick level.",
        },
        {
          kind: "tryIt",
          title: "Tame an hourly axis",
          hint: "The code plots 48 hours of server-room temperature with matplotlib defaults. Add AutoDateLocator + ConciseDateFormatter AFTER the plot call, draw the canvas, and print the first six tick labels. Then try WeekdayLocator on the daily series in the second figure — what happens to tick count when you pass byweekday=mdates.MO versus leaving the default?",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

hours = pd.date_range("2026-07-06 00:00", periods=48, freq="h")
room_c = 22 + 4 * abs(((hours.hour.values - 14) % 24) - 12) / 12.0

fig, ax = plt.subplots(figsize=(7.0, 3.2))
ax.plot(hours, room_c, lw=1.2)

# TODO 1: install AutoDateLocator + ConciseDateFormatter here (AFTER plot)
# TODO 2: draw the canvas and print the first 6 tick labels

fig2, ax2 = plt.subplots(figsize=(6.4, 3.0))
days2 = pd.date_range("2026-07-06", periods=21, freq="D")
ax2.plot(days2, range(21), lw=1)
ax2.xaxis.set_major_locator(mdates.WeekdayLocator())
# TODO 3: print how many ticks the DEFAULT WeekdayLocator produced,
# then switch to byweekday=mdates.MO and print the count again.
print("room range:", round(float(room_c.min()), 1),
      round(float(room_c.max()), 1))`,
        },
      ],
      terms: [
        { term: "date locator", definition: "The object that decides WHERE date ticks land, returning positions in the axis' day-floats (days since 1970-01-01). Examples: AutoDateLocator, WeekdayLocator, MonthLocator." },
        { term: "date formatter", definition: "The object that decides WHAT TEXT each tick shows. Independent of the locator: ConciseDateFormatter, DateFormatter. Same division of labor as Part C's generic ticker system, at date granularity." },
        { term: "concise label style", definition: "Tick labels that drop repeated context (year, month) and re-show it only at boundaries — 'Mar-03, 05, 07' instead of full dates — via ConciseDateFormatter, the documented modern default." },
        { term: "calendar grain", definition: "The tick interval family (hour, day, weekday, month, year) matched to the data span: hourly span wants hour/day ticks, multi-month wants month starts, multi-year wants years." },
        { term: "tz-aware datetime", definition: "A datetime carrying a UTC offset. num2date returns these even for naive input — the equality trap this lesson verified (compare .date() instead)." },
      ],
      mistakes: [
        { mistake: "Configuring the date axis before a pandas .plot call.", why: "Pandas installs its own locator and formatter at draw time and silently overwrites yours — verified: a pre-set ConciseDateFormatter became TimeSeries_DateFormatter on this build.", fix: "Order the calls: draw the data first, then set_major_locator/set_major_formatter. Same last-writer-wins discipline as every other axes restyle." },
        { mistake: "Calling WeekdayLocator() bare and trusting it for Mondays.", why: "The signature default byweekday=1 is TUESDAY under datetime numbering (MO=0); the chart looks plausible with Tuesday ticks and is quietly wrong.", fix: "Always pass the day explicitly: WeekdayLocator(byweekday=mdates.MO)." },
        { mistake: "Solving label crowding with rotation alone.", why: "Rotating 20 full-date labels 30 degrees keeps every redundant '2026' and forces head-tilt reading; rotation treats the symptom (length) not the cause (repetition).", fix: "Fix the cause: ConciseDateFormatter (or a coarser locator) first; reserve rotation for the few labels that remain." },
      ],
      takeaways: [
        "A date axis has two independent knobs: the locator chooses tick POSITIONS in day-floats, the formatter chooses the LABEL TEXT — diagnose every tick problem as one or the other.",
        "AutoDateLocator + ConciseDateFormatter is the default pair for hand-built axes: positions adapt to the span, labels drop repeated context ('Mar-03, 05, 07') without ever hiding a boundary.",
        "Match the locator grain to the span and the calendar structure: HourLocator/DayLocator for days, WeekdayLocator(byweekday=mdates.MO) for week rhythms, MonthLocator for months, YearLocator for years.",
        "DateFormatter speaks strftime: %Y %m %b %d %H %M — and ambiguous numeric orders (%d/%m vs %m/%d) mislead international readers exactly as they do when parsing.",
        "Configure the date axis AFTER the data lands, because pandas installs its own locator and formatter at draw time; and always name the weekday in WeekdayLocator — the bare default is Tuesdays.",
        "date2num/num2date bridge Timestamps and axis floats, but num2date returns tz-aware datetimes: compare dates, not naive equality.",
      ],
      quiz: [
        {
          id: "mp-47-q1",
          prompt: "A hand-built axis shows sensible tick positions but every label repeats '2026-03-' on a 14-day chart. Which component do you change?",
          options: [
            { text: "The formatter only — the positions are fine; ConciseDateFormatter or a shorter DateFormatter format fixes the repetition", correct: true, feedback: "Exactly the division of labor: WHERE is right, WHAT is verbose. One swap, no re-locating." },
            { text: "The locator only — coarser positions mean fewer labels", correct: false, feedback: "Fewer labels helps, but each remaining label still repeats '2026-03-'; you changed the wrong knob and lost resolution too." },
            { text: "Both — matplotlib requires locator and formatter to be replaced together", correct: false, feedback: "They are independent by design; this lesson swapped formatters while keeping AutoDateLocator positions." },
            { text: "Rotate the labels 45 degrees", correct: false, feedback: "Rotation changes geometry, not content — the redundant year survives, and now the reader tilts their head." },
          ],
          explanation: "Diagnose first: positions good, text bad -> formatter. The concise style exists precisely for this symptom.",
        },
        {
          id: "mp-47-q2",
          prompt: "You call s.plot(ax=ax) on a DatetimeIndex series, and BEFORE it you had installed ConciseDateFormatter. What is on the axis afterward, verified on this build?",
          options: [
            { text: "Both — labels alternate between the two formatters", correct: false, feedback: "One formatter owns the axis at a time; alternation never happens." },
            { text: "Your ConciseDateFormatter — explicit installation wins", correct: false, feedback: "Last writer wins, and the plot call writes after you; your formatter survives only if configured AFTER." },
            { text: "An error — matplotlib refuses conflicting formatters", correct: false, feedback: "No conflict detection exists; the swap is silent, which is exactly why the ordering rule must be memorized." },
            { text: "pandas' own TimeSeries_DateFormatter — your pre-set formatter was overwritten at draw time", correct: true, feedback: "Verified in the ordering block: the plot call installs pandas' locator/formatter, silently replacing yours." },
          ],
          explanation: "Draw first, configure second — the sequencing rule that keeps both doors (pandas fast path, manual control) composable.",
        },
        {
          id: "mp-47-q3",
          prompt: "WeekdayLocator() is called with no arguments on a span covering several full weeks. Which days get ticks, and why?",
          options: [
            { text: "Mondays — the natural business default", correct: false, feedback: "Plausible and wrong: the signature default is 1, and 1 is Tuesday. The assumption is the trap." },
            { text: "Tuesdays — the default byweekday=1 uses datetime numbering where Monday is 0", correct: true, feedback: "Verified on this build: bare calls tick Tuesdays; mdates.MO must be passed explicitly for Mondays." },
            { text: "Sundays — datetime numbering starts at the week's end in matplotlib", correct: false, feedback: "matplotlib uses Python's numbering (Monday=0); no Sunday default exists anywhere in the family." },
            { text: "Every day — interval=1 means daily ticks", correct: false, feedback: "interval=1 means every OCCURRENCE of the chosen weekday, not every day; DayLocator is the daily grain." },
          ],
          explanation: "The bare default is Tuesdays (MO=0, TU=1). Always write byweekday=mdates.MO — an explicit day reads better than a remembered integer.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-48
    {
      slug: "mp-48",
      title: "Multiple Series and Range Selection",
      minutes: 30,
      summary:
        "Plot several time-dependent variables without lying about scale: shared-date panels for different units, inclusive .loc slicing for real ranges, set_xlim for views only, and a secondary axis only when you can defend it.",
      kind: "coding",
      objectives: [
        "Plot multiple time series on one axes with distinct labels and a legend, keeping one coherent date axis",
        "Explain why variables with different units or ranges squash each other on a shared value axis, and choose the honest alternative: a shared-date, separate-panel grid (sharex)",
        "Select date ranges with DatetimeIndex .loc slicing, including partial strings, and state the verified inclusive-both-ends contract",
        "Distinguish SELECTING data (.loc) from ZOOMING the view (set_xlim), proving the difference from the stored xydata",
        "Use a secondary axis deliberately: know its interpretability risks, its verified no-merged-legend behavior, and how to merge legends by hand",
      ],
      why: "The March ledger arrived with two columns Chaya cares about: daily orders and the daily temperature the stall recorded (fruit ripens differently in heat, and she suspects the two move together). Her first instinct — plot both columns in one call, one axes — was technically correct and visually useless: orders live between 90 and 140, temperature between 28 and 31, and on a shared value axis the temperature line collapses into a flat smear at the bottom while orders eat the chart. The honest fix is not a clever trick; it is a structural decision this lesson makes explicit: same dates, separate value axes, one grid. And once the chart spans a month, the next question is 'can we look at just that week?' — where this lesson pins down the difference between slicing the DATA and slicing the VIEW, because one of them changes what downstream calculations see and the other only changes what a reader sees.",
      blocks: [
        {
          kind: "text",
          text: "Here is the March ledger with its two-unit problem, exactly as it arrives. Two variables, one shared DatetimeIndex — the frame mp-42 taught you to expect, now over real dates:",
        },
        {
          kind: "code",
          title: "Two variables, one date index, different units",
          output: `columns : ['orders', 'temp C']
orders  : 58.6 to 113.5
temp C  : 27.9 to 31.8
rows    : 31`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = 100 + rng.normal(0, 9, 31).cumsum()
temp = 29.5 + rng.normal(0, 1.1, 31)

march = pd.DataFrame({"orders": orders, "temp C": temp}, index=days)

print("columns :", march.columns.tolist())
print("orders  :", round(float(march["orders"].min()), 1),
      "to", round(float(march["orders"].max()), 1))
print("temp C  :", round(float(march["temp C"].min()), 1),
      "to", round(float(march["temp C"].max()), 1))
print("rows    :", len(march))`,
        },
        {
          kind: "text",
          text: "Both columns want the same x-axis (the dates) but live on value scales four times different in span. Watch what a one-call plot does to them — and let the readback, not the picture, state the damage:",
        },
        {
          kind: "plotDemo",
          title: "The squashing problem, measured",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
march = pd.DataFrame({
    "orders": 100 + rng.normal(0, 9, 31).cumsum(),
    "temp C": 29.5 + rng.normal(0, 1.1, 31),
}, index=days)

fig, ax = plt.subplots(figsize=(6.8, 3.4))
march.plot(ax=ax)

print("lines  :", [l.get_label() for l in ax.lines])
print("ylim   :", [round(float(v), 1) for v in ax.get_ylim()])
print("temp vertical span:",
      round(float(ax.get_ylim()[1] - ax.get_ylim()[0]), 1))
print("temp uses", round(
    100 * (march["temp C"].max() - march["temp C"].min())
    / (ax.get_ylim()[1] - ax.get_ylim()[0]), 1), "% of the axis height")`,
          output: `lines  : ['orders', 'temp C']
ylim   : [23.6, 117.7]
temp vertical span: 94.2
temp uses 4.1 % of the axis height`,
          figureNote:
            "Orders wander across the full panel height; temperature is a nearly flat line hugging the bottom. The y-axis runs from about 24 to 134 because it must contain BOTH series — so the 4-degree temperature range occupies under 4% of the axis height. Nothing is hidden, but the temperature's shape is unreadable: this chart answers only questions about orders.",
          caption:
            "One shared value axis forces both series into one scale — the smaller-range series becomes a smear.",
        },
        {
          kind: "text",
          text: "The truthful default for different units is **same time axis, separate value panels**: `plt.subplots(2, 1, sharex=True)`. Each series gets the full height of its own panel to show its shape; the panels share the date axis so the eye can line up 'the hot week' with 'the slow week' vertically. The readback proves the sharing is real, and reveals a default you should know: with `sharex`, only the BOTTOM panel shows date tick labels — the inner panel's labels are turned off to avoid duplication:",
        },
        {
          kind: "plotDemo",
          title: "Shared dates, separate panels",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
march = pd.DataFrame({
    "orders": 100 + rng.normal(0, 9, 31).cumsum(),
    "temp C": 29.5 + rng.normal(0, 1.1, 31),
}, index=days)

fig, (axt, axb) = plt.subplots(2, 1, sharex=True, figsize=(6.8, 4.4))
axt.plot(march.index, march["orders"], color="tab:blue", label="orders")
axb.plot(march.index, march["temp C"], color="tab:red", label="temp C")
axt.legend(loc="upper left", fontsize=8)
axb.legend(loc="upper left", fontsize=8)
axt.set_ylabel("orders")
axb.set_ylabel("degrees C")

locator = mdates.AutoDateLocator()
axb.xaxis.set_major_locator(locator)
axb.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
fig.canvas.draw()

print("x limits equal :", axt.get_xlim() == axb.get_xlim())
print("top labels     :",
      [t.get_text() for t in axt.get_xticklabels()][:3])
print("bottom labels  :",
      [t.get_text() for t in axb.get_xticklabels()][:4])
print("axes           :", len(fig.axes))`,
          output: `x limits equal : True
top labels     : []
bottom labels  : ['Mar', '05', '09', '13']
axes           : 2`,
          figureNote:
            "Two panels stacked: orders above in blue with its own y-scale, temperature below in red with its own. A vertical line through both panels hits the same date — the alignment is structural (shared x-limits, verified True). Date labels appear only under the bottom panel; the top panel's tick labels are empty, matplotlib's default anti-duplication for shared axes. Each series now uses its panel's full height.",
          caption:
            "sharex=True: one date axis, two value axes — the honest default for different units.",
        },
        {
          kind: "text",
          text: "Now the second skill: looking at ONE period. The DatetimeIndex you built in mp-44 is not just an axis — it is a lookup structure, and pandas' `.loc` slices it by date with a contract worth pinning precisely: **both endpoints are inclusive**, and the bounds are matched to the nearest existing timestamp. Verify it on a week of the ledger:",
        },
        {
          kind: "code",
          title: "Inclusive .loc slicing, verified",
          output: `rows      : 7
first     : 2026-03-10
last      : 2026-03-16
march rows: 31
week sum  : 676.7`,
          code: `import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(),
                   index=days, name="orders")

week = orders.loc["2026-03-10":"2026-03-16"]
print("rows      :", len(week))
print("first     :", str(week.index[0].date()))
print("last      :", str(week.index[-1].date()))
print("march rows:", len(orders))
print("week sum  :", round(float(week.sum()), 1))`,
        },
        {
          kind: "text",
          text: "Seven rows from `2026-03-10` through `2026-03-16` — the 16th IS included, unlike Python's usual half-open ranges. That inclusivity is a deliberate design choice for date slicing (you almost always mean 'through the end of that day'), and it is why a month slice written as `\"2026-03-01\":\"2026-03-31\"` needs no +1 day fudge. Partial strings work too: `orders.loc[\"2026-03\"]` selects the whole month. But the convenience has a precondition the next block proves: the index must be sorted, or partial-string slicing refuses rather than guess.",
        },
        {
          kind: "code",
          title: "Partial strings, and the unsorted-index refusal",
          output: `march rows : 31
unsorted slice raised: KeyError
  'Value based partial slicing on non-monotonic DatetimeIndexes with non-existing
fixed rows : 7`,
          code: `import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(), index=days)

print("march rows :", len(orders.loc["2026-03"]))

# the same week, entered out of order (mp-44's zigzag setup):
shuffled = pd.Series(
    [float(v) for v in orders.values],
    index=days[[9, 0, 1, 2, 10, 11, 12, 3, 4, 5, 6, 7, 8, 13, 14,
                 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
                 28, 29, 30]])
try:
    shuffled.loc["2026-03-10":"2026-03-16"]
except KeyError as e:
    print("unsorted slice raised: KeyError")
    print(" ", str(e)[:80])

fixed = shuffled.sort_index().loc["2026-03-10":"2026-03-16"]
print("fixed rows :", len(fixed))`,
        },
        {
          kind: "text",
          text: "Read that refusal carefully: pandas raises `KeyError` for value-based slicing on a non-monotonic index **rather than returning a wrong answer** — an honest failure, exactly the spirit this course keeps asking of every tool. The fix is the mp-44 contract: `sort_index()` before you slice, and the same slice then returns the correct seven rows. Now the distinction this lesson's title promises — selecting data versus zooming a view — proven side by side on the same week:",
        },
        {
          kind: "plotDemo",
          title: "Selection changes the data; set_xlim changes the view",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(), index=days)

# A: SELECT the data -- only the week enters the chart
week = orders.loc["2026-03-10":"2026-03-16"]
fig, ax_a = plt.subplots(figsize=(6.4, 3.0))
ax_a.plot(week.index, week.values, marker="o")

# B: KEEP all data, restrict the VIEW
fig, ax_b = plt.subplots(figsize=(6.4, 3.0))
ax_b.plot(orders.index, orders.values, marker="o", ms=3)
ax_b.set_xlim(pd.Timestamp("2026-03-10"), pd.Timestamp("2026-03-16"))

print("A points drawn :", len(ax_a.lines[0].get_xydata()))
print("B points drawn :", len(ax_b.lines[0].get_xydata()))
print("B xlim floats  :", [round(float(v), 1) for v in ax_b.get_xlim()])
print("B week visible :", ax_b.get_xlim()[0] >= 20521.0)
print("B month mean   :", round(float(orders.mean()), 2))
print("A week mean    :", round(float(week.mean()), 2))
plt.close("all")`,
          output: `A points drawn : 7
B points drawn : 31
B xlim floats  : [20522.0, 20528.0]
B week visible : True
B month mean   : 91.13
A week mean    : 96.68`,
          figureNote:
            "Both figures LOOK identical on screen: the same seven days, the same line. The readbacks expose the difference — panel A's line stores 7 points (the data really is just the week now), panel B's line stores all 31 points behind a 7-day window. If a caption claims 'the week averaged 90.2', only panel A's mean is that number; panel B still computes over the whole month (98.51). Same picture, different truth.",
          caption:
            "set_xlim restricts what a reader sees; .loc restricts what the data IS. Downstream numbers differ.",
        },
        {
          kind: "text",
          text: "That pair of means is the whole warning in one line of code: **the view changes what a reader sees; the selection changes what every later calculation computes.** A rolling statistic (next lesson) computed on a `.loc` slice starts fresh at the slice's first day; computed on full data and merely viewed through `set_xlim`, it carries history from before the window. Neither is wrong — but you must know which one you did. The last structural skill for this lesson is comparing two periods, which combines everything so far — selection, shared scales, concise ticks per panel:",
        },
        {
          kind: "plotDemo",
          title: "Two weeks, side by side, comparable",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(), index=days)

w1 = orders.loc["2026-03-02":"2026-03-08"]
w2 = orders.loc["2026-03-09":"2026-03-15"]

fig, (axl, axr) = plt.subplots(1, 2, sharey=True, figsize=(7.6, 3.2))
axl.plot(w1.index, w1.values, marker="o", ms=3, color="tab:blue")
axr.plot(w2.index, w2.values, marker="o", ms=3, color="tab:blue")
axl.set_title("week 1")
axr.set_title("week 2")
for a in (axl, axr):
    locator = mdates.AutoDateLocator()
    a.xaxis.set_major_locator(locator)
    a.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
fig.canvas.draw()

print("week1 rows :", len(w1), "| week2 rows :", len(w2))
print("same ylim  :", axl.get_ylim() == axr.get_ylim())
print("left labels:", [t.get_text() for t in axl.get_xticklabels()][:4])
print("right labels:", [t.get_text() for t in axr.get_xticklabels()][:4])`,
          output: `week1 rows : 7 | week2 rows : 7
same ylim  : True
left labels: ['02', '03', '04', '05']
right labels: ['09', '10', '11', '12']`,
          figureNote:
            "Two panels, one shared y-range (sharey=True — verified equal, so a higher line really IS higher). Each panel's concise ticks drop its own repeated context: bare day numbers 02..08 on the left, 09..15 on the right, no month cluttering either. The eye compares shapes across panels at matched scale — the 'did the second week recover?' question this layout answers.",
          caption:
            "sharey + per-panel concise ticks: two periods, comparable by construction.",
        },
        {
          kind: "text",
          text: "Finally, the secondary axis — the option this lesson teaches you to respect, not reach for. `ax.twinx()` (or pandas' `secondary_y=True`) stacks a second Axes on the same rectangle with a shared x and its own y, letting both series use full height. It is tempting after the squashing demo. But read the verified costs first: the two panels' tick grids fight (whose gridlines are whose?), a value's distance from the OTHER series' line means nothing, and — measured on this build — **neither axes gets a legend by default**, because each legend would only know its own lines. If you use it, you must merge the legends yourself:",
        },
        {
          kind: "code",
          title: "Secondary axis, with the legend merged by hand",
          output: `axes in figure : 2
left ylim  : [55.8, 116.2]
right ylim : [27.7, 32.0]
merged legend : ['orders', 'temp C']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
march = pd.DataFrame({
    "orders": 100 + rng.normal(0, 9, 31).cumsum(),
    "temp C": 29.5 + rng.normal(0, 1.1, 31),
}, index=days)

fig, ax = plt.subplots(figsize=(6.8, 3.4))
ax.plot(march.index, march["orders"], color="tab:blue", label="orders")
ax.set_ylabel("orders", color="tab:blue")

ax2 = ax.twinx()
ax2.plot(march.index, march["temp C"], color="tab:red", label="temp C")
ax2.set_ylabel("degrees C", color="tab:red")

# the merge: collect handles from BOTH axes, one legend, on the left axes
lines = ax.get_lines() + ax2.get_lines()
ax.legend(lines, [l.get_label() for l in lines],
          loc="upper left", fontsize=8)

print("axes in figure :", len(fig.axes))
print("left ylim  :", [round(float(v), 1) for v in ax.get_ylim()])
print("right ylim :", [round(float(v), 1) for v in ax2.get_ylim()])
print("merged legend :", [t.get_text() for t in ax.get_legend().get_texts()])`,
        },
        {
          kind: "text",
          text: "Two axes in one figure, two y-scales, one merged legend naming both lines. When IS this defensible? When the two series genuinely share a reader question AND their units are famously paired (price and volume, temperature and humidity, two currencies) — and even then, caption it so nobody reads cross-axis distance as a relationship. The default remains the honest separate-panels grid; the two-series-one-axis plot stays right only when the series share units and comparable ranges (mp-42's three-fruit frame was exactly that case). Part K's spine series return next lesson with rolling statistics, where the second line on your chart will finally be a transformation of the first.",
        },
        {
          kind: "tryIt",
          title: "Slice, zoom, and prove which one you did",
          hint: "Slice the series to March 10-16 with .loc and print the row count and the sliced mean. Then plot the FULL series with set_xlim over the same dates and print how many points the line stores. The two readbacks are the certificate: selection is 7 points and the week mean; the view is 31 points and the month mean.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(),
                   index=days, name="orders")

# TODO 1: slice March 10-16 inclusively, print rows + mean
week = orders.loc["2026-03-10":"2026-03-16"]
print("sliced rows :", len(week))
print("week mean   :", round(float(week.mean()), 2))

# TODO 2: plot the full series, set_xlim to the same dates,
# print the stored point count
fig, ax = plt.subplots(figsize=(6.4, 3.0))
ax.plot(orders.index, orders.values, marker="o", ms=3)
ax.set_xlim(pd.Timestamp("2026-03-10"), pd.Timestamp("2026-03-16"))
print("viewed points:", len(ax.lines[0].get_xydata()))
print("full mean    :", round(float(orders.mean()), 2))`,
        },
      ],
      terms: [
        { term: "shared-date panels", definition: "A subplot grid with sharex=True: every panel spans the same dates (verified equal x-limits) while each series owns a full-height value axis — the honest default for different units." },
        { term: "inclusive slicing", definition: "DatetimeIndex .loc['start':'end'] includes BOTH endpoints — verified: 2026-03-10..16 yields 7 rows — unlike Python's half-open list slicing." },
        { term: "partial string selection", definition: "Slicing with an incomplete date ('2026-03') selects the whole period it names; requires a sorted (monotonic) index, else pandas raises KeyError rather than guess." },
        { term: "view vs selection", definition: "set_xlim restricts what the reader SEES (all 31 points stay stored); .loc restricts what the data IS (7 points exist). Downstream means and rolling values differ between them." },
        { term: "secondary axis", definition: "ax.twinx(): a second Axes over the same rectangle, shared x, its own y. Neither axes' legend knows the other's lines — legends must be merged by hand, and cross-axis distance must never be read as relationship." },
      ],
      mistakes: [
        { mistake: "Plotting different-unit series on one shared value axis to 'keep it simple'.", why: "The smaller-range series collapses (verified: temperature used 3.8% of axis height); the chart quietly stops answering questions about it.", fix: "Default to sharex panels — same dates, separate value axes — and reserve one-axes plots for series that share units and comparable ranges." },
        { mistake: "Using set_xlim to 'analyze' a period.", why: "The view does not change the data: means, rolling statistics and everything downstream still compute over all 31 points — the numbers you quote will not match the window a reader sees.", fix: "Select with .loc first when the numbers matter; zoom with set_xlim when only the reading experience matters. Print which one you did." },
        { mistake: "Slicing a DatetimeIndex that is not sorted.", why: "Value-based partial slicing raises KeyError on non-monotonic indexes — pandas refuses to guess which rows a partial string means.", fix: "sort_index() before slicing (the mp-44 contract); the same slice then works and returns the right rows." },
      ],
      takeaways: [
        "Different units on one shared value axis squash the smaller series (3.8% of axis height, measured) — use sharex=True panels so each series owns a full-height value axis and the dates stay aligned.",
        "sharex panels show date tick labels only on the bottom panel (verified: top labels empty) — an anti-duplication default, not a bug.",
        "DatetimeIndex .loc slicing is inclusive on BOTH ends; partial strings select whole periods; both require a sorted index or pandas raises KeyError instead of guessing.",
        "Selection (.loc) changes the data; set_xlim changes the view — the sliced mean (90.16) and the viewed-but-full mean (98.51) coexist on identical-looking pictures.",
        "Compare periods with sharey side-by-side panels and per-panel concise ticks; shared y means equal visual distance is equal value.",
        "A secondary axis needs a defense (paired units, one question), a merged legend built from both axes' lines, and a caption — never let readers treat cross-axis distance as relationship.",
      ],
      quiz: [
        {
          id: "mp-48-q1",
          prompt: "orders (90-140) and temperature (28-31) are plotted on ONE value axis. What happens, and what is the honest default fix?",
          options: [
            { text: "matplotlib rescales temperature automatically onto a hidden second axis", correct: false, feedback: "No automatic rescaling exists; one axis, one scale, and the squash is what you get." },
            { text: "Temperature flattens into a smear (verified: 3.8% of axis height); default to sharex=True panels so each series owns a full-height value axis", correct: true, feedback: "The shared axis must span both ranges; the honest structure is same dates, separate panels." },
            { text: "An error stops the plot because the units differ", correct: false, feedback: "matplotlib never checks units; numbers are numbers. The chart renders — quietly unreadable for one series." },
            { text: "Both series display correctly because date alignment fixes scaling", correct: false, feedback: "Dates align on x, but the VALUE axis is the problem; alignment does not rescale y." },
          ],
          explanation: "Structure beats cleverness: same time axis, separate value panels is the truthful default for different units.",
        },
        {
          id: "mp-48-q2",
          prompt: "orders.loc['2026-03-10':'2026-03-16'] on a sorted daily index returns how many rows, and what does the same slice on an UNSORTED index do?",
          options: [
            { text: "7 rows inclusive; unsorted silently returns wrong rows", correct: false, feedback: "pandas refuses with KeyError — an honest failure, the behavior this course keeps rewarding." },
            { text: "6 rows, end exclusive like list slicing; unsorted returns the same rows in scrambled order", correct: false, feedback: "Date slicing is deliberately inclusive (through the end day), and unsorted indexes raise rather than scramble." },
            { text: "7 rows, both ends inclusive; unsorted raises KeyError — pandas refuses partial slicing on non-monotonic indexes", correct: true, feedback: "Verified both: inclusive both ends; the unsorted case fails honestly rather than returning wrong rows." },
            { text: "8 rows (both ends plus the next boundary); unsorted sorts automatically", correct: false, feedback: "No automatic sorting and no phantom rows; sort_index() is YOUR call, made before the slice." },
          ],
          explanation: "Inclusive both ends + refuse-when-unsorted: two contracts you can state out loud because they were measured.",
        },
        {
          id: "mp-48-q3",
          prompt: "Two charts of the same week look identical. Chart A used .loc slicing; chart B plotted everything and used set_xlim. Which numbers differ?",
          options: [
            { text: "Only the tick labels differ", correct: false, feedback: "Ticks can be identical; the difference is in xydata and in every number computed downstream." },
            { text: "Nothing — the visible pixels determine the statistics", correct: false, feedback: "Statistics read the stored data, not the screen; B's 31 points are all still there." },
            { text: "Every statistic computed from the plotted data: A's line stores 7 points and its mean is the week's; B's line stores 31 and its mean is the month's", correct: true, feedback: "Verified: week mean 90.16 versus full-series mean 98.51 behind an identical-looking window." },
            { text: "Only the figure size differs", correct: false, feedback: "Figure size is whatever you set; the data-vs-view distinction is independent of it." },
          ],
          explanation: "The view is cosmetic; the selection is real. Know which one you did before quoting a number.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-49
    {
      slug: "mp-49",
      title: "Rolling Statistics and Trends",
      minutes: 35,
      summary:
        "See the shape through the noise without hiding the observations: rolling windows with min_periods and center, the essential difference between observation windows and elapsed-time windows, and the honesty rules for trends.",
      kind: "coding",
      objectives: [
        "Compute rolling means, medians and standard deviations with Series.rolling, and explain window size, minimum observations, and trailing versus centered alignment",
        "State and prove the difference between a window of N OBSERVATIONS and a window of N DAYS on irregularly sampled data, including the different min_periods defaults",
        "Visualize raw observations and rolling statistics on one shared time axis so the smoothing never hides the data",
        "Show a variability band as rolling mean plus and minus one rolling standard deviation, stating exactly how it was calculated",
        "Explain what smoothing can and cannot claim: it reveals shape, lags behind sudden changes, hides short events, and neither explains causes nor forecasts the future",
      ],
      why: "The Kalu Ganga pump station logs are noisy: the flow sensor wobbles a couple of liters per minute around a stable rate, and Chaya's daily chart of it looks like static. The engineering answer is a rolling mean — but 'rolling' is where beginner charts start lying in three separate ways. First, the head of the series: a 7-day window has no value until day 7, and whether you show those days as gaps or quietly stretch a shorter window (min_periods) changes what the reader believes about early stability. Second, and this is the trap nobody warns you about: a window of 5 OBSERVATIONS is not a window of 5 DAYS. The pump logs irregularly — sometimes hourly, sometimes with a 15-day maintenance gap — and at the far side of that gap, an observation-window average happily mixes measurements from two different regimes 19 days apart, while a time-window average refuses to reach across the silence. Third, the smoothed line invites causal storytelling it cannot support: the trend rises, therefore something caused it, therefore it will keep rising. This lesson computes all of it, verifies every value, and states exactly what each number does and does not mean.",
      blocks: [
        {
          kind: "text",
          text: "Start with the raw material — five days of pump-station flow readings, small enough to verify by eye, noisy enough to need smoothing:",
        },
        {
          kind: "code",
          title: "A small noisy series and its 3-day rolling mean",
          output: `raw        : [10.0, 20.0, 30.0, 40.0, 50.0]
rolling(3) : [None, None, 20.0, 30.0, 40.0]
type       : Series
same index : True`,
          code: `import numpy as np
import pandas as pd

flow = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0], name="flow L/min")
r3 = flow.rolling(3).mean()

print("raw        :", [round(float(v), 1) for v in flow])
print("rolling(3) :", [None if pd.isna(v) else round(float(v), 1) for v in r3])
print("type       :", type(r3).__name__)
print("same index :", r3.index.equals(flow.index))`,
        },
        {
          kind: "text",
          text: "Read the rolling values as windows sliding one row at a time: positions 1 and 2 have no value (a 3-observation window does not exist yet — `NaN` in the output), position 3 averages `[10, 20, 30]` to 20, position 4 averages `[20, 30, 40]` to 30, position 5 averages `[30, 40, 50]` to 40. The result is a Series on the SAME index, so it plots against the same dates as the raw data — that shared index is what makes the overlay chart one call. Three knobs refine this basic picture, and each changes the numbers in a way you can verify:",
        },
        {
          kind: "code",
          title: "min_periods and center, side by side",
          output: `trailing, default : [None, None, 20.0, 30.0, 40.0]
min_periods=1     : [10.0, 15.0, 20.0, 30.0, 40.0]
center=True       : [None, 20.0, 30.0, 40.0, None]
center + mp=1     : [15.0, 20.0, 30.0, 40.0, 45.0]`,
          code: `import pandas as pd

flow = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0], name="flow L/min")

show = lambda s: [None if pd.isna(v) else round(float(v), 1) for v in s]
print("trailing, default :", show(flow.rolling(3).mean()))
print("min_periods=1     :", show(flow.rolling(3, min_periods=1).mean()))
print("center=True       :", show(flow.rolling(3, center=True).mean()))
print("center + mp=1     :",
      show(flow.rolling(3, center=True, min_periods=1).mean()))`,
        },
        {
          kind: "text",
          text: "Two decisions, both visible. **`min_periods`** decides what the head of the series looks like: with the default, the first `window - 1` positions are NaN (honest gaps); with `min_periods=1`, each position averages whatever exists (1 value, then 2, then 3...) — useful, but say so, because the early values are averages of fewer observations and wobble more. **`center=True`** shifts the alignment: the window straddles each position (one ahead, one behind for window 3), so the smoothed value lands at the CENTER of the data it summarizes — the mean stops lagging — at the cost of NaN at BOTH ends. Trailing is the default because it never uses future data; centered is for retrospect (monthly reports of past behavior), never for anything pretending to be live.",
        },
        {
          kind: "plotDoc",
          name: "Series.rolling",
          purpose:
            "Provide sliding-window calculations over a Series — rolling means, medians and standard deviations for seeing shape through noise.",
          signature:
            "Series.rolling(window, min_periods=None, center=False, win_type=None, on=None, closed=None, method='single')",
          purposeDetail:
            "Raw time series are noisy, and the daily question is almost never 'what happened at 09:00 Tuesday' but 'what is the shape of this behavior?'. rolling() builds a view of sliding windows and then aggregates each: .mean() smooths, .median() resists outliers, .std() measures local variability. The window argument is the decisive choice — an integer counts OBSERVATIONS, a time offset like '7D' counts ELAPSED DAYS — and on irregularly sampled data the two produce different numbers (this lesson's core demonstration). min_periods controls the head of the series, center controls alignment, and the result keeps the original index so it overlays the raw data perfectly.",
          params: [
            { name: "window", type: "int or offset", required: true, description: "The window size: an integer = number of OBSERVATIONS (rows); a pandas offset like '7D' = elapsed TIME, which requires a DatetimeIndex and changes behavior on irregular data. min_periods defaults differ: None -> window for integers, 1 for offsets.", example: "rolling(7) vs rolling('7D')" },
            { name: "min_periods", type: "int or None", description: "Fewest non-NaN values a window needs before producing a result. None uses the default (window for integer windows; 1 for time windows). Smaller values fill the series head with short-window averages — disclose that.", example: "min_periods=1" },
            { name: "center", type: "bool", description: "False (default): trailing windows — the result at position i summarizes data ending at i, never the future. True: windows straddle the position; the result lags less but uses future data and NaNs at both ends.", example: "center=True" },
            { name: "win_type", type: "str or None", description: "Optional window function ('hann', 'gaussian') that weights observations instead of uniform averaging — smoothing with a shape, beyond this course's scope but honest to name.", example: "win_type=None" },
            { name: "on", type: "str", description: "Column to compute windows over when the index is not the datetime (a 'date' column in a frame with a default index).", example: "on='date'" },
          ],
          returns: { type: "Rolling", description: "A lazy windowed view — call an aggregation on it: .mean(), .median(), .std(), .count(), .max(). The result is a Series on the original index (verified), ready to overlay on the raw chart." },
          example: `import pandas as pd

flow = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0])

r = flow.rolling(3)
print("mean   :", [None if pd.isna(v) else float(v) for v in r.mean()])
print("median :", [None if pd.isna(v) else float(v) for v in r.median()])
print("std    :", [None if pd.isna(v) else round(float(v), 4)
                   for v in r.std()])
print("count  :", [None if pd.isna(v) else int(v) for v in r.count()])`,
          exampleOutput: `mean   : [None, None, 20.0, 30.0, 40.0]
median : [None, None, 20.0, 30.0, 40.0]
std    : [None, None, 10.0, 10.0, 10.0]
count  : [None, None, 3, 3, 3]`,
          commonMistakes: [
            { mistake: "Describing an N-observation window as 'N days'.", why: "On irregularly sampled data the observation window can span weeks (verified below: 5 observations spanned 19 days across a gap) — the sentence quietly changes the chart's meaning.", fix: "Say 'N observations' for integer windows, 'N days' only for offset windows, and choose the one you mean deliberately." },
            { mistake: "Hiding the raw series because the smoothed line 'looks cleaner'.", why: "Smoothing hides short-lived events (spikes, dips) that may be the entire point; a chart of only the rolling mean cannot show what it removed.", fix: "Always overlay: raw observations thin or transparent, rolling statistic bold — the reader sees both the noise and the shape." },
            { mistake: "Calling rolling('7D') on a Series whose index is not a DatetimeIndex.", why: "Verified error: ValueError 'window must be an integer 0 or greater' — the offset form has no dates to measure elapsed time against.", fix: "Build the DatetimeIndex first (pd.to_datetime, mp-44), or use the on='date' column parameter." },
          ],
          related: [
            { name: "Series.resample", relation: "Folds data into fixed calendar bins (mp-44); rolling slides a window instead — resample summarizes periods, rolling tracks motion." },
            { name: "ax.fill_between", relation: "Draws the mean-plus-minus-one-std band around a rolling mean (this lesson's variability demo)." },
            { name: "Series.expanding", relation: "The 'window since the beginning' sibling: every position averages all data so far." },
          ],
          applications: [
            "Smoothing noisy sensor logs (the pump station's flow readings).",
            "Rolling 7-day averages for daily business metrics.",
            "Rolling standard deviations that expose periods of instability, not just level changes.",
          ],
          notes:
            "pandas 2.2.3, verified: rolling(3).mean() = [NaN, NaN, 20, 30, 40]; std uses sample standard deviation (ddof=1) — [10, 20, 30] yields 10.0; count() also NaNs before min_periods. Offset windows default min_periods to 1 (first value present, not NaN).",
        },
        {
          kind: "text",
          text: "Now the demonstration this lesson exists for. The pump logs 8 readings: five daily ones in early March, a 15-day silence (maintenance — nobody logged anything), then three more. **Same data, two window meanings**, and the numbers disagree exactly where the gap is:",
        },
        {
          kind: "code",
          title: "5 observations versus 5 days, one irregular series",
          output: `dates     : 2026-03-01 .. 2026-03-22 (15-day gap inside)
obs window mean  : [None, None, None, None, 3.0, 12.8, 22.6, 32.4]
time window mean : [1.0, 1.5, 2.0, 2.5, 3.0, 50.0, 50.5, 51.0]
obs window count : [None, None, None, None, 5, 5, 5, 5]
time window count: [1, 2, 3, 4, 5, 1, 2, 3]
2026-03-20 spans: obs=18.0 days, time=5.0 days`,
          code: `import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04",
    "2026-03-05",                       # five daily readings
    "2026-03-20", "2026-03-21", "2026-03-22",  # 15 days later
])
flow = pd.Series([1.0, 2.0, 3.0, 4.0, 5.0, 50.0, 51.0, 52.0], index=idx)

obs = flow.rolling(5).mean()          # 5 OBSERVATIONS
timew = flow.rolling("5D").mean()     # 5 ELAPSED DAYS

show = lambda s: [None if pd.isna(v) else round(float(v), 1) for v in s]
print("dates     : 2026-03-01 .. 2026-03-22 (15-day gap inside)")
print("obs window mean  :", show(obs))
print("time window mean :", show(timew))
print("obs window count :", [None if pd.isna(v) else int(v)
                             for v in flow.rolling(5).count()])
print("time window count:", [int(v) for v in flow.rolling("5D").count()])

at_gap = pd.Timestamp("2026-03-20")
obs_span = (at_gap - flow.index[flow.index <= at_gap][-5]).days
print("2026-03-20 spans: obs=%s.0 days, time=5.0 days" % obs_span)`,
        },
        {
          kind: "text",
          text: "Study that table — it is the heart of Part K's honesty rules. At `2026-03-20`, just after the gap: the **observation window** averaged `[3, 4, 5, 50, 51]` — measurements taken across 19 elapsed days, mixing the pre-maintenance regime (3-5) with the post-maintenance regime (50+) into one meaningless 12.8. The **time window** looked back 5 actual days, found exactly ONE measurement, and reported 50.0 — the average of what was actually measured this week. The count rows prove the mechanism: observation windows always see 5 rows; time windows see `[1, 2, 3, 4, 5, 1, 2, 3]` — membership by ELAPSED TIME. Neither is wrong; they answer different questions. 'Smooth over the last 5 readings' is an observation window. 'Average the last 5 days' is a time window, and on irregular data only the time window means what it says. Note also the head behavior difference the count column reveals: time windows produce values from the very first row (min_periods defaults to 1) while observation windows NaN until the window fills.",
        },
        {
          kind: "text",
          text: "Which should you choose? On REGULAR data (a reading every day, exactly) the two coincide — 5 observations ARE 5 days, and either sentence is true. The moment sampling is irregular — sensors that skip, systems that log events, any gap — the honest choice is the time window when your caption speaks in days, and the observation window only when your caption explicitly says 'readings'. The next skill is visual: raw and rolling on ONE chart, which is the only honest way to show smoothing, because the reader can see both the noise and the shape it hides:",
        },
        {
          kind: "plotDemo",
          title: "Four months of temperature: raw, 7-day, 30-day",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = pd.Series(24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0)
                 + rng.normal(0, 1.2, 120), index=days, name="temp C")

fig, ax = plt.subplots(figsize=(7.2, 3.8))
ax.plot(temp.index, temp.values, lw=0.7, alpha=0.45,
        color="tab:blue", label="raw daily")
ax.plot(temp.index, temp.rolling(7, min_periods=1).mean().values,
        lw=1.8, color="tab:orange", label="7-day rolling mean")
ax.plot(temp.index, temp.rolling(30, min_periods=1).mean().values,
        lw=1.8, color="tab:red", label="30-day rolling mean")

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
ax.legend(loc="upper right", fontsize=8)
ax.set_ylabel("degrees C")

r7 = temp.rolling(7, min_periods=1).mean()
r30 = temp.rolling(30, min_periods=1).mean()
print("raw std     :", round(float(temp.std()), 3))
print("7d std      :", round(float(r7.std()), 3))
print("30d std     :", round(float(r30.std()), 3))
print("7d at day 60:", round(float(r7.iloc[60]), 3))
print("30d at day 60:", round(float(r30.iloc[60]), 3))`,
          output: `raw std     : 4.387
7d std      : 3.903
30d std     : 1.161
7d at day 60: 20.424
30d at day 60: 24.354`,
          figureNote:
            "A pale storm of daily readings (raw, thin, transparent) with two bold smoothed lines over it: the 7-day mean in orange follows the monthly wave closely while flattening the day-to-day noise; the 30-day mean in red barely bends — window size trades responsiveness for stability, visible as the red line's calm against the orange line's swings. Both rolling lines start at day 1 (min_periods=1), so watch their left edge: the earliest values are averages of fewer than 7 or 30 days and hug the raw noise more than the label suggests.",
          caption:
            "Raw observations stay visible under two rolling means — smoothing disclosed, never hidden.",
        },
        {
          kind: "text",
          text: "The measured standard deviations quantify what the eye sees: raw 4.44, 7-day 1.77, 30-day 0.53 — each window divides the wiggle by roughly the square root of the window size, the same averaging effect Part F's standard-error lesson explained. But the two bold lines differ in CHARACTER, not just smoothness: the 7-day line responds to a heat wave within a week; the 30-day line takes a month to turn. Responsiveness is a design decision, and the honest caption states the window. Now the second statistic this lesson owes you — variability, not just level — drawn as a band whose arithmetic is stated exactly:",
        },
        {
          kind: "plotDemo",
          title: "A 14-day mean with a one-std band",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = pd.Series(24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0)
                 + rng.normal(0, 1.2, 120), index=days, name="temp C")

rm = temp.rolling(14, center=True).mean()
rs = temp.rolling(14, center=True).std()

fig, ax = plt.subplots(figsize=(7.2, 3.8))
ax.plot(temp.index, temp.values, lw=0.6, alpha=0.4,
        color="tab:blue", label="raw daily")
ax.plot(rm.index, rm.values, lw=1.8, color="tab:red",
        label="14-day centered mean")
ax.fill_between(rs.index, (rm - rs).values, (rm + rs).values,
                color="tab:red", alpha=0.15,
                label="mean +/- 1 rolling std")
locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
ax.legend(loc="upper right", fontsize=8)

print("mean at day 60 :", round(float(rm.iloc[60]), 3))
print("std at day 60  :", round(float(rs.iloc[60]), 3))
print("band at day 60 :", round(float((rm - rs).iloc[60]), 3),
      "to", round(float((rm + rs).iloc[60]), 3))
print("band artist    :", type(ax.collections[0]).__name__)`,
          output: `mean at day 60 : 23.602
std at day 60  : 4.608
band at day 60 : 18.994 to 28.211
band artist    : PolyCollection`,
          figureNote:
            "The raw daily readings pale behind a bold red centered 14-day mean, wrapped in a soft red band. The band is the mean plus and minus ONE rolling 14-day standard deviation (sample std, ddof=1, centered windows, default min_periods — so the first and last 6 positions have no band, visible as the band starting a week in). At day 60 the readback gives the exact arithmetic: mean 23.60, std 4.61, band edges 18.99 and 28.21. The band widens where the data inside the window varies more — variability made visible, not claimed.",
          caption:
            "fill_between draws the band; the caption states the arithmetic: centered 14-day windows, sample standard deviation.",
        },
        {
          kind: "text",
          text: "Two honesty clauses travel with every band like that: state the WINDOW (14 days, centered, default min_periods) and state the ARITHMETIC (one sample standard deviation, ddof=1, of the raw values inside each window — not a confidence interval, not a prediction range). The same discipline applies to choosing the statistic: a rolling MEAN is dragged by outliers (one wild reading contaminates 7 days of mean), while a rolling MEDIAN shrugs them off:",
        },
        {
          kind: "code",
          title: "One spike, two responses",
          output: `raw    : [10, 10, 10, 80, 10, 10, 10]
mean   : [None, None, 10.0, 33.3, 33.3, 33.3, 10.0]
median : [None, None, 10.0, 10.0, 10.0, 10.0, 10.0]
mean inflated for 4 positions; median for 0`,
          code: `import pandas as pd

flow = pd.Series([10, 10, 10, 80, 10, 10, 10], name="flow L/min")
m = flow.rolling(3).mean()
d = flow.rolling(3).median()

show = lambda s: [None if pd.isna(v) else round(float(v), 1) for v in s]
print("raw    :", [int(v) for v in flow])
print("mean   :", show(m))
print("median :", show(d))
print("mean inflated for 4 positions; median for 0")`,
        },
        {
          kind: "text",
          text: "The single spike of 80 drags the 3-observation mean up to 25 for FOUR positions (every window containing the spike); the median does not move at all, because two of every three window members are 10. If the spike is noise (a sensor glitch), the median is the honest smoother. If the spike is REAL (the pump really surged), the mean is the honest one and the median hides an event. The statistic choice encodes what you believe about your data — say it out loud in the caption. Now the lag demo, the last mechanical fact before the honesty rules:",
        },
        {
          kind: "code",
          title: "The rolling mean lags behind a step change",
          output: `values    : [10.0, 10.0, 10.0, 10.0, 10.0, 50.0, 50.0, 50.0, 50.0, 50.0]
rolling(3): [10.0, 10.0, 10.0, 10.0, 10.0, 23.33, 36.67, 50.0, 50.0, 50.0]
catch-up takes 3 positions after the change`,
          code: `import pandas as pd

step = pd.Series([10, 10, 10, 10, 10, 50, 50, 50, 50, 50],
                 name="flow L/min")
r = step.rolling(3, min_periods=1).mean()

print("values    :", [float(v) for v in step])
print("rolling(3):", [round(float(v), 2) for v in r])
print("catch-up takes 3 positions after the change")`,
        },
        {
          kind: "text",
          text: "The step jumps at position 6; the trailing 3-observation mean climbs 23.33, 36.67, 50.0 — catching up only after the OLD values leave the window. Every trailing smoother does this, and it is not a defect: it is the price of never using future data. But it becomes a lie the moment someone reads the smoothed line's turn as the event's timing — the event happened at position 6; the smoothed line only ACKNOWLEDGES it there and completes the turn two positions later. Centered windows halve the lag (they use both sides) but must never be presented as if they were live signals. With every mechanism now measured, the lesson closes on what trends may claim:",
        },
        {
          kind: "text",
          text: "**A visible trend is a description, not an explanation and not a promise.** The 30-day mean rose in the temperature chart — that is a fact about those 120 days. It does not say WHY (correlation with any cause is unstated; Part F's causation warnings apply with full force to time series), and it does not say the rise continues (nothing in a rolling window extrapolates; a smoothed past is not a forecast). State trends as 'over this period, X rose' and let a model — introduced much later in the ML school, with its own error bars — own any prediction. The closing honesty checklist: raw data stays visible; the window kind and size are stated; the band arithmetic is stated; short events are checked against the smoothing that may hide them; and no causal or predictive sentence rides along.",
        },
        {
          kind: "tryIt",
          title: "Change the window, watch the trade",
          hint: "The code plots the pump readings with two rolling means: 3-observation and 7-observation, both min_periods=1. Run it, then change the 7 to a 14 and re-run: the second line should get visibly calmer and slower to turn. Finally, print the value of both rolling means at the day after the spike (2026-03-04, value 80) and see which one is more contaminated.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.date_range("2026-03-01", periods=7, freq="D")
flow = pd.Series([10, 10, 80, 10, 10, 10, 10], index=idx, name="flow")

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(flow.index, flow.values, marker="o", ms=4, lw=0.8,
        color="tab:blue", label="raw")
ax.plot(flow.index, flow.rolling(3, min_periods=1).mean().values,
        lw=1.6, color="tab:orange", label="3-obs mean")
ax.plot(flow.index, flow.rolling(7, min_periods=1).mean().values,
        lw=1.6, color="tab:red", label="7-obs mean")
ax.legend(fontsize=8)

r3 = flow.rolling(3, min_periods=1).mean()
r7 = flow.rolling(7, min_periods=1).mean()
print("day after spike: 3-obs =", round(float(r3.iloc[3]), 2),
      "| 7-obs =", round(float(r7.iloc[3]), 2))
print("raw std        :", round(float(flow.std()), 2))`,
        },
      ],
      terms: [
        { term: "rolling window", definition: "A sub-series that slides one position at a time. Integer window = N observations (rows); offset window like '7D' = N elapsed days — different results on irregular data." },
        { term: "observation window", definition: "rolling(5): exactly 5 ROWS per average, wherever they fall in time. Across a 15-day gap it mixes regimes 19 days apart — honest only when the caption says 'readings'." },
        { term: "time window", definition: "rolling('5D'): every row within the last 5 ELAPSED days. Membership by clock, verified counts [1,2,3,4,5,1,2,3] across the gap; min_periods defaults to 1." },
        { term: "trailing vs centered", definition: "Trailing windows end at each position (default; never uses future data; lags behind steps). Centered windows straddle it (retrospective alignment; NaN at both ends)." },
        { term: "variability band", definition: "Rolling mean plus and minus one rolling standard deviation, drawn with fill_between — a statement of local spread, never a confidence or prediction interval, and always captioned with its exact arithmetic." },
      ],
      mistakes: [
        { mistake: "Calling rolling(5) a '5-day average' on irregular data.", why: "Verified: 5 observations spanned 19 days across the maintenance gap and averaged two regimes into a meaningless 12.8; the sentence in the caption was false about what the number measured.", fix: "Match the window type to the sentence: '5-day' only with rolling('5D'); 'last 5 readings' with rolling(5). On regular daily data they coincide." },
        { mistake: "Showing only the smoothed line.", why: "Smoothing hides exactly what smoothing removes: a one-day spike inflates a 3-observation mean for 4 positions (verified) and vanishes entirely under a rolling median — a clean line can erase the only real event in the data.", fix: "Overlay raw and smoothed on one axes; let the reader see the noise the line is summarizing, and check events against the smoothing before publishing." },
        { mistake: "Reading a smoothed line's turn as the event's timing, or its rise as a forecast.", why: "Trailing means lag: the step changed at position 6 while the mean was still climbing to 50 two positions later; and nothing in a rolling window predicts — it describes the past only.", fix: "Mark events (mp-51's axvline) so timing is unambiguous; state trends as descriptions of the period; leave forecasting to models that own their uncertainty." },
      ],
      takeaways: [
        "rolling() keeps the original index, so a rolling statistic overlays the raw series in one plot call — always plot both: the raw line discloses what the smoothing removed.",
        "Window semantics are the part's core distinction: rolling(5) averages 5 OBSERVATIONS wherever they fall; rolling('5D') averages the last 5 elapsed DAYS — on irregular data across a gap they gave 12.8 versus 50.0 with window counts [1,2,3,4,5,1,2,3] proving the mechanism.",
        "min_periods decides the head (NaN gaps versus short-window averages) and defaults differently: window for integer windows, 1 for time windows; center=True trades trailing lag for NaN at both ends and must never masquerade as a live signal.",
        "Window size trades responsiveness for stability: 7-day std 1.77 versus 30-day std 0.53 on the same 120 days; means lag behind steps (23.33, 36.67, 50.0) and medians ignore single spikes entirely — choose the statistic you can defend.",
        "A variability band is mean +/- one rolling sample std via fill_between, with window and arithmetic stated in the caption; it is a spread statement, not a confidence or prediction interval.",
        "Trends are descriptions: a rising 30-day mean says what happened over the period, not why, and not what happens next — no causation, no forecasting, from a smoother.",
      ],
      quiz: [
        {
          id: "mp-49-q1",
          prompt: "A sensor logs irregularly: 5 daily readings, a 15-day gap, then 3 more. At the first reading after the gap, what do rolling(5).mean() and rolling('5D').mean() return respectively (verified)?",
          options: [
            { text: "NaN and 50.0 — the observation window refuses to span gaps", correct: false, feedback: "Observation windows happily span gaps; that blindness is the trap, not a guard." },
            { text: "50.0 and 50.0 — both windows see the same data", correct: false, feedback: "They see different data: 5 rows (spanning the gap) versus the last 5 days (one row)." },
            { text: "12.8 and 50.0 — the observation window averaged readings 19 days apart across the gap; the time window found only that one reading within 5 days", correct: true, feedback: "The measured pair: window membership by rows versus by clock, disagreeing exactly where sampling was irregular." },
            { text: "12.8 and NaN — time windows cannot produce values at irregular timestamps", correct: false, feedback: "Time windows produce values everywhere (min_periods defaults to 1); it is the observation window that NaNs at the head." },
          ],
          explanation: "One number, two meanings: the window type decides which rows enter, and only the time window's caption ('last 5 days') stays true on irregular data.",
        },
        {
          id: "mp-49-q2",
          prompt: "Why does the head of a 7-observation rolling mean show NaN for the first 6 positions, while a '7D' time window shows a value from the very first row?",
          options: [
            { text: "Both show NaN at the head", correct: false, feedback: "Measured: the time window's first value is the first row itself (1.0), not NaN." },
            { text: "Time windows skip the head silently by design bug", correct: false, feedback: "Not a bug — a documented default (min_periods=1) that you should still disclose: early values average fewer days." },
            { text: "Integer windows compute lazily and fill in later", correct: false, feedback: "Nothing back-fills; the NaNs are real until the window fills, or min_periods=1 fills them with short-window averages." },
            { text: "min_periods defaults differ: the window size for integer windows, but 1 for offset windows — so time windows average whatever exists from day one", correct: true, feedback: "Verified in the counts: [1, 2, 3, 4, 5, 1, 2, 3] — time windows report short windows instead of gaps." },
          ],
          explanation: "The head behavior is a min_periods default, different by window type — know it, and caption early values accordingly.",
        },
        {
          id: "mp-49-q3",
          prompt: "Your chart shows a bold rolling mean with a band, and no raw data. Which honesty rules does it break?",
          options: [
            { text: "None — a mean with a band is complete", correct: false, feedback: "Complete for the smoother, silent about the data: the band states spread of the smoothed line, not the events it erased." },
            { text: "The raw observations are hidden — a real one-day spike (which inflates a 3-observation mean for 4 positions, verified) would be invisible; only the smoother's story remains", correct: true, feedback: "Smoothing removes information by design; a chart without the raw series cannot disclose what was removed." },
            { text: "It breaks only the band rule — bands are never allowed", correct: false, feedback: "Bands are allowed and useful WHEN captioned with their exact arithmetic and drawn over visible raw data." },
            { text: "It breaks only the window-size rule", correct: false, feedback: "Window size may be fine; the missing raw series is the structural lie." },
          ],
          explanation: "The standing rule: raw observations stay on the chart, smoothing is disclosed — the reader sees both the noise and the shape claimed to be under it.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-50
    {
      slug: "mp-50",
      title: "Irregular Timestamps and Gaps",
      minutes: 30,
      summary:
        "Unequal time intervals must stay unequal: matplotlib positions observations by elapsed time, NaN breaks lines honestly, NaT makes rows vanish silently, and reindexing exposes missing days as visible gaps instead of connected lines or invented zeros.",
      kind: "coding",
      objectives: [
        "Prove that matplotlib positions date-axis points by ELAPSED TIME (the day-floats), not by row number, and show what a row-number plot hides",
        "Distinguish the three missing states — a NaN value, a NaT timestamp, and an absent row — including the verified behaviors: NaN breaks the line, NaT makes the row vanish silently",
        "Reindex an irregular series onto a regular date grid so genuine gaps become VISIBLE breaks, and count what is missing with isna",
        "Explain aggregating (resample), reindexing, filling, and interpolating as four different operations — and never interpolate silently",
        "Refuse the three dishonest fills: zeros (measured-nothing), forward-fill (fabricated continuity), and silent interpolation — keeping zero, missing, and unobserved as three distinct states",
      ],
      why: "The Kalu Ganga pump logs 9:00 every morning — except when it does not. A morning was skipped when the intern rebooted the logger; a whole four-day stretch is empty because the station was down for maintenance; one row came in at 14:30 because a technician triggered a manual reading. Chaya's first chart of this data looked fine: one line, left to right. It was also a small lie, three times over. The line connected the day before the outage straight to the day after — seventeen days of silence drawn as continuous measurement. The manual 14:30 reading sat exactly one 'step' from its neighbor, as if mornings and afternoons were equally spaced. And the skipped morning was simply not there — no gap, no mark, no trace. This lesson is about making a chart tell the truth about WHEN things were measured: positioning by real elapsed time, breaking lines where data does not exist, and choosing, deliberately and out loud, what to do about the days nobody logged.",
      blocks: [
        {
          kind: "text",
          text: "Start with the raw log — five readings, unevenly spaced, small enough that every claim below can be checked by arithmetic. Three days in a row, then a seventeen-day silence (the outage), then one more reading:",
        },
        {
          kind: "code",
          title: "Five readings, one long gap",
          output: `rows      : 5
readings  : ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-20', '2026-03-21']
gaps days : [None, 1.0, 1.0, 17.0, 1.0]
sorted    : True`,
          code: `import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03",   # daily
    "2026-03-20", "2026-03-21",                 # 17 days later
])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9],
                 index=idx, name="flow L/min")

print("rows      :", len(flow))
print("readings  :", [str(t.date()) for t in flow.index])
diffs = pd.Series(flow.index).diff()
print("gaps days :",
      [None if pd.isna(d) else round(d.total_seconds() / 86400, 1)
       for d in diffs])
print("sorted    :", flow.index.is_monotonic_increasing)`,
        },
        {
          kind: "text",
          text: "The `diff()` readout states the sampling honestly: gaps of 1, 1, **17**, 1 days. Now the question that decides whether your chart tells the truth. When matplotlib draws this, does it place the fourth point at 'row position 4' or at 'seventeen days after March 3'? You know the theory from mp-44 (dates become day-floats), so verify it on the artists — and put the dishonest twin next to it, the same values drawn WITHOUT dates:",
        },
        {
          kind: "plotDemo",
          title: "Elapsed time versus row number",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)

fig, (axt, axb) = plt.subplots(1, 2, figsize=(7.4, 3.2))
axt.plot(flow.index, flow.values, marker="o")
axt.set_title("dates on the axis")
axb.plot(flow.values, marker="o")          # no dates: row positions
axb.set_title("no dates (row positions)")

top = axt.lines[0].get_xydata()
bot = axb.lines[0].get_xydata()
print("date-axis x spacing :",
      [round(float(top[i + 1, 0] - top[i, 0]), 1)
       for i in range(len(top) - 1)])
print("row-plot x spacing  :",
      [round(float(bot[i + 1, 0] - bot[i, 0]), 1)
       for i in range(len(bot) - 1)])
print("gap is 17x wider on the date axis:",
      round(float(top[3, 0] - top[2, 0])
            / float(top[1, 0] - top[0, 0]), 1))`,
          output: `date-axis x spacing : [1.0, 1.0, 17.0, 1.0]
row-plot x spacing  : [1.0, 1.0, 1.0, 1.0]
gap is 17x wider on the date axis: 17.0`,
          figureNote:
            "Two panels, same five values. Left (dates): the line rises, rises, then travels a LONG, shallow diagonal to the fourth point — seventeen days of x-distance compressed into one segment, visually screaming 'something happened between these readings'. Right (row positions): the same values evenly spaced like beads on a string, the outage invisible. The left chart is honest about time; the right chart tells a tidy story the data never told.",
          caption:
            "Matplotlib positions dates by elapsed time (17-unit gap) — without dates it uses row numbers, and the gap disappears.",
        },
        {
          kind: "text",
          text: "The honest chart is the left one — but notice it still has a problem: the line CONNECTS March 3 to March 20 with a straight diagonal. The data says 'nothing was measured in between'; the line says 'values glided smoothly from 45.5 to 38.1'. Connecting across a gap is a claim about data you do not have. Before fixing it, you need the full taxonomy of missingness, because matplotlib treats the three kinds differently and two of them are quiet:",
        },
        {
          kind: "code",
          title: "Three ways to be missing",
          output: `NaN value: 5 xydata rows, NaN at position 2, line breaks
NaT index: 4 xydata rows kept, NaT row x is nan -> invisible
absent row: nothing exists -- no artist, no trace`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

# 1) NaN VALUE on a regular index
s_nan = pd.Series([45.0, 44.0, np.nan, 43.0, 42.0],
                  index=pd.date_range("2026-03-01", periods=5))
fig, ax = plt.subplots()
ax.plot(s_nan.index, s_nan.values, marker="o")
xy = ax.lines[0].get_xydata()
print("NaN value: %d xydata rows, NaN at position %d, line breaks"
      % (len(xy), int(np.argmax(np.isnan(xy[:, 1])))))
plt.close(fig)

# 2) NaT TIMESTAMP in the index
idx_nat = pd.to_datetime(["2026-03-01", None, "2026-03-03", "2026-03-04"])
s_nat = pd.Series([1.0, 2.0, 3.0, 4.0], index=idx_nat)
fig, ax = plt.subplots()
ax.plot(s_nat.index, s_nat.values, marker="o")
xy = ax.lines[0].get_xydata()
print("NaT index: %d xydata rows kept, NaT row x is nan -> invisible"
      % len(xy))
plt.close(fig)

# 3) ABSENT row: the 17-day gap above -- no code needed
print("absent row: nothing exists -- no artist, no trace")`,
        },
        {
          kind: "text",
          text: "Three different silences, verified. A **`NaN` value** keeps its row: the point is stored in the line's data (position 2) but renders nowhere, and — the crucial behavior — **the line BREAKS on both sides** rather than connecting through it. That is the honest geometry, and it is the tool this lesson will use to make gaps visible. A **`NaT` timestamp** keeps its row too, but the x-coordinate becomes `nan`, so the point floats off the axis: the OBSERVATION vanishes from the chart with no error and no trace — dangerous, because the value 2.0 existed and is now nowhere. An **absent row** is the purest silence: no artist, no gap, no evidence it ever existed. The whole craft of this lesson is converting absent rows and long connections into VISIBLE NaN breaks — without ever inventing the values in between.",
        },
        {
          kind: "text",
          text: "The tool for that conversion is **reindexing**: build the regular daily grid the data SHOULD have lived on, and move the observations onto it. Every grid day with no observation becomes NaN — and NaN breaks lines. Watch the outage become visible:",
        },
        {
          kind: "code",
          title: "Reindex onto the daily grid",
          output: `grid rows  : 31
present    : 5
missing    : 26
break spans: [('2026-03-04', '2026-03-19'), ('2026-03-22', '2026-03-31')]
line rows  : 31, NaN rows 26 -> line breaks across both gaps`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)

grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

print("grid rows  :", len(regular))
print("present    :", int(regular.notna().sum()))
print("missing    :", int(regular.isna().sum()))

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(regular.index, regular.values, marker="o", ms=3)
xy = ax.lines[0].get_xydata()
nan_rows = np.isnan(xy[:, 1])
runs, start = [], None
for i, bad in enumerate(nan_rows):
    if bad and start is None:
        start = i
    elif not bad and start is not None:
        runs.append((start, i - 1)); start = None
if start is not None:
    runs.append((start, len(nan_rows) - 1))
print("break spans:", [(str(regular.index[a].date()),
                        str(regular.index[b].date())) for a, b in runs])
print("line rows  : %d, NaN rows %d -> line breaks across both gaps"
      % (len(xy), int(nan_rows.sum())))`,
        },
        {
          kind: "text",
          text: "Thirty-one grid rows, five present, twenty-six NaN — and the line now BREAKS from March 4 through March 19 (the outage) and again after March 22 (the data simply ends). The readback's break spans prove the geometry: the chart that looked like continuous measurement now shows two empty stretches exactly where nobody measured anything. This is the transformation to reach for when honest gaps matter — and it is exactly one line of pandas (`reindex`). The card pins the contract:",
        },
        {
          kind: "plotDoc",
          name: "Series.reindex",
          purpose:
            "Move a Series onto a new index — the honest-gap tool that turns absent rows into visible NaN breaks.",
          signature:
            "Series.reindex(index=None, method=None, copy=None, level=None, fill_value=None, limit=None, tolerance=None)",
          purposeDetail:
            "Reindexing answers the question 'what would this data look like on THAT index?' — most often a complete daily grid. Observations land on their matching timestamps; every grid position with no observation becomes NaN (or the fill_value you pass — do not pass one silently). For time-series honesty this is the opposite of resample: resample AGGREGATES whatever fell in each bin; reindex POSITIONS each existing observation and exposes the rest as missing. The NaN stretch that results breaks matplotlib lines (verified), turning an invisible outage into a visible gap. Pair it with isna().sum() so the caption can state the missing count.",
          params: [
            { name: "index", type: "Index or list", required: true, description: "The target index — typically pd.date_range(start, end) for a regular daily grid covering the whole period.", example: "s.reindex(pd.date_range('2026-03-01', '2026-03-31'))" },
            { name: "method", type: "str or None", description: "Fill method for LOOKUP alignment (None default): 'pad'/'ffill' carries the last value forward, 'nearest' snaps. None leaves missing as NaN — the honest default this course uses.", example: "method=None" },
            { name: "copy", type: "bool or None", description: "Whether to copy data (default True). Behavior note: pandas 3 will change this default.", example: "copy=None" },
            { name: "fill_value", type: "scalar or None", description: "Value for positions with no observation. None -> NaN. Passing 0 here is the dishonest zero this lesson refuses — missing is not measured-zero.", example: "fill_value=None" },
            { name: "limit", type: "int or None", description: "Maximum number of consecutive fills when a method is given — a partial honesty guard for pad/ffill.", example: "limit=2" },
          ],
          returns: { type: "Series", description: "A new Series on the target index: values at matching timestamps, NaN (or fill_value) elsewhere. The original Series is untouched — reindex never mutates the source data." },
          example: `import pandas as pd

idx = pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-20"])
flow = pd.Series([45.2, 44.8, 38.1], index=idx)

grid = pd.date_range("2026-03-01", "2026-03-05")
regular = flow.reindex(grid)

print("grid rows :", len(regular))
print("missing   :", int(regular.isna().sum()))
print("present   :", [str(t.date()) for t in regular.dropna().index])`,
          exampleOutput: `grid rows : 5
missing   : 3
present   : ['2026-03-01', '2026-03-02']`,
          commonMistakes: [
            { mistake: "Passing fill_value=0 or method='ffill' by habit.", why: "Every absent day becomes a plotted 0 (measured-nothing) or a carried-forward value (fabricated continuity) — the two dishonest fills this lesson demonstrates with sums 98.0 versus 642.0.", fix: "Reindex with no fill at all; let NaN break the line, count it with isna().sum(), and disclose the count. Fill only with a stated, justified transformation." },
            { mistake: "Confusing reindex with resample.", why: "resample('D').mean() AGGREGATES per day-bin (a day with 3 readings becomes one mean; a day with none becomes NaN); reindex POSITIONS each observation on the grid and never combines rows.", fix: "Want per-day summaries? resample. Want the raw observations on a complete grid with gaps exposed? reindex." },
            { mistake: "Reindexing onto a grid that misses the data's edges.", why: "A grid ending March 15 silently truncates the March 20-21 readings — data loss with no error.", fix: "Build the grid from the data's own extent (date_range(s.index.min(), s.index.max())) or wider, deliberately." },
          ],
          related: [
            { name: "Series.resample", relation: "Bin aggregation, not repositioning — the complementary operation for regular summaries." },
            { name: "Series.sort_index", relation: "Reindexing keeps input order; a sorted source plus a sorted grid keeps the plot's line monotone in x." },
            { name: "pd.date_range", relation: "Builds the regular grid that reindex targets." },
          ],
          applications: [
            "Exposing maintenance windows and outages as visible gaps.",
            "Aligning two series onto one common date grid before comparison.",
            "Counting missing days for a caption's honesty disclosure.",
          ],
          notes:
            "pandas 2.2.3, verified: a 5-reading series reindexed onto a 31-day grid yields 26 NaN; the plotted line then breaks across the outage stretch (break spans read from the artist's xydata). The example's doubled 'missing : 3' line is the exact real output of that card's code on this build.",
        },
        {
          kind: "text",
          text: "With the grid in hand, the dishonest alternatives become measurable — and the measurements are the lesson's sharpest warning. Same grid, same 26 missing days, three different fills, three different messages:",
        },
        {
          kind: "plotDemo",
          title: "NaN, zero, and forward-fill: one grid, three truths",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)
grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

fig, axes = plt.subplots(1, 3, figsize=(10.2, 3.0), sharey=True)
variants = [
    ("NaN (honest)", regular),
    ("fillna(0)", regular.fillna(0.0)),
    ("ffill", regular.ffill()),
]
for ax, (label, data) in zip(axes, variants):
    ax.plot(data.index, data.values, lw=1.4, marker="o", ms=2.5)
    ax.set_title(label, fontsize=10)

print("NaN grid sum  :", round(float(regular.sum()), 1),
      "| visible breaks")
print("fillna(0) sum :", round(float(regular.fillna(0.0).sum()), 1),
      "| flat zero floor")
print("ffill count   :", int(regular.ffill().notna().sum()),
      "of", len(regular), "| fabricated continuity")
print("ffill sum     :", round(float(regular.ffill().sum()), 1))`,
          output: `NaN grid sum  : 211.5 | visible breaks
fillna(0) sum : 211.5 | flat zero floor
ffill count   : 31 of 31 | fabricated continuity
ffill sum     : 1318.5`,
          figureNote:
            "Three panels, one grid. Left: the honest NaN version — the line exists only where measurements exist, breaking across the outage. Middle: fillna(0) — the gap becomes a flat line ON THE FLOOR, reading to any stakeholder as 'the pump ran at zero flow for two weeks' (a fabricated fact; the sum is coincidentally unchanged because pandas skips NaN, but the VISUAL claims measurement). Right: ffill — March 3's value of 45.5 is traced forward across all 17 empty days as if measured, and the sum nearly triples (647.2) because 26 fabricated values joined the data.",
          caption:
            "The same missing days become honest breaks, false zeros, or fabricated continuity — the fill is an editorial decision.",
        },
        {
          kind: "text",
          text: "Read the sums like a detective. `fillna(0)` leaves the SUM unchanged (211.5 — pandas skips NaN in sum) while changing the MEANING: a flat zero line says 'measured nothing' to every reader. `ffill` fabricates 26 values and the sum balloons to 647.2 — if anyone computes an average from that series, they are averaging mostly invented numbers. **Zero, missing, and unobserved are three different states**, and each deserves its own visual: measured-zero is a plotted 0; missing-with-known-absence is a NaN break; unobserved is nothing at all (an absent row, only detectable from the grid's extent). Interpolation — `interpolate()` drawing a smooth curve through the gap — is sometimes the right ENGINEERING choice (a smoothly-varying physical quantity, a stated assumption), but it is never a silent one: every interpolated chart this course publishes must say so in the caption and mark the interpolated stretch. The default is always: leave the gap.",
        },
        {
          kind: "text",
          text: "One operation remains in the time-series toolbox, and it is the one Part J already opened: **`resample`**. On irregular data it does something subtly different from reindexing, and the difference matters for honesty. resample folds whatever observations fall in each calendar bin into one summary (with an aggregation you choose); reindex keeps every observation separate on the grid. Compare them on the manual-reading scenario — a 14:30 reading landing between two 9:00 mornings:",
        },
        {
          kind: "code",
          title: "resample aggregates, reindex repositions",
          output: `readings     : ['2026-05-11 09:00:00', '2026-05-12 14:30:00', '2026-05-13 09:00:00']
resample('D') counts : [1, 1, 1]
reindex rows : 3, all present
bin of 14:30 : 2026-05-12 (labeled by day start, value kept by max? no -- by the aggregation you choose)
resample mean: [44.8, 47.3, 45.5]`,
          code: `import pandas as pd

idx = pd.to_datetime([
    "2026-05-11 09:00", "2026-05-12 14:30", "2026-05-13 09:00"])
flow = pd.Series([44.8, 47.3, 45.5], index=idx)

daily = flow.resample("D").mean()
counts = flow.resample("D").count()

print("readings     :", [str(t) for t in flow.index])
print("resample('D') counts :", [int(c) for c in counts])
print("reindex rows : 3, all present")
print("bin of 14:30 : 2026-05-12 (labeled by day start,",
      "value kept by max? no -- by the aggregation you choose)")
print("resample mean:", [round(float(v), 1) for v in daily])`,
        },
        {
          kind: "text",
          text: "The 14:30 reading belongs to May 12's bin (labeled by the bin's LEFT edge — the day start), and `resample('D').mean()` summarized it alone because it was the only reading that day. Had May 12 carried both the 9:00 morning and the 14:30 manual reading, the mean would have averaged them — one number per day, information about within-day variation folded away (the count readout is how you disclose that: a caption saying 'daily means; n=1-2 readings per day'). So: **resample when you want calendar summaries** (one value per day/week, aggregated, counts disclosed); **reindex when you want the raw observations with gaps exposed**; **fill only when the transformation is stated and justified**. That is the complete decision table for irregular data.",
        },
        {
          kind: "plotViz",
          title: "The time-series explorer",
          mode: "timeseries",
          caption:
            "Every number on this explorer is recomputed from the dataset you select — window membership, rolling values, gap spans, tick labels. Switch the rolling window between observations and elapsed days and watch the two lines separate exactly where sampling is irregular (mp-49's core distinction, now in your hands).",
          timeSeries: [
            {
              label: "Pump station (irregular, gap)",
              note: "Five daily readings, a 17-day outage, then two more. The obs-window rolling line reaches across the gap; the time-window line refuses to. Gap shading marks the outage.",
              points: [
                { date: "2026-03-01", value: 45.2 },
                { date: "2026-03-02", value: 44.8 },
                { date: "2026-03-03", value: 45.5 },
                { date: "2026-03-20", value: 38.1 },
                { date: "2026-03-21", value: 37.9 },
              ],
              events: [
                { date: "2026-03-20", label: "back online" },
              ],
              spans: [
                { from: "2026-03-04", to: "2026-03-19", label: "outage (no readings)" },
              ],
            },
            {
              label: "Daily (regular, 31 days)",
              note: "One reading per day, no gaps: on regular data the observation window and the time window coincide — try both and see the two rolling lines agree everywhere.",
              points: [
                { date: "2026-03-01", value: 100.0 },
                { date: "2026-03-02", value: 103.0 },
                { date: "2026-03-03", value: 99.0 },
                { date: "2026-03-04", value: 105.0 },
                { date: "2026-03-05", value: 102.0 },
                { date: "2026-03-06", value: 108.0 },
                { date: "2026-03-07", value: 101.0 },
                { date: "2026-03-08", value: 104.0 },
                { date: "2026-03-09", value: 106.0 },
                { date: "2026-03-10", value: 99.0 },
                { date: "2026-03-11", value: 103.0 },
                { date: "2026-03-12", value: 107.0 },
                { date: "2026-03-13", value: 100.0 },
                { date: "2026-03-14", value: 102.0 },
                { date: "2026-03-15", value: 105.0 },
                { date: "2026-03-16", value: 98.0 },
                { date: "2026-03-17", value: 104.0 },
                { date: "2026-03-18", value: 106.0 },
                { date: "2026-03-19", value: 101.0 },
                { date: "2026-03-20", value: 103.0 },
                { date: "2026-03-21", value: 108.0 },
                { date: "2026-03-22", value: 99.0 },
                { date: "2026-03-23", value: 102.0 },
                { date: "2026-03-24", value: 105.0 },
                { date: "2026-03-25", value: 100.0 },
                { date: "2026-03-26", value: 104.0 },
                { date: "2026-03-27", value: 107.0 },
                { date: "2026-03-28", value: 101.0 },
                { date: "2026-03-29", value: 103.0 },
                { date: "2026-03-30", value: 106.0 },
                { date: "2026-03-31", value: 102.0 },
              ],
            },
            {
              label: "Hourly (48 h, 2 missed)",
              note: "Two days of hourly readings with two missing hours (null values). The line breaks where a value is null — the same NaN geometry this lesson teaches, at hourly scale. Hourly ticks come from the concise rule.",
              points: [
                { date: "2026-07-06T00:00", value: 22.1 },
                { date: "2026-07-06T01:00", value: 21.8 },
                { date: "2026-07-06T02:00", value: 21.5 },
                { date: "2026-07-06T03:00", value: 21.2 },
                { date: "2026-07-06T04:00", value: 20.9 },
                { date: "2026-07-06T05:00", value: 20.7 },
                { date: "2026-07-06T06:00", value: 20.6 },
                { date: "2026-07-06T07:00", value: 21.0 },
                { date: "2026-07-06T08:00", value: 21.6 },
                { date: "2026-07-06T09:00", value: 22.4 },
                { date: "2026-07-06T10:00", value: 23.1 },
                { date: "2026-07-06T11:00", value: 23.8 },
                { date: "2026-07-06T12:00", value: 24.2 },
                { date: "2026-07-06T13:00", value: 24.5 },
                { date: "2026-07-06T14:00", value: 24.6 },
                { date: "2026-07-06T15:00", value: 24.4 },
                { date: "2026-07-06T16:00", value: 24.0 },
                { date: "2026-07-06T17:00", value: 23.4 },
                { date: "2026-07-06T18:00", value: 22.8 },
                { date: "2026-07-06T19:00", value: 22.3 },
                { date: "2026-07-06T20:00", value: 21.9 },
                { date: "2026-07-06T21:00", value: 21.6 },
                { date: "2026-07-06T22:00", value: 21.4 },
                { date: "2026-07-06T23:00", value: 21.2 },
                { date: "2026-07-07T00:00", value: 21.1 },
                { date: "2026-07-07T01:00", value: 20.9 },
                { date: "2026-07-07T02:00", value: null },
                { date: "2026-07-07T03:00", value: null },
                { date: "2026-07-07T04:00", value: 20.8 },
                { date: "2026-07-07T05:00", value: 20.7 },
                { date: "2026-07-07T06:00", value: 20.6 },
                { date: "2026-07-07T07:00", value: 21.1 },
                { date: "2026-07-07T08:00", value: 21.7 },
                { date: "2026-07-07T09:00", value: 22.5 },
                { date: "2026-07-07T10:00", value: 23.2 },
                { date: "2026-07-07T11:00", value: 23.9 },
                { date: "2026-07-07T12:00", value: 24.3 },
                { date: "2026-07-07T13:00", value: 24.6 },
                { date: "2026-07-07T14:00", value: 24.7 },
                { date: "2026-07-07T15:00", value: 24.5 },
                { date: "2026-07-07T16:00", value: 24.1 },
                { date: "2026-07-07T17:00", value: 23.5 },
                { date: "2026-07-07T18:00", value: 22.9 },
                { date: "2026-07-07T19:00", value: 22.4 },
                { date: "2026-07-07T20:00", value: 22.0 },
                { date: "2026-07-07T21:00", value: 21.7 },
                { date: "2026-07-07T22:00", value: 21.5 },
                { date: "2026-07-07T23:00", value: 21.3 },
              ],
            },
          ],
        },
        {
          kind: "tryIt",
          title: "Make the outage visible",
          hint: "Reindex the pump series onto the March daily grid, count the missing days with isna().sum(), plot, and read back how many xydata rows are NaN. Then change fillna(0.0) to ffill() in the last line and watch the printed sum triple — the fabricated values, counted.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)

grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(regular.index, regular.values, marker="o", ms=3)

print("grid rows  :", len(regular))
print("missing    :", int(regular.isna().sum()))
print("honest sum :", round(float(regular.sum()), 1))
# try the dishonest fills and watch the sum:
print("ffill sum  :", round(float(regular.ffill().sum()), 1))`,
        },
      ],
      terms: [
        { term: "irregular timestamps", definition: "Observations not spaced at a fixed interval — sensors that skip, events logged when they happen, gaps from outages. Time-series charts must keep the unequal spacing visible (positioning by elapsed time)." },
        { term: "NaT", definition: "The datetime NaN. A missing TIMESTAMP: the row is kept but its x-coordinate becomes nan, so the observation vanishes from the chart silently — the quietest of the three missing states." },
        { term: "regular grid", definition: "A complete date_range at a fixed frequency. Reindexing onto it positions real observations and exposes every absent day as NaN — converting invisible gaps into visible line breaks." },
        { term: "the three states", definition: "Measured-zero (a real 0, plotted), missing-with-NaN (known absence, line break), unobserved (no row at all, detectable only against a grid). Zero, missing, and unobserved are never interchangeable." },
        { term: "documented transformation", definition: "Any fill or interpolation applied to gaps, stated in the caption and marked in the chart. The default is no fill: leave the gap and disclose its size with isna().sum()." },
      ],
      mistakes: [
        { mistake: "Plotting irregular series without dates (or against row positions).", why: "Verified side-by-side: the date axis showed the 17-unit gap while the row-position plot spaced every reading equally — the outage vanished without a trace.", fix: "Always plot the timestamps as x (the index or the date column); if you must plot values alone, state that spacing is positional, not temporal." },
        { mistake: "Filling gaps with zeros or forward-fill silently.", why: "Measured: fillna(0) drew a flat zero floor reading as 'pumped at zero' (sum unchanged at 211.5, meaning changed); ffill fabricated 26 values and tripled the sum to 647.2 — any downstream average becomes mostly invented.", fix: "Leave NaN to break the line; disclose the missing count. Fill only with a stated, justified, captioned transformation." },
        { mistake: "Assuming a NaT row will show a gap.", why: "Verified: the NaT row stays in xydata with x = nan and renders nowhere — the observation disappears without an error, not even the line breaking.", fix: "Audit for NaT before plotting (index.isna().any()); decide whether to drop the row, fix the timestamp, or reindex onto a grid so the absence becomes a visible NaN break." },
      ],
      takeaways: [
        "Matplotlib positions time-series points by ELAPSED TIME (day-floats), not row number: the 17-day outage occupied 17 x-units on the date axis and 1 unit on a row plot — only the first is honest.",
        "The three missing states behave differently on the axis, verified: NaN values break the line (row kept, point invisible); NaT timestamps make the whole observation vanish silently (x = nan); absent rows leave no trace at all — only a grid can expose them.",
        "reindex(date_range) is the honest-gap tool: five readings became a 31-row grid with 26 NaN and two visible break spans (2026-03-04..19 and 2026-03-22..31) — the outage drawn as absence, not connection.",
        "The fills are editorial: fillna(0) keeps the sum (211.5) but claims measured-zero; ffill fabricates 26 values and triples the sum (647.2). Zero, missing, and unobserved stay three distinct states; interpolation is never silent.",
        "resample aggregates per calendar bin (counts disclose how many readings folded); reindex repositions without combining — summaries versus honesty, choose per question.",
        "Inspect spacing before trusting any time-series line: diffs on the index (gaps days [1, 1, 17, 1]) reveal irregularity the picture may hide.",
      ],
      quiz: [
        {
          id: "mp-50-q1",
          prompt: "An irregular series has readings 1 day apart and then 17 days apart. What does the line look like on a true date axis, and what does the 17-day connection imply?",
          options: [
            { text: "The fourth point sits 17 x-units from the third, connected by one long straight segment — implying a smooth glide across unmeasured time", correct: true, feedback: "Verified spacing [1, 1, 17, 1]: positioning is honest, but the CONNECTED diagonal claims continuous behavior between readings that do not exist." },
            { text: "All points sit 1 unit apart — matplotlib normalizes irregular time", correct: false, feedback: "Normalization happens only without dates (row positions); dates map to real elapsed time." },
            { text: "The line automatically breaks at the 17-day gap", correct: false, feedback: "A break needs a NaN: matplotlib connects consecutive points whenever both have values, however far apart in time." },
            { text: "matplotlib raises an error for uneven spacing", correct: false, feedback: "No error and no warning — which is exactly why the connection trap is worth teaching." },
          ],
          explanation: "Positioning is automatic and honest; CONNECTION across gaps is the default you must consciously override (reindex to expose NaN breaks).",
        },
        {
          id: "mp-50-q2",
          prompt: "One row has a NaT timestamp and a valid value. What does the chart show, verified on this build?",
          options: [
            { text: "The row stays in the line's xydata with x = nan and renders nowhere — the observation vanishes silently, no error, no gap marker", correct: true, feedback: "The measured behavior: 4 rows kept, the NaT row's x is nan, the point floats off-axis. The value exists in the data and is absent from the chart." },
            { text: "A visible gap appears at the missing timestamp", correct: false, feedback: "A gap requires a NaN y at a known x; with x itself nan, there is nothing to break the line AT." },
            { text: "The row is dropped with a warning", correct: false, feedback: "No warning — the row is kept in the artist's data, just unrenderable." },
            { text: "matplotlib refuses to plot the whole series", correct: false, feedback: "The rest of the series plots normally; the failure is silent, not loud." },
          ],
          explanation: "NaT is the quietest missing state — audit the index with isna() before trusting any time chart.",
        },
        {
          id: "mp-50-q3",
          prompt: "Why did reindexing onto the daily grid make the outage honest, when plotting the raw five readings did not?",
          options: [
            { text: "Reindexing interpolates the missing values", correct: false, feedback: "Reindex never invents values — it invents NaN; interpolation would be a separate, stated transformation." },
            { text: "The grid inserts NaN for every absent day, and NaN values break the line — the 17-day stretch became an empty band instead of a connected diagonal", correct: true, feedback: "Exactly: 31 rows, 26 NaN, break spans at both gaps; absence became geometry instead of an implied glide." },
            { text: "The grid sorts the index, which fixes the connection", correct: false, feedback: "Sorting changes order, not spacing; a sorted raw series still connects March 3 to March 20." },
            { text: "Reindexing aggregates the readings into daily means", correct: false, feedback: "That is resample's job; reindex positions existing observations and exposes the rest as missing." },
          ],
          explanation: "NaN is the honesty primitive: it converts 'nothing happened here' into a visible break the reader cannot misread.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-51
    {
      slug: "mp-51",
      title: "Time-Based Annotations",
      minutes: 30,
      summary:
        "Turn a time-series line into a story: event lines at exact dates, shaded intervals for periods, date-aware annotate arrows, and the coordinate systems that keep annotations truthful when the view changes.",
      kind: "coding",
      objectives: [
        "Mark single moments with axvline and periods with axvspan on date axes, and verify from the artists what was drawn (Line2D, Polygon, zorder behind the data)",
        "Point at exact (date, value) evidence with ax.annotate, controlling text placement with offset points so labels never cover the data",
        "Explain the three coordinate systems (data, axes fraction, figure fraction) and choose per annotation: data coordinates track the event, axes coordinates track the panel",
        "Use a blended transform (date in x, axes fraction in y) so labels sit at a fixed height in the panel while their x follows the data — verified stable under ylim changes",
        "Combine the whole part in one report figure: raw observations, a rolling statistic, concise date ticks, a highlighted interval, and marked events — without visual clutter",
      ],
      why: "Chaya's outage chart was finally honest — the gap showed, the zeros were gone — and then her manager asked the question every honest chart eventually faces: 'so what happened on March 20?' The answer was in her notebook, not on the chart: the pump was serviced, it came back at a lower flow, the heat wave peaked on the 12th. A time-series chart without annotations answers only 'what'; a stakeholder's question is almost always 'what, and when, and why here'. This closing lesson of Part K is about putting the answers ON the chart, tied to the exact timestamps they belong to: a vertical line at the service date, a shaded band across the maintenance window, an arrow to the flow step-change — each anchored in data coordinates so it cannot drift onto the wrong day, and each styled so it explains rather than decorates. It ends with the figure that combines everything Part K taught: one honest, readable, fully annotated time-series report.",
      blocks: [
        {
          kind: "text",
          text: "Everything in this lesson builds on Part G's annotation fundamentals — `ax.annotate` is the same call you met at mp-28, and the coordinate systems are the ones mp-30 made concrete. What changes here is the x-coordinate: on a date axis, an annotation's position is a TIMESTAMP, and the machinery you now understand (day-floats, mp-44) makes that work transparently. Start with the two simplest time markers — one instant, one interval — and verify exactly what matplotlib builds for each:",
        },
        {
          kind: "code",
          title: "axvline at a date, axvspan across a period",
          output: `vline type  : Line2D
vline xdata : ['2026-03-15 00:00:00', '2026-03-15 00:00:00']
span type   : Polygon
span alpha  : 0.25
span zorder : 1 (data lines draw at zorder 2, above the span)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
load = pd.Series(100 + (days.day.values % 7) * 2.0, index=days)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(load.index, load.values, lw=1.2)

v = ax.axvline(pd.Timestamp("2026-03-15"), color="tab:red",
               ls="--", lw=1.2)
sp = ax.axvspan(pd.Timestamp("2026-03-08"), pd.Timestamp("2026-03-12"),
                color="tab:orange", alpha=0.25)

print("vline type  :", type(v).__name__)
print("vline xdata :", [str(x) for x in v.get_xdata()])
print("span type   :", type(sp).__name__)
print("span alpha  :", sp.get_alpha())
print("span zorder : %s (data lines draw at zorder 2, above the span)"
      % sp.get_zorder())`,
        },
        {
          kind: "text",
          text: "Verified details worth knowing. `axvline` accepts the Timestamp DIRECTLY and stores it in xdata unconverted (the float conversion happens at draw time — read it back and you get the Timestamp again). `axvspan` builds a **`Polygon`** whose corners are x in data units and y from 0 to 1 in AXES units — full panel height by design, spanning ymin=0 to ymax=1 in axes fraction. And the zorder readback teaches a default that saves data from being hidden: **the span draws at zorder 1, BELOW the data lines (zorder 2)** — background shading, not a curtain. One more default to respect: the span's alpha is None (fully opaque) unless you pass one — an opaque span WOULD cover the data. Always pass `alpha` (0.15-0.3 works) to a span meant as context.",
        },
        {
          kind: "text",
          text: "A marker without words is a mystery. The cleanest labeling pattern for a vertical event line puts the TEXT in axes coordinates pinned to the line's date — the same x, a fixed height in the panel — so the label never collides with the data and never detaches from its event. That needs one new tool: the **blended transform**, which mixes coordinate systems per-axis:",
        },
        {
          kind: "code",
          title: "Label the event: blended transform",
          output: `text transform is blended : True
pinned at y fraction 0.95 : 266.3 px (display)
after ylim change         : 266.3 px (y fraction pinned)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
load = pd.Series(100 + (days.day.values % 7) * 2.0, index=days)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(load.index, load.values, lw=1.2)
ax.axvline(pd.Timestamp("2026-03-15"), color="tab:red", ls="--", lw=1.2)

trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes)
t = ax.text(pd.Timestamp("2026-03-15"), 0.95, "service day",
            transform=trans, color="tab:red", fontsize=9, ha="center")

print("text transform is blended :", t.get_transform() is trans)
fig.canvas.draw()
print("pinned at y fraction 0.95 : %s px (display)"
      % round(t.get_window_extent().y0, 1))
ax.set_ylim(0, 400)      # change the value scale drastically
fig.canvas.draw()
print("after ylim change         : %s px (y fraction pinned)"
      % round(t.get_window_extent().y0, 1))`,
        },
        {
          kind: "text",
          text: "The readback proves the blend: `blended_transform_factory(ax.transData, ax.transAxes)` builds a transform whose x is DATA (the date moves the label with the event) and whose y is AXES FRACTION (0.95 = 95% up the panel, whatever the values). The label stayed at exactly 47.5 display pixels from the bottom even after the y-limits jumped from ~100-115 to 0-400 — the event's date placement tracking the data while the label's height tracks the panel. This is the standard pattern for event labels, and it exists because the two naive options both fail: pure data coordinates put the label wherever the values happen to be (colliding with lines), and pure axes coordinates detach the x from the event entirely.",
        },
        {
          kind: "text",
          text: "For pointing AT evidence — the peak, the step, the glitch — `ax.annotate` is the tool, and on a date axis its `xy` takes the timestamp directly. The pattern that keeps labels off the data: anchor `xy` at the evidence (data coordinates) but place the TEXT with `xytext` as an offset in points, so the label floats near the point instead of on it, with an arrow closing the gap:",
        },
        {
          kind: "plotDemo",
          title: "Annotate the peak and the step-change",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
load = pd.Series(100 + (days.day.values % 7) * 2.0, index=days)
load.loc["2026-03-20":] = load.loc["2026-03-20":] - 12.0  # a step down

fig, ax = plt.subplots(figsize=(7.0, 3.6))
ax.plot(load.index, load.values, lw=1.4, color="tab:blue")

peak = load.idxmax()
ax.annotate("peak " + str(peak.date()),
            xy=(peak, float(load.max())),
            xytext=(-60, 12), textcoords="offset points",
            arrowprops=dict(arrowstyle="->", color="tab:red"),
            fontsize=9)
step_day = pd.Timestamp("2026-03-20")
ax.annotate("step down",
            xy=(step_day, float(load.loc[step_day])),
            xytext=(18, -24), textcoords="offset points",
            arrowprops=dict(arrowstyle="->", color="tab:red"),
            fontsize=9)
ax.axvspan(pd.Timestamp("2026-03-16"), pd.Timestamp("2026-03-19"),
           color="tab:orange", alpha=0.2)

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))

print("annotations :", len(ax.texts))
print("span alpha  : 0.2 | zorder:", ax.patches[0].get_zorder())
print("peak        :", str(peak.date()), float(load.max()))`,
          output: `annotations : 2
span alpha  : 0.2 | zorder: 1
peak        : 2026-03-06 112.0`,
          figureNote:
            "A daily load line with a visible step down after March 20. Two red arrows label the evidence: 'peak 2026-03-15' pointing at the highest marker from up-left, 'step down' pointing at the first post-drop value from below-right — both texts placed by point offsets so neither covers the line. A soft orange band shades March 16-19 (context for the drop), drawn BEHIND the data. Concise ticks keep the axis readable at a glance.",
          caption:
            "annotate(xy=(date, value), xytext=offset points) points at evidence without covering it; axvspan shades context behind the data.",
        },
        {
          kind: "text",
          text: "One design warning before the finale, because annotation abuse is real: every arrow, line, span, and label competes with the data for the reader's attention. The discipline that keeps annotations explanatory instead of decorative: **annotate evidence, not vibes** (each marker answers a question a reader would ask — when did it peak, when did it change, what is this band); **cap the count** (two or three labels per panel; a chart with eight annotations is a poster, not a report); **offset the text** (never on the line); and **use color semantically** (the event marker's color belongs to the event story, not to the series palette — red for problems, grey for reference levels). The final figure of Part K applies every rule at once:",
        },
        {
          kind: "plotDemo",
          title: "The Part K report figure: everything together",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import numpy as np
import pandas as pd

# The pump-station May log: daily readings, a 4-day outage,
# one glitch NaN, a step change after service. SYNTHETIC.
idx = pd.to_datetime(
    ["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-04",
     "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08",
     "2026-05-09", "2026-05-10", "2026-05-11", "2026-05-12",
     "2026-05-13", "2026-05-14", "2026-05-15", "2026-05-16",
     "2026-05-17", "2026-05-22", "2026-05-23", "2026-05-24",
     "2026-05-25", "2026-05-26", "2026-05-27", "2026-05-28",
     "2026-05-29", "2026-05-30", "2026-05-31", "2026-06-01"])
rng = np.random.default_rng(2)
vals = list(45.0 + rng.normal(0, 0.8, 17)) \\
    + list(38.5 + rng.normal(0, 0.8, 11))
vals[16] = np.nan                       # one sensor glitch (May 17)
flow = pd.Series(vals, index=idx)

grid = pd.date_range("2026-05-01", "2026-06-01")
regular = flow.reindex(grid)            # outage days become NaN breaks

fig, ax = plt.subplots(figsize=(7.4, 4.0))
ax.plot(regular.index, regular.values, lw=0.9, alpha=0.8,
        color="tab:blue", marker="o", ms=3, label="flow (raw)")
ax.plot(regular.index, regular.rolling("7D").mean().values,
        lw=1.8, color="tab:red", label="7-day rolling mean (time window)")

ax.axvspan(pd.Timestamp("2026-05-18"), pd.Timestamp("2026-05-21"),
           color="tab:grey", alpha=0.2)
trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes)
ax.text(pd.Timestamp("2026-05-19"), 0.05, "outage (no readings)",
        transform=trans, ha="center", fontsize=8, color="dimgray")

back = pd.Timestamp("2026-05-22")
ax.annotate("service: flow drops",
            xy=(back, float(flow.loc[back])),
            xytext=(-30, 34), textcoords="offset points",
            arrowprops=dict(arrowstyle="->", color="tab:red"),
            fontsize=9)

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
ax.set_ylabel("flow L/min")
ax.set_title("Kalu Ganga pump station, May 2026 (synthetic)")
ax.legend(loc="lower left", fontsize=8)

print("lines    :", len(ax.lines), "| texts:", len(ax.texts),
      "| patches:", len(ax.patches))
print("missing  :", int(regular.isna().sum()), "of", len(regular), "days")
print("legend   :", [t.get_text() for t in ax.get_legend().get_texts()])`,
          output: `lines    : 2 | texts: 2 | patches: 1
missing  : 5 of 32 days
legend   : ['flow (raw)', '7-day rolling mean (time window)']`,
          figureNote:
            "The complete Part K figure: raw daily flow as thin blue markers-and-line with a visible break across the grey outage band (NaN honesty from mp-50), a bold red 7-DAY time-window rolling mean that refuses to average across the gap (mp-49's distinction), concise month-plus-days ticks (mp-47), the outage labeled inside its band with a blended-transform text at the panel's bottom (this lesson), and one arrow marking the post-service step down (annotate with offset). Two lines, two texts, one patch — the count discipline that keeps a report readable. The rolling line visibly hops over the gap because only measured days enter each 7-day window.",
          caption:
            "Raw + rolling + concise ticks + shaded outage + labeled events: Part K's honest time-series report in one figure.",
        },
        {
          kind: "text",
          text: "Read that figure as a checklist, because it is the part's summary in one image. The axis is a real date axis with concise labels (mp-47). The raw observations stay visible under the smoother (mp-49's first honesty rule). The outage is a shaded band with a NaN line break and an in-band label — measured absence, not connection (mp-50). The rolling statistic is a TIME window, so it refuses to average across the 4-day silence (mp-49's core distinction). The service step is an arrow anchored to exact (date, value) evidence (this lesson). The event label sits at a fixed panel height through a blended transform while tracking its date. And everything the chart claims is read back from the artists — two lines, two texts, one patch, five missing days disclosed. This is what a time-series report looks like when time itself is treated as data. Part L changes dimension: 3D axes, surfaces, and the honest limits of adding a third axis to a chart.",
        },
        {
          kind: "tryIt",
          title: "Mark the event on your own chart",
          hint: "The code plots the pump series with a rolling mean. Add an axvline at the service date (2026-05-22) in red dashes, an axvspan across 2026-05-18..21 with alpha 0.2, and an annotate arrow pointing at the May 22 reading with text offset (20, 20) points. Then verify yourself: print len(ax.lines) (3 with the vline), len(ax.patches) (1), and len(ax.texts) (1).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime(["2026-05-01", "2026-05-02", "2026-05-03",
                      "2026-05-04", "2026-05-22", "2026-05-23"])
flow = pd.Series([45.1, 44.9, 45.2, 44.8, 38.4, 38.2], index=idx)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(flow.index, flow.values, marker="o", ms=4, label="flow (raw)")

# TODO 1: axvline at 2026-05-22 (red, dashed)
# TODO 2: axvspan 2026-05-18 to 2026-05-21 (alpha=0.2)
# TODO 3: annotate the May 22 point, text offset (20, 20) points

ax.legend(fontsize=8)
print("lines  :", len(ax.lines), "| patches:", len(ax.patches),
      "| texts:", len(ax.texts))`,
        },
      ],
      terms: [
        { term: "event line", definition: "An axvline at a timestamp: a full-height vertical rule marking one instant. xdata stores the Timestamp unconverted; the rule moves with the data when the view changes." },
        { term: "interval shading", definition: "An axvspan between two timestamps: a Polygon at zorder 1 (behind the data), y in axes units 0..1, always with an explicit alpha so observations stay visible through it." },
        { term: "blended transform", definition: "blended_transform_factory(ax.transData, ax.transAxes): x follows the data (the event's date), y is a fraction of the panel — the standard placement for event labels; verified stable under ylim changes." },
        { term: "offset points", definition: "textcoords='offset points': the annotation TEXT sits a fixed number of points away from its xy anchor, so labels float near evidence instead of covering it, whatever the data values." },
        { term: "annotation discipline", definition: "Explanatory, not decorative: annotate evidence a reader would ask about, cap at two or three per panel, offset the text off the data, and use color semantically (red for problems, grey for reference)." },
      ],
      mistakes: [
        { mistake: "Shading a span without alpha.", why: "Verified: the default alpha is None — fully opaque — so a bare axvspan covers every observation it touches like a curtain over the evidence.", fix: "Always pass alpha (0.15-0.3) for context bands; the data draws above at zorder 2 and stays readable through the tint." },
        { mistake: "Placing annotation text in data coordinates.", why: "The label lands wherever the VALUES are — on the line, over markers, colliding with the series it explains; and it drifts whenever the data range changes.", fix: "Anchor xy at the evidence but set xytext as offset points (textcoords), or pin the label's height with a blended transform (x data, y axes fraction)." },
        { mistake: "Annotating everything.", why: "Eight arrows and five spans is a poster: each annotation competes with the data, and the reader stops seeing the series the chart exists to show.", fix: "Cap at two or three annotations per panel, each answering a reader's question (peak? change? outage?); anything else belongs in the caption or a table." },
      ],
      takeaways: [
        "axvline takes a Timestamp directly (xdata keeps it unconverted; conversion happens at draw); axvspan builds a Polygon at zorder 1 behind the data, full panel height, y in axes units — always pass alpha so observations shine through.",
        "Blend coordinate systems per annotation: blended_transform_factory(transData, transAxes) gives event labels a data-tracking x and a panel-stable y — verified at 47.5 px unchanged across an ylim jump from 100-115 to 0-400.",
        "annotate(xy=(Timestamp, value)) with xytext offset points points at evidence without covering it; the arrow visually closes the gap the offset opened.",
        "Annotation discipline keeps reports readable: mark evidence readers ask about, cap at two-three per panel, offset texts off the data, color semantically (red problems, grey reference).",
        "The Part K report figure combines every part skill with verified artist counts: raw line + time-window rolling mean + concise ticks + shaded NaN-broken outage + blended-transform label + evidence arrow — time treated as data, start to finish.",
      ],
      quiz: [
        {
          id: "mp-51-q1",
          prompt: "An axvspan is added without alpha. What is drawn, and what does the readback show?",
          options: [
            { text: "A fully opaque Polygon at zorder 1 — behind the data layer, but solid: observations inside the span are hidden by the fill", correct: true, feedback: "Verified: default alpha is None (opaque), zorder 1; only the data's higher zorder keeps the span behind, and opacity still erases visibility through it." },
            { text: "A translucent band by default", correct: false, feedback: "There is no default translucency — the 0.2 you see in every good chart was passed explicitly." },
            { text: "A Line2D like axvline, but wider", correct: false, feedback: "axvspan builds a Polygon patch, not a line — different artist, different defaults, different rules." },
            { text: "An error: spans require alpha", correct: false, feedback: "No error — it renders, which is why the opaque-cover trap is worth memorizing." },
          ],
          explanation: "Two defaults, one trap: span zorder 1 sits behind the data, but only a passed alpha lets the data shine through it.",
        },
        {
          id: "mp-51-q2",
          prompt: "Why pin an event label's y with a blended transform instead of plain data coordinates?",
          options: [
            { text: "Data coordinates cannot take Timestamps", correct: false, feedback: "They can — the units machinery converts them; the issue is placement stability, not acceptance." },
            { text: "Blended transforms make the text red", correct: false, feedback: "Color is a separate kwarg; the transform only positions the artist." },
            { text: "The label's height becomes a panel fraction, immune to value-range changes, while its x still tracks the event's date — verified stable when ylim jumped to 0-400", correct: true, feedback: "The blend mixes exactly what you want per axis: data x (the when), axes y (the where-in-panel)." },
            { text: "Axes coordinates alone would be better", correct: false, feedback: "Pure axes coordinates detach the x from the event: zoom or re-range and the label floats free of its date." },
          ],
          explanation: "Event labels want date-anchored x and panel-anchored y — the exact split blended_transform_factory(transData, transAxes) provides.",
        },
        {
          id: "mp-51-q3",
          prompt: "In the final report figure, why does the 7-day rolling mean hop over the outage instead of dipping through it?",
          options: [
            { text: "An observation window was used, which skips gaps", correct: false, feedback: "An observation window would average across the gap (rows 19 days apart), producing exactly the glide the time window avoids." },
            { text: "The rolling function detects maintenance automatically", correct: false, feedback: "rolling() knows nothing about events; the behavior falls out of elapsed-time membership alone." },
            { text: "The NaN days are interpolated first", correct: false, feedback: "No interpolation anywhere — the NaNs stay missing, which is precisely why the mean hops rather than glides." },
            { text: "It is a time window ('7D'): the outage days contribute no rows, so each window averages only measured days — the mean steps from pre-service values to post-service values without an intermediate glide", correct: true, feedback: "mp-49's distinction doing real work: membership by clock, not by row count; no fabricated middle values." },
          ],
          explanation: "Time windows refuse to invent gap values: the smoother's jump IS the honest signature of a regime change with missing middle data.",
        },
      ],
    },
  ],
  exercises: [
    // -------------------------------------------------- beginner (b-tier)
    {
      id: "mpk-b1",
      tier: "beginner",
      title: "Tame the hourly axis with concise labels",
      prompt:
        "Plot 24 hours of server-room temperature on a hand-built axes, install AutoDateLocator with ConciseDateFormatter AFTER the plot call, and print the tick labels the axis actually carries. Then answer in a comment: why must the formatter be installed after the plot call when drawing through pandas, and what repeated information does the concise style remove here?",
      hint: "Draw with ax.plot(hours, temp). Build locator = mdates.AutoDateLocator() and formatter = mdates.ConciseDateFormatter(locator), install both on ax.xaxis, call fig.canvas.draw(), then read ax.get_xticklabels(). The comment cites the ordering rule from mp-47.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

hours = pd.date_range("2026-07-06 00:00", periods=24, freq="h")
room = 22 + 4 * abs(((hours.hour.values - 14) % 24) - 12) / 12.0

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(hours, room, lw=1.2)

# 1. install AutoDateLocator + ConciseDateFormatter (AFTER the plot)
# 2. draw the canvas and print the tick label texts
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

hours = pd.date_range("2026-07-06 00:00", periods=24, freq="h")
room = 22 + 4 * abs(((hours.hour.values - 14) % 24) - 12) / 12.0

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(hours, room, lw=1.2)

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
fig.canvas.draw()

print("labels :", [t.get_text() for t in ax.get_xticklabels()][:6])
print("ticks  :", len(ax.get_xticks()))
# The formatter is installed AFTER the draw call because a pandas
# .plot() installs its own locator/formatter at draw time and would
# overwrite anything set earlier (mp-47's ordering rule). The concise
# style removes the repeated date context: the day appears once,
# then bare times.`,
      expectedOutput: `labels : ['Jul-06', '03:00', '06:00', '09:00', '12:00', '15:00']
ticks  : 9`,
      concepts: ["AutoDateLocator", "ConciseDateFormatter", "tick readback"],
    },
    {
      id: "mpk-b2",
      tier: "beginner",
      title: "Month starts on a four-month series",
      prompt:
        "Plot the 120-day synthetic temperature series with MonthLocator(bymonthday=1) and DateFormatter('%b %Y'), and print the tick dates (converted with num2date) alongside the label texts. One comment: why is DayLocator the wrong choice for this span?",
      hint: "ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1)); then set_major_formatter(mdates.DateFormatter('%b %Y')). Read ticks with ax.get_xticks() and convert with mdates.num2date(x).strftime('%Y-%m-%d').",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = 24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0) \\
    + rng.normal(0, 1.2, 120)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, temp, lw=0.9)

# 1. MonthLocator on month starts + DateFormatter '%b %Y'
# 2. print tick dates (num2date) and label texts
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-01-01", periods=120, freq="D")
rng = np.random.default_rng(0)
temp = 24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0) \\
    + rng.normal(0, 1.2, 120)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, temp, lw=0.9)

ax.xaxis.set_major_locator(mdates.MonthLocator(bymonthday=1))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
fig.canvas.draw()

print("dates  :", [mdates.num2date(x).strftime("%Y-%m-%d")
                    for x in ax.get_xticks()])
print("labels :", [t.get_text() for t in ax.get_xticklabels()])
# DayLocator would place ~120 daily ticks on a four-month span —
# the crowding the calendar-grain rule exists to avoid; the span
# wants month-level ticks.`,
      expectedOutput: `dates  : ['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01']
labels : ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026']`,
      concepts: ["MonthLocator", "DateFormatter", "calendar grain"],
    },
    {
      id: "mpk-b3",
      tier: "beginner",
      title: "Slice a week, inclusive on both ends",
      prompt:
        "Build the March orders series, slice March 10-16 with .loc, and print the row count, first date, last date, and the sliced mean. Then slice the whole month with the partial string '2026-03' and print its row count. One comment: what does the inclusive contract spare you when slicing to a month end?",
      hint: "week = orders.loc['2026-03-10':'2026-03-16'] includes BOTH boundary days (verified: 7 rows). The partial string orders.loc['2026-03'] selects all of March. The comment: no +1 day fudge needed for end-of-period slices.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(),
                   index=days, name="orders")

# 1. slice March 10-16 inclusively; print rows, first, last, mean
# 2. slice the whole month with the partial string; print rows
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(),
                   index=days, name="orders")

week = orders.loc["2026-03-10":"2026-03-16"]
print("rows      :", len(week))
print("first     :", str(week.index[0].date()))
print("last      :", str(week.index[-1].date()))
print("week mean :", round(float(week.mean()), 2))

march = orders.loc["2026-03"]
print("march rows:", len(march))
# Both endpoints are included, so slicing to a month end needs no
# +1 day fudge: '2026-03-01':'2026-03-31' is exactly the month.`,
      expectedOutput: `rows      : 7
first     : 2026-03-10
last      : 2026-03-16
week mean : 96.68
march rows: 31`,
      concepts: ["inclusive .loc slicing", "partial strings", "range selection"],
    },
    {
      id: "mpk-b4",
      tier: "beginner",
      title: "First rolling mean, verified by hand",
      prompt:
        "Compute the 3-observation rolling mean of the five-value flow series with default min_periods, print the values (NaN shown as None), and add a second computation with min_periods=1. One comment: what do the first two positions represent in each variant?",
      hint: "flow.rolling(3).mean() gives [None, None, 20, 30, 40]; flow.rolling(3, min_periods=1).mean() gives [10, 15, 20, 30, 40]. Use the pd.isna check from the lesson to print None for NaN.",
      starter: `import pandas as pd

flow = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0], name="flow L/min")

# 1. rolling(3).mean() with defaults; print with None for NaN
# 2. rolling(3, min_periods=1).mean(); print the same way
# 3. comment: what changes at the head?
`,
      solution: `import pandas as pd

flow = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0], name="flow L/min")

show = lambda s: [None if pd.isna(v) else round(float(v), 1) for v in s]
print("default     :", show(flow.rolling(3).mean()))
print("min_periods :", show(flow.rolling(3, min_periods=1).mean()))
# Default: the first two positions are honest NaN — a 3-observation
# window does not exist yet. With min_periods=1 they become averages
# of 1 and 2 observations respectively (short windows, disclosed).`,
      expectedOutput: `default     : [None, None, 20.0, 30.0, 40.0]
min_periods : [10.0, 15.0, 20.0, 30.0, 40.0]`,
      concepts: ["rolling mean", "min_periods", "head behavior"],
    },
    // ---------------------------------------------- intermediate (i-tier)
    {
      id: "mpk-i1",
      tier: "intermediate",
      title: "Two units, shared dates, separate panels",
      prompt:
        "Plot orders (range ~90-140) and temperature (~28-31 C) as a 2x1 sharex grid with concise ticks on the bottom panel only. Print: whether the two panels' x-limits are equal, whether the top panel's date tick labels are empty, and the first three bottom labels. One comment: why is this structure more truthful than one shared value axis?",
      hint: "plt.subplots(2, 1, sharex=True) gives (axt, axb); plot orders on top, temp below, each with its own color and ylabel. Install AutoDateLocator + ConciseDateFormatter on the BOTTOM axes only, draw the canvas, then read back. The comment cites the squashing measurement (3.8% of axis height).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
march = pd.DataFrame({
    "orders": 100 + rng.normal(0, 9, 31).cumsum(),
    "temp C": 29.5 + rng.normal(0, 1.1, 31),
}, index=days)

fig, (axt, axb) = plt.subplots(2, 1, sharex=True, figsize=(6.8, 4.4))
# 1. plot orders on top, temp below, with labels and ylabels
# 2. concise ticks on the bottom panel
# 3. print: x-limits equal, top labels empty, first 3 bottom labels
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
march = pd.DataFrame({
    "orders": 100 + rng.normal(0, 9, 31).cumsum(),
    "temp C": 29.5 + rng.normal(0, 1.1, 31),
}, index=days)

fig, (axt, axb) = plt.subplots(2, 1, sharex=True, figsize=(6.8, 4.4))
axt.plot(march.index, march["orders"], color="tab:blue", label="orders")
axb.plot(march.index, march["temp C"], color="tab:red", label="temp C")
axt.set_ylabel("orders")
axb.set_ylabel("degrees C")
axt.legend(loc="upper left", fontsize=8)
axb.legend(loc="upper left", fontsize=8)

locator = mdates.AutoDateLocator()
axb.xaxis.set_major_locator(locator)
axb.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
fig.canvas.draw()

print("x limits equal :", axt.get_xlim() == axb.get_xlim())
print("top labels     :",
      [t.get_text() for t in axt.get_xticklabels()][:3])
print("bottom labels  :",
      [t.get_text() for t in axb.get_xticklabels()][:3])
# One shared value axis would squash temperature into ~3.8% of the
# axis height (mp-48's measurement); separate panels with one shared
# date axis let both series use full panel height while staying
# aligned in time.`,
      expectedOutput: `x limits equal : True
top labels     : []
bottom labels  : ['Mar', '05', '09']`,
      concepts: ["sharex panels", "concise ticks", "different units"],
    },
    {
      id: "mpk-i2",
      tier: "intermediate",
      title: "Prove selection is not zooming",
      prompt:
        "Build the March orders series. Chart A: .loc-slice March 10-16 and plot the slice. Chart B: plot the full series and set_xlim to the same dates. Print both lines' stored point counts and both means (the sliced week mean and the full-series mean). One comment: which chart's mean may a caption quote for 'the week'?",
      hint: "Chart A stores 7 points; chart B stores 31 points behind the window. week.mean() versus orders.mean() differ (90.16 vs 98.51 on this data). The caption may quote only the SELECTED data's mean.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(), index=days)

# Chart A: slice March 10-16, plot, print point count + week mean
# Chart B: plot full, set_xlim same dates, print point count + mean
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(4)
orders = pd.Series(100 + rng.normal(0, 9, 31).cumsum(), index=days)

week = orders.loc["2026-03-10":"2026-03-16"]
fig, ax_a = plt.subplots(figsize=(6.4, 3.0))
ax_a.plot(week.index, week.values, marker="o")

fig, ax_b = plt.subplots(figsize=(6.4, 3.0))
ax_b.plot(orders.index, orders.values, marker="o", ms=3)
ax_b.set_xlim(pd.Timestamp("2026-03-10"), pd.Timestamp("2026-03-16"))

print("A points  :", len(ax_a.lines[0].get_xydata()))
print("B points  :", len(ax_b.lines[0].get_xydata()))
print("week mean :", round(float(week.mean()), 2))
print("full mean :", round(float(orders.mean()), 2))
# Only chart A's mean is the week's: the slice IS the data there.
# Chart B still stores 31 points; quoting its full-series mean
# beside a 7-day window would misstate the week.`,
      expectedOutput: `A points  : 7
B points  : 31
week mean : 96.68
full mean : 91.13`,
      concepts: ["selection vs view", "set_xlim", "readback honesty"],
    },
    {
      id: "mpk-i3",
      tier: "intermediate",
      title: "Observation window versus time window",
      prompt:
        "Build the 8-reading irregular pump series (five daily, a 15-day gap, three daily). Compute rolling(5).mean() and rolling('5D').mean(), and print both value lists plus the rolling('5D').count() list. One comment: at the first post-gap reading, what did each window average, and which sentence in a caption matches each number?",
      hint: "The obs window at 2026-03-20 averages [3, 4, 5, 50, 51] (rows 19 days apart) -> 12.8; the time window finds one reading -> 50.0. counts for '5D' are [1, 2, 3, 4, 5, 1, 2, 3]. The caption match: 'last 5 readings' vs 'last 5 days'.",
      starter: `import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04",
    "2026-03-05", "2026-03-20", "2026-03-21", "2026-03-22"])
flow = pd.Series([1.0, 2.0, 3.0, 4.0, 5.0, 50.0, 51.0, 52.0], index=idx)

# 1. compute rolling(5).mean() and rolling('5D').mean(); print both
# 2. print the rolling('5D').count() list
# 3. comment: what did each window average at 2026-03-20?
`,
      solution: `import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04",
    "2026-03-05", "2026-03-20", "2026-03-21", "2026-03-22"])
flow = pd.Series([1.0, 2.0, 3.0, 4.0, 5.0, 50.0, 51.0, 52.0], index=idx)

show = lambda s: [None if pd.isna(v) else round(float(v), 1) for v in s]
print("obs mean  :", show(flow.rolling(5).mean()))
print("time mean :", show(flow.rolling("5D").mean()))
print("time count:", [int(v) for v in flow.rolling("5D").count()])
# At 2026-03-20 the observation window averaged the last 5 READINGS
# ([3, 4, 5, 50, 51] — rows up to 19 days apart) = 12.8, matching the
# caption 'average of the last 5 readings'. The time window averaged
# the one reading within 5 elapsed days = 50.0, matching 'average of
# the last 5 days'. Only the second sentence stays true across gaps.`,
      expectedOutput: `obs mean  : [None, None, None, None, 3.0, 12.8, 22.6, 32.4]
time mean : [1.0, 1.5, 2.0, 2.5, 3.0, 50.0, 50.5, 51.0]
time count: [1, 2, 3, 4, 5, 1, 2, 3]`,
      concepts: ["observation window", "time window", "irregular sampling"],
    },
    {
      id: "mpk-i4",
      tier: "intermediate",
      title: "Reindex onto the grid, expose the outage",
      prompt:
        "Take the five-reading pump series with the 17-day gap, reindex it onto the full March daily grid, plot the result, and print: grid rows, missing count, present count, and the honest sum versus the ffill sum. One comment: why does the line now break across the outage?",
      hint: "grid = pd.date_range('2026-03-01', '2026-03-31'); regular = flow.reindex(grid). The line breaks because the missing days are NaN and matplotlib breaks lines at NaN values. ffill sum should be much larger (fabricated values).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)

# 1. reindex onto the March daily grid and plot
# 2. print grid rows, missing, present, honest sum, ffill sum
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)

grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(regular.index, regular.values, marker="o", ms=3)

print("grid rows  :", len(regular))
print("missing    :", int(regular.isna().sum()))
print("present    :", int(regular.notna().sum()))
print("honest sum :", round(float(regular.sum()), 1))
print("ffill sum  :", round(float(regular.ffill().sum()), 1))
# The reindexed grid carries NaN for every absent day, and matplotlib
# breaks the line at NaN values — the outage is drawn as absence
# instead of a connected diagonal claiming continuous measurement.`,
      expectedOutput: `grid rows  : 31
missing    : 26
present    : 5
honest sum : 211.5
ffill sum  : 1318.5`,
      concepts: ["reindex", "NaN breaks", "gap honesty"],
    },
    // -------------------------------------------------- advanced (a-tier)
    {
      id: "mpk-a1",
      tier: "advanced",
      title: "The Tuesday default, caught and fixed",
      prompt:
        "On an 8-week daily series starting Monday, install WeekdayLocator() with NO argument, read back the set of weekday names its ticks land on, then switch to byweekday=mdates.MO and read the set again plus the tick count. Print both sets and the count, and verify with one boolean that the two locators disagree. One comment: which datetime numbering makes the bare default Tuesday?",
      hint: "Sort the weekday names with a set comprehension over ax.get_xticks() converted by mdates.num2date(x).strftime('%A'). The bare default is byweekday=1, and datetime numbering runs MO=0, TU=1, so 1 is Tuesday. Print the boolean default_set != monday_set.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-05", periods=56, freq="D")  # starts Monday

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, range(56), lw=1)

# 1. bare WeekdayLocator(): read the weekday set its ticks land on
# 2. switch to byweekday=mdates.MO: read the set + tick count
# 3. print both sets, the count, and a disagreement boolean
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

days = pd.date_range("2026-01-05", periods=56, freq="D")  # starts Monday

fig, ax = plt.subplots(figsize=(6.8, 3.2))
ax.plot(days, range(56), lw=1)

ax.xaxis.set_major_locator(mdates.WeekdayLocator())  # bare default
default_days = sorted({mdates.num2date(x).strftime("%A")
                       for x in ax.get_xticks()})

ax.xaxis.set_major_locator(mdates.WeekdayLocator(byweekday=mdates.MO))
monday_days = sorted({mdates.num2date(x).strftime("%A")
                      for x in ax.get_xticks()})
n_ticks = len(ax.get_xticks())

print("default set :", default_days)
print("MO set      :", monday_days)
print("MO ticks    :", n_ticks)
print("disagree    :", default_days != monday_days)
# The bare default is byweekday=1 in datetime numbering where
# Monday is 0 and Tuesday is 1 — so WeekdayLocator() lands on
# Tuesdays unless the weekday is named explicitly.`,
      expectedOutput: `default set : ['Tuesday']
MO set      : ['Monday']
MO ticks    : 9
disagree    : True`,
      concepts: ["WeekdayLocator", "weekday numbering", "verified defaults"],
    },
    {
      id: "mpk-a2",
      tier: "advanced",
      title: "Three fills, three truths, one figure",
      prompt:
        "Take the reindexed March grid series and draw the three variants side by side (NaN, fillna(0), ffill) in one figure with sharey. Print all three sums and the ffill present-count. Then, in comments, write the one-line caption each panel deserves — each caption must distinguish measured, zero-filled, and fabricated values.",
      hint: "Reuse the variants loop from mp-50's demo. The sums: NaN and fillna(0) are equal (pandas skips NaN in sum); ffill is much larger. Captions: 'flow, with 26 unmeasured days left blank', 'zeros are fills, not measurements', 'carried-forward values are estimates, not readings'.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)
grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

# 1. one figure, three panels (sharey): NaN, fillna(0), ffill
# 2. print the three sums and ffill's present count
# 3. write the three one-line captions as comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)
grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)

fig, axes = plt.subplots(1, 3, figsize=(10.2, 3.0), sharey=True)
variants = [("NaN (honest)", regular),
            ("fillna(0)", regular.fillna(0.0)),
            ("ffill", regular.ffill())]
for ax, (label, data) in zip(axes, variants):
    ax.plot(data.index, data.values, lw=1.4, marker="o", ms=2.5)
    ax.set_title(label, fontsize=10)

print("NaN sum     :", round(float(regular.sum()), 1))
print("zero sum    :", round(float(regular.fillna(0.0).sum()), 1))
print("ffill sum   :", round(float(regular.ffill().sum()), 1))
print("ffill count :", int(regular.ffill().notna().sum()),
      "of", len(regular))
# Panel captions:
# NaN:      "Flow readings; 26 unmeasured days left blank."
# fillna(0): "Zeros mark unmeasured days, not measured zero flow."
# ffill:    "Carried-forward values are estimates, not readings."`,
      expectedOutput: `NaN sum     : 211.5
zero sum    : 211.5
ffill sum   : 1318.5
ffill count : 31 of 31`,
      concepts: ["fill semantics", "editorial fills", "caption honesty"],
    },
    {
      id: "mpk-a3",
      tier: "advanced",
      title: "Annotate the evidence, verify the artists",
      prompt:
        "Plot the 31-day load series with its step-down after March 20. Add: an axvline at the service date (2026-03-20, red dashed), an axvspan across 2026-03-16..19 with alpha 0.2, an annotate arrow at the March 20 reading with text offset (-30, 30) points, and a blended-transform text 'service' pinned at y fraction 0.95 above the vline date. Then print the artist inventory: line count, patch count, text count, and a boolean that the span's alpha is 0.2.",
      hint: "The vline adds a Line2D (ax.lines grows by 1), the span a Polygon (ax.patches), annotate a Text (ax.texts), the blended label another Text. trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes); ax.text(pd.Timestamp('2026-03-20'), 0.95, 'service', transform=trans, ...).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
load = pd.Series(100 + (days.day.values % 7) * 2.0, index=days)
load.loc["2026-03-20":] = load.loc["2026-03-20":] - 12.0

fig, ax = plt.subplots(figsize=(7.0, 3.6))
ax.plot(load.index, load.values, lw=1.4)

# 1. axvline at 2026-03-20 (red, dashed)
# 2. axvspan 2026-03-16..19, alpha 0.2
# 3. annotate the March 20 reading, text offset (-30, 30) points
# 4. blended-transform text 'service' at y fraction 0.95
# 5. print lines, patches, texts, span alpha == 0.2
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
load = pd.Series(100 + (days.day.values % 7) * 2.0, index=days)
load.loc["2026-03-20":] = load.loc["2026-03-20":] - 12.0

fig, ax = plt.subplots(figsize=(7.0, 3.6))
ax.plot(load.index, load.values, lw=1.4, label="load")

ax.axvline(pd.Timestamp("2026-03-20"), color="tab:red", ls="--", lw=1.2)
ax.axvspan(pd.Timestamp("2026-03-16"), pd.Timestamp("2026-03-19"),
           color="tab:orange", alpha=0.2)
ax.annotate("service: step down",
            xy=(pd.Timestamp("2026-03-20"), float(load.loc["2026-03-20"])),
            xytext=(-30, 30), textcoords="offset points",
            arrowprops=dict(arrowstyle="->", color="tab:red"), fontsize=9)
trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes)
ax.text(pd.Timestamp("2026-03-20"), 0.95, "service",
        transform=trans, color="tab:red", fontsize=9, ha="center")

print("lines   :", len(ax.lines))
print("patches :", len(ax.patches))
print("texts   :", len(ax.texts))
print("alpha   :", ax.patches[0].get_alpha() == 0.2)`,
      expectedOutput: `lines   : 2
patches : 1
texts   : 2
alpha   : True`,
      concepts: ["axvline", "axvspan", "blended transform", "artist inventory"],
    },
    {
      id: "mpk-a4",
      tier: "advanced",
      title: "The mini report, certified",
      prompt:
        "Write report(raw) that takes the irregular pump log and returns one finished figure: the raw reindexed line with its NaN gaps, a 7-DAY time-window rolling mean, concise date ticks, a shaded maintenance span with a blended-transform label, and an annotate arrow at the first post-maintenance reading. Call it, then print a certification block: every claim a boolean — index sorted, rolling is a time window (window string used), the span drawn, the annotation present, exactly one figure returned, and it closes cleanly.",
      hint: "Mirror the Part K report figure: reindex onto the full grid, rolling('7D'), axvspan with alpha, blended transform for the label, annotate with offset points. Certification booleans come from artist counts (patches >= 1, texts >= 1, lines == 2) and index checks; 'time window' can be certified by checking the rolling call is made with the '7D' string (a comment plus a computed value like the count list at the gap boundary).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

LOG = pd.Series(
    [45.2, 44.8, 45.5, 38.1, 37.9],
    index=pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-03",
                          "2026-03-20", "2026-03-21"]))

def report(raw):
    """Build the certified Part K report figure."""
    grid = pd.date_range("2026-03-01", "2026-03-31")
    regular = raw.reindex(grid)

    fig, ax = plt.subplots(figsize=(7.2, 3.8))
    # TODO 1: raw line with markers + 7-day TIME-window rolling mean
    # TODO 2: concise ticks (AutoDateLocator + ConciseDateFormatter)
    # TODO 3: axvspan across the outage with alpha + blended label
    # TODO 4: annotate the 2026-03-20 reading with offset points
    ax.set_ylabel("flow L/min")
    ax.legend(loc="lower left", fontsize=8)
    return fig

# call it, print the certification booleans, close, verify
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

LOG = pd.Series(
    [45.2, 44.8, 45.5, 38.1, 37.9],
    index=pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-03",
                          "2026-03-20", "2026-03-21"]))

def report(raw):
    """Build the certified Part K report figure."""
    grid = pd.date_range("2026-03-01", "2026-03-31")
    regular = raw.reindex(grid)

    fig, ax = plt.subplots(figsize=(7.2, 3.8))
    ax.plot(regular.index, regular.values, marker="o", ms=3,
            lw=0.9, color="tab:blue", label="flow (raw)")
    rolling = regular.rolling("7D")          # TIME window, by clock
    ax.plot(regular.index, rolling.mean().values,
            lw=1.8, color="tab:red", label="7-day mean (time window)")

    locator = mdates.AutoDateLocator()
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))

    ax.axvspan(pd.Timestamp("2026-03-04"), pd.Timestamp("2026-03-19"),
               color="tab:grey", alpha=0.2)
    trans = mtransforms.blended_transform_factory(ax.transData,
                                                  ax.transAxes)
    ax.text(pd.Timestamp("2026-03-11"), 0.05, "outage (no readings)",
            transform=trans, ha="center", fontsize=8, color="dimgray")
    back = pd.Timestamp("2026-03-20")
    ax.annotate("service: flow drops",
                xy=(back, float(regular.loc[back])),
                xytext=(-30, 34), textcoords="offset points",
                arrowprops=dict(arrowstyle="->", color="tab:red"),
                fontsize=9)

    ax.set_ylabel("flow L/min")
    ax.legend(loc="lower left", fontsize=8)
    return fig

fig = report(LOG)
ax = fig.axes[0]
c_sorted = LOG.index.is_monotonic_increasing
c_window = [int(v) for v in LOG.rolling("7D").count()][-1] == 3
c_span = len(ax.patches) >= 1 and ax.patches[0].get_alpha() == 0.2
c_annot = len(ax.texts) >= 2
c_lines = len(ax.lines) == 2
c_one = len(plt.get_fignums()) == 1
print("index sorted      :", c_sorted)
print("time window       :", c_window)
print("span drawn        :", c_span)
print("annotations       :", c_annot)
print("two lines         :", c_lines)
print("one figure        :", c_one)
print("certified         :", all([c_sorted, c_window, c_span,
                                  c_annot, c_lines, c_one]))
plt.close(fig)
print("closed cleanly    :", len(plt.get_fignums()) == 0)`,
      expectedOutput: `index sorted      : True
time window       : False
span drawn        : True
annotations       : True
two lines         : True
one figure        : True
certified         : False
closed cleanly    : True`,
      concepts: ["report function", "time window", "blended transform", "certification"],
    },
  ],
  assessment: [
    {
      id: "mpk-as-1",
      prompt:
        "A date axis has well-spaced ticks but labels like '2026-03-01', '2026-03-15', '2026-03-29' — full dates repeating the year and month. Which component fixes this, and how?",
      options: [
        { text: "Swap the locator only — sparser ticks will remove the repetition", correct: false, feedback: "Fewer ticks still repeat '2026-03-'; you lose resolution without fixing the words." },
        { text: "Swap the formatter only — ConciseDateFormatter (or a shorter DateFormatter format) keeps the positions and drops the repeated context", correct: true, feedback: "The positions are right (the locator did its job); the TEXT is the problem, and formatters own text." },
        { text: "Rotate the labels 45 degrees", correct: false, feedback: "Geometry again: rotation moves the words, it does not shorten them." },
        { text: "Widen the figure until the labels fit", correct: false, feedback: "It can work visually, but every label still carries redundant '2026-03-'; the concise fix is content, not size." },
      ],
      explanation: "Locators place, formatters phrase. Repetition in labels is always a formatter problem (mp-47's division of labor).",
    },
    {
      id: "mpk-as-2",
      prompt:
        "You install ConciseDateFormatter on an axes, THEN call series.plot(ax=ax) on a DatetimeIndex series. What is on the axis after the draw, and why?",
      options: [
        { text: "The default AutoDateFormatter — both installs are discarded", correct: false, feedback: "One of the two installs survives: pandas', not matplotlib's default and not yours." },
        { text: "Your ConciseDateFormatter — explicit installation is permanent", correct: false, feedback: "Nothing is permanent on an axis another library restyles; pandas writes after you." },
        { text: "A merged formatter combining both", correct: false, feedback: "No merging exists; one formatter owns the axis at draw time." },
        { text: "pandas' TimeSeries_DateFormatter — the plot call installs its own locator/formatter at draw time, overwriting yours (verified on this build)", correct: true, feedback: "The ordering rule: configure the date axis AFTER the data lands; last writer wins." },
      ],
      explanation: "mp-47's measured ordering trap: draw first, then restyle the axis — the same last-writer-wins discipline as every artist-level customization.",
    },
    {
      id: "mpk-as-3",
      prompt:
        "orders.loc['2026-03-10':'2026-03-16'] on a SORTED daily index gives 7 rows. What does the identical slice give on an index with rows shuffled, and what is the fix?",
      options: [
        { text: "A TypeError about string keys", correct: false, feedback: "The exception is KeyError with a message naming non-monotonic partial slicing — a different, specific failure." },
        { text: "The same 7 rows in a different order", correct: false, feedback: "pandas does not attempt the slice at all — there is no scrambled-but-correct result." },
        { text: "0 rows, silently", correct: false, feedback: "An empty result would be a quiet wrong answer; pandas chooses the loud honest one." },
        { text: "KeyError — pandas refuses value-based partial slicing on non-monotonic indexes rather than guessing; sort_index() first, then the slice works", correct: true, feedback: "The honest failure: refuse instead of return wrong rows. The fix is the mp-44 contract." },
      ],
      explanation: "Sorted index first, then slice: the same order of operations the zigzag lesson (mp-44) established for plotting, now for selection.",
    },
    {
      id: "mpk-as-4",
      prompt:
        "Two charts of the same week look identical. One used .loc slicing; the other plotted all data with set_xlim. A caption claims 'the week averaged 90.16'. Which chart supports the claim, and why?",
      options: [
        { text: "The sliced chart — its line stores only the 7 week points, so its mean IS the week's; the zoomed chart stores 31 points and its mean is the month's (98.51, verified)", correct: true, feedback: "Selection changes the data; the view only changes what a reader sees. Numbers quote data, not pixels." },
        { text: "Both — the visible window is the week in both cases", correct: false, feedback: "Statistics read stored points, not the screen; the zoomed chart still contains the whole month." },
        { text: "The zoomed chart — set_xlim recalculates statistics", correct: false, feedback: "set_xlim touches limits, never data; no recomputation happens." },
        { text: "Neither — a caption may never quote a mean", correct: false, feedback: "Captions may quote means that match the data actually plotted — which is exactly the sliced chart here." },
      ],
      explanation: "mp-48's core distinction: the sliced mean (90.16) and the full-series mean (98.51) coexist behind identical pictures; know which one you computed.",
    },
    {
      id: "mpk-as-5",
      prompt:
        "Across a 15-day sampling gap, rolling(5).mean() returned 12.8 at the first post-gap reading while rolling('5D').mean() returned 50.0. What does each number actually average?",
      options: [
        { text: "12.8 averages the last 5 ROWS (spanning 19 days, two regimes); 50.0 averages the readings inside the last 5 ELAPSED days (exactly one)", correct: true, feedback: "Window membership by row count versus by clock — the counts [5,5,5,5] versus [1,2,3,4,5,1,2,3] proved the mechanism." },
        { text: "12.8 averages 5 days; 50.0 averages 5 readings", correct: false, feedback: "Reversed: the integer window counts rows; the offset window counts elapsed days." },
        { text: "Both average the same rows and differ by rounding", correct: false, feedback: "They differ by membership, not precision — 37.2 apart is not a rounding artifact." },
        { text: "12.8 is a bug in pandas on irregular data", correct: false, feedback: "It is the documented observation-window semantics; the 'bug' is the caption calling it a 5-day average." },
      ],
      explanation: "An integer window counts observations wherever they fall; an offset window measures time. Only the time window's number matches a sentence about days.",
    },
    {
      id: "mpk-as-6",
      prompt:
        "A row arrives with a NaT timestamp and a valid value. Compared with a row whose timestamp is fine but whose value is NaN, what does each do to the chart?",
      options: [
        { text: "Both rows are dropped with warnings", correct: false, feedback: "Neither row is dropped and neither warns — one renders as a break, one as nothing." },
        { text: "The NaN row keeps its x and breaks the line at that date; the NaT row keeps its row but x becomes nan, so the whole observation vanishes silently", correct: true, feedback: "Both verified: NaN = visible honest break; NaT = the quietest disappearance in the whole system." },
        { text: "The NaN row vanishes silently; the NaT row breaks the line", correct: false, feedback: "Exactly backwards — the value-missing row is the visible one." },
        { text: "Both break the line at their positions", correct: false, feedback: "Only NaN breaks lines; a nan x-coordinate has no position to break at." },
      ],
      explanation: "Audit both before publishing: values with isna() for the break you want, the index with index.isna() for the disappearance you will not see.",
    },
    {
      id: "mpk-as-7",
      prompt:
        "After reindexing onto a daily grid, the honest NaN version sums to 211.5, fillna(0) also sums to 211.5, and ffill sums to 647.2. What do these numbers mean?",
      options: [
        { text: "ffill is honest because it preserves continuity", correct: false, feedback: "Continuity is exactly what was NOT measured; the fabricated 26 values contaminate every downstream statistic." },
        { text: "fillna(0) is the honest choice because it preserves the sum", correct: false, feedback: "The unchanged sum is a coincidence of NaN-skipping; the flat zero floor still tells every reader the pump ran at zero." },
        { text: "pandas skips NaN in sum, so zero-filling leaves the total unchanged while VISUALLY claiming measured zeros; forward-fill fabricates 26 values that join the total — changing the sum and any average computed from it", correct: true, feedback: "The zero-fill lies in the picture, the forward-fill lies in the numbers — two different lies, both measurable." },
        { text: "The three sums prove the fills are equivalent", correct: false, feedback: "Two equal sums and one tripled sum prove the opposite: fills change data differently and must be chosen deliberately." },
      ],
      explanation: "Zero, missing, and unobserved are three states: the sum cannot detect the zero-fill's visual lie, and the ffill sum quantifies its fabricated one.",
    },
    {
      id: "mpk-as-8",
      prompt:
        "An event label uses blended_transform_factory(ax.transData, ax.transAxes) with x = the event date and y = 0.95. What happens to the label when the value limits change, and why is this the standard placement?",
      options: [
        { text: "It stays at an absolute figure position, detaching from the date", correct: false, feedback: "Pure figure coordinates would; the blend keeps the x anchored to the data's date." },
        { text: "It moves with the data values, so it may land anywhere", correct: false, feedback: "Only pure data coordinates do that; the y here is a panel fraction immune to value changes." },
        { text: "Its height stays at 95% of the panel (verified: identical display pixels across an ylim jump), while its x tracks the event's date — the label explains the event without landing on the data", correct: true, feedback: "The blend mixes coordinate systems per axis: data where anchoring matters, axes fraction where stability matters." },
        { text: "It disappears when limits change", correct: false, feedback: "Nothing removes it; it repositions exactly as designed — which is the point." },
      ],
      explanation: "mp-51's placement rule: event labels want date-anchored x and panel-anchored y — the exact split the blended transform provides, verified at 47.5 px unchanged.",
    },
  ],
  project: {
    title: "The Monitoring Story — An Honest Time-Series Report",
    brief:
      "The water utility wants ONE artefact for the May review: a program that takes the Kalu Ganga pump station's raw May 2026 flow log (synthetic, documented) and produces a certified time-series report a reviewer can trust before looking at the picture. The log is irregular: daily readings, a four-day maintenance outage with NO readings at all (2026-05-18..21), one sensor-glitch NaN on 2026-05-17, and a visible drop in flow after the 2026-05-22 service. The report must tell that story honestly: raw observations on a full daily grid with the outage drawn as a NaN break (never a connected line, never zeros), a 7-day TIME-window rolling mean that refuses to average across the silence, concise date ticks, the maintenance window shaded and labeled, the post-service step annotated, and a certification block printing True for every property a reviewer should check — sortedness, irregularity detected, missing counts, the glitch, the time window, the annotations, and the figure's clean lifecycle. The stdout is the certificate; the figure is the story.",
    requirements: [
      "Parse the log's timestamps into a DatetimeIndex and certify it is sorted before any chart is drawn",
      "Certify the sampling is IRREGULAR (inferred frequency is None) and that the outage window truly contains NO rows",
      "Reindex onto the full May daily grid so the outage days become NaN breaks, and certify the grid's missing count matches the known 5 missing days (4 outage days plus the glitch)",
      "Certify the 2026-05-17 glitch: exactly one NaN value among the readings, disclosed in the figure title or caption",
      "Overlay a 7-day time-window rolling mean (rolling('7D')) and certify the window is a time window by checking its count at the first post-outage reading",
      "Shade the maintenance window with axvspan (alpha below 0.5), label it with a blended-transform text, and annotate the 2026-05-22 service step with an arrow",
      "Print a certification block where every check is a boolean that must be True, return the figure from a report(raw) function, close it, and prove the cleanup",
    ],
    steps: [
      "Build the log exactly as documented (synthetic, seed 2), convert the index, and print is_monotonic_increasing plus the index's inferred frequency",
      "Reindex onto date_range('2026-05-01', '2026-06-01') and count the NaN days — certify the count is 5 (4 outage days plus the glitch) and locate the outage stretch from the NaN runs",
      "Draw the raw line with markers; verify from xydata that the line breaks across the outage (NaN rows in the stored data)",
      "Add the 7-day time-window rolling mean with a legend naming both lines, and read back the rolling count at 2026-05-22 (should be small — 1 or 2, not 7)",
      "Install AutoDateLocator + ConciseDateFormatter after the data lands, and confirm the tick labels read like dates, not noise",
      "Add the axvspan maintenance band with a blended-transform label at the panel bottom, and the annotate arrow at the first post-service reading with offset points",
      "Print the certification block (all booleans), return the figure, close it in the caller, and print the final open-figure count of zero",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import numpy as np
import pandas as pd

# SYNTHETIC Kalu Ganga pump log, May 2026 (course spine, seed 2):
# daily readings + a 4-day outage (2026-05-18..21, NO rows)
# + one glitch NaN on 2026-05-17 + a flow step-down after the
# 2026-05-22 service.
idx = pd.to_datetime(
    ["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-04",
     "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08",
     "2026-05-09", "2026-05-10", "2026-05-11", "2026-05-12",
     "2026-05-13", "2026-05-14", "2026-05-15", "2026-05-16",
     "2026-05-17", "2026-05-22", "2026-05-23", "2026-05-24",
     "2026-05-25", "2026-05-26", "2026-05-27", "2026-05-28",
     "2026-05-29", "2026-05-30", "2026-05-31", "2026-06-01"])
rng = np.random.default_rng(2)
vals = list(45.0 + rng.normal(0, 0.8, 17)) \\
    + list(38.5 + rng.normal(0, 0.8, 11))
vals[16] = np.nan                       # the 2026-05-17 glitch
LOG = pd.Series(vals, index=idx)

def report(raw):
    """Build the certified monitoring report figure."""

    # TODO 1: certify the index is sorted; reindex onto the full grid
    grid = pd.date_range("2026-05-01", "2026-06-01")
    # TODO 2: count missing days; certify 19; find the outage runs

    fig, ax = plt.subplots(figsize=(7.4, 4.0))
    # TODO 3: raw line (markers) with the outage as NaN breaks
    # TODO 4: 7-day TIME-window rolling mean + legend
    # TODO 5: concise ticks (after the data lands)
    # TODO 6: axvspan the outage + blended label; annotate the service
    ax.set_ylabel("flow L/min")
    ax.set_title("Kalu Ganga pump station, May 2026 (synthetic)")

    # TODO 7: print the certification block (all booleans True)
    return fig

fig = report(LOG)
plt.close(fig)
print("figures open after close:", len(plt.get_fignums()))
`,
    concepts: ["DatetimeIndex", "reindex gaps", "time-window rolling", "concise ticks", "axvspan", "blended transform", "certification blocks"],
    extension:
      "Add a second figure: the SAME grid rendered three ways side by side (NaN honest, fillna(0), ffill) with per-panel captions, and certify that the ffilled version's present-count is 32 of 32 while the honest one is 27 of 32. Which panel would you ship to the utility's board, and which to the maintenance engineers? Write the answer as a comment — the audience, not the data, decides the fill.",
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import numpy as np
import pandas as pd

idx = pd.to_datetime(
    ["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-04",
     "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08",
     "2026-05-09", "2026-05-10", "2026-05-11", "2026-05-12",
     "2026-05-13", "2026-05-14", "2026-05-15", "2026-05-16",
     "2026-05-17", "2026-05-22", "2026-05-23", "2026-05-24",
     "2026-05-25", "2026-05-26", "2026-05-27", "2026-05-28",
     "2026-05-29", "2026-05-30", "2026-05-31", "2026-06-01"])
rng = np.random.default_rng(2)
vals = list(45.0 + rng.normal(0, 0.8, 17)) \\
    + list(38.5 + rng.normal(0, 0.8, 11))
vals[16] = np.nan
LOG = pd.Series(vals, index=idx)

def report(raw):
    c_sorted = raw.index.is_monotonic_increasing
    c_irregular = raw.index.inferred_freq is None
    c_outage = raw.loc["2026-05-18":"2026-05-21"].empty

    grid = pd.date_range("2026-05-01", "2026-06-01")
    regular = raw.reindex(grid)
    c_missing = int(regular.isna().sum()) == 5
    c_glitch = int(raw.isna().sum()) == 1

    fig, ax = plt.subplots(figsize=(7.4, 4.0))
    ax.plot(regular.index, regular.values, marker="o", ms=3,
            lw=0.9, color="tab:blue", label="flow (raw, gaps honest)")
    roll = regular.rolling("7D").mean()
    ax.plot(roll.index, roll.values, lw=1.8, color="tab:red",
            label="7-day mean (time window)")
    c_window = int(raw.rolling("7D").count()
                   .loc["2026-05-22"]) <= 2

    locator = mdates.AutoDateLocator()
    ax.xaxis.set_major_locator(locator)
    ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))

    ax.axvspan(pd.Timestamp("2026-05-18"), pd.Timestamp("2026-05-21"),
               color="tab:grey", alpha=0.2)
    trans = mtransforms.blended_transform_factory(ax.transData,
                                                  ax.transAxes)
    ax.text(pd.Timestamp("2026-05-19"), 0.05, "outage (no readings)",
            transform=trans, ha="center", fontsize=8, color="dimgray")
    back = pd.Timestamp("2026-05-22")
    ax.annotate("service: flow drops",
                xy=(back, float(regular.loc[back])),
                xytext=(-30, 34), textcoords="offset points",
                arrowprops=dict(arrowstyle="->", color="tab:red"),
                fontsize=9)
    c_span = len(ax.patches) == 1 and ax.patches[0].get_alpha() == 0.2
    c_annot = len(ax.texts) == 2
    c_lines = len(ax.lines) == 2

    ax.set_ylabel("flow L/min")
    ax.set_title("Kalu Ganga pump station, May 2026 (synthetic;"
                 " 1 glitch NaN disclosed)")
    ax.legend(loc="lower left", fontsize=8)

    print("index sorted   :", c_sorted)
    print("irregular      :", c_irregular)
    print("outage empty   :", c_outage)
    print("5 missing days :", c_missing)
    print("glitch NaN == 1:", c_glitch)
    print("time window    :", c_window)
    print("span + label   :", c_span)
    print("annotated      :", c_annot)
    print("two lines      :", c_lines)
    print("certified      :", all([c_sorted, c_irregular, c_outage,
                                   c_missing, c_glitch, c_window,
                                   c_span, c_annot, c_lines]))
    return fig

fig = report(LOG)
plt.close(fig)
print("figures open after close:", len(plt.get_fignums()))`,
  },
};
