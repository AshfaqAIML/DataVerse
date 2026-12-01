    // ------------------------------------------------------------- mp-36
    {
      slug: "mp-36",
      title: "Quiver and Stream Plots",
      minutes: 35,
      summary:
        "Fields with direction as well as size: the quiver grid of arrows with angles and scale, the quiverkey legend that makes arrow length honest, streamlines that follow the flow, and when each view is the right one.",
      kind: "coding",
      objectives: [
        "Assemble a vector field as (x, y, u, v) grids and draw one arrow per grid point with ax.quiver",
        "Control arrow geometry: angles='xy' versus 'uv', scale, units and pivot",
        "Add a quiverkey whose reference arrow states what a length means — the honesty requirement of every quiver plot",
        "Trace the flow itself with ax.streamplot: density, start_points and broken streamlines",
        "Choose between quiver and streamplot by the question: 'what does the field look like here?' versus 'where does the flow go?'",
      ],
      why: "The estate sits where two valley winds meet, and the microclimate consultant's question is pure direction-and-magnitude: at every point of the plantation, which way does the air move, and how fast? Every chart so far encodes ONE number per location (a height, a count, a color) — a vector field encodes TWO: direction and strength. That needs new marks: arrows that point, and streamlines that follow. matplotlib gives you both — ax.quiver for the field sampled point by point, ax.streamplot for the paths a leaf would take through it — and both come with traps that quietly ruin the picture: an unscaled quiver lies about magnitude, an unkeyed quiver lies about scale, and a streamplot with the wrong density either drowns the page or misses the vortex entirely. This lesson builds the wind map the honest way, reading back the arrow geometry and the reference key, and ends with the decision rule for which plot answers which question.",
      blocks: [
        {
          kind: "text",
          text: "A **vector field** assigns a vector — a direction AND a magnitude — to every point in a region. Wind is the canonical example; so are ocean currents, gradient fields in optimization, magnetic fields, and foot traffic through a market hall. On a grid, the field is four arrays: `X, Y` (where) and `U, V` (the vector's x- and y-components there). The wind over the estate, as the consultant modeled it, is a gentle counterclockwise eddy drifting east — in components, `u = -0.8y + 0.3`, `v = 0.8x - 0.2`:",
        },
        {
          kind: "code",
          title: "The wind field, assembled",
          output: `AUTOFILL`,
          code: `import numpy as np

x = np.linspace(-2, 2, 7)
y = np.linspace(-2, 2, 7)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3      # east component
V = 0.8 * X - 0.2       # north component

print("grid :", X.shape, "at", len(x), "x", len(y),
      "points")
print("at (0, 0)   : wind (u, v) =",
      (float(-0.8 * 0 + 0.3), float(0.8 * 0 - 0.2)))
print("at (2, 0)   : wind (u, v) =",
      (float(-0.8 * 0 + 0.3), float(0.8 * 2 - 0.2)))
speed = np.hypot(U, V)
print("speed range :",
      round(float(speed.min()), 2), "..",
      round(float(speed.max()), 2))`,
        },
        {
          kind: "text",
          text: "Components first, direction second: the vector at (2, 0) is (0.3, 1.4) — mostly northward, slightly east — and its magnitude, the wind speed, is \u221a(0.3\u00b2 + 1.4\u00b2) \u2248 1.43. Every drawing decision in this lesson is about how to show those two numbers at once without letting either one lie.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The parking-lot map",
          text: "Quiver is the aerial photo of a parking lot: one arrow per painted slot, each showing where that car points and how big it is. Streamplot is the dashcam compilation: the actual paths cars drove, lane after lane. Same lot, two questions — 'what is each car doing?' and 'where does the traffic go?'",
        },
        { kind: "heading", text: "The quiver grid" },
        {
          kind: "plotDoc",
          name: "ax.quiver",
          purpose: "Draw one arrow at each grid point — the sample-by-sample view of a vector field.",
          signature: "ax.quiver(X, Y, U, V, C=None, *, units='width', angles='uv', scale=None, scale_units=None, pivot='tail', color=None, **kwargs)",
          purposeDetail:
            "quiver is the field's scatter plot: at every (X, Y) it draws an arrow whose direction comes from (U, V) and whose length is |(U, V)| divided by scale — with scale the single most misunderstood parameter in the call. Leave it None and quiver auto-fits arrow lengths to the axes (a pretty picture that says NOTHING about magnitude); set it and lengths become proportional to true field strength — the only honest form for a chart someone will read.",
          params: [
            { name: "X, Y", type: "array-like", required: true, description: "Arrow anchor positions: full 2-D grids from meshgrid, or 1-D coordinate arrays that quiver broadcasts.", example: "X, Y" },
            { name: "U, V", type: "array-like", required: true, description: "The vector components at those positions — same shape as X and Y.", example: "U, V" },
            { name: "C", type: "array-like", description: "Per-arrow color values, run through cmap like any mappable — typically the speed, for redundant magnitude encoding.", example: "C=np.hypot(U, V)" },
            { name: "angles", type: "'uv' or 'xy'", description: "'uv' (default) points arrows in screen direction — correct when x and y share units. 'xy' points them in DATA direction — required when the axes' aspect or units differ, or arrows visibly bend the field.", example: "angles='xy'" },
            { name: "scale", type: "float", description: "Arrow length divisor, in scale_units per unit of |(U, V)|. None = auto-fit (magnitude ignored!). E.g. scale=5 with scale_units='xy' makes a vector of length 1 span 0.2 data units.", example: "scale=5" },
            { name: "scale_units", type: "'width', 'height', 'dots', 'inches', 'x', 'y', 'xy'", description: "The ruler scale is measured in — 'xy' pairs naturally with angles='xy' for data-unit reference vectors.", example: "scale_units='xy'" },
            { name: "pivot", type: "'tail' | 'middle' | 'tip'", description: "Which point of the arrow sits on the data position — tail (default) reads as 'here is where it's measured', tip or middle for dense grids.", example: "pivot='middle'" },
          ],
          returns: { type: "Quiver", description: "The arrow bundle: .X, .Y, .U, .V store the flattened inputs, and it is a mappable for colorbar — the readbacks this lesson's certificates use." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 5)
y = np.linspace(-2, 2, 5)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.4, 4.4))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=5, scale_units="xy")
print("arrows :", len(q.X))
print("first  : anchor", (float(q.X[0]), float(q.Y[0])),
      "components", (float(q.U[0]), float(q.V[0])))`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Leaving scale=None and reading lengths as magnitudes.", why: "Auto-scale normalizes the LONGEST vector to a convenient display length; every other arrow shrinks proportionally — the picture looks calibrated and encodes nothing absolute.", fix: "Set scale (with scale_units) and add ax.quiverkey stating the reference — the two lines that make a quiver publishable." },
            { mistake: "angles='uv' on axes with unequal aspect or units.", why: "'uv' composes direction in screen space; with one data unit mapping to different pixel lengths on x and y, arrows point somewhere the field does not.", fix: "angles='xy' with ax.set_aspect('equal') for geographic-style fields — direction then survives any figsize." },
            { mistake: "Reading q.X as a 2-D grid.", why: "The Quiver artist stores flattened 1-D copies of the inputs in 3.8.4 — q.X[0, 0] raises IndexError.", fix: "Index flat: q.X[0] is the first anchor; reshape only if you need the grid back." },
          ],
          related: [
            { name: "ax.quiverkey", relation: "The scale legend — a quiver without one is unscaled art, not a chart." },
            { name: "ax.streamplot", relation: "The same field as integrated paths — where the flow goes rather than what it is at each point." },
            { name: "ax.scatter", relation: "The magnitude-only view: color points by speed when direction is not the story." },
          ],
          applications: [
            "Wind and current maps (this lesson's spine)",
            "Gradient fields in optimization and ML",
            "Displacement fields: how a shape deformed",
          ],
        },
        {
          kind: "code",
          title: "Arrows that survive the aspect ratio",
          output: `AUTOFILL`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 9)
y = np.linspace(-2, 2, 9)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(6, 5.2))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=6, scale_units="xy",
              color="#0f766e")
ax.set_aspect("equal")
ax.set_title("the eddy, arrow by arrow")

print("arrows  :", len(q.X))
print("anchored :", (float(q.X[0]), float(q.Y[0])),
      "components", (float(q.U[0]), float(q.V[0])))
print("stored flat :", q.X.shape)`,
        },
        {
          kind: "text",
          text: "The readback teaches two facts to build on: the field arrives as flat 1-D arrays inside the Quiver object (81 arrows here, `q.X.shape` is `(81,)`, not `(9, 9)` — indexing it as a grid is the classic crash), and with `angles=\"xy\"` plus `set_aspect(\"equal\")` the arrows point in true data direction no matter the figure's shape. Now the honesty problem: with `scale=6`, what LENGTH does a 1 m/s wind get? Nobody looking at the figure can know — unless you tell them, which is the whole job of the next call.",
        },
        { kind: "heading", text: "The scale legend: ax.quiverkey" },
        {
          kind: "plotDoc",
          name: "ax.quiverkey",
          purpose: "Draw the reference arrow that states what an arrow's length means — the unit key of a quiver plot.",
          signature: "ax.quiverkey(Q, X, Y, U, label, *, labelpos='E', coordinates='axes', fontproperties=None, labelcolor=None, **kwargs)",
          purposeDetail:
            "A quiver's scale is meaningless without a legend, exactly like a map's bar of kilometres. quiverkey draws one reference arrow of specified field strength U at axes-fraction position (X, Y), labeled with its value — and because it draws a true member of the Quiver's scaling, the reader can measure every other arrow against it. A quiver chart without a key is not a chart; it is decoration.",
          params: [
            { name: "Q", type: "Quiver", required: true, description: "The quiver bundle the key references — same scaling, same units.", example: "q" },
            { name: "X, Y", type: "float", required: true, description: "Where the key sits, in axes fractions by default (0..1 within the panel).", example: "0.85, 1.02" },
            { name: "U", type: "float", required: true, description: "The field strength the reference arrow represents — choose a round, quotable number (1 m/s), not a data-derived one.", example: "1.0" },
            { name: "label", type: "str", required: true, description: "The text beside the arrow, with units.", example: "'1 m/s'" },
            { name: "labelpos", type: "'N' | 'S' | 'E' | 'W'", description: "Which side of the arrow the label sits; 'E' (default) reads naturally.", example: "labelpos='E'" },
            { name: "coordinates", type: "'axes' | 'figure' | 'data' | 'inches'", description: "The coordinate system of X and Y — 'axes' keeps the key glued to the panel across resizes.", example: "coordinates='axes'" },
          ],
          returns: { type: "QuiverKey", description: "The key artist — an AnchoredOffsetbox; its presence on the axes is the certificate (ax.artists gains one member)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 7)
y = np.linspace(-2, 2, 7)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.6, 4.6))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=6, scale_units="xy")
qk = ax.quiverkey(q, 0.85, 1.04, 1.0, "1 m/s",
                  labelpos="E", coordinates="axes")
print("key added to ax.artists :",
      len(ax.artists))
print("key is a QuiverKey      :",
      type(qk).__name__)`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Placing the key with data coordinates by accident.", why: "coordinates defaults to 'axes' fractions — passing x=1.0, y=2.0 (data-looking numbers) parks the key at the panel's top-right corner instead of in the data.", fix: "Think in fractions of the panel (0..1); 0.85, 1.04 floats it just above the top edge — the standard spot." },
            { mistake: "Choosing U from the data (e.g. the max speed).", why: "A data-derived reference is circular — it changes every redraw and is never a round quotable number.", fix: "Pick the unit: 1 m/s, 10 units, whatever the reader can multiply by. Round numbers are the point." },
            { mistake: "Forgetting the key entirely because lengths 'look right'.", why: "Auto-scaled arrows always look right — that is how they lie; without a stated reference there is nothing to check them against.", fix: "The two-line rule: scale= set, quiverkey drawn. If a reviewer can't measure an arrow, the quiver isn't done." },
          ],
          related: [
            { name: "ax.quiver", relation: "The artist whose scale the key states — always created together." },
            { name: "fig.colorbar", relation: "The companion legend when C colors arrows by speed; the key handles length, the colorbar handles color." },
          ],
          applications: [
            "Wind and current charts (mandatory there)",
            "Any displacement or gradient field published for measurement",
            "Teaching diagrams where 'how much' matters as much as 'which way'",
          ],
        },
        {
          kind: "plotDemo",
          title: "The wind map, publishable",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 11)
y = np.linspace(-2, 2, 11)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

fig, ax = plt.subplots(figsize=(6.4, 5.4),
                       layout="constrained")
q = ax.quiver(X, Y, U, V, speed, angles="xy",
              scale=6, scale_units="xy", cmap="viridis",
              pivot="middle")
ax.set_aspect("equal")
qk = ax.quiverkey(q, 0.82, 1.03, 1.0, "1 m/s",
                  labelpos="E", coordinates="axes")
cb = fig.colorbar(q, ax=ax, label="wind speed (m/s)")
ax.set_title("the estate eddy")
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")

i = np.argmax(speed)
print("calmest speed :",
      round(float(speed.min()), 2), "m/s")
print("strongest     :",
      round(float(speed.max()), 2), "m/s at",
      (float(X.flatten()[i]), float(Y.flatten()[i])))
print("key on axes   :", len(ax.artists) == 1)`,
          figureNote:
            "The finished field chart: arrows at every grid point, pivoted on their middles so dense areas stay readable, colored by speed through viridis — and the two legends that make it honest: the quiverkey stating 'this arrow = 1 m/s' for length, the colorbar for the redundant speed color. The eddy's counterclockwise turn and its calm center both read directly.",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "Three encodings now carry the field, each checkable: direction from the arrow angles (true data direction, thanks to `angles=\"xy\"` + equal aspect), magnitude from length (calibrated by the key) AND from color (calibrated by the colorbar) — redundancy that survives both colorblind readers (Part D) and grayscale printing. The readback prints the calmest and strongest points, so the picture's extremes are numbers too.",
        },
        { kind: "heading", text: "Following the flow: ax.streamplot" },
        {
          kind: "text",
          text: "Arrows show the field AT each point; a **streamline** shows where the flow GOES — the curve whose tangent everywhere matches the field, the path a released leaf would drift along. `ax.streamplot` integrates those paths for you, seeding them across the domain and stopping at boundaries or stagnation:",
        },
        {
          kind: "plotDoc",
          name: "ax.streamplot",
          purpose: "Draw the streamlines of a vector field — the trajectories a particle would follow through the flow.",
          signature: "ax.streamplot(x, y, u, v, density=1, linewidth=None, color=None, cmap=None, norm=None, arrowsize=1, arrowstyle='-|>', minlength=0.1, transform=None, zorder=None, start_points=None, maxlength=4.0, integration_direction='both', broken_streamlines=True)",
          purposeDetail:
            "streamplot is the field's movie where quiver was its photo: it integrates the flow (a Runge-Kutta march from seed points), draws the trajectories, and caps each with an arrowhead showing direction of travel. Line thickness and color can encode speed along the path — a streamline that thickens where the flow quickens tells the story words cannot.",
          params: [
            { name: "x, y", type: "1-D arrays", required: true, description: "The grid coordinates (monotonic); u and v are sampled on the grid they span — full meshgrids are NOT wanted here, unlike quiver.", example: "x, y" },
            { name: "u, v", type: "2-D arrays", required: true, description: "Field components on that grid, rows along y, columns along x.", example: "U, V" },
            { name: "density", type: "float or (float, float)", description: "Seeding density, per axis, default 1 — how many streamlines to draw. Below ~0.5 the vortex vanishes; above ~2 the page fills with ink.", example: "density=1.4" },
            { name: "linewidth / color / cmap", type: "float, 2-D array / color / Colormap", description: "Per-SEGMENT width and color, usually the local speed: linewidth=2*speed, color=speed with a cmap.", example: "color=speed, linewidth=2*speed" },
            { name: "start_points", type: "(N, 2) array", description: "Seed the streamlines at chosen (x, y) points — the surgical form when you need the path THROUGH a place, e.g. through the drying yard.", example: "start_points=[(0.5, 0.5)]" },
            { name: "maxlength", type: "float", description: "Maximum streamline length in grid units; the guard against paths circling forever.", example: "maxlength=4.0" },
            { name: "broken_streamlines", type: "bool", description: "True (default) lets paths terminate when they slow or bunch — the natural look; False forces full-length curves.", example: "broken_streamlines=False" },
          ],
          returns: { type: "StreamplotSet", description: "A container with .lines (the LineCollection of paths) and .arrows (the arrowhead PatchCollection) — the readback that counts what actually drew." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 20)
y = np.linspace(-2, 2, 20)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.6, 4.8))
st = ax.streamplot(x, y, U, V, density=1.2,
                   color="#0f766e")
print("streamlines :",
      len(st.lines.get_paths()))
print("arrowheads  :",
      len(st.arrows.get_paths()))`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Passing meshgrids as x and y.", why: "streamplot wants 1-D coordinate arrays (it grids u, v itself); passing X, Y raises a confusing shape error.", fix: "ax.streamplot(x, y, U, V) — lowercase 1-D coords, uppercase 2-D components. The opposite of quiver's habit." },
            { mistake: "density left at 1 on a field with a small vortex.", why: "Seeding is uniform; a compact eddy can fall between seeds and simply not appear.", fix: "Raise density, or pin start_points at the feature — the surgical fix costs nothing." },
            { mistake: "Reading streamlines as particle histories over time.", why: "A streamline is the path consistent with the field at ONE instant; only for steady fields does a particle actually follow it.", fix: "For time-varying fields, animate (Part P) or draw one streamline per time slice and say so." },
          ],
          related: [
            { name: "ax.quiver", relation: "The point-sample view of the same field; streamplot for trajectories, quiver for local values." },
            { name: "rk2Streamline (this course)", relation: "The explorer in this lesson integrates streamlines with the midpoint method — the same idea, done by hand so the numbers are visible." },
          ],
          applications: [
            "Wind, current and groundwater flow maps",
            "Phase portraits of dynamical systems",
            "Customer-flow and traffic analysis",
          ],
        },
        {
          kind: "plotDemo",
          title: "The drying-yard question, answered surgically",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 20)
y = np.linspace(-2, 2, 20)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

fig, ax = plt.subplots(figsize=(6.4, 5.4),
                       layout="constrained")
st = ax.streamplot(x, y, U, V, density=1.3,
                   color=speed, cmap="viridis",
                   linewidth=1.6,
                   arrowsize=1.2)
# the surgical seed: where does air from the drying
# yard (1.0, -0.6) actually go?
seed = np.array([[1.0, -0.6]])
st2 = ax.streamplot(x, y, U, V,
                    start_points=seed,
                    color="#b45309", linewidth=2.6,
                    arrowsize=1.4)
ax.plot(1.0, -0.6, "o", color="#b45309",
        markersize=7)
ax.annotate("drying yard", xy=(1.0, -0.6),
            xytext=(20, -24),
            textcoords="offset points", fontsize=9)
fig.colorbar(st.lines, ax=ax,
             label="wind speed (m/s)")
ax.set_title("where the drying-yard air goes")
ax.set_aspect("equal")

pts = st2.lines.get_paths()[0].vertices
print("seeded path :", len(pts), "points")
print("ends near   :",
      (round(float(pts[-1, 0]), 2),
       round(float(pts[-1, 1]), 2)))
print("paths drawn :", len(st.lines.get_paths()) + 1)`,
          figureNote:
            "The whole flow in teal (thickening color where the eddy spins faster), and ONE amber streamline seeded exactly at the drying yard — the consultant's actual question answered in ink: air from the yard curves counterclockwise around the eddy and exits northwest near the top edge. The seeded path is thicker and tagged with a Part G annotation.",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "`start_points` is the tool that turns a field map into an answer: instead of 'here is the flow', the chart now says 'air leaving THIS spot arrives THERE'. The readback prints where the seeded path ends — the figure's claim, stated as a coordinate you can check against the arrows.",
        },
        { kind: "heading", text: "What a streamline really is" },
        {
          kind: "text",
          text: "Underneath both plots is the same idea, and it is worth holding in your hands once: a streamline is computed by repeatedly stepping in the field's direction — evaluate the vector where you are, step a little that way, evaluate again. The explorer below does exactly that with the **midpoint method** (step to the middle, use the field THERE to make the real step — one refinement above walking arrow to arrow), on four classic fields you can switch between:",
        },
        {
          kind: "plotViz",
          title: "The field explorer: arrows and one integrated path",
          mode: "vectorfield",
          field: "rotation",
          probe: { x: 1.0, y: 0.4 },
          caption:
            "Four fields, one probe. Click anywhere (or drag the sliders) to move the amber point; the path through it is integrated live by the midpoint method — the same mathematics streamplot performs. Watch the invariants: in the rotation field every path is a circle; in the source field every path is a ray; the saddle sweeps paths past its stagnation point; the shear field's zero line at y = 0 is where arrows vanish.",
        },
        {
          kind: "table",
          title: "Quiver or streamplot? The decision rule",
          headers: ["The question", "Use", "Why"],
          rows: [
            ["What is the field's direction and strength HERE (at each sampled point)?", "ax.quiver", "One arrow per measurement; magnitudes comparable via scale + quiverkey"],
            ["Where does the flow GO from a region or point?", "ax.streamplot", "Trajectories are the answer; start_points pins the exact origin"],
            ["How does the field's strength vary along the motion?", "streamplot with color/linewidth", "Per-segment encoding walks the path with the reader"],
            ["Sparse measurements (few points, uneven grid)", "ax.quiver", "streamplot needs a dense regular grid to integrate over"],
            ["Publication measurement ('read the speed off the chart')", "quiver + quiverkey + colorbar", "The key states the length reference; the colorbar the color reference"],
          ],
        },
        {
          kind: "tryIt",
          title: "The gradient of the mp-34 terrain",
          task: "Contour maps and vector fields are two views of one object: the gradient of a field points uphill, perpendicular to the contours. Take the two-hill surface from mp-34's explorer on a 21x21 grid, compute its gradient with np.gradient, and draw a quiver of the gradient field with a quiverkey. Then verify the perpendicularity claim at one point: print the contour direction and the gradient direction at the same location and their dot product.",
          hint: "dZdy, dZdx = np.gradient(Z, y, x) — careful with the order: np.gradient returns derivatives along axes 0 then 1, i.e. d/dy then d/dx. For the dot product at a point (i, j): take the contour tangent as perpendicular to the gradient (rotate it), or sample two nearby points on the same contour. scale=0.05 with scale_units='xy' suits gradient magnitudes of this field.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 21)
y = np.linspace(-2, 2, 21)
X, Y = np.meshgrid(x, y)
Z = (1.6 * np.exp(-((X + 0.9)**2 + (Y + 0.7)**2) / 1.1)
     + 1.2 * np.exp(-((X - 1.1)**2 + (Y - 0.6)**2) / 0.7))

dZdy, dZdx = np.gradient(Z, y, x)

fig, ax = plt.subplots(figsize=(6, 5.2))
# TODO 1: quiver of (dZdx, dZdy) with a quiverkey
# TODO 2: dot product of gradient and contour tangent
#         at one point

print("done")`,
        },
      ],
      terms: [
        { term: "vector field", definition: "A direction-and-magnitude assignment at every point of a region; on a grid, the four arrays X, Y, U, V." },
        { term: "quiver key", definition: "The reference arrow (ax.quiverkey) stating what an arrow's length means — the unit bar without which a quiver is unscaled decoration." },
        { term: "streamline", definition: "A curve whose tangent everywhere matches the field — the path a particle follows in a steady flow; computed by stepping through the field (midpoint / Runge-Kutta methods)." },
        { term: "angles='xy'", definition: "The quiver mode that points arrows in DATA direction rather than screen direction — required with unequal aspect so arrows follow the field, not the axes." },
        { term: "stagnation point", definition: "A point where the field is zero — the still eye of an eddy; streamlines terminate there and quiver arrows vanish." },
      ],
      mistakes: [
        { mistake: "Publishing a quiver without scale and quiverkey.", why: "Auto-scaled arrows show relative magnitudes only; the reader cannot convert any length into a field value.", fix: "scale= + scale_units= + one quiverkey with a round reference value — the three lines that make lengths measurable." },
        { mistake: "Passing meshgrids to streamplot.", why: "It wants 1-D coordinates and 2-D components — the mirror image of quiver's habit, so muscle memory from one call breaks the other.", fix: "streamplot(x, y, U, V); if you already built X, Y, pass the lowercase 1-D originals you made them from." },
        { mistake: "Swapping the gradient's return order.", why: "np.gradient(Z, y, x) returns (d/dy, d/dx) — axis order, not alphabetical — and a swapped field quietly rotates every arrow 90 degrees.", fix: "Unpack as dZdy, dZdx = np.gradient(Z, y, x) and sanity-check one arrow by hand against two nearby Z values." },
      ],
      takeaways: [
        "A vector field is four arrays (X, Y, U, V); direction is atan2(v, u) and magnitude is hypot(u, v) — compute both, don't eyeball.",
        "quiver answers 'what is it here?': angles='xy' + equal aspect keeps direction true; scale + quiverkey makes length honest.",
        "streamplot answers 'where does it go?': density controls the story, start_points makes it surgical, color/linewidth can carry speed along the path.",
        "A streamline is the field integrated step by step (the explorer does it with the midpoint method); it is an instant's path, not a time history, unless the field is steady.",
        "The Quiver artist stores flat arrays in 3.8.4 — index q.X[0], not q.X[0, 0].",
      ],
      quiz: [
        {
          id: "mp-36-q1",
          prompt: "Why is a quiver plot with scale=None (auto) not a chart you can measure from?",
          options: [
            { text: "Auto-scaling normalizes the longest arrow to a convenient display length, so lengths encode only RELATIVE magnitude — no arrow can be converted to a field value without a stated reference", correct: true, feedback: "Exactly the defect quiverkey exists to cure: state the reference, and lengths become measurements." },
            { text: "Because auto mode draws arrows in random directions", correct: false, feedback: "Directions are always the field's directions; it is the length channel that goes uncalibrated." },
            { text: "Because scale=None disables the colorbar", correct: false, feedback: "Color is independent of scale; you can color by speed and still have unmeasurable lengths." },
            { text: "It is fine — longer arrows still mean stronger wind", correct: false, feedback: "Relatively stronger, yes; but 'how strong?' is the question a chart must answer, and auto-scale cannot." },
          ],
          explanation: "Auto-scale trades calibration for prettiness; the fix is an explicit scale plus a quiverkey that states it.",
        },
        {
          id: "mp-36-q2",
          prompt: "You need the trajectory of air leaving one specific spot in a flow field. Which tool, and how?",
          options: [
            { text: "ax.streamplot with start_points=[(x0, y0)] — it integrates the path from exactly that seed, which you can draw thicker and annotate", correct: true, feedback: "The surgical form: the demo's amber drying-yard path is exactly this technique." },
            { text: "ax.quiver with pivot='tip' at that spot", correct: false, feedback: "A quiver arrow shows the field AT the point, one arrow long — not where the flow subsequently goes." },
            { text: "A dense streamplot and hope a line passes near the spot", correct: false, feedback: "Hope is not a seeding strategy; density controls coverage, not passage through a chosen point." },
            { text: "ax.contour of the speed field", correct: false, feedback: "Contours show where speed equals levels — nothing about trajectories or direction." },
          ],
          explanation: "start_points is streamplot's scalpel: one seed, one path, one answer.",
        },
      ],
    },
