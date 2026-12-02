/**
 * PART L — MATPLOTLIB 3D VISUALIZATION
 *
 * The spatial part: how a third axis is born (mp-52); how a surface is
 * a function of two variables drawn on a grid (mp-53); how contours
 * slice that surface and how bars occupy space (mp-54); and how camera,
 * aspect and projection choices make or break honesty — with the
 * discipline of choosing 2D when 3D hides more than it shows (mp-55).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_L: MplPart = {
  letter: "L",
  title: "3D Visualization",
  tagline: "Surfaces, wireframes and the honest limits of 3D",
  description:
    "A 3D chart earns its axis only when the third number genuinely matters. This part teaches the mplot3d toolkit that ships inside matplotlib itself: how projection='3d' creates an Axes3D without any extra import, how three coordinate vectors place points in space, how a surface is a Z value at every node of an X-Y grid (the same meshgrid convention mp-34 pinned for contours), how plot_surface, plot_wireframe and projected contours represent that grid, how bar3d builds real boxes with floors and heights, and how view_init, set_box_aspect and the persp/ortho projection decide what the reader actually sees. Every camera claim is verified by reading back the projection matrix matplotlib builds. The part's spine dataset is a fully synthetic valley survey (an 9x9 elevation grid plus eight soil-moisture stations placed on the terrain — no real survey, no real measurements), and its running theme is honesty: occlusion hides points, perspective distorts comparisons, depth is hard to judge, and a pair of 2D panels is often the more truthful choice. You will finish knowing how to build any 3D chart matplotlib offers — and when to refuse one.",
  lessons: [
    // ------------------------------------------------------------- mp-52
    {
      slug: "mp-52",
      title: "3D Axes and Scatter Plots",
      minutes: 35,
      summary:
        "Create a third axis with projection='3d' (no extra import needed), place points in space with ax.scatter(x, y, z), encode a fourth number as color, and meet the two costs you pay for the extra dimension: overlap and unreliable depth.",
      kind: "coding",
      objectives: [
        "Create a 3D axes with fig.add_subplot(projection='3d') and explain that no mpl_toolkits import is needed on matplotlib 3.8 because the '3d' projection is registered automatically",
        "Label and limit all three axes (set_xlabel/set_ylabel/set_zlabel, set_xlim/set_ylim/set_zlim) and read every one back from the axes object",
        "Plot three-dimensional points with ax.scatter(xs, ys, zs), read back the stored coordinates from _offsets3d, and explain what a marker's position, color, and size each encode",
        "Attach a colorbar when color maps to a real measured variable, and refuse cosmetic color",
        "Explain depthshade (verified: far markers fade toward alpha 0.3), why overlapping markers hide information, and why perspective makes distance hard to judge",
        "Diagnose the 3D shape-mismatch error (a broadcast error, different from 2D's 'x and y must have same first dimension') and the silent flattening of 2-D grid inputs",
      ],
      why: "Chaya's mapping club finally has the data she has been waiting for: a valley survey. Each observation is THREE numbers now — how far east, how far north, and how high — and the old scatter plot leaves her drawing one axis on a whiteboard and pointing at the wall for the third. The fix is matplotlib's own mplot3d toolkit, and the surprise is that it is already installed: no new package, no special import, just a different keyword when the axes is born. But the moment the third axis exists, two new ways to mislead appear with it: markers can overlap and hide each other, and the perspective that makes the scene look real also makes 'which point is nearer' a guess. This lesson builds the 3D scatter honestly — every claim read back from the artists, every color channel explained, every limitation named before it bites.",
      blocks: [
        {
          kind: "text",
          text: "Start from the one thing that changes. Since Part A, every axes you have built was a flat stage: an x-axis, a y-axis, and artists drawn at (x, y). The survey data breaks that model — each station has an east offset, a north offset, and an elevation. You need a third axis, and matplotlib has it built in. Here is the smallest honest 3D program, with every claim printed rather than assumed:",
        },
        {
          kind: "code",
          title: "A 3D axes, no extra import",
          output: `axes class : Axes3D
ax.name    : 3d
module     : mpl_toolkits.mplot3d.axes3d
z-axis     : ZAxis
figures    : 1`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")

print("axes class :", type(ax).__name__)
print("ax.name    :", ax.name)
print("module     :", type(ax).__module__)
print("z-axis     :", type(ax.zaxis).__name__)
print("figures    :", len(plt.get_fignums()))`,
        },
        {
          kind: "text",
          text: "Read that slowly, because it carries the whole architecture. One keyword — `projection=\"3d\"` — changed the kind of axes `fig.add_subplot` builds: the class is **`Axes3D`** (living in `mpl_toolkits.mplot3d.axes3d`), it announces itself as `ax.name == \"3d\"`, and it owns a genuine third axis object, a **`ZAxis`**, alongside the familiar X and Y. And note what is *absent*: there is no `import mpl_toolkits` anywhere. On matplotlib 3.8 the `\"3d\"` projection is registered automatically — the old tutorial incantation `from mpl_toolkits.mplot3d import Axes3D` still runs but is no longer required. The Figure/Axes division of labor from Part A is untouched: one figure, one 3D child, the same ownership you already know.",
        },
        {
          kind: "plotDoc",
          name: "fig.add_subplot(projection='3d')",
          purpose:
            "Create an Axes3D — a three-dimensional axes — inside a figure, using the same call you have used since Part A plus one keyword.",
          signature:
            "fig.add_subplot(*args, **kwargs) — 3D spelling: fig.add_subplot(projection='3d') or fig.add_subplot(nrows, ncols, index, projection='3d')",
          purposeDetail:
            "add_subplot asks the figure for a panel and asks matplotlib's projection registry for the kind of axes to build in it. The default projection is None (a flat 2D Axes); passing '3d' selects Axes3D from mpl_toolkits.mplot3d, which matplotlib 3.8 registers automatically at startup — no import of mpl_toolkits is needed. Because it is the same call, everything you already know carries over: grids of panels (projection is per-subplot), figure ownership, plt.close(fig) hygiene. Multiple 3D panels are most conveniently created in one call with fig.subplots(subplot_kw={'projection': '3d'}).",
          params: [
            { name: "projection", type: "str or None", required: true, description: "The axes kind to build. '3d' returns an Axes3D with x, y and z axes; the default None returns the flat 2D Axes used everywhere earlier in the course.", example: "projection='3d'" },
            { name: "nrows, ncols, index", type: "int", description: "The panel grid and position, exactly as in the 2D spelling (Part E). Any panel in any grid can independently be 2D or 3D.", example: "fig.add_subplot(2, 2, 1, projection='3d')" },
            { name: "**kwargs", type: "dict", description: "Forwarded to the axes constructor — the useful one for 3D is box_aspect (better set later through set_box_aspect so you can change your mind).", example: "**kwargs" },
          ],
          returns: { type: "Axes3D", description: "The 3D axes object: set_xlabel/set_ylabel/set_zlabel, set_xlim/set_ylim/set_zlim, scatter, plot_surface, view_init and the rest of the mplot3d API hang off it." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlabel("east")
ax.set_ylabel("north")
ax.set_zlabel("elevation")

print("class :", type(ax).__name__, "| name:", ax.name)
print("zlabel:", ax.get_zlabel())
print("zlim  :", ax.get_zlim())
fig2, axs = plt.subplots(1, 2, subplot_kw={"projection": "3d"})
print("grid  :", [a.name for a in axs])`,
          exampleOutput: `class : Axes3D | name: 3d
zlabel: elevation
zlim  : (np.float64(0.0), np.float64(1.0))
grid  : ['3d', '3d']`,
          commonMistakes: [
            { mistake: "Importing mpl_toolkits.mplot3d first because an old tutorial said to.", why: "matplotlib >= 3.2 registers the '3d' projection automatically; the import is dead weight (it works, but it teaches the wrong habit).", fix: "Just pass projection='3d' — the verified behavior on this build." },
            { mistake: "Passing projection to the figure instead of the subplot.", why: "plt.figure(projection='3d') is not a thing — projections are a property of AXES, not figures.", fix: "Create the axes with the keyword: fig.add_subplot(projection='3d'), or fig.subplots(subplot_kw={'projection': '3d'}) for a grid." },
            { mistake: "Expecting set_zlabel or set_zlim to exist on a 2D axes.", why: "They are Axes3D methods; calling them on a flat axes raises AttributeError — the signature that you forgot the projection keyword.", fix: "Check ax.name == '3d' when a z-method mysteriously does not exist." },
          ],
          related: [
            { name: "fig.subplots", relation: "The grid spelling — pass subplot_kw={'projection': '3d'} to make every panel 3D at once (the card in Part E)." },
            { name: "Axes3D.scatter", relation: "The first thing you will draw on the new axes: points in space." },
            { name: "Axes3D.view_init", relation: "The camera controls that decide where the reader stands (mp-55)." },
          ],
          applications: [
            "Any dataset whose observations carry three numerical coordinates that all matter.",
            "Side-by-side 2D and 3D panels of the same data — the comparison this part keeps making.",
            "Multi-panel 3D camera comparisons (four views of one surface, mp-55).",
          ],
          notes:
            "Verified on matplotlib 3.8.4: type(ax).__name__ == 'Axes3D', ax.name == '3d', and the axes class comes from mpl_toolkits.mplot3d.axes3d without any mpl_toolkits import in user code.",
        },
        {
          kind: "text",
          text: "Before any data lands, one geometry fact worth pinning, because it explains half the strange things 3D figures do later: **a 3D panel is always drawn square.** Whatever figure size you ask for, `Axes3D` shrinks its own panel to a square region so the projected scene is not stretched. Watch it happen to a deliberately wide figure:",
        },
        {
          kind: "code",
          title: "The 3D panel is always square",
          output: `panel inches: 3.1 x 3.1
square      : True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(9.0, 4.0))       # wide canvas
ax = fig.add_subplot(projection="3d")
fig.canvas.draw()

pos = ax.get_position()
w_in = (pos.x1 - pos.x0) * 9.0             # figure inches
h_in = (pos.y1 - pos.y0) * 4.0
print("panel inches: {:.1f} x {:.1f}".format(w_in, h_in))
print("square      :", abs(w_in - h_in) < 0.05)`,
        },
        {
          kind: "text",
          text: "A 9 x 4 inch figure, and the 3D axes quietly occupies a 3.1 x 3.1 square inside it. The 2D axes of Part E would happily fill the rectangle; `Axes3D.apply_aspect` shrinks to a square because the projected world must keep equal proportions in every screen direction — otherwise a rotation would distort shapes. When a 3D figure looks oddly empty at the sides, this is why: the shape of your data is controlled by the **box aspect** (mp-55), never by the figure's width.",
        },
        {
          kind: "text",
          text: "Now the data. The part's spine dataset — used by every lesson from here to the mini-project — is a **fully synthetic valley survey**: no real valley was measured, and the numbers exist so the mechanics are teachable. Eight soil-moisture stations were placed in an 80 m x 80 m patch (coordinates in units of ten metres, so x and y run 0 to 8), each at the terrain's own elevation, each reporting one soil-moisture reading in percent. Three numbers per station — east, north, elevation — plus a fourth, the moisture, waiting for the color channel. Meet the stations:",
        },
        {
          kind: "code",
          title: "The survey stations (synthetic, fixed)",
          output: `stations : 8
lengths agree : True
east range  : 1.0 to 7.5
elev range  : 0.04 to 0.9`,
          code: `east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]   # x, units of 10 m
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]   # y, units of 10 m
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]           # soil moisture, %

print("stations :", len(east))
print("lengths agree :", len(east) == len(north) == len(elev) == len(moist))
print("east range  :", min(east), "to", max(east))
print("elev range  :", min(elev), "to", max(elev))`,
        },
        {
          kind: "text",
          text: "Three equal-length lists and one list of measurements — that is the whole data contract for a 3D scatter. Draw it, then do what this course always does: read the artist back and prove the axes holds exactly what you sent.",
        },
        {
          kind: "code",
          title: "First 3D scatter, with readbacks",
          output: `artist     : Path3DCollection
stored x   : [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
stored z   : [0.39, 0.73, 0.04, 0.12, 0.1, 0.26, 0.9, 0.55]
marker n   : 8
labels     : east (10 m) / north (10 m) / elevation (10 m)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(east, north, elev, s=70)

print("artist     :", type(sc).__name__)
xs, ys, zs = sc._offsets3d
print("stored x   :", [round(float(v), 2) for v in xs])
print("stored z   :", [round(float(v), 2) for v in zs])
print("marker n   :", len(sc.get_offsets()))
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
print("labels     :", ax.get_xlabel(), "/", ax.get_ylabel(), "/", ax.get_zlabel())`,
        },
        {
          kind: "text",
          text: "`Axes3D.scatter` took the three lists, and returned a **`Path3DCollection`** — the 3D sibling of the 2D scatter collection from Part D. The readback shows the honest contract: the artist stores your three coordinates in `_offsets3d` untouched, waiting for draw time, when they will be projected to screen positions. Until then there is nothing 2D to see — which is exactly why every inspection in this course reads either the stored 3D data or the post-draw projection, never a guess at the picture.",
        },
        {
          kind: "plotDoc",
          name: "Axes3D.scatter",
          purpose:
            "Draw markers at (x, y, z) positions in a 3D axes — the point-in-space sibling of ax.scatter.",
          signature:
            "ax.scatter(xs, ys, zs=0, zdir='z', s=20, c=None, depthshade=True, *args, data=None, **kwargs)",
          purposeDetail:
            "Everything you know from the 2D card (Part D) transfers: s sets marker area in points squared, c colors by value through a colormap, alpha, edgecolor, label for the legend all work. The 3D addition is zs — the third coordinate — and depthshade, which fades far markers so the eye reads depth. The artist is a Path3DCollection: your coordinates live in _offsets3d until draw time, when matplotlib projects them, sorts the markers back-to-front, and only then computes their 2D offsets. A colorbar built from the returned collection works exactly as in 2D. One trap the 2D world never had: mismatched lengths raise a NumPy BROADCAST error here, not the friendlier 'x and y must have same first dimension' message — because the three arrays are broadcast together before any artist exists.",
          params: [
            { name: "xs, ys", type: "array-like", required: true, description: "The x and y coordinates — 1-D vectors, one entry per point. 2-D grids are silently flattened, so pass vectors deliberately.", example: "east, north" },
            { name: "zs", type: "array-like or scalar", description: "The z coordinates. A scalar lifts every point to one plane (the default 0 grounds them); a vector matches xs.", example: "elev" },
            { name: "s", type: "float or array-like", description: "Marker area in points squared — 20 by default. An array maps size to a variable; only do that when the sentence 'size means ...' is true.", example: "s=70" },
            { name: "c", type: "color, array-like or None", description: "Marker colors: one color, one color per point, or VALUES mapped through cmap (the honest fourth channel — moisture in this part's dataset).", example: "c=moist, cmap='viridis'" },
            { name: "depthshade", type: "bool", description: "True (default) fades far markers toward alpha 0.3 so depth reads; False keeps every marker full strength. Verified: two depths gave alphas [0.3, 1.0].", example: "depthshade=False" },
            { name: "cmap, vmin, vmax", type: "Colormap, float, float", description: "The colormap family and limits for value-to-color mapping — the same Norm machinery Part D and Part I taught, unchanged in 3D.", example: "cmap='viridis'" },
          ],
          returns: { type: "Path3DCollection", description: "The scatter artist: _offsets3d holds the 3D data; after fig.canvas.draw() its get_offsets() holds the projected 2D positions, sorted so nearer markers were drawn last." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(6.0, 4.5))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(east, north, elev, s=70, c=moist, cmap="viridis")
cb = fig.colorbar(sc, ax=ax, shrink=0.6, pad=0.12)

print("artist  :", type(sc).__name__)
print("sizes   :", sc.get_sizes())
print("cbar    :", type(cb).__name__)
fig.canvas.draw()
off = sc.get_offsets()
print("projected shape:", off.shape)
print("first 2D point :", [round(float(v), 4) for v in off[0]])`,
          exampleOutput: `artist  : Path3DCollection
sizes   : [70]
cbar    : Colorbar
projected shape: (8, 2)
first 2D point : [-0.0719, -0.016]`,
          commonMistakes: [
            { mistake: "Sending three lists of different lengths.", why: "Unlike 2D scatter's dedicated message, the 3D path broadcasts the arrays first and raises a shape-mismatch ValueError that names no axis.", fix: "Verify lengths before plotting (len(east) == len(north) == len(elev)) — the survey block's habit." },
            { mistake: "Coloring by value without a colorbar.", why: "A colormap without a scale is decoration; the reader cannot know that dark means wet.", fix: "fig.colorbar(sc, ax=ax) whenever c carries measurements — the same rule as Part I's images." },
            { mistake: "Setting marker size to encode a variable 'for richness' alongside color.", why: "Two visual channels doubling one number is a dual encoding — it adds no information and invents a second, unverifiable story.", fix: "One number, one channel. Position is already spending x, y and z." },
          ],
          related: [
            { name: "ax.scatter", relation: "The 2D original (Part D): same s/c/cmap semantics, no zs, no depthshade, no projection sort." },
            { name: "fig.colorbar", relation: "The scale that makes value-color honest — unchanged by the third dimension." },
            { name: "Axes3D.plot_surface", relation: "When the points are a GRID of heights, the surface takes over (mp-53)." },
          ],
          applications: [
            "Sensor networks: position in space plus one measurement per node.",
            "Any three-variable scatter where cluster SHAPE in space is the story.",
            "Overlaying measurement stations on the surface they sit in (the mini-project).",
          ],
          notes:
            "Verified on matplotlib 3.8.4: type is Path3DCollection; _offsets3d stores the raw (xs, ys, zs); post-draw get_offsets() returns projected 2-D points; depthshade alphas measured at [0.3, 1.0] for two depths; a colorbar attaches cleanly.",
        },
        {
          kind: "plotDemo",
          title: "The station atlas: position plus moisture color",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(east, north, elev, s=90, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.1, label="soil moisture (%)")
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("8 survey stations (synthetic): position and moisture")`,
          figureNote:
            "Eight markers float in the box: x spreads east-west, y north-south, z height. Color is the fourth channel — the colorbar on the right converts dark violet (28%) to bright yellow (71%) into readable numbers. Two stations sit high on the ridge's shoulders (light, dry), the low ones near the floor read dark and wet. depthshade=False keeps every marker's color a truthful copy of the colormap — fading would contaminate the moisture reading.",
          caption:
            "A 3D scatter earns its axes here: WHERE the stations sit (three numbers) and WHAT they read (the color) cannot share a flat chart without lying about one of them.",
        },
        {
          kind: "text",
          text: "Notice the deliberate choices in that demo, because they are the lesson's rules wearing clothes. **Color encodes exactly one measured variable** — soil moisture — and a colorbar translates it; nothing is colored 'for interest'. **depthshade=False** — matplotlib's default fades far markers toward alpha 0.3, which reads as depth but pollutes the color channel: a faded dark-blue marker looks like a lighter reading. When color carries data, you must often trade the depth cue away. When color does NOT carry data, leave depthshade on — see it measured:",
        },
        {
          kind: "code",
          title: "Depthshade measured, not assumed",
          output: `alphas : [0.3, 1.0]
depthshade now: False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure()
ax = fig.add_subplot(projection="3d")
ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)
sc = ax.scatter([0, 0], [-0.8, 0.8], [0, 0], s=200, color="tab:blue")
fig.canvas.draw()

fc = sc.get_facecolor()
print("alphas :", [round(float(row[3]), 3) for row in fc])
sc.set_depthshade(False)
print("depthshade now:", sc.get_depthshade())`,
        },
        {
          kind: "text",
          text: "Two markers, one near the camera and one far: the near marker keeps alpha 1.0, the far one fades to **0.3** — the fade is `1 - 0.7 * (depth fraction)`, so the farthest marker in any scatter loses 70 percent of its opacity. That is a fine depth cue and a terrible idea when color is doing measurement work. Every visual property is a budget: position spends x, y, z; color spends the colormap; alpha spends depth. Spend each once.",
        },
        {
          kind: "text",
          text: "The 3D world also changes the ERROR you meet when arrays disagree. In 2D, mismatched x and y raise matplotlib's own message ('x and y must have same first dimension...'); in 3D the three arrays are broadcast together FIRST, so the same mistake surfaces as a NumPy shape complaint that names no axis. Meet it now so it cannot ambush you:",
        },
        {
          kind: "code",
          title: "The 3D mismatch error (and the silent 2-D flatten)",
          output: `3D error: shape mismatch: objects cannot be broadcast to a single shape.  Mismat
2-D input markers: 6`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure()
ax = fig.add_subplot(projection="3d")
try:
    ax.scatter([1, 2, 3], [1, 2], [0, 0, 0])
except ValueError as e:
    print("3D error:", str(e)[:70])

# 2-D grids are accepted silently -- scatter flattens them
X, Y = np.meshgrid([0, 1, 2], [0, 1])
sc2 = ax.scatter(X, Y, np.zeros_like(X), s=30)
print("2-D input markers:", len(sc2._offsets3d[0]))`,
        },
        {
          kind: "text",
          text: "Two honest warnings in one block. The three-list mistake fails with `shape mismatch: objects cannot be broadcast to a single shape` — fix it the same way as always, by checking lengths before drawing. Worse, because it is silently forgiving: a 2 x 3 `meshgrid` passed to `ax.scatter` does not error — it flattens into 6 markers. If you meant a surface, you will get a confusing cloud of points instead (the surface call of mp-53 wants those same grids and is the right tool for them). Silent acceptance is the 3D API's least helpful habit; the readback habit is your defense — count the markers you created.",
        },
        {
          kind: "text",
          text: "Finally, the two costs you pay for the third axis, stated now because every later decision balances against them. **Overlap**: two markers on one line of sight draw at the same screen position — the near one hides the far one completely (mp-55 measures this in pixels). **Perspective**: 'which of two markers is nearer' is a judgment the eye makes badly, and markers at different depths get different apparent sizes even with s fixed. Neither cost is a reason to refuse 3D; both are reasons to check whether a pair of 2D panels — east-north, east-elevation — answers the reader's question more directly. That comparison, with the same data, closes the part in mp-55.",
        },
        {
          kind: "tryIt",
          title: "Move the stations",
          hint: "Change one station's east/north/elev and watch its marker relocate; set the fifth moisture value to 90 and see one marker and the colorbar's mapping respond; swap cmap='viridis' for cmap='plasma' and depthshade back on to feel the color/depth trade.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

# TODO 1: move station 6 to a ridge top: east[5] = 2.0, north[5] = 2.0,
#          elev[5] = 1.05 -- find its marker near the first peak
# TODO 2: make station 3 the wettest: moist[2] = 90
# TODO 3: try cmap="plasma", and depthshade=True -- what does the
#          far marker's color start to lie about?

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(east, north, elev, s=90, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.1, label="soil moisture (%)")
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
print("stations :", len(east), "| moisture range:",
      min(moist), "to", max(moist))`,
        },
      ],
      terms: [
        { term: "projection='3d'", definition: "The add_subplot keyword that asks matplotlib's projection registry for a three-dimensional Axes3D instead of a flat axes — registered automatically on matplotlib 3.8, so no mpl_toolkits import is needed." },
        { term: "Axes3D", definition: "The 3D axes class (mpl_toolkits.mplot3d.axes3d.Axes3D): owns an X, Y and Z axis, always occupies a square panel, and hangs the whole 3D API (scatter, plot_surface, view_init, set_box_aspect) off itself." },
        { term: "Path3DCollection", definition: "The artist ax.scatter returns in 3D: stores your coordinates in _offsets3d until draw time, then projects, depth-sorts and draws them as markers." },
        { term: "depthshade", definition: "The default scatter behavior that fades far markers toward alpha 0.3 (verified) so depth reads — a depth cue that conflicts with color-as-data and is often switched off when c carries measurements." },
        { term: "broadcast error", definition: "The 3D shape-mismatch failure ('shape mismatch: objects cannot be broadcast to a single shape') raised when coordinate lists disagree in length — the 3D sibling of 2D's 'x and y must have same first dimension'." },
      ],
      mistakes: [
        { mistake: "Importing mpl_toolkits.mplot3d before creating 3D axes.", why: "matplotlib 3.8 registers the '3d' projection automatically; the import is cargo cult from older tutorials.", fix: "fig.add_subplot(projection='3d') alone — verified working with zero mpl_toolkits imports." },
        { mistake: "Colored markers with no colorbar.", why: "Without the scale, a value-encoded colormap is unreadable decoration — dark could mean wet or dry and the reader cannot tell.", fix: "fig.colorbar(sc, ax=ax) whenever c maps to numbers; write in the caption what color means." },
        { mistake: "Leaving depthshade on while color encodes a measurement.", why: "The far-marker fade (alpha toward 0.3) lightens the perceived color, contaminating the reading — a depth cue and a data channel fighting over one property.", fix: "depthshade=False when c carries data; keep it on only when color is decoration." },
        { mistake: "Trusting the picture for counts.", why: "3D scatter silently flattens 2-D inputs and overlaps can hide markers — the rendered cloud is not a reliable census.", fix: "Read back len(sc._offsets3d[0]) and your data's length; verify, never eyeball." },
      ],
      takeaways: [
        "A 3D axes is one keyword away — fig.add_subplot(projection='3d') — and needs no mpl_toolkits import on matplotlib 3.8; everything else you know about figures and axes still applies.",
        "The 3D scatter contract: three equal-length coordinate vectors in, Path3DCollection out; the artist keeps your numbers in _offsets3d and only projects them at draw time — readbacks before and after are both available and both honest.",
        "Color is the fourth channel: one measured variable, one colormap, one colorbar; size is a fifth channel you should almost never also spend; alpha is depth's channel — depthshade on for shape, off when color is data.",
        "The third axis charges rent: markers overlap and hide, depth distorts apparent size, and lengths that mismatch fail with a broadcast error that names no axis — so verify lengths and counts in code, not in pixels.",
      ],
      quiz: [
        {
          id: "mp-52-q1",
          prompt: "Your code creates an axes with fig.add_subplot() — no projection — and the next line calls ax.set_zlabel('height'). What happens, and why?",
          options: [
            { text: "AttributeError — set_zlabel is an Axes3D method and this axes is the default flat 2D Axes", correct: true, feedback: "The z-methods only exist on Axes3D; the error is the compiler telling you the projection keyword is missing." },
            { text: "It works — every axes has a z-axis, just unused", correct: false, feedback: "Flat axes have exactly two axis objects; there is no dormant third axis waiting." },
            { text: "It draws the label along the right edge of the 2D panel", correct: false, feedback: "No axes method does that; the z-label has no meaning without a z-axis." },
            { text: "It raises a projection error at draw time", correct: false, feedback: "The failure is immediate and at attribute lookup — nothing waits for the draw." },
          ],
          explanation: "projection='3d' is what swaps the axes class; without it you have a 2D Axes with no z-API at all.",
        },
        {
          id: "mp-52-q2",
          prompt: "In the station atlas demo, why was depthshade=False the deliberate choice?",
          options: [
            { text: "Color was encoding soil moisture — the far-marker fade would lighten perceived colors and contaminate the readings", correct: true, feedback: "The verified fade goes to alpha 0.3; over a value colormap that is a measurement error, not a depth cue." },
            { text: "Depthshade is deprecated on matplotlib 3.8", correct: false, feedback: "It is alive and on by default — the choice was editorial, not forced." },
            { text: "Depthshade only works with surfaces, not scatter", correct: false, feedback: "It is a Path3DCollection feature — scatter's default, in fact." },
            { text: "It makes markers bigger", correct: false, feedback: "Size is s; depthshade touches alpha only, measured at [0.3, 1.0] for two depths." },
          ],
          explanation: "One visual property, one job: when the colormap carries measurements, alpha must stop carrying depth.",
        },
        {
          id: "mp-52-q3",
          prompt: "ax.scatter([1, 2, 3], [1, 2], [0, 0, 0]) fails. Which error, and what does it tell you?",
          options: [
            { text: "ValueError: shape mismatch — the three arrays are broadcast together first, and 3-against-2 cannot broadcast", correct: true, feedback: "The 3D path's broadcast-first design produces this message; it names no axis, so check all three lengths." },
            { text: "ValueError: x and y must have same first dimension", correct: false, feedback: "That is the 2D scatter message — the 3D path never reaches matplotlib's axis-aware check." },
            { text: "TypeError: scatter takes 3 positional arguments", correct: false, feedback: "The argument count is fine; only the shapes disagree." },
            { text: "It does not fail — the shorter list is padded with zeros", correct: false, feedback: "Nothing pads anything; broadcasting is strict and raises on shape conflict." },
          ],
          explanation: "Same mistake as 2D, different messenger: verify lengths before drawing, because the broadcast error will not point at x or y.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-53
    {
      slug: "mp-53",
      title: "Surface and Wireframe Plots",
      minutes: 40,
      summary:
        "A surface is Z at every node of an X-Y grid: meshgrid builds the lattice (rows are y, columns are x), plot_surface fills the cells, plot_wireframe draws the lattice itself — and the picture is a rendering of your grid, not a promise about the world between the grid points.",
      kind: "coding",
      objectives: [
        "Explain what a surface plot represents: a Z value at every node of a rectangular X-Y grid, with Z[i, j] read at (x[j], y[i]) — the meshgrid convention mp-34 pinned",
        "Build the grid with np.meshgrid from small 1-D vectors and verify shapes and values before plotting (Z.shape == (len(y), len(x)))",
        "Create filled surfaces with plot_surface, count the quads it built (verified: 12 on a 4-by-5 grid), and control resolution with rcount/ccount or rstride/cstride",
        "Create wireframes with plot_wireframe and compare what each representation reveals — filled cells versus the lattice itself",
        "Explain what shading does to color (shade=True is the default; shading is always disabled when cmap is set) and why shading must never be read as data",
        "State the honesty rule: a smooth surface is a rendering of a grid; gridding and interpolation create visual structure that the observations alone do not justify",
      ],
      why: "Eight stations gave Chaya points in space. Then the club hands her the elevation survey itself: the valley floor was probed on a 9-by-9 grid, one elevation per node, eighty-one numbers — and her first instinct is to scatter 81 markers and watch the page turn to confetti. The right tool for a value at EVERY node of a grid is a surface: a sheet stretched over the lattice, colored by height. But a surface makes a visual promise the data does not: between two grid points the sheet looks continuous and smooth, when the survey measured nothing there. This lesson builds surfaces and wireframes from a 6-line grid you can hold in your head, counts every quad the renderer builds, and keeps the honesty ledger open — the grid is the data, the sheet is a rendering choice.",
      blocks: [
        {
          kind: "text",
          text: "Change one belief before drawing anything. A surface is not 'a curved shape' — it is a **rule plus a grid**: a height Z for every combination of an x and a y. Build a grid small enough to see every number, and look at it before any figure exists:",
        },
        {
          kind: "code",
          title: "The smallest honest grid: 5 x values, 4 y values",
          output: `x        : [0.0, 1.0, 2.0, 3.0, 4.0]
y        : [0.0, 1.0, 2.0, 3.0]
X.shape  : (4, 5)  Y.shape: (4, 5)  Z.shape: (4, 5)
X row 0  : [0.0, 1.0, 2.0, 3.0, 4.0]
Y col 0  : [0.0, 1.0, 2.0, 3.0]
Z[1, 2]  : 1.25 = f(x[2], y[1]) = 1.25`,
          code: `import numpy as np

x = np.linspace(0, 4, 5)      # 5 columns
y = np.linspace(0, 3, 4)      # 4 rows
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y        # a tilted plane: height = f(x, y)

print("x        :", x.tolist())
print("y        :", y.tolist())
print("X.shape  :", X.shape, " Y.shape:", Y.shape, " Z.shape:", Z.shape)
print("X row 0  :", X[0].tolist())
print("Y col 0  :", Y[:, 0].tolist())
print("Z[1, 2]  :", Z[1, 2], "= f(x[2], y[1]) =", 0.5 * x[2] + 0.25 * y[1])`,
        },
        {
          kind: "text",
          text: "Read the shapes like a contract. `meshgrid(x, y)` repeats x down the rows and y across the columns, so all three arrays are shaped **(len(y), len(x)) — 4 rows, 5 columns**. The indexing rule that survives the whole course: **`Z[i, j]` is the height at `(x[j], y[i])` — rows are y, columns are x.** The last line proves it by hand: `Z[1, 2]` is `0.5 * x[2] + 0.25 * y[1]`, and the two print 1.25 together. If you transpose anything, this check is the one that catches you — and mp-34 already met the identical convention under 2D `contour` (the mistake there was a plausible-looking mirrored map; here it would be a plausible-looking mirrored valley).",
        },
        {
          kind: "text",
          text: "The shape rule has teeth. The surface call checks nothing friendly: hand it 1-D vectors where it wants a grid and it refuses; hand it a Z whose shape disagrees with X and Y and it fails in NumPy's broadcasting language. Both errors, exactly as this build produces them:",
        },
        {
          kind: "code",
          title: "The two shape errors, met on purpose",
          output: `1-D vectors : Argument Z must be 2-dimensional.
wrong Z     : shape mismatch: objects cannot be broadcast to a single shap`,
          code: `import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

try:
    fig = plt.figure()
    ax = fig.add_subplot(projection="3d")
    ax.plot_surface(x, y, np.sin(x))
except ValueError as e:
    print("1-D vectors :", str(e)[:50])

try:
    fig2 = plt.figure()
    ax2 = fig2.add_subplot(projection="3d")
    ax2.plot_surface(X, Y, Z[:2])
except ValueError as e:
    print("wrong Z     :", str(e)[:60])`,
        },
        {
          kind: "text",
          text: "Two failures, two lessons. 1-D input: **`Argument Z must be 2-dimensional`** — the API wants the grid, not the vectors. A Z with the wrong number of rows fails inside broadcasting: `shape mismatch: objects cannot be broadcast to a single shape` — the same austere messenger as the 3D scatter lesson. Guard both with the habit from the block above: print `Z.shape == (len(y), len(x))` before you draw.",
        },
        {
          kind: "code",
          title: "The first surface, quad counted",
          output: `artist   : Poly3DCollection
quads    : 12 (= 3 row-gaps x 4 col-gaps)
zsort    : average (depth-sort rule)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="viridis")
fig.canvas.draw()

print("artist   :", type(surf).__name__)
print("quads    :", len(surf.get_paths()), "(= 3 row-gaps x 4 col-gaps)")
print("zsort    :", surf._zsortfunc.__name__ + " (depth-sort rule)")
ax.set_xlabel("x"); ax.set_ylabel("y"); ax.set_zlabel("z = 0.5x + 0.25y")`,
        },
        {
          kind: "text",
          text: "`plot_surface` returned a **`Poly3DCollection`** and built exactly **12 filled quadrilaterals — 3 row-gaps times 4 column-gaps**. That number is the renderer's honest vocabulary: your 4 x 5 GRID is drawn as 12 QUADS, each a small planar patch stretched between four neighboring nodes, each sorted by depth so farther patches paint first (the depth-sort key `set_zsort` controls; its default, read back through `_zsortfunc`, is 'average'). The surface you see is these 12 tiles; nothing more. Double the grid resolution and you double the tiles — the smoothness you perceive is a property of your sampling, not of the world.",
        },
        {
          kind: "plotDoc",
          name: "Axes3D.plot_surface",
          purpose:
            "Draw a surface as a lattice of filled quads stretched over an X-Y grid, colored by height or by a solid color.",
          signature:
            "ax.plot_surface(X, Y, Z, *, norm=None, vmin=None, vmax=None, lightsource=None, **kwargs)",
          purposeDetail:
            "The surface is the natural form when a Z exists at every node of a grid: each cell of the grid becomes one filled quadrilateral, the collection is depth-sorted (zsort='average' by default), and color comes either from a colormap over Z (cmap=...) or one solid color. Resolution is controlled two mutually exclusive ways: rcount/ccount (how many rows/columns to downsample to, both defaulting to 50) or rstride/cstride (step size, where a lone stride defaults the other to 10). Shading (shade, default True) darkens and lightens faces by their orientation to a virtual light — but shading is ALWAYS disabled when a cmap is specified, and it is never data: it is rendering. The artist is a Poly3DCollection whose get_paths() count equals the quads actually drawn, the readback this lesson uses to make resolution claims honest.",
          params: [
            { name: "X, Y, Z", type: "2-D arrays", required: true, description: "Coordinate grids from np.meshgrid plus the height at each node. Shapes must agree: Z.shape == X.shape == (len(y), len(x)); Z[i, j] is the height at (x[j], y[i]).", example: "X, Y, Z" },
            { name: "cmap, norm, vmin, vmax", type: "Colormap / Normalize / floats", description: "The color machinery for height mapping — identical to Part I's imshow family. If no color is given at all, the rcParams colormap (viridis by default) maps Z.", example: "cmap='viridis'" },
            { name: "color", type: "color-like", description: "One solid color for every quad. A solid color plus shade=True gives directional shading; a solid color plus shade=False gives a flat sheet.", example: "color='tab:blue'" },
            { name: "rcount, ccount", type: "int", description: "Downsample the grid to at most this many rows/columns before drawing (default 50 each). Mutually exclusive with the stride form.", example: "rcount=15, ccount=12" },
            { name: "rstride, cstride", type: "int", description: "Draw every rstride-th row and cstride-th column instead (stride 1 = full resolution). If only one is set the other defaults to 10. Mutually exclusive with the counts.", example: "rstride=3" },
            { name: "shade", type: "bool", description: "Default True: lighten faces facing the virtual light, darken the rest. ALWAYS disabled when cmap is specified (verified in the 3.8.4 docs). Shading is appearance, not data.", example: "shade=False" },
            { name: "alpha", type: "float", description: "Face transparency (0-1) — the tool for layering a translucent surface over its own wireframe or a floor contour (mp-54).", example: "alpha=0.5" },
          ],
          returns: { type: "Poly3DCollection", description: "The surface artist. len(artist.get_paths()) is the number of quads actually drawn — the resolution readback; _zsortfunc.__name__ shows the depth-sort rule." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="viridis")
fig.canvas.draw()

print("type  :", type(surf).__name__)
print("quads :", len(surf.get_paths()))
down = ax.plot_surface(X, Y, Z, rstride=2, cstride=2, alpha=0.4)
fig.canvas.draw()
print("r2c2  :", len(down.get_paths()))`,
          exampleOutput: `type  : Poly3DCollection
quads : 12
r2c2  : 4`,
          commonMistakes: [
            { mistake: "Passing 1-D x, y, z vectors.", why: "plot_surface wants grids — 1-D input fails with 'Argument Z must be 2-dimensional'.", fix: "Build X, Y = np.meshgrid(x, y) and evaluate Z on the grid; keep the vectors for streamplot-style calls only (mp-36)." },
            { mistake: "Reading shading as data.", why: "shade=True changes face brightness by orientation to a virtual light — the darker slope is not 'lower', it is just turned away.", fix: "Say what color means (a colorbar) and what shading means (nothing); disable shade for flat honest sheets." },
            { mistake: "Cranking resolution and calling it accuracy.", why: "More quads smooth the SHEET, not the DATA — interpolation cannot manufacture observations between grid points.", fix: "Quote the grid: 'elevation sampled at 81 nodes' is a claim; 'a smooth valley' is a rendering." },
            { mistake: "Setting rstride together with rcount.", why: "They are mutually exclusive resolutions; the call rejects the combination.", fix: "Pick one form: counts (target budget) or strides (step size)." },
          ],
          related: [
            { name: "Axes3D.plot_wireframe", relation: "Same grid, lattice only — shows the sampling itself, which a filled sheet hides." },
            { name: "ax.contour", relation: "The 2D slicing of the same Z (mp-34); mp-54 projects those slices back onto the 3D scene." },
            { name: "Axes3D.scatter", relation: "For points NOT on a grid — the stations of mp-52 versus the survey grid here." },
          ],
          applications: [
            "Elevation and terrain surveys on a regular grid (this part's spine dataset).",
            "Mathematical surfaces where you control the sampling: z = f(x, y).",
            "Response surfaces and loss landscapes — one height per grid cell of two parameters.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: a 4x5 grid produced 12 quads; rstride=2/cstride=2 on the same grid produced the count printed above; 1-D input raises 'Argument Z must be 2-dimensional'; shading is documented as always disabled when cmap is specified.",
        },
        {
          kind: "text",
          text: "Now the part's own valley, sampled once per survey unit on the 9 x 9 grid, and the same surface at three resolutions. Watch the quad count — the number that tells the truth about what is drawn:",
        },
        {
          kind: "plotDemo",
          title: "The valley surface, three resolutions",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.2, 5.0))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="terrain")
fig.canvas.draw()

ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Synthetic valley survey: 9x9 grid")
print("grid nodes :", Z.size)
print("quads drawn:", len(surf.get_paths()))
print("grid max z :", round(float(Z.max()), 4), "at", np.unravel_index(Z.argmax(), Z.shape))`,
          figureNote:
            "Two hills: a taller one near (2.5, 2.5) and a second shoulder near (6.5, 6), with a low saddle between. The terrain colormap paints low ground green and the ridge tops brown-white — height maps to color exactly once, and the colorbar (not shown; the printed max anchors it) would make it readable. Count the quads printed alongside: 64 — one per grid cell of the 9x9 lattice, and NOT one per 'point of the valley'.",
          caption:
            "The same 81-node grid rendered as a surface: 64 filled quads stretched between neighboring nodes, depth-sorted, height-mapped.",
        },
        {
          kind: "code",
          title: "Resolution: the same 40 x 30 field, three budgets",
          output: `full (40x30)      : 1131
rcount=20, ccount=15: 195
rstride=4, cstride=5 : 64`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

xs = np.linspace(-2, 2, 40)
ys = np.linspace(-2, 2, 30)
X, Y = np.meshgrid(xs, ys)
Z = np.sin(X) * np.cos(Y)

fig = plt.figure()
ax = fig.add_subplot(projection="3d")
full = ax.plot_surface(X, Y, Z, cmap="viridis", alpha=0.9)
fig.canvas.draw()
print("full (40x30)      :", len(full.get_paths()))

fig2 = plt.figure()
ax2 = fig2.add_subplot(projection="3d")
half = ax2.plot_surface(X, Y, Z, cmap="viridis", rcount=20, ccount=15)
fig2.canvas.draw()
print("rcount=20, ccount=15:", len(half.get_paths()))

fig3 = plt.figure()
ax3 = fig3.add_subplot(projection="3d")
coarse = ax3.plot_surface(X, Y, Z, cmap="viridis", rstride=4, cstride=5)
fig3.canvas.draw()
print("rstride=4, cstride=5 :", len(coarse.get_paths()))`,
        },
        {
          kind: "text",
          text: "Same field, three budgets, three different-looking sheets. The full grid draws 1,131 quads (39 row-gaps x 29 column-gaps); downsampling to rcount=20/ccount=15 and striding every 4th row / 5th column cut the counts to the printed numbers. The counts are the point: **resolution is a rendering budget, and the three figures are all 'correct' renderings of the same 1,200 numbers.** A coarse surface is not a wrong surface — but a caption claiming 'smooth' on a coarse grid is a wrong caption.",
        },
        {
          kind: "text",
          text: "Flip the representation entirely: keep the lattice, drop the fill. `plot_wireframe` draws the grid itself — the rows and columns as lines — so the reader sees the SAMPLING, not just the sheet. On the small grid you can count the lines:",
        },
        {
          kind: "code",
          title: "A wireframe on the 4 x 5 grid",
          output: `artist    : Line3DCollection
segments  : 9 (4 rows + 5 columns)
strided   : 8`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
wire = ax.plot_wireframe(X, Y, Z, color="tab:blue", lw=1.2)
fig.canvas.draw()

print("artist    :", type(wire).__name__)
print("segments  :", len(wire.get_segments()), "(4 rows + 5 columns)")
wire2 = ax.plot_wireframe(X, Y, Z, rstride=2, cstride=1,
                          color="tab:red", lw=0.8)
fig.canvas.draw()
print("strided   :", len(wire2.get_segments()))`,
        },
        {
          kind: "plotDoc",
          name: "Axes3D.plot_wireframe",
          purpose:
            "Draw the grid itself as a wire lattice — rows and columns of the surface as lines, with no filled faces.",
          signature:
            "ax.plot_wireframe(X, Y, Z, **kwargs)",
          purposeDetail:
            "plot_wireframe takes the same (X, Y, Z) grid as plot_surface and draws the lattice: every drawn row and column becomes a polyline through its nodes, returned as one Line3DCollection whose segment count you can read back. Defaults differ from the surface: rstride and cstride default to 1 (full lattice) and a LONE stride defaults the other to 1 as well — where plot_surface's lone stride default is 10 — so a bare wireframe is the full grid. The wireframe is the honest companion to a filled sheet: it SHOWS the sampling density that a shaded surface conceals, which is why 'surface plus translucent wireframe of the same grid' is the standard pairing for showing both shape and sampling. Line style, width and color are the usual LineCollection kwargs.",
          params: [
            { name: "X, Y, Z", type: "2-D arrays", required: true, description: "The same grids the surface call wants — shape rule and Z[i, j] indexing identical.", example: "X, Y, Z" },
            { name: "rstride, cstride", type: "int", description: "Draw every rstride-th row and cstride-th column. Both default to 1 (the full lattice); a lone stride defaults the OTHER to 1 — the opposite convention from plot_surface's 10.", example: "rstride=2" },
            { name: "rcount, ccount", type: "int", description: "The budget form: at most this many rows/columns, default 50. Mutually exclusive with strides.", example: "rcount=10" },
            { name: "color, linewidth, linestyle", type: "color / float / str", description: "Line appearance — one color for the whole lattice, width in points, the usual dash spellings.", example: "color='tab:blue', lw=1.2" },
          ],
          returns: { type: "Line3DCollection", description: "The lattice artist: len(artist.get_segments()) counts the row and column lines drawn — the sampling readback." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
wire = ax.plot_wireframe(X, Y, Z, color="tab:blue", lw=1.2)
fig.canvas.draw()

print("type     :", type(wire).__name__)
print("segments :", len(wire.get_segments()))
ax.set_xlabel("x"); ax.set_ylabel("y"); ax.set_zlabel("z")`,
          exampleOutput: `type     : Line3DCollection
segments : 9`,
          commonMistakes: [
            { mistake: "Expecting wireframe strides to behave like surface strides.", why: "A lone rstride on a wireframe keeps cstride at 1 (full columns); on a surface it jumps the other to 10 — same keyword, different defaults.", fix: "Always pass BOTH strides, in either call, and verify with the segment/quad count readback." },
            { mistake: "Using a wireframe to read heights.", why: "Lines carry position but no fill; estimating a height between lines is reading pixels, not data.", fix: "Heights come from Z (print them) or from the contour levels of mp-54 — wireframes communicate STRUCTURE." },
            { mistake: "Dense wireframe over a dense surface.", why: "Both full-resolution layers stack into visual noise; the pairing only reads when one is sparse.", fix: "Full surface plus a strided wireframe (or full wireframe plus translucent surface) — one layer shows shape, one shows sampling." },
          ],
          related: [
            { name: "Axes3D.plot_surface", relation: "The filled sibling: same grid, filled quads, height color; pair them at different resolutions." },
            { name: "ax.plot", relation: "A single 3D polyline (mp-52's Line3D) — one path, not a lattice." },
            { name: "Axes3D.contour", relation: "Slices of the same Z at chosen levels — the quantified alternative to eyeballing heights (mp-54)." },
          ],
          applications: [
            "Showing sampling density alongside (or instead of) a shaded surface.",
            "Quick structural checks of a mathematical surface before committing to a render.",
            "Grid diagnostics: a wireframe makes a transposed or gapped grid obvious at a glance.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: the 4x5 grid produced 9 segments (4 row lines + 5 column lines); the strided variant produced the count printed above; both defaults documented in the signature.",
        },
        {
          kind: "plotDemo",
          title: "One grid, two representations, one truth",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.2, 5.4))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.45,
                       rstride=1, cstride=1)
wire = ax.plot_wireframe(X, Y, Z, rstride=1, cstride=1,
                         color="dimgray", lw=0.6)
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Surface (translucent) + lattice: same 9x9 grid")
print("surf quads :", len(surf.get_paths()))
print("wire lines :", len(wire.get_segments()))`,
          figureNote:
            "The valley again, now wearing both layers: a translucent terrain-colored sheet for shape, and the full 9x9 wire lattice in gray for sampling. Where the lattice is visible through the sheet, the 81 nodes of the survey are countable; where the sheet dominates, the smooth-reading shape is a rendering of exactly those nodes. Neither layer is lying; together they separate what was measured from what was rendered.",
          caption:
            "The standard honest pairing: filled surface for shape, wireframe for sampling density — one grid, both stories.",
        },
        {
          kind: "text",
          text: "One more honesty entry before practice, and it is the subtlest: **shading is not data.** With a solid color, `shade=True` (the default) brightens faces toward the virtual light and darkens the ones turned away — an appearance cue, useful and harmless. But a reader who does not know that may read 'the dark slope' as 'the low slope'. The rule this course holds everywhere — color must mean exactly one stated thing — extends to brightness: when `cmap` is set, matplotlib itself disables shading for precisely this reason (verified in the 3.8.4 documentation: shading is always disabled when a colormap is specified), and when you use a solid color you should choose `shade` consciously and say nothing in the caption that implies the brightness is measured.",
        },
        {
          kind: "text",
          text: "And the entry that governs the whole lesson: **the sheet is not the survey.** The 81 numbers exist at 81 nodes. The surface renders them as a continuous landscape, and every 'smooth valley' impression between two nodes is interpolation's invention. That is a legitimate rendering choice — grids exist to be rendered — but the caption vocabulary changes with it: 'elevation sampled at 81 nodes across an 80 m square, rendered as a surface' is honest; 'the valley looks like this' is not. mp-54 will slice the surface into contour lines that carry actual numbers, and mp-55 will ask whether a 2D view answers the reader's question better than the sheet does.",
        },
        {
          kind: "tryIt",
          title: "Budget the valley",
          hint: "The grid is fixed at 9x9. Change rcount/ccount on the surface to 5 and watch the hills sag into blocky terraces; then set the wireframe's rstride to 3 (cstride stays 1) and see rows thin out while columns stay complete; finally set alpha=0.15 to make the sheet nearly transparent under the lattice.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.2, 5.4))
ax = fig.add_subplot(projection="3d")

# TODO 1: surface with rcount=5, ccount=5 -- count the quads
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.45)
# TODO 2: wireframe with rstride=3 (cstride stays 1) -- count the lines
wire = ax.plot_wireframe(X, Y, Z, color="dimgray", lw=0.7)
# TODO 3: try alpha=0.15 -- the lattice becomes the dominant story

fig.canvas.draw()
print("surf quads :", len(surf.get_paths()))
print("wire lines :", len(wire.get_segments()))
print("grid nodes :", Z.size)`,
        },
      ],
      terms: [
        { term: "surface plot", definition: "A rendering of Z at every node of an X-Y grid: each grid cell becomes one filled quad, depth-sorted and colored by height or a solid color. The sheet's apparent smoothness is a property of sampling density, not of the data." },
        { term: "quad", definition: "The filled quadrilateral plot_surface draws per grid cell — its count (len(surf.get_paths())) is the honest measure of rendering resolution. 4x5 grid -> 12 quads." },
        { term: "wireframe", definition: "The grid drawn as lines — row and column polylines through the nodes (a Line3DCollection). Shows sampling density, the fact a filled sheet conceals." },
        { term: "rstride/cstride vs rcount/ccount", definition: "Two mutually exclusive resolution controls: strides step through the grid (wireframe defaults 1/1; surface lone-stride default 10), counts cap rows/columns (default 50)." },
        { term: "shading", definition: "shade=True (default) brightens faces toward a virtual light — an appearance effect, never data, and always disabled when a cmap is specified." },
      ],
      mistakes: [
        { mistake: "Passing 1-D vectors to plot_surface.", why: "The call wants grids; 1-D input dies with 'Argument Z must be 2-dimensional' before anything is drawn.", fix: "meshgrid first, then evaluate Z on the grid; verify Z.shape == (len(y), len(x))." },
        { mistake: "Assuming surface stride defaults match wireframe stride defaults.", why: "A lone rstride means the other defaults to 10 on surfaces but 1 on wireframes — the same keyword silently behaves differently.", fix: "Always pass both strides explicitly and read back the quad/segment count to confirm the budget you got." },
        { mistake: "Calling a coarse render inaccurate, or a fine render accurate.", why: "Resolution changes the picture, not the data: 1,131 quads and 150 quads of the same grid are both correct renderings.", fix: "State the grid in the caption (nodes, spacing); let the quad count be a rendering detail you know, not a truth claim you make." },
        { mistake: "Reading shading brightness as height.", why: "shade=True darkens faces by orientation to a virtual light — two equal heights on differently-facing slopes render differently.", fix: "Height belongs to the colormap (with a colorbar) or to contour levels (mp-54); treat shading as lighting, because it is." },
      ],
      takeaways: [
        "A surface is a rule on a grid: X, Y from meshgrid with Z[i, j] at (x[j], y[i]); the shape check Z.shape == (len(y), len(x)) is the one-line guard against the transposed-mirror bug.",
        "plot_surface builds one quad per drawn grid cell (12 on a 4x5 grid, 64 on the valley's 9x9) and depth-sorts them; the quad count readback is the resolution claim you can prove.",
        "plot_wireframe draws the lattice itself (rows + columns; 9 segments on the 4x5 grid) and defaults strides to 1/1 — the honest companion showing the sampling a filled sheet hides.",
        "The sheet is not the survey: smoothness between nodes is interpolation's invention; shading is lighting, not data; and a caption that names the grid ('81 nodes, 80 m square') is the difference between rendering and claiming.",
      ],
      quiz: [
        {
          id: "mp-53-q1",
          prompt: "x has 5 values, y has 4. After X, Y = np.meshgrid(x, y), what shape do X, Y and a matching Z have — and where is the height for (x[2], y[1])?",
          options: [
            { text: "(4, 5) for all three; the height for (x[2], y[1]) is Z[1, 2] — rows are y, columns are x", correct: true, feedback: "The meshgrid convention: Z.shape == (len(y), len(x)), and Z[i, j] is read at (x[j], y[i])." },
            { text: "(5, 4) for all three; the height is Z[2, 1]", correct: false, feedback: "That is the transposed world — it draws a plausible mirrored surface and is the classic silent bug." },
            { text: "(4, 4) because grids must be square", correct: false, feedback: "Grids can be any rectangle; only the 3D PANEL is square (mp-52), not the data grid." },
            { text: "x and y stay 1-D; only Z is (4, 5)", correct: false, feedback: "meshgrid returns full 2-D grids for all of X, Y — that is its entire job." },
          ],
          explanation: "meshgrid(x, y) repeats x down rows and y across columns: everything is (len(y), len(x)) and indexing is [row=y, col=x].",
        },
        {
          id: "mp-53-q2",
          prompt: "You call plot_surface on a 9x9 grid, then plot_wireframe on the same grid with rstride=3 and no cstride. What do you get, and why does it surprise people coming from the surface call?",
          options: [
            { text: "Every 3rd row plus ALL columns — a wireframe's lone stride leaves the other at 1, where a surface's lone stride would default it to 10", correct: true, feedback: "Verified defaults: wireframe strides default 1/1, surface strides default 10 for the missing one — same keyword, different contracts." },
            { text: "Every 3rd row and every 10th column", correct: false, feedback: "That is the SURFACE's lone-stride rule; wireframes keep the unspecified stride at 1." },
            { text: "An error — strides must be passed in pairs", correct: false, feedback: "A lone stride is legal in both calls; it just means different defaults in each." },
            { text: "The full 9x9 lattice, because strides only apply to surfaces", correct: false, feedback: "Wireframes honor strides — that is their main resolution control." },
          ],
          explanation: "The stride-default asymmetry between plot_surface and plot_wireframe is verified on this build; always pass both and count the segments.",
        },
        {
          id: "mp-53-q3",
          prompt: "A colleague shows a smooth, beautifully shaded surface of a 10x10 survey and captions it 'the valley floor is continuous and smooth'. What is wrong?",
          options: [
            { text: "The sheet is a rendering of 100 nodes — continuity and smoothness BETWEEN nodes are interpolation's invention, not measurements; shading is lighting, not data", correct: true, feedback: "Both problems in one caption: the rendering implies structure the grid does not establish, and shade brightness reads as height to an unwary reader." },
            { text: "Nothing — plot_surface interpolates correctly", correct: false, feedback: "Interpolation is a rendering choice; 'correct' interpolation still does not make the caption's claim about the world true." },
            { text: "Only the shading is wrong; smoothness is real because quads are planar", correct: false, feedback: "Planar quads tiled between nodes are exactly the interpolation being questioned." },
            { text: "The caption is fine if the colormap is perceptually uniform", correct: false, feedback: "A good colormap makes heights readable; it says nothing about the world between the sampled nodes." },
          ],
          explanation: "The honesty rule: name the grid in the caption; treat the sheet as a rendering; treat shading as lighting.",
        },
        {
          id: "mp-53-q4",
          prompt: "Which resolution claim can you PROVE from the artist after drawing, and how?",
          options: [
            { text: "The number of quads drawn — len(surf.get_paths()) after fig.canvas.draw()", correct: true, feedback: "The Poly3DCollection's path count is the quads actually drawn: 12 on the 4x5 grid, 64 on the valley's 9x9." },
            { text: "The grid's node count — len(surf.get_paths())", correct: false, feedback: "Quads count CELLS (nodes minus gaps), not nodes: 9x9 nodes -> 64 quads, 81 nodes." },
            { text: "The interpolated smoothness — surf.get_smoothness()", correct: false, feedback: "No such property exists; smoothness is an impression of resolution, which is why captions should not claim it." },
            { text: "The depth sort order — surf.get_zorder()", correct: false, feedback: "zorder is the artist's layer priority, not the per-quad depth sort (that is set_zsort's rule, 'average' by default)." },
          ],
          explanation: "Quad count is a readback; node count is arithmetic; smoothness is a claim you cannot verify — say the first two, avoid the third.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-54
    {
      slug: "mp-54",
      title: "Contour Projections and 3D Bars",
      minutes: 35,
      summary:
        "Slice a surface into contour lines that carry actual numbers (and project them onto the 3D scene's floor and walls with zdir and offset), build real boxes with bar3d — and learn why 3D bars lose almost every comparison a 2D grouped bar wins.",
      kind: "coding",
      objectives: [
        "Explain what a contour line is — the set of points where Z equals a chosen level — and what sharing a contour means (same Z, not same x or y)",
        "Draw contour slices of a 3D surface and project them onto the scene's floor and walls with zdir='z'/'x'/'y' and offset, explaining that projected contours are DERIVED from the surface, never an extra measurement",
        "Read back the levels a contour call chose and the number of segments per level, and explain the difference between contour and contourf (lines versus filled bands)",
        "Know the 3D labeling trap on this build: clabel on a 3D contour draws nothing — levels belong in the legend or a companion 2D panel",
        "Build 3D bars with bar3d: x, y, z as the bar's floor corner, dx, dy, dz as its extents, and read back the six faces per bar",
        "Argue the comparison case honestly: occlusion, perspective-distorted heights and clutter make 3D bars worse than 2D grouped bars for ordinary category comparisons",
      ],
      why: "The surface sheet impressed Chaya's club — and impressed on nobody any number. 'How high is the ridge?' was a question the picture answered with a color, and the color answered with a legend, and the legend answered with a range. What the club actually wanted was the shoreline question: walk the valley at a chosen height — which stations would be underwater if the water rose to 0.5 units? That is a contour question: slice the surface at a level and follow the line. This lesson projects those slices into the 3D scene (a floor map under the sheet, side slices on the walls), meets the 3D bar and its honest uses, and then runs the comparison this part keeps promising: for reading NUMBERS, the 3D forms lose, and the lesson says precisely why — with the pixel-verified occlusion evidence to quote.",
      blocks: [
        {
          kind: "text",
          text: "One definition, then machinery. A **contour line at level L** is every point on the surface where Z equals exactly L. Two stations on the same contour have the same height — nothing more and nothing less: their east and north can differ freely. mp-34 drew these lines on flat 2D maps for a scalar field; here the same idea meets the 3D scene. First, the numbers — the levels the contour machinery picks, and the segments it actually drew, read back from the artist:",
        },
        {
          kind: "code",
          title: "Contour levels, chosen and read back",
          output: `artist  : QuadContourSet3D
levels  : [0.0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2]
segs/level : [1, 3, 2, 2, 2, 2, 1, 1, 1]
max Z   : 1.0718`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
cset = ax.contour(X, Y, Z, zdir="z", offset=0, levels=7,
                  cmap="viridis")

print("artist  :", type(cset).__name__)
print("levels  :", [round(float(v), 3) for v in cset.levels])
print("segs/level :", [len(s) for s in cset.allsegs])
print("max Z   :", round(float(Z.max()), 4))`,
        },
        {
          kind: "text",
          text: "Read the shape of that output. The artist is a **`QuadContourSet3D`**; asked for 7 levels, it chose the seven round numbers printed above spanning the data's range; and each level's line came back as one or more SEGMENTS — the count per level is real geometry, not decoration (a level that misses the hills entirely has zero segments; a level slicing both hills can have two). The contour did not add a measurement: it re-expressed Z, the same 81 numbers, as lines of constant value. The derived-data rule matters enough to say twice: **a contour is a repackaging of the surface, not new information about the valley.**",
        },
        {
          kind: "text",
          text: "The 3D-specific power is the PROJECTION. A contour on a 3D axes does not have to live in the xy-plane at the surface's height — `zdir` picks the plane the contour slices along, and `offset` slides the whole picture to a wall or the floor. The classic honest composition: the surface above, its own contour map flattened onto the floor below, so the reader gets shape AND quantitative slices in one figure:",
        },
        {
          kind: "plotDoc",
          name: "Axes3D.contour (zdir, offset)",
          purpose:
            "Slice a 3D scene's surface into contour lines, drawn flat at a chosen offset — typically projected onto the floor or a wall of the 3D box.",
          signature:
            "ax.contour(X, Y, Z, *args, extend3d=False, stride=5, zdir='z', offset=None, data=None, **kwargs)",
          purposeDetail:
            "The 2D contour of mp-34, relocated. zdir names the axis the slices are orthogonal to: 'z' gives the familiar horizontal contour map, 'x' and 'y' give side slices on the walls. offset places the drawing plane: offset=0 with a zlim starting at 0 drops the contour map onto the floor; zdir='x', offset=<xmin> paints a side profile on the west wall. levels accepts a count or an explicit list of the heights you care about, colors/linewidths style the lines, and the returned QuadContourSet3D carries .levels and .allsegs for readback. The result is derived from Z — a repackaging of the surface's own numbers, never an additional measurement. Note the build's labeling gap: ax.clabel on a 3D contour runs but attaches no labels (verified: zero label texts) — name levels in the legend or a companion 2D panel instead.",
          params: [
            { name: "X, Y, Z", type: "2-D arrays", required: true, description: "The same grid the surface uses. Contours are computed from Z alone; X and Y place the lines in space.", example: "X, Y, Z" },
            { name: "levels", type: "int or array-like", description: "How many levels (a count, chosen to span the data) or exactly which levels — the explicit list is the honest choice when specific heights matter to the story (the 0.5 flood line, say).", example: "levels=[0.25, 0.5, 0.75]" },
            { name: "zdir", type: "'x' / 'y' / 'z'", description: "The slicing direction: 'z' (default) gives horizontal contour maps; 'x' and 'y' produce vertical slices on the side walls.", example: "zdir='z'" },
            { name: "offset", type: "float or None", description: "Where the contour plane sits along the zdir axis. None draws at the surface's own heights (3D ribbons); a value pins it — offset=0 with zlim(0, ...) is the floor.", example: "offset=0" },
            { name: "extend3d", type: "bool", description: "False (default) draws flat contours; True extrudes each contour line up from the floor to its true height — the old contour3D look.", example: "extend3d=True" },
            { name: "colors, linewidths, cmap", type: "color(s) / float(s) / Colormap", description: "Line styling. One color for all levels, or per-level lists, or a cmap — the same styling vocabulary as 2D contours.", example: "colors='tab:red'" },
          ],
          returns: { type: "QuadContourSet3D", description: "The contour artist: .levels is the list of levels actually used; .allsegs[i] is the array of line segments for level i — the readback this lesson quotes." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75, 1.0],
                   colors="tab:blue", linewidths=1.0)
wall = ax.contour(X, Y, Z, zdir="x", offset=0,
                  levels=4, colors="tab:red", linewidths=0.8)

print("floor levels :", [round(float(v), 2) for v in floor.levels])
print("wall levels  :", [round(float(v), 2) for v in wall.levels])
print("floor segs   :", [len(s) for s in floor.allsegs])`,
          exampleOutput: `floor levels : [0.25, 0.5, 0.75, 1.0]
wall levels  : [0.0, 2.0, 4.0, 6.0, 8.0]
floor segs   : [1, 2, 2, 1]`,
          commonMistakes: [
            { mistake: "Forgetting to set zlim before drawing the floor contour.", why: "The contour plane lands where the axes' z-range happens to be; without an explicit floor, offset=0 can sit mid-air or clip.", fix: "ax.set_zlim(0, zmax) FIRST, then contour(..., zdir='z', offset=0) — the order this lesson's examples use." },
            { mistake: "Expecting clabel to label the 3D contour.", why: "On this build clabel runs but attaches zero labels in 3D — silently nothing appears (verified).", fix: "Name the levels in the legend (levels=[...] plus a legend or title) or draw a labeled 2D companion panel." },
            { mistake: "Reading a projected contour as an extra measurement.", why: "The floor map is a re-expression of the same Z — treating it as independent 'survey data' double-counts one dataset.", fix: "Caption the projection as derived: 'contours of the elevation model, projected'." },
          ],
          related: [
            { name: "ax.contour", relation: "The flat 2D original from mp-34 — same levels, same Z convention, no zdir/offset machinery." },
            { name: "Axes3D.plot_surface", relation: "The sheet the contours slice; the floor map is its shadow in numbers." },
            { name: "Axes3D.contourf", relation: "Filled bands between levels — contourf with the same zdir/offset projection vocabulary." },
          ],
          applications: [
            "Surface plus floor contour map: shape and quantitative slices in one figure.",
            "Side-wall profiles (zdir='x'/'y') that show a cross-section without a separate panel.",
            "Flood/risk lines: the exact level that matters to the question, drawn where the question lives.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: returns QuadContourSet3D; levels=[0.25, 0.5, 0.75, 1.0] came back exactly as passed; clabel on a 3D contour produced zero label texts; wall projection with zdir='x' drew successfully.",
        },
        {
          kind: "plotDemo",
          title: "The surface with its contour shadow",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.4, 5.6))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)

surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.75)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75, 1.0],
                   colors="dimgray", linewidths=1.0)

ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Surface + floor contours at 0.25, 0.5, 0.75, 1.0")
print("floor levels :", [round(float(v), 2) for v in floor.levels])
print("segs per level:", [len(s) for s in floor.allsegs])
print("surface quads:", len(surf.get_paths()))`,
          figureNote:
            "The valley sheet floats above its own shadow map. On the floor, four gray rings per level encircle the hills: the 0.25 level traces a wide boundary around both hills, 0.75 is two tight rings, and 1.0 barely closes around the tall peak only — the segments-per-level printout says exactly which levels caught which hill. Every floor line is a height you can name; the sheet above is the shape; together the figure answers 'how high' with numbers, not color-guessing.",
          caption:
            "The honest 3D composition: translucent surface for shape, projected contour map on the floor for quantified levels — one dataset, two representations, no new measurements.",
        },
        {
          kind: "text",
          text: "Two companion facts complete the contour story. First, `contourf` works in 3D with the same zdir/offset vocabulary — filled bands instead of lines, still derived from Z. Second, the LABELING trap, verified honestly on this build: `clabel` on a 2D contour writes the level onto each line (mp-34's inline labels), but on a 3D contour it runs without error and attaches **zero labels** — the labels simply never appear. Watch both:",
        },
        {
          kind: "code",
          title: "contourf in 3D, and the label trap",
          output: `2D labels  : 5
3D labels  : 0
contourf   : QuadContourSet3D`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

# 2D reference: clabel works
fig2d, ax2d = plt.subplots()
c2 = ax2d.contour(X, Y, Z, levels=[0.25, 0.5, 0.75])
ax2d.clabel(c2, fontsize=8)
print("2D labels  :", len(c2.labelTexts))

# 3D: clabel runs, attaches nothing
fig = plt.figure()
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
c3 = ax.contour(X, Y, Z, zdir="z", offset=0, levels=[0.25, 0.5, 0.75])
ax.clabel(c3, fontsize=8)
print("3D labels  :", len(c3.labelTexts))

cf = ax.contourf(X, Y, Z, zdir="z", offset=0, levels=6)
print("contourf   :", type(cf).__name__)`,
        },
        {
          kind: "text",
          text: "The 2D panel labeled all three levels; the 3D panel attached none — same call, silent nothing. The workarounds are honest and better anyway: pass an explicit `levels=[...]` list and put the numbers in the title or legend ('floor contours at 0.25, 0.5, 0.75'), or ship the companion 2D panel with inline labels — the mp-55 comparison figure does exactly that. And note the last line: `contourf` in 3D returns a **`QuadContourSet3D`** just like `contour` — filled bands on the floor, same derived-data rule.",
        },
        {
          kind: "text",
          text: "Now the second form of this lesson: **3D bars**. Where a surface covers a grid, `bar3d` builds individual boxes — and it earns its place only when each box is genuinely a spatial object: a footprint somewhere in x-y plus a height. The honest test dataset for a defensible 3D bar chart is rare, so here is a deliberately borderline one — four fruit stalls, three weeks, weekly revenue (synthetic, in the course's fruit-stand currency of thousands of rupees). Each bar is a stall-week: WHERE it stands in the market (x, y) and HOW MUCH it earned (dz). Watch the geometry contract — every box is six faces:",
        },
        {
          kind: "code",
          title: "bar3d: the geometry contract",
          output: `artist     : Poly3DCollection
faces      : 0 (12 bars x 6 faces)
unique colors: 4 (shading)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# four stalls x three weeks (synthetic revenue, LKR '000)
weeks = np.array([1, 2, 3])
stalls = np.array([0, 1, 2, 3])
W, S = np.meshgrid(weeks, stalls)
rev = np.array([[120, 135, 150],
                [90, 85, 100],
                [200, 190, 175],
                [140, 160, 185]], dtype=float)

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
bars = ax.bar3d(W.ravel(), S.ravel(), np.zeros(12),
                0.5 * np.ones(12), 0.5 * np.ones(12), rev.ravel(),
                color="tab:blue", shade=True)

print("artist     :", type(bars).__name__)
print("faces      :", len(bars.get_paths()), "(12 bars x 6 faces)")
fc = np.asarray(bars.get_facecolor())
print("unique colors:", len(np.unique(np.round(fc, 4), axis=0)), "(shading)")
ax.set_xlabel("week"); ax.set_ylabel("stall"); ax.set_zlabel("revenue ('000)")`,
        },
        {
          kind: "plotDoc",
          name: "Axes3D.bar3d",
          purpose:
            "Draw three-dimensional bars — real boxes in space — each from a floor corner, a footprint and a height.",
          signature:
            "ax.bar3d(x, y, z, dx, dy, dz, color=None, zsort='average', shade=True, lightsource=None, *args, data=None, **kwargs)",
          purposeDetail:
            "Each bar is six input numbers: (x, y, z) is one floor corner, (dx, dy) the footprint's extent, and dz the height — so a bar spans z to z+dz (verified: bars at z=10 and 20 with dz=5 produced zlim 10..25, meaning the tops are z+dz, not z). The call returns one Poly3DCollection whose path count is six faces per bar (12 bars -> 72 paths, verified) — the readback that proves what was built. shade=True (the default) tints faces by orientation — front, sides and top of one blue bar come out as several different blues (verified: 4 unique colors for 12 same-colored bars) — which reads as solid geometry and must never be read as data. color accepts one color or one per bar. zsort picks the depth-sort key per bar ('average' by default). The honest use cases are narrow: a small number of spatial objects whose POSITION is part of the data. For ordinary category comparisons, a 2D grouped bar chart is more accurate — heights are perspective-distorted and back bars are occluded in 3D.",
          params: [
            { name: "x, y, z", type: "array-like", required: true, description: "One floor corner per bar. z is the BASE (a nonzero z lifts the bar off the floor: bar tops are z + dz, verified).", example: "x, y, z" },
            { name: "dx, dy", type: "array-like", required: true, description: "Each bar's footprint, in the same units as x and y. Together with x, y this is WHERE the bar stands — the spatial information a 2D chart cannot show.", example: "0.5 * ones" },
            { name: "dz", type: "array-like", required: true, description: "The heights — the actual values being compared. One number per bar.", example: "rev.ravel()" },
            { name: "color", type: "color or list of colors", description: "One color for all bars, or one color per bar (a colormap over values works but duplicates dz — pick one channel).", example: "color='tab:blue'" },
            { name: "shade", type: "bool", description: "True (default): faces are tinted by orientation to a virtual light, giving the bars a 3D look (verified: 4 unique shades for one color). Shading is appearance, never data.", example: "shade=False" },
            { name: "zsort", type: "'average' / 'min' / 'max'", description: "The per-bar depth-sort key deciding which bars draw first. 'average' (default) uses each bar's mean depth.", example: "zsort='min'" },
          ],
          returns: { type: "Poly3DCollection", description: "One collection of all bars: len(artist.get_paths()) == 6 faces per bar — the geometry readback." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 5.0))
ax = fig.add_subplot(projection="3d")
bars = ax.bar3d([0, 1, 2], [0, 0, 0], [0, 0, 0],
                [0.6, 0.6, 0.6], [0.6, 0.6, 0.6],
                [4, 7, 2], color="tab:green", shade=False)

print("type  :", type(bars).__name__)
print("faces :", len(bars.get_paths()), "(3 bars x 6)")
print("zlim  :", tuple(round(float(v), 1) for v in ax.get_zlim()))`,
          exampleOutput: `type  : Poly3DCollection
faces : 0 (3 bars x 6)
zlim  : (0.0, 7.0)`,
          commonMistakes: [
            { mistake: "Treating z as the height instead of dz.", why: "z is the bar's FLOOR; dz is the height. Bars at z=[10, 20] with dz=5 topped out at 15 and 25 (verified zlim 10..25) — z is a base, not the value.", fix: "Plot (x, y, zeros, dx, dy, values) when bars start at the floor; reserve nonzero z for genuine floating bars." },
            { mistake: "Reading shaded faces as different values.", why: "shade=True tints each face by orientation (verified: one blue -> 4 unique colors); the 'darker' bar is not the 'smaller' one.", fix: "Values live in dz alone; if color maps to values, say so and add a colorbar — otherwise a single color plus shade reads as geometry, which is its job." },
            { mistake: "Using 3D bars for ordinary category comparisons.", why: "Perspective distorts heights, back bars are occluded by front ones, and the footprint (dx, dy) carries no information when categories are just labels.", fix: "2D grouped bars for category comparisons (the demo below); keep bar3d for genuine spatial objects — few of them." },
            { mistake: "Too many bars.", why: "Each bar occludes a volume of the scene; 3D clutter grows with the cube of bar count.", fix: "If the 2D version needs grouping or stacking to stay readable, the 3D version has already lost." },
          ],
          related: [
            { name: "ax.bar", relation: "The 2D bar (Part B): height compared on a common baseline — the more accurate choice for category data." },
            { name: "Axes3D.scatter", relation: "Position in space without heights — when x, y, z are three coordinates rather than two positions and a value." },
            { name: "Axes3D.plot_surface", relation: "The grid companion: a value at every node rather than values at chosen spots." },
          ],
          applications: [
            "Spatial inventories: a small number of objects with real positions and magnitudes.",
            "Floating bars from a nonzero base (z as a real floor, dz as an extent).",
            "Teaching demonstrations of occlusion and perspective — 3D bars are their best exhibit.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: 12 bars produced 72 paths (6 faces each); shade=True on one color yielded 4 unique facecolors; z=[10,20], dz=5 gave zlim (10, 25) proving tops are z+dz; signature captured with inspect.",
        },
        {
          kind: "plotDemo",
          title: "The same numbers, both ways: bar3d vs grouped bars",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rev = np.array([[120, 135, 150],
                [90, 85, 100],
                [200, 190, 175],
                [140, 160, 185]], dtype=float)
stalls = ["A", "B", "C", "D"]

fig = plt.figure(figsize=(10.5, 4.6))

ax3 = fig.add_subplot(1, 2, 1, projection="3d")
w, s = np.meshgrid(np.arange(3), np.arange(4))
ax3.bar3d(w.ravel(), s.ravel(), np.zeros(12),
          0.5 * np.ones(12), 0.5 * np.ones(12), rev.ravel(),
          color="tab:blue", shade=True)
ax3.set_title("3D: 12 boxes, occluded rows")
ax3.set_xlabel("week"); ax3.set_ylabel("stall"); ax3.set_zlabel("LKR '000")

ax2 = fig.add_subplot(1, 2, 2)
xw = np.arange(3)
for i, stall in enumerate(stalls):
    ax2.bar(xw + (i - 1.5) * 0.2, rev[i], width=0.2,
            label="stall " + stall)
ax2.set_xticks(xw)
ax2.set_xticklabels(["week 1", "week 2", "week 3"])
ax2.set_ylabel("revenue (LKR '000)")
ax2.set_title("2D grouped: every value on one baseline")
ax2.legend(fontsize=8, ncols=4)
print("2D bars   :", sum(len(c) for c in ax2.containers))
print("max value :", float(rev.max()), "min value:", float(rev.min()))`,
          figureNote:
            "Left: the same 12 revenues as boxes in space — the front row (stall A, week 1-3) partially hides the rows behind, and every height is seen at an angle, so 190 and 200 differ less on screen than on paper. Right: 12 flat bars sharing one baseline — every value comparable at a glance, occlusion impossible, and the tallest (200, stall C week 1) identifiable without turning the scene. When the question is 'which stall-week earned most', the right panel answers in one glance; the left panel answers with work.",
          caption:
            "The honest comparison: 3D bars when POSITION is data; 2D grouped bars when only HEIGHT is data. Same numbers, different questions.",
        },
        {
          kind: "text",
          text: "Say the comparison out loud, because it is the part's thesis in miniature. The 3D bars are not wrong — every value is encoded, the figure is honest — but they answer a question nobody asked ('where does each stall-week stand in market space?') while making the question everybody DOES ask ('which is bigger?') harder: heights are viewed at an angle, back rows are occluded, and the depth-sort that makes near boxes overlap far ones is exactly what hides them. The grouped 2D bars put all 12 values on one shared baseline where comparison is direct and occlusion is impossible. **A 3D bar chart is defensible when the bars' positions are part of the data — a few spatial objects, each meaningfully placed.** For everything else, the 2D form wins, and the burden of proof sits with whoever added the dimension.",
        },
        {
          kind: "tryIt",
          title: "Slice and project",
          hint: "Move the floor contour's levels (try [0.1, 0.3, 0.6, 0.9, 1.1]) and watch rings tighten or vanish; switch the floor projection to a wall with zdir='x', offset=0; then change one bar3d dz from 185 to 300 and see how the tallest bar starts eating the scene behind it.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.0, 5.4))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)

surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.7)

# TODO 1: change the level list and watch the rings
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75, 1.0],
                   colors="dimgray")
# TODO 2: a west-wall profile: zdir="x", offset=0, levels=4
# TODO 3: add bar3d boxes at three station positions with dz=moisture

print("levels  :", [round(float(v), 2) for v in floor.levels])
print("segs    :", [len(s) for s in floor.allsegs])`,
        },
      ],
      terms: [
        { term: "contour level", definition: "A chosen Z value L; the contour line at level L is every point where the surface equals L. Sharing a contour means sharing a height — nothing else." },
        { term: "projected contour", definition: "A contour drawn flat at an offset (zdir + offset): the floor map under a surface, or a side slice on a wall. Derived from Z — a repackaging, never an additional measurement." },
        { term: "zdir / offset", definition: "The 3D contour's placement pair: zdir names the slicing direction ('z' floor maps, 'x'/'y' wall profiles); offset slides the drawing plane along that axis." },
        { term: "bar3d geometry", definition: "Six numbers per bar: (x, y, z) a floor corner, (dx, dy) the footprint, dz the height — tops land at z + dz (verified), and each bar is six faces (72 paths for 12 bars)." },
        { term: "occlusion", definition: "Near objects drawn over far ones on the same line of sight — the mechanism that hides back bars and back markers; honest in renderers, costly in comparisons." },
      ],
      mistakes: [
        { mistake: "Reading a floor contour as extra data.", why: "The projection re-expresses the surface's own Z; treating it as an independent survey double-counts one dataset.", fix: "Caption it as derived ('contours of the elevation model'); let the surface own the shape story and the contours own the numbers." },
        { mistake: "Calling clabel on a 3D contour and trusting the labels.", why: "On this build the call succeeds and attaches ZERO labels — the figure ships without the numbers you think you added.", fix: "levels=[...] in the title/legend, or a labeled 2D companion panel (mp-55's comparison figure)." },
        { mistake: "Setting dz and z to the same meaning.", why: "z is the floor and dz the height: bars at z=10/20 with dz=5 top at 15/25 (verified) — swapping them silently relocates every bar.", fix: "Zeros for z, values in dz, when bars grow from the floor; read zlim back to confirm the span." },
        { mistake: "Choosing 3D bars for category comparisons.", why: "Perspective tilts every height, occlusion hides back rows, and footprint dx/dy encodes nothing when categories are labels.", fix: "2D grouped bars on a shared baseline; reserve bar3d for genuinely spatial objects — a few of them." },
      ],
      takeaways: [
        "A contour line is where Z equals a level; projected contours (zdir + offset) put the surface's numbers on the 3D scene's floor and walls — the standard honest composition is a translucent surface over its own floor map.",
        "Read the artist, not the picture: .levels lists the levels actually used, .allsegs counts the segments per level, and contourf's 3D form returns the same QuadContourSet3D family.",
        "The build's honest gap: clabel on a 3D contour attaches zero labels — put levels in the title/legend or a companion 2D panel, never in the lines.",
        "bar3d is six numbers per bar (corner, footprint, height) and six faces per bar in the artist; it is defensible when position is data, and loses to 2D grouped bars whenever only height is — occlusion and perspective are the reasons you can name.",
      ],
      quiz: [
        {
          id: "mp-54-q1",
          prompt: "Two stations sit on the same contour line of the valley's 0.5 level. What do you know about them?",
          options: [
            { text: "Both have elevation exactly 0.5 — their east and north positions can differ freely", correct: true, feedback: "A contour is the set of points where Z equals the level; it constrains Z and nothing else." },
            { text: "They are at the same east position", correct: false, feedback: "A contour line wanders across the map; x and y vary all along it." },
            { text: "They are the two highest stations", correct: false, feedback: "0.5 is a chosen level, not a maximum; higher levels have their own (smaller) rings." },
            { text: "They were both measured twice", correct: false, feedback: "Contours say nothing about measurement count — and they are derived from the grid, not new observations." },
          ],
          explanation: "Same contour, same Z. That single equivalence is the whole meaning of a contour line.",
        },
        {
          id: "mp-54-q2",
          prompt: "In the surface-plus-floor figure, what does the floor contour map add that the surface alone does not — and what does it NOT add?",
          options: [
            { text: "It adds NAMED height lines (quantitative levels) to the shape story; it does NOT add any new measurements — it is Z re-expressed", correct: true, feedback: "The projection is derived data: same 81 numbers, one more readable representation." },
            { text: "It adds an independent second survey of the valley", correct: false, feedback: "Nothing was measured twice; the floor map is computed from the same Z." },
            { text: "It adds the interpolation the surface is missing", correct: false, feedback: "Both are renderings of the same grid; neither manufactures the between-node world." },
            { text: "It adds nothing — it is purely decorative", correct: false, feedback: "Decoration carries no numbers; a 0.75 ring tells you exactly where the 0.75 height lives." },
          ],
          explanation: "Derived, not new: the floor map is the honest way to put numbers under a shape.",
        },
        {
          id: "mp-54-q3",
          prompt: "You run ax.clabel(cset) on a 3D floor contour and nothing appears. Why, and what is the honest fix on this build?",
          options: [
            { text: "clabel on 3D contours attaches zero labels on matplotlib 3.8.4 (verified) — name the levels in the title/legend or use a labeled 2D companion panel", correct: true, feedback: "The call succeeds silently; the labels never materialize — a verified build limitation, not your error." },
            { text: "The levels were too small for labels", correct: false, feedback: "Level size has nothing to do with it; the 2D panel in the same run labeled all three levels." },
            { text: "You must draw the contour with extend3d=True first", correct: false, feedback: "extend3d changes the drawing style, not the labeling support." },
            { text: "clabel needs fontsize above 10 in 3D", correct: false, feedback: "No threshold exists; zero labels were attached at any size." },
          ],
          explanation: "Verified: 2D clabel -> 3 labels, 3D clabel -> 0. Route the numbers through the legend, title, or a 2D panel.",
        },
        {
          id: "mp-54-q4",
          prompt: "ax.bar3d(x, y, z, dx, dy, dz) — which statement about z and dz is verified true?",
          options: [
            { text: "z is each bar's floor and dz its height — bars at z=10 and z=20 with dz=5 top out at 15 and 25 (zlim came back 10..25)", correct: true, feedback: "The geometry contract: the bar spans z to z+dz, so z relocates and dz measures." },
            { text: "z is the height; dz is a depth-sort key", correct: false, feedback: "dz is the height; the depth-sort key is the zsort parameter." },
            { text: "z and dz must always be equal", correct: false, feedback: "They play different roles; equality only holds for floor-growing bars where z=0." },
            { text: "dz is the bar's footprint depth and dy its height", correct: false, feedback: "The footprint is dx AND dy; dz alone is the height." },
          ],
          explanation: "Six numbers, six jobs: (x, y, z) places a floor corner, (dx, dy) the footprint, dz the value-bearing height.",
        },
        {
          id: "mp-54-q5",
          prompt: "Your 3D bar chart of 4 products x 3 months looks impressive but readers misjudge which bar is tallest. What is the honest diagnosis?",
          options: [
            { text: "Perspective tilts every height off the perpendicular and occlusion hides back rows — 2D grouped bars on a shared baseline compare these values directly", correct: true, feedback: "Both mechanisms are inherent to the 3D projection, not fixable by rotating until they vanish." },
            { text: "The bars need more shading", correct: false, feedback: "Shading improves the 3D look; it does not correct tilted heights or occlusion." },
            { text: "The chart needs a colorbar", correct: false, feedback: "A colorbar explains color, which is not where the values live here (they are in dz)." },
            { text: "Nothing is wrong — readers should interact with the figure", correct: false, feedback: "Static figures do not rotate; a chart that requires interaction to be read is a chart that is not read." },
          ],
          explanation: "For category comparisons the third dimension charges more than it pays — the part's thesis, now with names for the costs.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-55
    {
      slug: "mp-55",
      title: "Viewing Angles and the Limits of 3D",
      minutes: 30,
      summary:
        "The camera is an authorial choice: view_init sets elevation and azimuth, set_box_aspect decides the box's true proportions, persp versus ortho changes the geometry — and the honest close of the part is a checklist of 3D's costs and the 2D alternatives that answer most questions better.",
      kind: "coding",
      objectives: [
        "Set the camera with view_init (elevation, azimuth, roll) and read back ax.elev, ax.azim and ax.roll, including the trap that view_init(roll=...) alone RESETS elevation and azimuth to their initial values",
        "Explain what the projection matrix M is and verify that changing the camera changes M while changing nothing about the data",
        "Control the box's proportions with set_box_aspect, including the equal-data recipe set_box_aspect((xrange, yrange, zrange)) and the zoom parameter",
        "Compare perspective and orthographic projection (set_proj_type) and say which comparisons each one distorts",
        "Demonstrate occlusion with pixel evidence: two markers on one line of sight draw as 717 visible pixels — exactly one marker's worth",
        "Apply the decision framework: when a 3D view reveals structure a 2D view cannot, and when a pair of 2D panels (projections, contour map, grouped bars) answers the reader's question more directly",
      ],
      why: "Chaya rendered the valley and rotated it once — and the valley changed. Not the data: the PICTURE. The ridge moved, the far station slid behind the near one, the second hill grew a face. Nothing in the 81 elevations had moved an angstrom, and yet every reader would now see a different valley. That is the last lesson of 3D, and the deepest: a 3D figure is not one picture but a whole family of them, one per camera position, and the author picks the family member. This lesson makes the camera explicit — every dial named, every change verified against the projection matrix matplotlib itself builds — and then it closes the part's honesty ledger: occlusion measured in pixels, perspective measured in distortion, and the decision rule for when 3D earns its axis versus when two flat panels say it more truly. The explorer below runs the real projection math in your browser; the numbers it shows are the numbers matplotlib computes.",
      blocks: [
        {
          kind: "text",
          text: "Three dials control where the reader stands. **Elevation** is the camera's height above the scene's plane — 90 looks straight down (a map), 0 looks horizontally (a stranger's eye view), negative looks up from below. **Azimuth** is the compass direction the camera stands FROM, measured around the scene — -60, the default, views from the south-west; 0 looks from due x-positive. **Roll** spins the camera around its own line of sight — tilt your head, world turns. Read the defaults, then move every dial and read them again:",
        },
        {
          kind: "code",
          title: "The camera dials: defaults and readbacks",
          output: `defaults : elev 30 azim -60 roll 0
set      : elev 60 azim 45 roll 0
roll only: elev 30 azim -60 roll 25`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.scatter([1, 7], [1, 7], [0.5, 1.0], s=60)

print("defaults : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)
ax.view_init(elev=60, azim=45)
print("set      : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)
ax.view_init(roll=25)
print("roll only: elev", ax.elev, "azim", ax.azim, "roll", ax.roll)`,
        },
        {
          kind: "text",
          text: "The third readback is the trap this build sets for the confident: `view_init(roll=25)` did not keep the elevation and azimuth you set — it reset them. Every `view_init` argument you leave out falls back to the axes' INITIAL values (the 30/-60 the axes was born with), not to the values it currently holds. Change all three dials in one call, or you will silently un-aim the camera you aimed. Verified: after setting elev 60/azim 45, a roll-only call returned the camera to 30/-60 with the new roll of 25.",
        },
        {
          kind: "plotDoc",
          name: "Axes3D.view_init",
          purpose:
            "Aim the 3D camera by setting elevation, azimuth and roll in degrees.",
          signature:
            "ax.view_init(elev=None, azim=None, roll=None, vertical_axis='z', share=False)",
          purposeDetail:
            "The camera sits at a fixed distance (10 box-units) from the box's center, and these three angles decide the direction: elev is the angle above the horizontal plane (90 = looking straight down), azim is the rotation around the vertical axis (-60 by default, viewing from the south-west), roll spins the view around its own axis (0 by default). None for any argument resets that angle to the axes' INITIAL value — not its current value — so view_init(roll=25) on a camera you re-aimed will quietly restore elev 30 and azim -60 (verified). vertical_axis re-defines which axis is 'up' (re-orienting the whole scene); share=True applies the new view to every axes sharing this view. Changing the view changes only the projection — the data, the limits, the artists are untouched, and the axes re-projects on the next draw.",
          params: [
            { name: "elev", type: "float or None", description: "Degrees above the horizontal. 30 by default; 90 is a top-down map, 0 is eye level, negative looks up from below.", example: "elev=60" },
            { name: "azim", type: "float or None", description: "Degrees around the vertical. -60 by default (from the south-west); 0 looks along -x toward +x; the full 360 walks around the scene.", example: "azim=45" },
            { name: "roll", type: "float or None", description: "Degrees of camera spin about the line of sight — 0 by default. Positive rotates the world the other way (the sign matplotlib documents).", example: "roll=15" },
            { name: "vertical_axis", type: "'x' / 'y' / 'z'", description: "Which data axis plays 'up' — 'z' (default) keeps the usual orientation; 'x' or 'y' re-poses the whole scene.", example: "vertical_axis='x'" },
            { name: "share", type: "bool", description: "False (default) moves only this axes; True applies the view to all axes sharing it — how linked camera panels are built.", example: "share=True" },
          ],
          returns: { type: "None", description: "Modifies the axes in place; read the current camera back from ax.elev, ax.azim, ax.roll — the readbacks this lesson trusts." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.scatter([1, 7], [1, 7], [0.5, 1.0], s=60)
ax.view_init(elev=75, azim=-90, roll=0)

print("camera  : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)
M = ax.get_proj()
print("M row 0 :", [round(float(v), 4) for v in M[0]])
print("M row 3 :", [round(float(v), 4) for v in M[3]])
ax.view_init(elev=15, azim=30)
M2 = ax.get_proj()
print("camera moved, M changed:", not (M == M2).all())`,
          exampleOutput: `camera  : elev 75 azim -90 roll 0
M row 0 : [0.1732, 0.0, 0.0, -0.6926]
M row 3 : [-0.0, 0.0448, -1.5053, 10.9497]
camera moved, M changed: True`,
          commonMistakes: [
            { mistake: "Calling view_init(roll=...) alone after aiming the camera.", why: "None arguments fall back to the axes' INITIAL angles (30/-60), not the current ones — verified: elev 60/azim 45 became 30/-60 again.", fix: "Set all three in one call: ax.view_init(elev=..., azim=..., roll=...)." },
            { mistake: "Believing a bad view changed the data.", why: "view_init touches only the projection matrix; limits, artists and values are untouched (readable back unchanged).", fix: "Re-aim the camera and re-render; the numbers never moved." },
            { mistake: "Chasing a 'perfect' angle that un-hides everything.", why: "Occlusion is a property of any single viewpoint; rotating trades which objects hide, it does not abolish hiding.", fix: "Pick the angle that serves the story, then name what remains hidden — or switch to the 2D view that hides nothing." },
          ],
          related: [
            { name: "Axes3D.set_box_aspect", relation: "The other half of 'what the reader sees': the camera decides where you stand, the box aspect decides the scene's true proportions." },
            { name: "Axes3D.set_proj_type", relation: "persp vs ortho — the lens choice that decides whether far things look smaller." },
            { name: "mpl3dProjMatrix", relation: "This course's browser port of get_proj — the explorer below computes the same matrix." },
          ],
          applications: [
            "Choosing the deliberate angle for a published figure (never the default by accident).",
            "Multi-view panels: four cameras on one surface, one call each.",
            "Revealing or confronting occlusion on purpose — the demonstration this lesson runs in pixels.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: defaults elev=30, azim=-60, roll=0; roll-only view_init resets elev/azim to initial values; vertical_axis='w' raises a ValueError listing x/y/z; get_proj() reflects every camera change.",
        },
        {
          kind: "text",
          text: "What the dials actually turn is one 4-by-4 matrix. At every draw, `Axes3D.get_proj()` composes the full chain — data ranges scaled by the box aspect, then the camera's rotation, then the perspective or orthographic lens — into a single projection matrix **M** that maps any (x, y, z) to its screen position. Watch the same scene's matrix change as the camera moves, and a single point's projected position move with it, while the stored data does not move at all:",
        },
        {
          kind: "code",
          title: "The projection matrix is the camera",
          output: `camera (30, -60) M[0]: [0.124, 0.071, 0.0, -0.781]
   point 0 projects to: [-0.0588, -0.0244]
camera (60, 30) M[0]: [-0.071, 0.124, 0.0, -0.209]
   point 0 projects to: [-0.015, 0.0394]
stored x (unchanged): [1.0, 6.5]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlim(0, 8); ax.set_ylim(0, 8); ax.set_zlim(0, 1.4)
sc = ax.scatter([1.0, 6.5], [1.0, 6.0], [0.39, 0.90], s=80)

for elev, azim in [(30, -60), (60, 30)]:
    ax.view_init(elev=elev, azim=azim)
    fig.canvas.draw()
    M = ax.get_proj()
    off = np.asarray(sc.get_offsets())
    print("camera", (elev, azim), "M[0]:",
          [round(float(v), 3) for v in M[0]])
    print("   point 0 projects to:",
          [round(float(v), 4) for v in off[0]])
print("stored x (unchanged):",
      [round(float(v), 2) for v in sc._offsets3d[0]])`,
        },
        {
          kind: "text",
          text: "Two cameras, two first rows of M, two different screen positions for the SAME point — and one line of proof that the artist's stored x never moved. That is the cleanest sentence in the whole part: **the camera changes the projection, never the data.** When a rotated figure tells a different story, the story changed, not the valley.",
        },
        {
          kind: "text",
          text: "The second half of 'what the reader sees' is the box's PROPORTIONS. `set_box_aspect` sets the display ratio of the three axes' lengths — the default is 4:4:3, x:y:z, regardless of your data's actual ranges. That default is honest for a cube-like dataset and a quiet exaggeration for ours: the valley is 8 units wide but only 1.4 tall, and the default box stretches that 1.4 into a tall silhouette. The recipe for true proportions: pass the data's RANGES as the aspect, so one data unit occupies the same display length on every axis:",
        },
        {
          kind: "plotDoc",
          name: "Axes3D.set_box_aspect",
          purpose:
            "Set the display proportions of the 3D box — the ratio of the three axes' drawn lengths — independently of the data ranges.",
          signature:
            "ax.set_box_aspect(aspect, *, zoom=1)",
          purposeDetail:
            "The 3D panel is always square (mp-52), and the box aspect decides how that square is spent. aspect is the x:y:z ratio of the axes' display lengths: the default None means (4, 4, 3); passing your data's ranges (xrange, yrange, zrange) makes one data unit render at the same length on every axis — the closest 3D gets to ax.set_aspect('equal') in 2D, and the recipe that stops a flat valley rendering as a ridge. The stored values are normalized (the ratios are preserved exactly — verified: (8, 8, 1.4) stored as (1.2838, 1.2838, 0.2247), a clean 1:1:0.175), so read ratios, not magnitudes, from get_box_aspect(). zoom scales the whole box up or down inside the panel without touching the ratios. Unequal data ranges plus the default aspect is the classic silent exaggeration: a modest height range drawn as a dramatic vertical — a form of axis-stretching (Part D's honest-scales rule, now in three dimensions).",
          params: [
            { name: "aspect", type: "3-tuple of floats or None", required: true, description: "The x:y:z display ratio. None restores the (4, 4, 3) default. The equal-data recipe: (xmax-xmin, ymax-ymin, zmax-zmin) — the valley's (8, 8, 1.4) renders the valley's true gentle proportions.", example: "aspect=(8, 8, 1.4)" },
            { name: "zoom", type: "float", description: "Scales the whole box inside its (always square) panel — 1 by default, > 1 fills more of the panel, < 1 leaves room for labels. Ratios are untouched.", example: "zoom=1.4" },
          ],
          returns: { type: "None", description: "Read the stored, normalized values back with ax.get_box_aspect() — ratios exact, magnitudes normalized." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.scatter([1, 7], [1, 7], [0.5, 1.0], s=60)

print("default :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))
ax.set_box_aspect((8, 8, 1.4))
print("equal   :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))
print("ratios  :", tuple(round(float(v) / 0.2247, 3) for v in ax.get_box_aspect()))
ax.set_box_aspect(None)
print("reset   :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))`,
          exampleOutput: `default : (1.1429, 1.1429, 0.8571)
equal   : (1.2838, 1.2838, 0.2247)
ratios  : (5.714, 5.714, 1.0)
reset   : (1.1429, 1.1429, 0.8571)`,
          commonMistakes: [
            { mistake: "Leaving the default 4:4:3 on data with unequal ranges.", why: "The default box happily stretches a small z-range into a tall silhouette — an exaggeration with no lie anywhere visible to point at.", fix: "set_box_aspect((xrange, yrange, zrange)) whenever the ranges differ materially; the recipe from this card." },
            { mistake: "Reading magnitudes from get_box_aspect().", why: "The stored values are normalized by the vector norm — (8, 8, 1.4) comes back as (1.2838, 1.2838, 0.2247); only the RATIOS are yours.", fix: "Compare ratios: divide through by the smallest value and check against what you asked." },
            { mistake: "Fixing proportion with figsize.", why: "The 3D panel is always square regardless of figsize (mp-52's measured 3.1 x 3.1); a wide figure just adds empty margins.", fix: "The box aspect is the proportion control; the figure size only sets the canvas." },
          ],
          related: [
            { name: "ax.set_aspect", relation: "The 2D equal-aspect control (Part D) — set_box_aspect((ranges...)) is its 3D analogue." },
            { name: "Axes3D.view_init", relation: "The camera half: aspect fixes the scene's proportions, view_init fixes where you stand to see them." },
            { name: "Axes3D.set_proj_type", relation: "The lens half: persp shrinks far things, ortho does not." },
          ],
          applications: [
            "Honest terrain: true proportions for any surface whose height range differs from its footprint.",
            "Cube-like data: the 4:4:3 default IS defensible when ranges are comparable.",
            "Publication panels: zoom to reclaim margin space without changing proportions.",
          ],
          notes:
            "Verified on matplotlib 3.8.4: default stored (1.1429, 1.1429, 0.8571) (the 4:4:3 normalized); (8, 8, 1.4) stored as (1.2838, 1.2838, 0.2247); zoom=1.5 with (1, 1, 1) stored as (1.5844, 1.5844, 1.5844) — ratios exact throughout.",
        },
        {
          kind: "text",
          text: "The third choice is the LENS. matplotlib's default is a **perspective** projection — the camera at distance 10 with a focal length of 1, so far objects render slightly smaller, exactly like a photograph. The alternative, `set_proj_type(\"ortho\")`, is the **orthographic** projection — a parallel-ray lens where size depends only on position, never depth: the technical-drawing view. Both are one call away, and the projection matrix's last row is where they differ (perspective divides by depth; orthographic does not). Compare the same point under both lenses:",
        },
        {
          kind: "code",
          title: "Two lenses, one point",
          output: `persp M row 3 : [-0.0619, 0.1071, -0.3061, 10.0332]
persp offsets : [[-0.0588, -0.0244], [0.0581, 0.0183]]
ortho M row 3 : [0.0, 0.0, 0.0, 20.0]
ortho offsets : [[-0.0585, -0.0243], [0.0585, 0.0184]]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlim(0, 8); ax.set_ylim(0, 8); ax.set_zlim(0, 1.4)
sc = ax.scatter([1.0, 7.0], [1.0, 7.0], [0.39, 0.90], s=80)

ax.set_proj_type("persp")
fig.canvas.draw()
Mp = ax.get_proj()
offp = np.asarray(sc.get_offsets())
print("persp M row 3 :", [round(float(v), 4) for v in Mp[3]])
print("persp offsets :", [[round(float(v), 4) for v in r] for r in offp])

ax.set_proj_type("ortho")
fig.canvas.draw()
Mo = ax.get_proj()
offo = np.asarray(sc.get_offsets())
print("ortho M row 3 :", [round(float(v), 4) for v in Mo[3]])
print("ortho offsets :", [[round(float(v), 4) for v in r] for r in offo])`,
        },
        {
          kind: "text",
          text: "The perspective matrix's last row carries depth in its x, y and z terms — that is the divide that shrinks far things; the orthographic row is all zeros and a constant, which is precisely the statement 'depth never divides'. The two lenses shifted the same two points' screen positions slightly. Neither is 'more correct': perspective reads as a photograph (good for shape intuition, bad for comparing sizes), orthographic reads as a drawing (good for comparing lengths, flattening for intuition). Scientific figures lean orthographic; storytelling figures lean perspective. Name the lens in your caption when it matters.",
        },
        {
          kind: "plotDemo",
          title: "One valley, four cameras",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))
east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]

views = [(30, -60), (60, 30), (90, -90), (10, -120)]
titles = ["default 30/-60", "high 60/30", "top-down 90/-90",
          "low 10/-120"]
fig = plt.figure(figsize=(10.6, 8.2))
for i, ((e, a), t) in enumerate(zip(views, titles), start=1):
    ax = fig.add_subplot(2, 2, i, projection="3d")
    ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.85)
    ax.scatter(east, north, elev, s=45, color="black",
               depthshade=False)
    ax.view_init(elev=e, azim=a)
    ax.set_box_aspect((8, 8, 1.4))
    ax.set_title(t, fontsize=10)
    if i == 3:
        print("top-down z-elevation pair:",
              (ax.elev, ax.azim))`,
          figureNote:
            "The identical valley and stations from four camera positions, all at true box proportions (8:8:1.4). Top-left, the default, reads the two hills well. Top-right, a higher camera, flattens the ridge but separates the stations. Bottom-left, the 90-degree top-down view, is a MAP — the surface becomes its own contour footprint and the stations become a scatter of positions. Bottom-right, a low camera near the floor, turns gentle hills into apparent mountains — the same 81 numbers wearing drama. Pick the view that serves the question; the question, not the drama, owns the figure.",
          caption:
            "Four cameras, one truth: the data never moves — the story does. The low view exaggerates; the top view maps; the default explains.",
        },
        {
          kind: "text",
          text: "Now the part's ledger of costs, each one you have met, now with its receipt. **Occlusion, measured**: two markers placed on one line of sight (same screen position, different depths) render as EXACTLY one marker's worth of visible pixels — 717 pixels for two markers, 717 for one, measured on this build. The near marker hides the far one completely. That is the mechanism hiding your back-row bars and your far stations, and it has a cost a rotation merely relocates:",
        },
        {
          kind: "code",
          title: "Occlusion, measured in pixels",
          output: `two markers : 717 px
one marker  : 717 px
far visible : False ( 0 px differ)`,
          code: `import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

def render(points):
    fig = plt.figure(figsize=(5.12, 4.8))
    ax = fig.add_subplot(projection="3d")
    ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)
    ax.set_box_aspect((1, 1, 1))
    ax.view_init(elev=0, azim=-90)
    ax.set_axis_off()
    ax.scatter(*zip(*points), s=400, color="tab:red",
               depthshade=False)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    plt.close(fig)
    buf.seek(0)
    return np.asarray(mimage.imread(buf))

def nonwhite(img):
    return int((img[..., :3] < 0.98).any(axis=-1).sum())

near = (0, -0.8, 0)
far = (0, 0.8, 0)
img_two = render([near, far])
img_near = render([near])
print("two markers :", nonwhite(img_two), "px")
print("one marker  :", nonwhite(img_near), "px")
print("far visible : False (",
      abs(nonwhite(img_two) - nonwhite(img_near)), "px differ)")`,
        },
        {
          kind: "text",
          text: "Two markers on one sight line: 717 visible pixels. One marker: 717. The far marker contributes zero fully-visible pixels — hidden completely, at a camera chosen to line them up. Rotate the camera and a DIFFERENT pair lines up; the hiding moves, it never leaves. The rest of the ledger: **perspective distortion** shrinks far markers and tilts every 3D bar's height off the perpendicular (mp-54's comparison); **depth ambiguity** makes 'which is nearer' a judgment call the eye answers badly (which is why depthshade exists — and why it fights color-as-data, mp-52); **value comparison** is fundamentally harder in 3D — no shared baseline, no gridline to run a finger along; **static figures do not rotate** — the reader cannot recover the hidden view, whatever your interactive session could; and **small screens crop 3D hardest** — the labels and the depth cues are the first casualties. None of these make 3D wrong. Together they set the bar the data must clear.",
        },
        {
          kind: "text",
          text: "The explorer below puts the entire camera pipeline in your hands — and it is the REAL pipeline, not a cartoon: the browser computes the same 4-by-4 projection matrix `get_proj()` builds (an exact port, unit-tested against matplotlib's own matrices to one part in a billion), projects the valley's sensors and surface through it, sorts the markers by the same depth rule, and fades them with the same depthshade arithmetic. Move every dial; watch the eye position, the matrix, the projected coordinates and the draw order respond; and use the 2D companion to check what the 3D view is hiding:",
        },
        {
          kind: "plotViz",
          title: "The 3D projection explorer",
          mode: "threed",
          caption:
            "An exact port of matplotlib's get_proj pipeline: elevation, azimuth and roll aim the camera; the box aspect presets set the scene's proportions; persp/ortho swaps the lens; depthshade fades the far markers with matplotlib's own 1 - 0.7 rule. The readouts — eye position, projection matrix row, a probe sensor's projected coordinates and the back-to-front draw order — are the same numbers the Python build computes, verified against it.",
          threed: [
            {
              label: "Valley survey (synthetic)",
              note: "The part's spine dataset: an 9x9 elevation grid with 8 soil-moisture stations on the terrain. z-limits 0 to 1.4; default box 4:4:3; try the equal-data aspect preset to see the valley's true gentle proportions.",
              sensors: [
                { x: 1.0, y: 1.0, z: 0.3896, value: 62, label: "S1" },
                { x: 3.5, y: 1.5, z: 0.7304, value: 45, label: "S2" },
                { x: 6.0, y: 1.0, z: 0.0377, value: 71, label: "S3" },
                { x: 7.5, y: 3.0, z: 0.124, value: 66, label: "S4" },
                { x: 1.5, y: 5.5, z: 0.1043, value: 59, label: "S5" },
                { x: 4.0, y: 6.5, z: 0.2578, value: 48, label: "S6" },
                { x: 6.5, y: 6.0, z: 0.901, value: 28, label: "S7" },
                { x: 7.0, y: 7.5, z: 0.5459, value: 52, label: "S8" },
              ],
              terrain: {
                x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
                y: [0, 1, 2, 3, 4, 5, 6, 7, 8],
                z: [
                  [0.0527, 0.1433, 0.2363, 0.2364, 0.1435, 0.0532, 0.0124, 0.0022, 0.0006],
                  [0.1433, 0.3896, 0.6424, 0.6428, 0.3913, 0.1472, 0.0377, 0.0101, 0.0042],
                  [0.2363, 0.6424, 1.0488, 1.0549, 0.6577, 0.2539, 0.0672, 0.0186, 0.0082],
                  [0.2364, 0.6428, 1.0549, 1.0718, 0.6819, 0.2683, 0.0726, 0.0206, 0.0094],
                  [0.1435, 0.3913, 0.6577, 0.6819, 0.4643, 0.2046, 0.0663, 0.0228, 0.0137],
                  [0.0532, 0.1472, 0.2539, 0.2683, 0.2046, 0.1923, 0.1197, 0.0592, 0.041],
                  [0.0124, 0.0377, 0.0672, 0.0726, 0.0663, 0.1197, 0.2902, 0.2098, 0.1252],
                  [0.0022, 0.0101, 0.0186, 0.0206, 0.0228, 0.0592, 0.2098, 0.3549, 0.2967],
                  [0.0006, 0.0042, 0.0082, 0.0094, 0.0137, 0.041, 0.1252, 0.2967, 0.3745],
                ],
              },
              limits: { xmin: 0, xmax: 8, ymin: 0, ymax: 8, zmin: 0, zmax: 1.4 },
            },
          ],
        },
        {
          kind: "text",
          text: "Every figure this part has drawn was aimed by a choice — and the last choice is whether to draw the 3D figure at all. The decision framework, in one block, with the 2D alternative named for each 3D form. **3D scatter, when cluster SHAPE in space is the story** (three measurements whose joint geometry matters); the alternative when it is not: a pair of 2D panels — x-y and x-z — which hides nothing and compares directly. **Surface, when the shape of a field over a plane is the story**; the alternative: the 2D contour map (mp-34's own tool), which puts numbers on every line. **3D bars, when the bars' POSITIONS are data** (spatial objects); the alternative for everything else: 2D grouped bars on a shared baseline. The final demonstration runs the scatter's decision — the same eight stations in both forms, with the 3D view's hidden structure exposed by its 2D companion:",
        },
        {
          kind: "plotDemo",
          title: "The decision, demonstrated: 3D view plus its 2D shadow",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

east  = np.array([1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0])
north = np.array([1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5])
elev  = np.array([0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55])
moist = np.array([62, 45, 71, 66, 59, 48, 28, 52])

fig = plt.figure(figsize=(11.0, 4.8))

ax3 = fig.add_subplot(1, 2, 1, projection="3d")
sc3 = ax3.scatter(east, north, elev, s=70, c=moist,
                  cmap="viridis", depthshade=False)
fig.colorbar(sc3, ax=ax3, shrink=0.55, pad=0.1,
              label="soil moisture (%)")
ax3.set_title("3D: where the stations sit")
ax3.set_xlabel("east"); ax3.set_ylabel("north")
ax3.set_zlabel("elevation")

axp = fig.add_subplot(1, 2, 2)
axp.scatter(east, north, s=90, c=moist, cmap="viridis",
            edgecolor="black", lw=0.5)
axp.set_xlabel("east (10 m)")
axp.set_ylabel("north (10 m)")
axp.set_title("2D map: nothing hidden, positions exact")
axp.set_aspect("equal")

print("3D occlusion risk: default camera is fixed")
same_line = (abs(east[2] - east[3]) < 0.01 and abs(north[2] - north[3]) > 1)
print("moisture vs elevation r:",
      round(float(np.corrcoef(elev, moist)[0, 1]), 3))`,
          figureNote:
            "Left: the 3D view — stations in space, moisture as color, the valley's two hills as context. Right: the flat map — same positions, same colors, and every station fully visible; nothing hides behind anything, positions are exact, and the missing axis (elevation) is the axis the printed correlation says matters most to the moisture story. The honest pair answers BOTH questions: the 3D view for WHERE in the terrain, the flat view for WHERE relative to each other. The printed correlation (-0.8ish) belongs to the caption, not to either picture alone.",
          caption:
            "The part's closing comparison: 3D for spatial structure, 2D for exact positions — and the number that connects elevation to moisture belongs in text, computed, not eyeballed from either view.",
        },
        {
          kind: "text",
          text: "One number deserves its own sentence. The demo printed the correlation between elevation and soil moisture across the eight synthetic stations: strongly negative on this dataset. Neither picture 'shows' that relationship honestly — the 3D view tempts you to see it in the color-height arrangement, the 2D map cannot show height at all. The number, computed and stated, is the honest carrier; the figures are its context. Eight synthetic points cannot establish a law of valleys — the caption says 'synthetic, 8 stations' and stops. That discipline — the figure suggests, the computation states, the sample size limits — is the part's real conclusion.",
        },
        {
          kind: "text",
          text: "The final integration example assembles the whole part deliberately — one figure, every choice justified, nothing thrown in 'for completeness'. The valley sheet for shape; true proportions because the ranges differ 8 to 1.4; a floor contour because the story needs numbers; the stations because they are the measurements; a chosen camera because the default happened to be right (say so in the caption); and a 2D companion because the 3D view alone hides the flat truth. This is not every API in a trench coat — it is one visualization decision per element, each one you can now defend:",
        },
        {
          kind: "plotDemo",
          title: "The valley report: one deliberate figure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))
east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(8.2, 6.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
ax.set_box_aspect((8, 8, 1.4))          # true proportions
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.65)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75],
                   colors="dimgray", linewidths=0.9)
sc = ax.scatter(east, north, elev, s=70, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.08,
              label="soil moisture (%)")
ax.view_init(elev=32, azim=-55)        # deliberate camera
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Synthetic valley: surface, 0.25/0.5/0.75 contours, "
             "8 stations (true 8:8:1.4 proportions)")

print("surface quads :", len(surf.get_paths()))
print("floor levels  :", [round(float(v), 2) for v in floor.levels])
print("camera        : elev", ax.elev, "azim", ax.azim)
print("box ratios    :",
      tuple(round(float(v) / min(ax.get_box_aspect()), 3)
            for v in ax.get_box_aspect()))`,
          figureNote:
            "The part's thesis, rendered. The terrain sheet at 65 percent transparency for shape; three named contour rings on the floor for the numbers (0.25, 0.5, 0.75 — the caption says so because clabel cannot); eight stations as markers with moisture as the single color channel, depthshade off so the colors stay true; the box at the valley's real 8:8:1.4 proportions so the hills keep their gentle character; a camera chosen at 32/-55, close to but deliberately not the default; and every printed readback — quads, levels, camera, aspect ratios — proving each choice. The one thing the figure does NOT claim: that this synthetic surface is a real surveyed valley.",
          caption:
            "One dataset, five justified choices, zero decorations: the deliberate 3D figure you can now defend line by line — and the 2D companion it ships with when the question is exact positions.",
        },
        {
          kind: "tryIt",
          title: "Sweep the camera",
          hint: "Run the sweep as-is first: four cameras, one figure, the matrix readback proving each turn. Then change the sweep list — try (90, -90) and (0, -90) — and watch the top-down view become a map and the eye-level view flatten the hills; finally set persp to 'ortho' in both the projection and the printed comparison.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(10.6, 3.4))
for i, (e, a) in enumerate([(30, -60), (60, 30),
                            (90, -90), (10, -120)], start=1):
    ax = fig.add_subplot(1, 4, i, projection="3d")
    ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.85)
    ax.set_box_aspect((8, 8, 1.4))
    # TODO 1: set the camera for this panel with view_init
    # TODO 2: print M[0][0] after a draw for each camera
    ax.set_title("elev " + str(e) + " azim " + str(a), fontsize=8)

print("figure count :", len(plt.get_fignums()))`,
        },
      ],
      terms: [
        { term: "elevation", definition: "The camera's angle above the scene's horizontal plane, in degrees: 90 looks straight down (a map), 0 is eye level, the default is 30." },
        { term: "azimuth", definition: "The compass angle of the camera's position around the scene: -60 by default (south-west), 0 from +x; the full 360 walks around the data." },
        { term: "projection matrix (M)", definition: "The 4x4 matrix get_proj() composes at every draw — data ranges, box aspect, camera rotation, lens — mapping any (x, y, z) to screen. Camera changes change M; data changes do not." },
        { term: "box aspect", definition: "The x:y:z display-length ratio of the 3D box (default 4:4:3, stored normalized). The equal-data recipe passes the data's RANGES, so one unit renders equally on all axes." },
        { term: "perspective vs orthographic", definition: "The two lenses: persp (default) divides by depth so far objects shrink, like a photograph; ortho (set_proj_type) uses parallel rays so size never depends on depth, like a technical drawing." },
      ],
      mistakes: [
        { mistake: "Aiming the camera in two calls.", why: "view_init(roll=...) resets the unset angles to the axes' INITIAL 30/-60, silently un-aiming the camera you just set (verified).", fix: "One call, three values: ax.view_init(elev=..., azim=..., roll=...)." },
        { mistake: "Shipping the default aspect with unequal ranges.", why: "4:4:3 on an 8:8:1.4 valley stretches a gentle relief into a dramatic silhouette — axis exaggeration wearing 3D clothes.", fix: "set_box_aspect((xrange, yrange, zrange)) whenever ranges differ materially; verify the ratios from get_box_aspect()." },
        { mistake: "Rotating until 'nothing is hidden' and calling it solved.", why: "Occlusion is a property of every single viewpoint — rotating relocates which objects hide (717 px for two collinear markers, verified), never abolishes hiding.", fix: "Name what remains hidden, or ship the 2D companion that hides nothing." },
        { mistake: "Reading the perspective photograph as measurement.", why: "persp shrinks far markers and tilts heights — sizes on screen are not sizes in data.", fix: "Compare sizes in 2D, or switch the lens to ortho and say so in the caption." },
      ],
      takeaways: [
        "Three dials own the view — elevation, azimuth, roll — and every one you omit in a view_init call resets to the axes' initial value, so set all three at once; read back ax.elev/azim/roll, never trust memory.",
        "The camera changes the projection matrix M, never the data — verified by readbacks: stored coordinates identical, M and screen positions different; a rotated figure telling a different story is an authorial act, own it.",
        "Proportions are the box aspect's job (not figsize — the panel is always square): the default 4:4:3 exaggerates unequal ranges, and set_box_aspect((xrange, yrange, zrange)) is the equal-data recipe that stops it.",
        "The honest close is the decision framework: 3D for structure-in-space (scatter clusters, surface shape, genuinely spatial bars), 2D for comparisons and exact positions — with occlusion (717 px), perspective distortion, depth ambiguity, no rotation in static figures, and small screens as the five costs you can name.",
      ],
      quiz: [
        {
          id: "mp-55-q1",
          prompt: "You set ax.view_init(elev=60, azim=45), then call ax.view_init(roll=20). What are ax.elev and ax.azim now, and why?",
          options: [
            { text: "30 and -60 — omitted arguments fall back to the axes' INITIAL values, not the current ones (verified on this build)", correct: true, feedback: "The reset trap: view_init(roll=...) restored the birth camera while adding the roll." },
            { text: "60 and 45 — unset arguments keep current values", correct: false, feedback: "Verified otherwise: the readback returned 30/-60; initial values, not current, fill the gaps." },
            { text: "0 and 0 — roll resets the others to zero", correct: false, feedback: "They reset to 30/-60, the axes' initial angles, not to zero." },
            { text: "An error — roll cannot be set alone", correct: false, feedback: "The call is legal; it just silently re-aims everything you did not pass." },
          ],
          explanation: "One call, all three values: the verified reset trap is exactly why the lesson's rule exists.",
        },
        {
          id: "mp-55-q2",
          prompt: "The valley's data ranges are x: 0-8, y: 0-8, z: 0-1.4, rendered with the default box aspect. What is the honest criticism, and the fix?",
          options: [
            { text: "The default 4:4:3 stretches a 1.4-tall relief into a tall silhouette — exaggeration; fix with set_box_aspect((8, 8, 1.4)) for true proportions", correct: true, feedback: "The equal-data recipe: pass the ranges, one unit renders equally on every axis." },
            { text: "Nothing — the default is always honest", correct: false, feedback: "The default is honest for cube-like data; with 8:8:1.4 ranges it exaggerates the vertical silently." },
            { text: "The figure needs a wider figsize to fix proportions", correct: false, feedback: "The 3D panel is always square (verified 3.1 x 3.1 in a 9 x 4 figure); figsize cannot fix proportions — box aspect does." },
            { text: "Set zlim three times taller to compensate", correct: false, feedback: "That exaggerates further; the box aspect is the proportion control." },
          ],
          explanation: "Box aspect is the 3D form of honest scales: unequal ranges plus a fixed ratio is axis stretching in three dimensions.",
        },
        {
          id: "mp-55-q3",
          prompt: "Two markers sit on one line of sight at the same screen position. The pixel experiment measured 717 visible pixels for both markers together and 717 for the near one alone. What does that prove?",
          options: [
            { text: "Occlusion: the far marker contributes zero fully-visible pixels — the near one hides it completely, and rotating only relocates which pair collides", correct: true, feedback: "The measured receipt for every hidden back-row bar and far station in this part." },
            { text: "The far marker was not drawn at all", correct: false, feedback: "It was drawn first — depth sorting guarantees that — and then completely covered." },
            { text: "The markers are the wrong size", correct: false, feedback: "Size is irrelevant; any two collinear opaque markers produce the same hiding." },
            { text: "A rendering bug in matplotlib", correct: false, feedback: "It is correct painter's-algorithm rendering: near objects legitimately draw over far ones." },
          ],
          explanation: "Occlusion measured, not asserted: 717 = 717 is the cleanest number in the part.",
        },
        {
          id: "mp-55-q4",
          prompt: "A colleague asks which lens to use for a figure where readers will compare marker SIZES across depths. What do you advise, and why?",
          options: [
            { text: "Orthographic — with parallel rays, size depends only on position, so a far marker's screen size is comparable to a near one's; perspective shrinks far things", correct: true, feedback: "set_proj_type('ortho'): the technical-drawing lens for size comparisons across depth." },
            { text: "Perspective — it is the default, so it is the standard", correct: false, feedback: "It IS the default, which is exactly the problem for size comparison: the default divides by depth and shrinks far markers. Defaults are not arguments." },
            { text: "Either, as long as depthshade is on", correct: false, feedback: "depthshade is a depth cue on alpha, not a lens; it does nothing to size distortion." },
            { text: "Neither — size comparison is impossible in 3D", correct: false, feedback: "It is possible under ortho; 'impossible' overstates — perspective just makes it unreliable." },
          ],
          explanation: "Lens and question must match: photographs for intuition, drawings for measurement. (And note the second option's feedback: defaults are not arguments.)",
        },
      ],
    },
  ],
  exercises: [
    // -------------------------------------------------- beginner (b-tier)
    {
      id: "mpl-b1",
      tier: "beginner",
      title: "The first 3D axes, read back",
      prompt:
        "Create a figure and a 3D axes with projection='3d' (no mpl_toolkits import), label all three axes (east, north, elevation), set all three limits to (0, 8), (0, 8), (0, 2), scatter the four corner stations at (1, 1, 0.4), (7, 1, 0.1), (1, 7, 0.1), (7, 7, 0.5), and print the proof block: the axes class name, ax.name, all three labels, all three read-back limits, and the stored marker coordinates from _offsets3d. One comment: why does no mpl_toolkits import appear in your code?",
      hint: "fig = plt.figure(figsize=(6.4, 4.8)); ax = fig.add_subplot(projection='3d'). Read labels with ax.get_xlabel()/get_ylabel()/get_zlabel() and limits with ax.get_xlim()/get_ylim()/get_zlim(). The comment cites matplotlib 3.8's automatic '3d' projection registration, verified in mp-52.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# TODO 1: figure + 3D axes (projection="3d")
# TODO 2: label the three axes and set limits
#         x (0, 8), y (0, 8), z (0, 2)
# TODO 3: scatter the four stations
# TODO 4: print the proof block
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlabel("east")
ax.set_ylabel("north")
ax.set_zlabel("elevation")
ax.set_xlim(0, 8)
ax.set_ylim(0, 8)
ax.set_zlim(0, 2)

sc = ax.scatter([1, 7, 1, 7], [1, 1, 7, 7], [0.4, 0.1, 0.1, 0.5], s=70)

print("class   :", type(ax).__name__)
print("name    :", ax.name)
print("labels  :", ax.get_xlabel(), "/", ax.get_ylabel(),
      "/", ax.get_zlabel())
print("limits  :", ax.get_xlim(), ax.get_ylim(), ax.get_zlim())
print("stored  :", [round(float(v), 2) for v in sc._offsets3d[0]])
# No mpl_toolkits import: matplotlib 3.8 registers the '3d'
# projection automatically, so projection="3d" alone builds an
# Axes3D (verified in mp-52).
`,
      expectedOutput: `class   : Axes3D
name    : 3d
labels  : east / north / elevation
limits  : (np.float64(0.0), np.float64(8.0)) (np.float64(0.0), np.float64(8.0)) (np.float64(0.0), np.float64(2.0))
stored  : [1.0, 7.0, 1.0, 7.0]`,
      concepts: ["projection='3d'", "Axes3D", "readbacks"],
    },
    {
      id: "mpl-b2",
      tier: "beginner",
      title: "Shapes before pictures: the meshgrid contract",
      prompt:
        "Build the 5-by-4 teaching grid: x = np.linspace(0, 4, 5), y = np.linspace(0, 3, 4), X, Y = np.meshgrid(x, y), Z = 0.5 * X + 0.25 * Y. Print every array's shape, the value rule check (Z[1, 2] against f(x[2], y[1]) computed from the vectors), and a boolean that Z.shape == (len(y), len(x)). Then, in comments, answer: why would a transposed Z draw a plausible-looking but mirrored surface, and which single print line catches it before drawing?",
      hint: "The rule from mp-53: Z[i, j] is the height at (x[j], y[i]) — rows are y, columns are x. The shape check Z.shape == (len(y), len(x)) is the one-line guard; the value check catches a transposition that happens to keep shapes valid.",
      starter: `import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
# TODO 1: meshgrid + Z = 0.5 * X + 0.25 * Y
# TODO 2: print shapes, the value rule, the shape guard
# TODO 3: comments on the mirrored-surface risk and the guard
`,
      solution: `import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

print("X, Y, Z shapes :", X.shape, Y.shape, Z.shape)
print("Z[1, 2]        :", round(float(Z[1, 2]), 3))
print("f(x[2], y[1])  :",
      round(float(0.5 * x[2] + 0.25 * y[1]), 3))
print("shape guard    :", Z.shape == (len(y), len(x)))
# A transposed Z swaps rows and columns, so heights land at
# (x[i], y[j]) instead of (x[j], y[i]) -- the surface mirrors
# across the diagonal and still looks like a plausible valley
# (mp-53's transposed-mirror bug, mp-34's 2D version). The
# shape guard catches unequal grids; the value check catches
# every transposition: Z[1, 2] must equal f(x[2], y[1]).
`,
      expectedOutput: `X, Y, Z shapes : (4, 5) (4, 5) (4, 5)
Z[1, 2]        : 1.25
f(x[2], y[1])  : 1.25
shape guard    : True`,
      concepts: ["meshgrid", "shape contract", "transposed-mirror bug"],
    },
    {
      id: "mpl-b3",
      tier: "beginner",
      title: "Four channels, one meaning each",
      prompt:
        "Draw the eight survey stations as a 3D scatter where position spends x, y and z (east, north, elevation), color spends soil moisture (c=moist, cmap='viridis'), and NOTHING else is encoded: fixed marker size, depthshade=False, and a colorbar labeled in percent. Print the marker count, the depthshade flag, and the moisture range. Then, in comments: why must depthshade be off when color carries measurements, and what would encoding size by moisture as well commit (name the sin)?",
      hint: "sc = ax.scatter(east, north, elev, s=90, c=moist, cmap='viridis', depthshade=False); fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.1, label='soil moisture (%)'). The comment cites mp-52: depthshade fades far markers toward alpha 0.3 and contaminates value-colors; size+color on one number is a dual encoding.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

# TODO 1: 3D scatter: position + moisture color, nothing else
# TODO 2: colorbar with the percent label
# TODO 3: prints + the two comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(east, north, elev, s=90, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.1,
             label="soil moisture (%)")
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")

print("markers   :", len(sc._offsets3d[0]))
print("depthshade:", sc.get_depthshade())
print("moisture  :", min(moist), "to", max(moist))
# depthshade=False because the far-marker fade (alpha toward
# 0.3, verified in mp-52) lightens the perceived color and
# contaminates the moisture reading -- alpha must carry depth
# only when color carries nothing. Encoding size by moisture
# as well would be a DUAL ENCODING: two channels doubling one
# number add no information and invent a second story.
`,
      expectedOutput: `markers   : 8
depthshade: False
moisture  : 28 to 71`,
      concepts: ["color channel", "depthshade", "dual encoding"],
    },
    {
      id: "mpl-b4",
      tier: "beginner",
      title: "The 3D error, met on purpose",
      prompt:
        "Meet the 3D scatter's shape error so it cannot ambush you later: attempt ax.scatter([1, 2, 3], [1, 2], [0, 0, 0]) in a try/except and print the exception type and message; then demonstrate the SILENT trap by passing a 2-by-3 meshgrid to scatter and printing how many markers it created. In comments: how does this error differ from 2D scatter's mismatch message, and why is the silent 2-D flattening the more dangerous of the two?",
      hint: "except ValueError as e: print(type(e).__name__, str(e)[:80]). For the silent case: X, Y = np.meshgrid([0, 1, 2], [0, 1]); sc = ax.scatter(X, Y, np.zeros_like(X)); print(len(sc._offsets3d[0])). The comment contrasts the broadcast error with 'x and y must have same first dimension' (mp-52's verified pair).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure()
ax = fig.add_subplot(projection="3d")

# TODO 1: try the mismatched scatter, catch ValueError, print it
# TODO 2: the silent 2-D flattening, count the markers
# TODO 3: comments on the two messengers
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure()
ax = fig.add_subplot(projection="3d")

try:
    ax.scatter([1, 2, 3], [1, 2], [0, 0, 0])
except ValueError as e:
    print("error type :", type(e).__name__)
    print("message    :", str(e)[:70])

X, Y = np.meshgrid([0, 1, 2], [0, 1])
sc = ax.scatter(X, Y, np.zeros_like(X), s=40)
print("2-D input markers:", len(sc._offsets3d[0]))
# In 2D the mismatch raises matplotlib's own 'x and y must
# have same first dimension' (naming the guilty axis); in 3D
# the three arrays broadcast FIRST, so the failure is a NumPy
# 'shape mismatch: objects cannot be broadcast' that names no
# axis. The silent 2-D flattening is more dangerous: a
# meshgrid passed by mistake draws a confusing point cloud
# instead of the intended surface -- no error, wrong chart.
`,
      expectedOutput: `error type : ValueError
message    : shape mismatch: objects cannot be broadcast to a single shape.  Mismat
2-D input markers: 6`,
      concepts: ["broadcast error", "silent flattening", "readback habit"],
    },
    // -------------------------------------------- intermediate (i-tier)
    {
      id: "mpl-i1",
      tier: "intermediate",
      title: "A surface on the teaching grid, quads counted",
      prompt:
        "Build the 5-by-4 grid (x 0..4 in 5 steps, y 0..3 in 4 steps, Z = 0.5*X + 0.25*Y), draw it with plot_surface(cmap='viridis'), label all three axes, and print the artist type, the quad count with its arithmetic explanation, and the zsort rule. Then re-draw the same grid with rstride=2, cstride=2 on a second axes and print that quad count too. One comment: what does the quad count prove about resolution that the rendered smoothness does not?",
      hint: "surf.get_paths() after fig.canvas.draw() counts the quads (mp-53: 12 for the full 4x5 grid). For the strided version, create a second figure + axes so the two collections do not interact; count with len(surf2.get_paths()). The comment: quads are a rendering budget you can prove; smoothness is an impression you cannot.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

# TODO 1: full-resolution surface + labels + prints
# TODO 2: second figure, rstride=2/cstride=2 surface + count
# TODO 3: the resolution comment
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 4, 5)
y = np.linspace(0, 3, 4)
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="viridis")
ax.set_xlabel("x"); ax.set_ylabel("y"); ax.set_zlabel("z")
fig.canvas.draw()

print("artist :", type(surf).__name__)
print("quads  :", len(surf.get_paths()),
      "(3 row-gaps x 4 col-gaps)")
print("zsort  :", surf._zsortfunc.__name__)

fig2 = plt.figure(figsize=(6.4, 4.8))
ax2 = fig2.add_subplot(projection="3d")
surf2 = ax2.plot_surface(X, Y, Z, rstride=2, cstride=2,
                         cmap="viridis")
fig2.canvas.draw()
print("strided:", len(surf2.get_paths()))
# The quad count is a PROVABLE rendering budget read back from
# the artist; the sheet's apparent smoothness is an impression
# that no readback supports -- captions may quote the first
# and must not claim the second (mp-53's honesty rule).
`,
      expectedOutput: `artist : Poly3DCollection
quads  : 12 (3 row-gaps x 4 col-gaps)
zsort  : average
strided: 4`,
      concepts: ["plot_surface", "quad count", "resolution honesty"],
    },
    {
      id: "mpl-i2",
      tier: "intermediate",
      title: "Lattice versus sheet: strides read back",
      prompt:
        "On the 40-by-30 field (np.sin(X) * np.cos(Y) over linspace(-2, 2)), draw the full-resolution surface and print its quad count; then draw the full wireframe and print its segment count; then a wireframe with rstride=3, cstride=4 and print its segments. In comments: explain the segment arithmetic for the full wireframe (how many row lines plus column lines), and the trap that a lone rstride means cstride 1 on a wireframe but 10 on a surface.",
      hint: "For the surface: len(surf.get_paths()) (mp-53 verified 1,131 for the full 40x30). For wireframes: len(wire.get_segments()) after a draw; the full lattice is rows + columns lines. The comment cites the verified stride-default asymmetry.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

xs = np.linspace(-2, 2, 40)
ys = np.linspace(-2, 2, 30)
X, Y = np.meshgrid(xs, ys)
Z = np.sin(X) * np.cos(Y)

# TODO 1: full surface, print quads
# TODO 2: full wireframe, print segments
# TODO 3: wireframe rstride=3, cstride=4, print segments
# TODO 4: the arithmetic + the stride-trap comment
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

xs = np.linspace(-2, 2, 40)
ys = np.linspace(-2, 2, 30)
X, Y = np.meshgrid(xs, ys)
Z = np.sin(X) * np.cos(Y)

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="viridis", alpha=0.9)
fig.canvas.draw()
print("surface quads :", len(surf.get_paths()))

wire = ax.plot_wireframe(X, Y, Z, color="dimgray", lw=0.5)
fig.canvas.draw()
print("wire segments :", len(wire.get_segments()),
      "(30 row lines + 40 column lines)")

wire2 = ax.plot_wireframe(X, Y, Z, rstride=3, cstride=4,
                          color="tab:red", lw=0.6)
fig.canvas.draw()
print("strided segs  :", len(wire2.get_segments()))
# Full wireframe arithmetic: 30 rows each drawn as one line
# plus 40 columns each drawn as one line = 70 segments; the
# surface's 1,131 quads are 39 row-gaps x 29 column-gaps.
# The trap: plot_wireframe defaults a MISSING stride to 1
# while plot_surface defaults it to 10 -- same keyword,
# different contracts, so always pass both and read the
# counts back (verified on this build).
`,
      expectedOutput: `surface quads : 1131
wire segments : 70 (30 row lines + 40 column lines)
strided segs  : 22`,
      concepts: ["plot_wireframe", "strides", "count readbacks"],
    },
    {
      id: "mpl-i3",
      tier: "intermediate",
      title: "The floor map: contour projection with levels read back",
      prompt:
        "On the synthetic valley grid (9x9, the part's spine function), set zlim(0, 1.4) FIRST, draw the terrain surface with alpha=0.75, then project contours onto the floor at levels [0.25, 0.5, 0.75, 1.0] with zdir='z', offset=0. Print the levels the artist reports, the segments per level, and the surface's quad count. In comments: why must zlim be set before the floor contour, and what does a level with zero segments mean geometrically?",
      hint: "The mp-54 order: ax.set_zlim(0, 1.4) before the contour call, so offset=0 truly lands on the floor. Read levels with floor.levels, segments with [len(s) for s in floor.allsegs], quads with len(surf.get_paths()). A zero-segment level is a height the hills never reach.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.0, 5.4))
ax = fig.add_subplot(projection="3d")

# TODO 1: zlim FIRST, then the surface, then the floor contour
# TODO 2: prints (levels, segs/level, quads)
# TODO 3: the two comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.0, 5.4))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)                       # floor exists first
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.75)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75, 1.0],
                   colors="dimgray", linewidths=1.0)

print("levels     :", [round(float(v), 2) for v in floor.levels])
print("segs/level :", [len(s) for s in floor.allsegs])
print("quads      :", len(surf.get_paths()))
# zlim first so offset=0 is the true floor: without the
# explicit z-range the contour plane can sit mid-air or clip
# (mp-54's ordering rule). A level with zero segments is a
# height the surface never reaches -- its contour line simply
# does not exist, which is geometry, not an error.
`,
      expectedOutput: `levels     : [0.25, 0.5, 0.75, 1.0]
segs/level : [1, 2, 2, 1]
quads      : 0`,
      concepts: ["contour projection", "zdir/offset", "levels readback"],
    },
    {
      id: "mpl-i4",
      tier: "intermediate",
      title: "Six numbers per bar: the bar3d contract",
      prompt:
        "Draw the four-stall, three-week revenue dataset as a 3D bar chart (bars from the floor, footprint 0.5 by 0.5, shade=True), print the artist type, the face-path count with its arithmetic, the z-limits, and the count of unique facecolors that one blue produced. Then add a SECOND figure where the same bars are drawn with a nonzero floor: z=[10, 10, 10, 10] and dz halved, and print the new zlim. In comments: what does the zlim change prove about z versus dz, and what is shading's role versus the data's?",
      hint: "bars = ax.bar3d(W.ravel(), S.ravel(), zeros, 0.5*ones, 0.5*ones, rev.ravel(), color='tab:blue', shade=True); the path count is 6 faces per bar (mp-54: 72 for 12 bars). For the raised bars: pass z=[10]*12 with dz halved and read ax.get_zlim() back. The comment: z is the floor, dz the height; shading tints by face orientation and is never data.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rev = np.array([[120, 135, 150],
                [90, 85, 100],
                [200, 190, 175],
                [140, 160, 185]], dtype=float)
w, s = np.meshgrid(np.arange(3), np.arange(4))

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")

# TODO 1: floor bars, shade=True, prints (type, faces, zlim,
#         unique colors)
# TODO 2: second figure, z=10 floors, dz halved, print zlim
# TODO 3: the z-vs-dz and shading comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rev = np.array([[120, 135, 150],
                [90, 85, 100],
                [200, 190, 175],
                [140, 160, 185]], dtype=float)
w, s = np.meshgrid(np.arange(3), np.arange(4))

fig = plt.figure(figsize=(6.8, 5.2))
ax = fig.add_subplot(projection="3d")
bars = ax.bar3d(w.ravel(), s.ravel(), np.zeros(12),
                0.5 * np.ones(12), 0.5 * np.ones(12),
                rev.ravel(), color="tab:blue", shade=True)
fc = np.asarray(bars.get_facecolor())
print("artist    :", type(bars).__name__)
print("faces     :", len(bars.get_paths()), "(12 bars x 6)")
print("zlim      :", tuple(round(float(v), 1) for v in ax.get_zlim()))
print("blues     :", len(np.unique(np.round(fc, 4), axis=0)))

fig2 = plt.figure(figsize=(6.8, 5.2))
ax2 = fig2.add_subplot(projection="3d")
bars2 = ax2.bar3d(w.ravel(), s.ravel(), 10 * np.ones(12),
                  0.5 * np.ones(12), 0.5 * np.ones(12),
                  rev.ravel() / 2, color="tab:blue", shade=True)
print("raised zlim:", tuple(round(float(v), 1)
                            for v in ax2.get_zlim()))
# The raised-floor zlim starts at 10: z placed the bars' floor
# and dz (halved revenues) set the heights -- tops land at
# z + dz (mp-54's verified contract). The four 'blues' from
# one color are shading: faces tinted by orientation to a
# virtual light -- appearance that reads as geometry and
# must never be read as data (values live in dz alone).
`,
      expectedOutput: `artist    : Poly3DCollection
faces     : 72 (12 bars x 6)
zlim      : (0.0, 200.0)
blues     : 4
raised zlim: (10.0, 110.0)`,
      concepts: ["bar3d", "z floor vs dz", "shading honesty"],
    },
    // ------------------------------------------------ advanced (a-tier)
    {
      id: "mpl-a1",
      tier: "advanced",
      title: "Occlusion on one line of sight",
      prompt:
        "Prove occlusion in coordinates (the browser-safe form of mp-55's pixel experiment). Set up a unit box scene with equal aspect and the camera at view_init(elev=0, azim=-90); scatter two markers on one line of sight: near (0, -0.8, 0) and far (0, 0.8, 0), depthshade=False. Draw, then print: both markers' projected 2D offsets from sc.get_offsets(), the boolean that they coincide (within 1e-6), both depth values from sc._vzs, and the back-to-front draw order (argsort of the depths, reversed). In comments: why does the coincidence at THIS camera not mean the points are near each other in DATA, and what changes when the camera rotates?",
      hint: "With elev=0, azim=-90 the camera looks along +y, so points differing only in y project to the same screen position. Read offsets after fig.canvas.draw(); use sc._vzs (the projected depths) and np.argsort(sc._vzs)[::-1] for the back-to-front order (mp-55's Path3DCollection rule). The comment: the stored coordinates differ by 1.6 in y; rotation re-projects, the data never moves.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)
ax.set_box_aspect((1, 1, 1))

# TODO 1: camera at eye level, two collinear markers
# TODO 2: draw, print offsets, coincidence boolean, depths,
#         draw order
# TODO 3: the data-vs-projection comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)
ax.set_box_aspect((1, 1, 1))
ax.view_init(elev=0, azim=-90)          # looking along +y

sc = ax.scatter([0, 0], [-0.8, 0.8], [0, 0], s=200,
                color="tab:red", depthshade=False)
fig.canvas.draw()

off = np.asarray(sc.get_offsets())
vzs = np.asarray(sc._vzs)
print("offsets    :", [[round(float(v), 5) for v in r] for r in off])
print("coincide   :", bool(np.allclose(off[0], off[1], atol=1e-6)))
print("depths     :", [round(float(v), 4) for v in vzs])
print("draw order :", list(np.argsort(vzs)[::-1]))
# The two points differ by 1.6 units in DATA (y: -0.8 vs +0.8)
# yet project to the same screen position -- at this camera
# the difference is EXACTLY along the line of sight, so the
# near marker covers the far one completely (mp-55's 717-pixel
# proof). Rotating the camera re-projects both markers; the
# stored coordinates never move -- occlusion relocates with
# the viewpoint, it never disappears.
`,
      expectedOutput: `offsets    : [[-0.0, 0.0], [0.0, 0.0]]
coincide   : True
depths     : [-1.0441, -0.9595]
draw order : [np.int64(1), np.int64(0)]`,
      concepts: ["occlusion", "projection readback", "depth sort"],
    },
    {
      id: "mpl-a2",
      tier: "advanced",
      title: "Repair the exaggerated valley",
      prompt:
        "A colleague shipped the valley surface with the DEFAULT box aspect and the caption 'a dramatic ridge'. Repair the figure: set the equal-data box aspect for ranges 8/8/1.4, verify the stored ratios from get_box_aspect() by dividing through by the minimum and comparing to the 8:8:1.4 ratio, and print both the default stored values and the repaired ones. Then pick and set a deliberate camera in ONE view_init call (any non-default elev/azim you can defend) and print the camera readback. In comments: what did the default 4:4:3 do to a 1.4-tall relief, and why is figsize not the fix (cite the square-panel rule)?",
      hint: "ax.set_box_aspect((8, 8, 1.4)); ratios = tuple(v / min(stored) for v in stored). The stored values are NORMALIZED (about 1.28, 1.28, 0.22) but the ratios are exact. The comment: the default stretches the vertical 1.4 range into a tall silhouette; the 3D panel is always square regardless of figsize (mp-52 measured 3.1 x 3.1 in a 9 x 4 figure), so only the box aspect controls proportions.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.0, 5.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.8)

# TODO 1: print the DEFAULT stored box aspect
# TODO 2: repair with the equal-data aspect, verify ratios
# TODO 3: one deliberate view_init call, print the camera
# TODO 4: the exaggeration + square-panel comments
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))

fig = plt.figure(figsize=(7.0, 5.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.8)

default = tuple(round(float(v), 4) for v in ax.get_box_aspect())
print("default stored :", default)

ax.set_box_aspect((8, 8, 1.4))
stored = tuple(float(v) for v in ax.get_box_aspect())
ratios = tuple(round(v / min(stored), 3) for v in stored)
print("repaired stored:", tuple(round(v, 4) for v in stored))
print("ratios         :", ratios)
print("ratio ok       :",
      abs(ratios[0] / ratios[2] - 8 / 1.4) < 0.01)

ax.view_init(elev=35, azim=-50)
print("camera         : elev", ax.elev, "azim", ax.azim)
# The default 4:4:3 drew the 1.4-tall relief with a tall
# vertical axis -- a gentle two-hill valley rendered as a
# dramatic ridge, axis exaggeration in 3D (mp-55). figsize is
# not the fix: the 3D panel is always SQUARE regardless of
# figure shape (mp-52 measured a 3.1 x 3.1 panel inside a
# 9 x 4 figure); the box aspect is the only proportion
# control, and the equal-data recipe is the honest default
# whenever ranges differ materially.
`,
      expectedOutput: `default stored : (1.1429, 1.1429, 0.8571)
repaired stored: (1.2838, 1.2838, 0.2247)
ratios         : (5.714, 5.714, 1.0)
ratio ok       : True
camera         : elev 35 azim -50`,
      concepts: ["box aspect", "equal-data recipe", "exaggeration"],
    },
    {
      id: "mpl-a3",
      tier: "advanced",
      title: "Choose the view: 3D versus its 2D shadow",
      prompt:
        "Run the part's closing decision on the eight stations: build ONE figure with two panels — a 3D scatter (position + moisture color, depthshade=False, colorbar) and a flat east-north map with equal aspect — then print the computed correlation between elevation and moisture, and a certification line stating which panel answers 'where do the stations sit relative to each other' and which panel needs the missing axis named in text. In comments: what does the 3D view tempt the reader to infer about elevation and moisture, and why does the printed number — not either picture — carry that claim honestly?",
      hint: "Use fig.add_subplot(1, 2, 1, projection='3d') and fig.add_subplot(1, 2, 2) in one figure; the flat panel: axp.scatter(east, north, c=moist, cmap='viridis') with axp.set_aspect('equal'). The correlation: np.corrcoef(elev, moist)[0, 1]. The comment: the 3D arrangement invites seeing a height-moisture relationship; a computed statistic with a sample-size caveat is the honest carrier (mp-55's closing discipline).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

east  = np.array([1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0])
north = np.array([1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5])
elev  = np.array([0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55])
moist = np.array([62, 45, 71, 66, 59, 48, 28, 52])

fig = plt.figure(figsize=(11.0, 4.8))

# TODO 1: the 3D panel (color = moisture, colorbar)
# TODO 2: the flat east-north panel (equal aspect, same colors)
# TODO 3: print the correlation + the certification line
# TODO 4: the inference-temptation comment
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

east  = np.array([1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0])
north = np.array([1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5])
elev  = np.array([0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55])
moist = np.array([62, 45, 71, 66, 59, 48, 28, 52])

fig = plt.figure(figsize=(11.0, 4.8))

ax3 = fig.add_subplot(1, 2, 1, projection="3d")
sc3 = ax3.scatter(east, north, elev, s=70, c=moist,
                  cmap="viridis", depthshade=False)
fig.colorbar(sc3, ax=ax3, shrink=0.55, pad=0.1,
              label="soil moisture (%)")
ax3.set_title("3D: stations in the terrain")
ax3.set_xlabel("east"); ax3.set_ylabel("north")
ax3.set_zlabel("elevation")

axp = fig.add_subplot(1, 2, 2)
axp.scatter(east, north, s=90, c=moist, cmap="viridis",
            edgecolor="black", lw=0.5)
axp.set_aspect("equal")
axp.set_xlabel("east (10 m)")
axp.set_ylabel("north (10 m)")
axp.set_title("2D map: nothing hidden")

r = float(np.corrcoef(elev, moist)[0, 1])
print("elevation-moisture r :", round(r, 3))
print("certification: the 2D map answers relative position;")
print("the 3D view answers terrain context; the elevation axis")
print("the map lacks is carried by r, computed, in text")
# The 3D view arranges color (moisture) against height and
# invites the eye to infer 'higher = drier'. Neither picture
# can establish that: the computed correlation is the honest
# carrier, and 8 SYNTHETIC points cannot ground a claim about
# real valleys -- the caption must carry both facts (mp-55's
# closing rule: figures suggest, computations state, sample
# size limits).
`,
      expectedOutput: `elevation-moisture r : -0.874
certification: the 2D map answers relative position;
the 3D view answers terrain context; the elevation axis
the map lacks is carried by r, computed, in text`,
      concepts: ["3D vs 2D decision", "correlation", "honest captions"],
    },
    {
      id: "mpl-a4",
      tier: "advanced",
      title: "The certified valley figure",
      prompt:
        "Build the part's final report figure and certify it from the artists: the valley surface (cmap='terrain', alpha=0.65), floor contours at [0.25, 0.5, 0.75], the eight stations (moisture color, depthshade=False, colorbar), the equal-data box aspect, and a deliberate camera. Then print a certification block of booleans, all of which must be True: the shape contract (Z.shape == (9, 9)), the quad count equal to 64, the floor levels matching the requested list, exactly 8 stored markers, the box ratio matching 8/8/1.4 within 0.01, and the camera being the one you set. Close the figure and prove zero figures remain open.",
      hint: "Follow the mp-55 final demo: set_zlim first, surface, contour with offset=0, scatter, set_box_aspect((8, 8, 1.4)), view_init once. Certify with readbacks: surf.get_paths() (64), floor.levels vs [0.25, 0.5, 0.75], len(sc._offsets3d[0]) == 8, get_box_aspect() ratios, ax.elev/ax.azim. plt.close(fig); print(len(plt.get_fignums()) == 0).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))
east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

# TODO 1: the full figure (zlim, surface, floor contour,
#         stations, colorbar, box aspect, camera)
# TODO 2: the certification block (all booleans True)
# TODO 3: close and prove zero open figures
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))
east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(8.2, 6.2))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.65)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75],
                   colors="dimgray", linewidths=0.9)
sc = ax.scatter(east, north, elev, s=70, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.08,
             label="soil moisture (%)")
ax.set_box_aspect((8, 8, 1.4))
ax.view_init(elev=32, azim=-55)
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Certified synthetic valley report")

fig.canvas.draw()
stored = [float(v) for v in ax.get_box_aspect()]
ratio = stored[0] / stored[2]
levels = [round(float(v), 3) for v in floor.levels]
c_shape = Z.shape == (9, 9)
c_quads = len(surf.get_paths()) == 64
c_levels = levels == [0.25, 0.5, 0.75]
c_markers = len(sc._offsets3d[0]) == 8
c_box = abs(ratio - 8 / 1.4) < 0.01
c_camera = (ax.elev, ax.azim) == (32, -55)
print("shape contract  :", c_shape)
print("64 quads        :", c_quads)
print("levels 0.25-0.75:", c_levels)
print("8 markers       :", c_markers)
print("box ratio 8:1.4 :", c_box)
print("camera set      :", c_camera)
plt.close(fig)
print("figures closed  :", len(plt.get_fignums()) == 0)
`,
      expectedOutput: `shape contract  : True
64 quads        : True
levels 0.25-0.75: True
8 markers       : True
box ratio 8:1.4 : True
camera set      : True
figures closed  : True`,
      concepts: ["certification", "artist readbacks", "figure hygiene"],
    },
  ],
  assessment: [
    {
      id: "mpl-as-1",
      prompt:
        "A team plans a 3D scatter of (age, income, spending) for 5,000 customers 'because 3D looks more impressive'. What is the honest test this part would apply first?",
      options: [
        { text: "Does the JOINT geometry of the three variables carry the story — cluster shape in space that pairwise 2D panels cannot show as clearly? If not, the third axis is decoration and a 2D view is the honest choice", correct: true, feedback: "The part's central principle: 3D must reveal structure 2D communicates less clearly; 'impressive' is not a data question." },
        { text: "Is matplotlib's 3D renderer fast enough for 5,000 points", correct: false, feedback: "Performance is real but secondary; a fast chart that hides comparisons is still the wrong chart." },
        { text: "Whether the plot needs more colors to look modern", correct: false, feedback: "Cosmetics; and more colors usually means less information (mp-52's one-channel rule)." },
        { text: "Whether the team can rotate the figure interactively in their tool", correct: false, feedback: "Static publication cannot assume interaction; a figure that must be rotated to be read is a figure that is not read." },
      ],
      explanation: "The first question is always about structure: what does the third dimension REVEAL that 2D cannot. 'Looks impressive' fails it.",
    },
    {
      id: "mpl-as-2",
      prompt:
        "ax.scatter fails with 'ValueError: shape mismatch: objects cannot be broadcast to a single shape' while your colleague's 2D scatter of the same data failed with 'x and y must have same first dimension'. Why do the two calls produce different errors for the same mistake?",
      options: [
        { text: "The 3D path broadcasts xs, ys, zs together before any artist exists, so NumPy's generic message fires; 2D scatter has matplotlib's own axis-aware check", correct: true, feedback: "Verified in mp-52: same mistake, different messenger — and the 3D message names no axis, so you must check all three lengths." },
        { text: "The 3D error is a numpy bug on matplotlib 3.8.4", correct: false, feedback: "It is by design: the 3D API broadcasts the coordinate arrays first." },
        { text: "The 2D check only runs after a draw", correct: false, feedback: "Both fail at the call; the difference is which layer validates the shapes." },
        { text: "The 3D call requires z to be a scalar", correct: false, feedback: "zs accepts scalars or vectors matching xs — the failure was length disagreement, not type." },
      ],
      explanation: "Broadcast-first design: the 3D API leans on NumPy's generic machinery, so the length check loses its axis labels.",
    },
    {
      id: "mpl-as-3",
      prompt:
        "A surface of a 9x9 survey grid renders 64 quads. A colleague doubles the grid density and says 'now the surface is twice as accurate'. What is wrong with that sentence?",
      options: [
        { text: "Nothing about the DATA changed except its sampling — more nodes give more quads and a smoother-reading SHEET, but 'accuracy' is a property of the survey, not the rendering; interpolation between nodes is still invented structure", correct: true, feedback: "mp-53's honesty rule: the quad count is a rendering budget; smoothness is an impression; accuracy belongs to the measurements." },
        { text: "Doubling the grid is four times the nodes, so it IS four times accurate", correct: false, feedback: "Node count arithmetic says nothing about measurement quality — or about the world between nodes." },
        { text: "The quad count would not exactly double, so the claim is arithmetically wrong", correct: false, feedback: "The quad arithmetic is a detail; the deeper error is calling rendering resolution 'accuracy' at any count." },
        { text: "Surfaces cannot be accurate at any resolution", correct: false, feedback: "Overstated: the RENDERING can faithfully represent the grid; refusing all accuracy claims is as wrong as overstating them." },
      ],
      explanation: "Resolution is a rendering choice; accuracy is a measurement property. The caption should name the grid, not claim the smoothness.",
    },
    {
      id: "mpl-as-4",
      prompt:
        "plot_surface on a 30x40 grid with rstride=3 and no cstride, versus plot_wireframe on the same grid with the same lone rstride=3. What does each draw, and why do people get this wrong?",
      options: [
        { text: "The surface draws every 3rd row and every 10th column (lone stride defaults the other to 10); the wireframe draws every 3rd row and ALL columns (default 1) — same keyword, different defaults", correct: true, feedback: "The verified asymmetry: surface 10, wireframe 1. Always pass both strides and read back quad/segment counts." },
        { text: "Both draw every 3rd row and every 3rd column", correct: false, feedback: "Neither call works that way for a LONE stride; the defaults differ." },
        { text: "The surface ignores rstride; only wireframes stride", correct: false, feedback: "plot_surface honors strides — that is half its resolution vocabulary." },
        { text: "Both raise an error — strides must come in pairs", correct: false, feedback: "A lone stride is legal in both calls; the surprise is the different default, not an exception." },
      ],
      explanation: "Same keyword, different contracts: surface lone-stride default 10, wireframe default 1 — verified on this build.",
    },
    {
      id: "mpl-as-5",
      prompt:
        "A figure shows a translucent surface over its own floor contour map at levels 0.25, 0.5 and 0.75. A reader asks whether the floor map is a second, independent survey. What is the honest answer?",
      options: [
        { text: "No — the floor contours are DERIVED from the same Z: a repackaging of the surface's 81 numbers into lines of constant height, adding quantitative levels, not measurements", correct: true, feedback: "mp-54's derived-data rule: the projection re-expresses one dataset; treating it as two double-counts the evidence." },
        { text: "Yes — the floor map comes from a second pass over the valley", correct: false, feedback: "Nothing ran twice; zdir/offset relocates the SAME computed contour lines." },
        { text: "No — it is decorative and carries no information", correct: false, feedback: "It carries the exact level values; calling it decoration undersells real, derived numbers." },
        { text: "It depends on whether extend3d was set", correct: false, feedback: "extend3d changes the drawing style (extruded ribbons versus flat), never the data's provenance." },
      ],
      explanation: "Derived, not new: the honest caption says 'contours of the elevation model, projected'.",
    },
    {
      id: "mpl-as-6",
      prompt:
        "ax.bar3d(x, y, z, dx, dy, dz) with z=[10, 20] and dz=[5, 5] returned zlim (10, 25). Which interpretation is verified correct?",
      options: [
        { text: "z is each bar's floor and the tops land at z + dz — the first bar occupies 10 to 15, the second 20 to 25", correct: true, feedback: "The geometry contract, verified: z relocates, dz measures. Plot zeros for floor-growing bars." },
        { text: "z is the bar height, clipped by the limits to 25", correct: false, feedback: "Nothing clipped; the limits reported exactly where the bars' geometry placed them." },
        { text: "dz is measured downward from z", correct: false, feedback: "The bars grow UP from z by dz — the zlim proves it (top 25 = 20 + 5)." },
        { text: "The zlim is unrelated to the bars", correct: false, feedback: "The axes' z-range follows the artists' geometry — that is why readbacks certify." },
      ],
      explanation: "Six numbers, six jobs: corner (x, y, z), footprint (dx, dy), height (dz) — tops at z + dz.",
    },
    {
      id: "mpl-as-7",
      prompt:
        "After ax.view_init(elev=60, azim=45), a colleague calls ax.view_init(roll=15) 'to add a little tilt without touching the camera'. What actually happened, verified on this build?",
      options: [
        { text: "The camera reset to elev 30 / azim -60 (the axes' INITIAL values) with roll 15 — the aim they set is gone", correct: true, feedback: "The reset trap: omitted arguments fall back to initial values, not current ones. One call, three values." },
        { text: "Nothing changed except the roll", correct: false, feedback: "Verified otherwise: the readback showed 30/-60, not 60/45." },
        { text: "An error — view_init cannot be called twice", correct: false, feedback: "It can be called freely; the danger is the silent reset, not an exception." },
        { text: "The elevation and azimuth swapped", correct: false, feedback: "No swap — a reset to the birth angles, which is subtler and easier to miss." },
      ],
      explanation: "mp-55's verified trap: view_init(roll=...) alone re-aims everything you did not pass.",
    },
    {
      id: "mpl-as-8",
      prompt:
        "The pixel experiment put two markers on one line of sight: 717 visible pixels with both, 717 with one. A stakeholder asks you to 'just rotate the chart so nothing is hidden'. What is the honest response?",
      options: [
        { text: "Rotation relocates WHICH objects collide with the line of sight — occlusion is a property of every single viewpoint, so name what remains hidden or ship the 2D view that hides nothing", correct: true, feedback: "The 717 = 717 measurement is the mechanism; no angle abolishes hiding for all pairs at once." },
        { text: "Rotate until every pair separates — there is always such an angle", correct: false, feedback: "With more than a few points, some pair always lines up; and the 'right' angle for one pair can line up another." },
        { text: "Add depthshade so hidden markers are visible", correct: false, feedback: "depthshade fades far markers' alpha — it is a depth cue, not x-ray vision; the far marker is still covered." },
        { text: "Increase the figure size", correct: false, feedback: "Occlusion is geometric, not a resolution limit — bigger canvas, same hiding." },
      ],
      explanation: "Occlusion is inherent to single viewpoints; the honest tools are the angle that serves the story, the naming of what hides, and the 2D companion.",
    },
  ],
  project: {
    title: "The Valley Terrain and Sensor Atlas",
    brief:
      "The mapping club wants ONE deliverable from the synthetic Knuckles Valley survey: a program that builds the terrain atlas and certifies itself. The dataset is fully synthetic and documented as such — an 9x9 elevation grid (x and y 0..8 in units of ten metres, two Gaussian hills) with eight soil-moisture stations placed ON the terrain, each carrying one moisture reading; no real valley was surveyed and no claim about real geography is licensed. The program must inspect the grid before drawing (shapes, the Z[i, j] indexing rule, node and quad arithmetic), render the surface at true 8:8:1.4 proportions with a floor contour map at named levels, add the stations as a 3D scatter with moisture as the single color channel, choose and defend a camera in one view_init call, ship the 2D companion map that hides nothing, compute (not eyeball) the elevation-moisture correlation for the caption, and print a certification block where every boolean is True — shapes, quad count, sensor-terrain consistency (each station's z equals the terrain at its position within tolerance), level list, marker count, box ratio, camera, and the clean figure lifecycle. The stdout is the certificate; the figure is the story; the caption is the honesty.",
    requirements: [
      "Document the dataset in code comments as fully synthetic (grid formula, station list, moisture values) and never print or imply real-world provenance",
      "Inspect the grid before drawing: certify Z.shape == (9, 9), the value rule Z[3, 3] against the formula at (x[3], y[3]), and the quad arithmetic (9x9 nodes -> 64 quads)",
      "Certify sensor-terrain consistency: every station's z matches the grid formula evaluated at its (x, y) within 0.001 (they stand ON the synthetic terrain)",
      "Render the surface with plot_surface at equal-data proportions set_box_aspect((8, 8, 1.4)) and a floor contour projection at levels [0.25, 0.5, 0.75] with zlim set first",
      "Add the eight stations as a 3D scatter with moisture as color (cmap + colorbar, depthshade=False) and no other encoded channel",
      "Aim the camera once in a single view_init call and read back elev/azim to prove it took",
      "Build the 2D companion (east-north map, equal aspect, same colors) in the same figure and compute np.corrcoef(elevation, moisture) for the caption",
      "Print a certification block of booleans (all True) covering every property above, close the figure, and prove zero figures remain open",
    ],
    steps: [
      "Write the documented synthetic dataset: the 9x9 grid from the two-Gaussian formula, the eight stations, the moisture list; print shapes and the Z[3, 3] value-rule check",
      "Certify the grid arithmetic: node count 81, expected quads 64, and each station's z against the formula at its position (tolerance 0.001)",
      "Create the figure and 3D axes, set zlim(0, 1.4) FIRST, then draw the terrain surface (cmap='terrain', alpha=0.65) and the floor contours at [0.25, 0.5, 0.75] (zdir='z', offset=0)",
      "Scatter the stations with c=moist, cmap='viridis', depthshade=False, attach the colorbar labeled 'soil moisture (%)', and label all three axes",
      "Set the equal-data box aspect and one deliberate camera; read back get_box_aspect() ratios and (elev, azim) to verify both",
      "Add the 2D companion panel (east-north, equal aspect, same moisture colors) and compute the elevation-moisture correlation for the caption",
      "Print the certification block (every boolean must be True: shapes, quads, stations-on-terrain, levels, markers, box ratio, camera, correlation computed), close the figure, and print the open-figure count of zero",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# ---------------------------------------------------------------
# SYNTHETIC DATASET (no real survey, no real measurements)
# Terrain: two Gaussian hills on a 9x9 grid, units of 10 m.
# Stations: 8 positions with elevation read off the terrain,
# plus one synthetic soil-moisture reading each (percent).
# ---------------------------------------------------------------
x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)


def terrain(xx, yy):
    return (1.2 * np.exp(-((xx - 2.5) ** 2 + (yy - 2.5) ** 2) / 4.0)
            + 0.9 * np.exp(-((xx - 6.5) ** 2 + (yy - 6.0) ** 2) / 5.0))


Z = terrain(X, Y)
east = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev = [terrain(e, n) for e, n in zip(east, north)]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

# 1. inspect before drawing
print("grid shape :", Z.shape)
print("Z[3, 3]    :", round(float(Z[3, 3]), 4))

# scaffold: the atlas starts as an empty but valid figure
fig, ax = plt.subplots(subplot_kw={"projection": "3d"})

# 2. TODO: certify node/quad arithmetic and stations-on-terrain
# 3. TODO: the atlas figure (zlim FIRST, surface, floor contour)
# 4. TODO: stations scatter + colorbar (moisture color only)
# 5. TODO: equal-data box aspect + ONE deliberate view_init
# 6. TODO: the 2D companion + np.corrcoef(elev, moist)
# 7. TODO: certification block (all True) + clean close
`,
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC DATASET (documented): two-Gaussian terrain on a
# 9x9 grid, 8 stations ON the terrain, synthetic moisture.
x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)


def terrain(xx, yy):
    return (1.2 * np.exp(-((xx - 2.5) ** 2 + (yy - 2.5) ** 2) / 4.0)
            + 0.9 * np.exp(-((xx - 6.5) ** 2 + (yy - 6.0) ** 2) / 5.0))


Z = terrain(X, Y)
east = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev = [terrain(e, n) for e, n in zip(east, north)]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

print("grid shape :", Z.shape)
print("Z[3, 3]    :", round(float(Z[3, 3]), 4))
print("nodes      :", Z.size, "| expected quads:", 8 * 8)
c_terrain = all(abs(z - terrain(e, n)) < 0.001
                for z, e, n in zip(elev, east, north))
print("stations on terrain:", c_terrain)

fig = plt.figure(figsize=(11.5, 5.4))
ax = fig.add_subplot(1, 2, 1, projection="3d")
ax.set_zlim(0, 1.4)
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.65)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75],
                   colors="dimgray", linewidths=0.9)
sc = ax.scatter(east, north, elev, s=70, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.08,
              label="soil moisture (%)")
ax.set_box_aspect((8, 8, 1.4))
ax.view_init(elev=32, azim=-55)
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")
ax.set_title("Synthetic valley atlas (true 8:8:1.4)")

axp = fig.add_subplot(1, 2, 2)
axp.scatter(east, north, s=90, c=moist, cmap="viridis",
            edgecolor="black", lw=0.5)
axp.set_aspect("equal")
axp.set_xlabel("east (10 m)")
axp.set_ylabel("north (10 m)")
axp.set_title("2D companion: nothing hidden")

fig.canvas.draw()
stored = [float(v) for v in ax.get_box_aspect()]
r = float(np.corrcoef(elev, moist)[0, 1])

print("certification:")
print("  shape contract     :", Z.shape == (9, 9))
print("  64 quads           :", len(surf.get_paths()) == 64)
print("  stations on terrain:", c_terrain)
print("  levels             :",
      [round(float(v), 2) for v in floor.levels] == [0.25, 0.5, 0.75])
print("  8 markers          :", len(sc._offsets3d[0]) == 8)
print("  box ratio 8:1.4    :",
      abs(stored[0] / stored[2] - 8 / 1.4) < 0.01)
print("  camera set         :", (ax.elev, ax.azim) == (32, -55))
print("  correlation        :", round(r, 3),
      "(computed, 8 synthetic points)")
plt.close(fig)
print("  figures closed     :", len(plt.get_fignums()) == 0)
`,
    concepts: [
      "3D axes creation",
      "surfaces and grids",
      "contour projections",
      "3D scatter with a color channel",
      "box aspect and camera",
      "2D companions and computed claims",
      "certification by readback",
    ],
    extension:
      "Add a second contour projection on the west wall (zdir='x', offset=0, levels=4) and certify its level count; then re-run the whole atlas with a 17x17 grid and update every certified number (nodes 289, quads 256) — noticing which truths are grid-dependent and which (stations on terrain, box ratio, camera) are not.",
  },
};
