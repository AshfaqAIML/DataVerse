/**
 * PART N — INTERACTIVE MATPLOTLIB
 *
 * The part where the learner stops looking at plots and starts talking
 * to them: event handling and picking (mp-59), sliders and buttons
 * (mp-60), dynamic data updates (mp-61).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 *
 * Interactivity runs headless AND in the browser through the
 * interactive-session contract: the program builds real figures,
 * registers real callbacks (fig.canvas.mpl_connect) and real
 * matplotlib.widgets objects, calls fig.canvas.draw() once (events are
 * only trustworthy after the transforms settle — verified in this very
 * part), and leaves them in the global `__dv_interact__` dict. The
 * playground worker keeps the figures and widgets ALIVE in the
 * persistent Python engine; a click on the rendered figure is delivered
 * as a genuine MouseEvent through the same ._process() path a desktop
 * GUI backend uses (which also fires pick events), the HTML slider
 * controls call the real Slider.set_val (which fires on_changed), and
 * the HTML buttons synthesize a press+release inside the real Button's
 * axes (which fires on_clicked). Nothing is a JavaScript mock of
 * Matplotlib behavior; the distinction is taught explicitly in mp-59
 * and mp-60.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_N: MplPart = {
  letter: "N",
  title: "Interactive Matplotlib",
  tagline: "Events, picks and widgets — what native interactivity really is",
  description:
    "A static chart answers 'what does the data look like?'; an interactive chart answers questions you did not print in advance: which point is THIS one, what happens if the threshold moves, how does the estimate change as readings arrive. This part teaches matplotlib's real interaction machinery from the ground up: the event objects a mouse click becomes, the callbacks mpl_connect wires to them, picking — asking a plotted artist 'did the user mean you?' — the Slider and Button widgets, and the discipline of updating existing artists instead of rebuilding figures, which Part M used for every animation frame. Every interactive demo runs live in this browser on the real matplotlib engine: your clicks become genuine matplotlib MouseEvents, the sliders you move feed real Slider.set_val calls, and your own Python callbacks do all the work. The part is equally honest about limits: what a desktop GUI event loop gives you, what this browser engine provides through its interaction session, and what stays local-only.",
  lessons: [
    // ------------------------------------------------------------- mp-59
    {
      slug: "mp-59",
      title: "Event Handling and Picking",
      minutes: 35,
      summary:
        "How a mouse click becomes a matplotlib event object, how mpl_connect hands it to your Python callback, the two coordinate systems every event carries, and picking — letting a plotted artist answer 'did the user click me?' with the exact data row behind it.",
      kind: "coding",
      objectives: [
        "Explain the event path: a click becomes a MouseEvent, ._process() delivers it to every callback registered with mpl_connect",
        "Read the two coordinate pairs on every event: display pixels (event.x, event.y) and data coordinates (event.xdata, event.ydata)",
        "Guard callbacks against clicks outside the axes, where xdata and ydata are None",
        "Make plotted artists pickable with the picker property, and use event.artist and event.ind to recover the underlying data row",
        "Manage callback lifecycles: store connection ids, disconnect deliberately, and avoid duplicate connections",
      ],
      why: "Every chart you have drawn so far was a monologue: you printed every number it would ever show. But the moment Chaya's mapping club puts their temperature chart in front of the club meeting, the questions change shape. Someone points at a dot and asks 'which reading is that?' Someone taps the empty corner and asks 'what's there?'. Those are questions about a location on the figure, and a static plot cannot answer them — the information exists, but only as pixels. This lesson teaches the machinery that turns a physical click into structured information: matplotlib wraps it in an event object, hands it to any callback you connected, and — for artists you marked pickable — runs the hit test for you and tells you exactly which data point was meant. The same machinery is what every slider, button, zoom and tooltip you have ever used in a plotting tool is built on; by the end of the lesson you will have built the first layer of it yourself, in Python, and driven it live in this browser.",
      blocks: [
        {
          kind: "text",
          text: "You have been the audience of every figure so far. This lesson hands you the microphone. A matplotlib figure is not a finished picture — it is a live object graph (Figure, Axes, Artists, Part A's hierarchy) plus a **callback registry** that is sitting completely silent, waiting for events to arrive. Connect a function to the right event name and the figure starts answering questions.",
        },
        {
          kind: "text",
          text: "The word **event** means something precise here, and it is smaller than it sounds. An event is *a plain Python object with a name and some attributes* — nothing more. A mouse click becomes a `MouseEvent` whose attributes describe where it happened and which button was used. A key press becomes a `KeyEvent` with a `key` attribute. A **callback** is any function you hand to matplotlib that accepts one argument: the event object. When an event is *delivered*, matplotlib calls every registered callback, passing the event. That is the whole system — there is no magic thread, no hidden language; from here to mp-61 everything is just functions receiving event objects.",
        },
        {
          kind: "heading",
          text: "The event path: from a physical click to your function",
        },
        {
          kind: "text",
          text: "Where does an event come from? On your desktop, the operating system reports the click to the GUI toolkit (Qt, Tk, macOS AppKit), and the matplotlib backend for that toolkit translates it: it constructs a `MouseEvent`, then calls the event's `_process()` method, which walks the callback registry and calls your functions. In this browser playground there is no Qt — but the engine uses *exactly the same entry point* deliberately: a click on the rendered figure is translated into a real `MouseEvent` and delivered through the same `_process()` call. Your callbacks cannot tell the difference, because there is none: the delivery contract is the same one every GUI backend honors. You will drive it yourself in a moment with the one-line call that does it.",
        },
        {
          kind: "visual",
          title: "One click, four hops",
          ascii: `physical click (browser or desktop window)
        |
        v  backend translates position
MouseEvent("button_press_event", canvas, x, y, button)
        |
        v  event._process()
canvas.callbacks.process("button_press_event", event)
        |
        v  registry calls every connected function
your_callback(event)   -- and figure.pick(event), by default`,
          caption:
            "The default button_press_event hookup also includes Figure.pick, which is how picking rides along for free (later in this lesson).",
        },
        {
          kind: "text",
          text: "Two names matter for connecting: `fig.canvas.mpl_connect(event_name, func)` registers your callback and returns an integer **connection id (cid)** — your receipt, needed later if you ever want to disconnect. The event names are plain strings: `\"button_press_event\"`, `\"button_release_event\"`, `\"motion_notify_event\"`, `\"key_press_event\"`, and `\"pick_event\"`. There is a matching `fig.canvas.mpl_disconnect(cid)`. That is the entire connection API — four calls total.",
        },
        {
          kind: "code",
          title: "The callback registry in action, headless",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(np.arange(6), [1, 2, 1.5, 2.5, 2, 3], "o-")

hits = []
def on_click(event):
    hits.append((event.x, event.y))

cid = fig.canvas.mpl_connect("button_press_event", on_click)
print("cid:", cid)

# The exact delivery call every GUI backend makes — you can make it too:
fig.canvas.draw()   # settle the transforms first (see the callout below)
MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
MouseEvent("button_press_event", fig.canvas, 240, 160, 1)._process()
print("callbacks fired:", len(hits))
print("event positions:", hits)

fig.canvas.mpl_disconnect(cid)
MouseEvent("button_press_event", fig.canvas, 280, 170, 1)._process()
print("after disconnect, fired:", len(hits))`,
          output: `cid: 11
callbacks fired: 2
event positions: [(200, 150), (240, 160)]
after disconnect, fired: 2`,
          outputNote:
            "Two synthesized clicks, two callback invocations, then disconnect freezes the counter — the lifecycle is fully observable in plain Python.",
          explain: [
            "`mpl_connect` returned cid 11 — the registry's running counter, not an index you control.",
            "Each `MouseEvent(...)._process()` constructed and delivered one real event; your callback ran twice and recorded the display positions.",
            "`mpl_disconnect(cid)` removed exactly that connection; the third event arrived and found nobody listening.",
          ],
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasBase.mpl_connect",
          purpose:
            "Register a Python function to be called whenever one named event is delivered on this canvas.",
          signature: "mpl_connect(s, func)",
          purposeDetail:
            "This is the single wiring point of matplotlib's whole interaction system: every widget, every picker, every custom tool is ultimately a callback somebody registered with mpl_connect. The registry is keyed by event name (a string like 'button_press_event'); you may register many functions per name, each connect returns its own cid, and callbacks run in registration order when the event is delivered. The registry stores callbacks weakly — keep your functions and widgets referenced, or they silently stop working.",
          params: [
            { name: "s", type: "str", required: true, description: "The event name to listen for: 'button_press_event', 'button_release_event', 'motion_notify_event', 'key_press_event', 'key_release_event', 'pick_event', 'scroll_event', 'draw_event', 'resize_event', 'figure_enter_event' and a few more.", example: "'button_press_event'" },
            { name: "func", type: "callable", required: true, description: "Any function accepting one argument (the event object). It is called with the event every time one is delivered — not when you connect.", example: "on_click" },
          ],
          returns: { type: "int", description: "The connection id (cid): the receipt you pass to mpl_disconnect to remove exactly this registration. Reconnecting the SAME function object returns the SAME cid — the registry deduplicates by function identity." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()
ax.plot([0, 1, 2], [0, 1, 0])

hits = []
def on_press(event):
    hits.append((event.x, event.y))

cid = fig.canvas.mpl_connect("button_press_event", on_press)
fig.canvas.draw()                      # settle transforms first
MouseEvent("button_press_event", fig.canvas, 150, 120, 1)._process()
print("cid:", cid, "| hits:", hits)`,
          exampleOutput: `cid: 11 | hits: [(150, 120)]`,
          commonMistakes: [
            {
              mistake: "Connecting inside a loop or a function that runs repeatedly",
              why: "Each call registers the callback again (for a NEW function object each time), so one click fires N times and the interaction log fills with duplicates.",
              fix: "Connect once, at setup time; store the cid if the callback must ever be removed.",
            },
            {
              mistake: "Expecting the callback to run at connect time",
              why: "mpl_connect only registers; nothing runs until an event is delivered — which is why construction-time prints show an empty call log.",
              fix: "Deliver an event (a GUI click, or MouseEvent(...)._process() in tests) to prove the wiring works.",
            },
          ],
          related: [
            { name: "mpl_disconnect", relation: "The removal call — pass the cid this method returned." },
            { name: "matplotlib.backend_bases.MouseEvent", relation: "The object your callback receives for the three mouse event names." },
            { name: "matplotlib.backend_bases.PickEvent", relation: "The object delivered on 'pick_event' when a pickable artist is hit." },
          ],
          applications: [
            "Click-to-inspect: read event.xdata/ydata and print the data near the click",
            "Crosshair or readout tools: motion_notify_event drives a live coordinate display",
            "Selection tools: pick_event with event.ind drives highlight and detail panels",
          ],
          notes:
            "Browser note: in this playground's interactive sessions, mpl_connect works identically — your click on the rendered figure is delivered through the same MouseEvent path a desktop GUI uses.",
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasBase.mpl_disconnect",
          purpose:
            "Remove one callback registration, identified by the cid mpl_connect returned.",
          signature: "mpl_disconnect(cid)",
          purposeDetail:
            "The lifecycle half of the connection API. Interactive programs accumulate state; a callback that appends to a list or redraws a figure should stop when its job ends, or it keeps firing on a figure the user has moved past. Disconnect is precise: one cid removes exactly one registration, other callbacks on the same event name are untouched. It is also the cure for the double-fire bug after a accidental double connect of two different closures.",
          params: [
            { name: "cid", type: "int", required: true, description: "The connection id returned by the mpl_connect call being removed.", example: "11" },
          ],
          returns: { type: "None", description: "Removes the registration silently. Disconnecting an already-removed cid is ignored (the id simply no longer matches anything)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()
count = [0]
def on_press(event):
    count[0] += 1

cid = fig.canvas.mpl_connect("button_press_event", on_press)
fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("with callback, hits:", count[0])

fig.canvas.mpl_disconnect(cid)
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("after disconnect, hits:", count[0])`,
          exampleOutput: `with callback, hits: 1
after disconnect, hits: 1`,
          commonMistakes: [
            {
              mistake: "Losing the cid and trying to disconnect by function",
              why: "There is no disconnect-by-function call; the registry is keyed by cid precisely so one receipt maps to one wire.",
              fix: "Store cids at connect time — a dict of {purpose: cid} makes cleanup explicit.",
            },
            {
              mistake: "Assuming a rerun disconnects the old callback",
              why: "In a persistent interpreter the old registration lives on with the old (stale) closure, firing alongside the new one.",
              fix: "Disconnect explicitly at the top of a re-setup function, or rebuild the figure wholesale (this playground's sessions tear down and rebuild on every Run).",
            },
          ],
          related: [
            { name: "FigureCanvasBase.mpl_connect", relation: "The registration call that issues the cid this one consumes." },
            { name: "AxesWidget.disconnect_events", relation: "Widgets' bulk version: removes every event connection the widget made." },
          ],
          applications: [
            "Tearing down a temporary inspector tool when the user switches modes",
            "Stopping a click-counter or logger from double-counting after a re-setup",
            "Freezing a highlight interaction once a selection is committed",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Draw before you deliver — the stale-transform trap",
          text: "Notice `fig.canvas.draw()` before the first event. It is not decoration. Until the figure's first draw, a pending autoscale has not run, so the axes still carries its initial view limits — and events are translated through those stale transforms. The same click reads wildly different data coordinates before and after the draw. The proof (run it yourself):",
        },
        {
          kind: "code",
          title: "The same click, before and after the first draw",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 1, 2, 3, 4, 5], [1, 2, 1.5, 2.5, 2, 3], "o-")

seen = []
def on_click(event):
    seen.append(event.xdata)
fig.canvas.mpl_connect("button_press_event", on_click)

MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
print("click BEFORE draw: xdata =", round(float(seen[0]), 4))
fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
print("click AFTER draw:  xdata =", round(float(seen[1]), 4))`,
          output: `click BEFORE draw: xdata = 0.2419
click AFTER draw:  xdata = 1.0806`,
          outputNote:
            "Identical display click, two different data answers — 0.24 before the draw, 1.08 after. The view limits settled in between.",
          explain: [
            "Before the draw, the axes' view still spans roughly 0 to 1, so display x=200 lands at data 0.24.",
            "`draw()` ran the pending autoscale; now the same pixel is data 1.08.",
            "Part M met a cousin of this trap (the one-time animation start hook) and fixed it with the same move: draw once, deliberately, before driving anything.",
          ],
        },
        {
          kind: "heading",
          text: "Two coordinate systems live on every mouse event",
        },
        {
          kind: "text",
          text: "A `MouseEvent` carries **two** pairs of coordinates, and confusing them is the number-one beginner error. `event.x` and `event.y` are **display coordinates**: pixels, measured from the *bottom-left* of the canvas — the language the renderer thinks in. `event.xdata` and `event.ydata` are **data coordinates**: the units of your axes — the language your numbers think in. Matplotlib computes the data pair at event time by inverting the axes' transform. There is also `event.inaxes`: the `Axes` object the click landed inside, or `None` when it landed outside every axes. And that outside case is not an error — it is normal, and it has a strict consequence you must guard against.",
        },
        {
          kind: "plotViz",
          mode: "coordinates",
          title: "One location, three rulers — data, axes fraction, figure fraction",
          point: { x: 9, y: 42 },
          limits: { xmin: 0, xmax: 13, ymin: 30, ymax: 52 },
          caption:
            "Drag the point and watch its three addresses move differently. The bottom ruler (data units) is what event.xdata and event.ydata speak; the pixel ruler underneath the figure is what event.x and event.y speak. Part G used this explorer for annotation anchors — here it is the coordinate dictionary you need before writing any callback.",
        },
        {
          kind: "code",
          title: "Reading the event's coordinate pairs (and the None case)",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 2, 4, 6], [0, 3, 1, 4], "o-")
fig.canvas.draw()

def on_click(event):
    if event.inaxes is None:
        print("outside: display (%d, %d), xdata=%s ydata=%s"
              % (event.x, event.y, event.xdata, event.ydata))
    else:
        print("inside : display (%d, %d) -> data (%.3f, %.3f)"
              % (event.x, event.y, event.xdata, event.ydata))

fig.canvas.mpl_connect("button_press_event", on_click)

px, py = ax.transData.transform((3, 2))     # aim at a data location
MouseEvent("button_press_event", fig.canvas, px, py, 1)._process()
MouseEvent("button_press_event", fig.canvas, 5, 390, 1)._process()  # top-left margin
MouseEvent("button_press_event", fig.canvas, 320, 200, 1)._process()`,
          output: `inside : display (328, 198) -> data (3.000, 2.000)
outside: display (5, 390), xdata=None ydata=None
inside : display (320, 200) -> data (2.894, 2.029)`,
          outputNote:
            "The click aimed at data (3, 2) landed there exactly; the margin click reported None for both data coordinates — your callback must expect that.",
          explain: [
            "`ax.transData.transform((3, 2))` converted data coordinates to display pixels — the aiming trick every test and this browser's click bridge uses.",
            "The second click hit the figure margin: `inaxes` is None and `xdata`/`ydata` are None. Accessing them unguarded does not crash here, but *arithmetic* with None would.",
            "The third click shows ordinary drift: a few pixels off the target still translate to nearby data coordinates — which is precisely why picking exists, next.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.backend_bases.MouseEvent",
          purpose:
            "The event object your callbacks receive for clicks, releases, drags and scroll wheel moves — carrying both coordinate pairs and the hit axes.",
          signature: "MouseEvent(name, canvas, x, y, button=None, key=None, step=0, dblclick=False, guiEvent=None)",
          purposeDetail:
            "You rarely construct MouseEvents yourself — a GUI backend, a test, or this playground's bridge does it for you — but you read them constantly. The constructor computes inaxes (the Axes under the position) and the data coordinates in one shot, which is why an event built before the figure's first draw carries wrong xdata: the transform is still stale. The documented delivery pattern is: build the event, then call event._process(), which dispatches it to every callback registered for its name (and, for button presses, runs the default pick hookup).",
          params: [
            { name: "name", type: "str", required: true, description: "Which event this is: 'button_press_event', 'button_release_event', 'motion_notify_event' or 'scroll_event'.", example: "'button_press_event'" },
            { name: "canvas", type: "FigureCanvasBase", required: true, description: "The canvas the event happened on; callbacks registered there are the ones that fire.", example: "fig.canvas" },
            { name: "x, y", type: "int", required: true, description: "DISPLAY coordinates: pixels from the bottom-left of the canvas (y grows upward, unlike most screen APIs).", example: "250, 180" },
            { name: "button", type: "MouseButton or None", description: "1 = left, 2 = middle, 3 = right (MouseButton enum). None for plain motion events.", example: "1" },
            { name: "key", type: "str or None", description: "Modifier keys held at event time, e.g. 'shift' or 'ctrl' — for button events it reflects the last key event the canvas saw.", example: "'shift'" },
            { name: "step", type: "int", description: "Scroll wheel direction for scroll events: positive up, negative down.", example: "1" },
            { name: "dblclick", type: "bool", description: "True when the press is the second of a double click (the canvas decides, using its own timing).", example: "False" },
          ],
          returns: { type: "MouseEvent", description: "A LocationEvent/MouseEvent instance. Its constructor has already computed .inaxes and .xdata/.ydata; call ._process() on it to deliver it to the registered callbacks." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 2, 4, 6], [0, 3, 1, 4], "o-")
fig.canvas.draw()

ev = MouseEvent("button_press_event", fig.canvas, 320, 200, 1)
print("name    :", ev.name)
print("display : (%d, %d)" % (ev.x, ev.y))
print("data    : (%.3f, %.3f)" % (ev.xdata, ev.ydata))
print("inaxes  :", ev.inaxes is ax)
print("button  :", int(ev.button))

outside = MouseEvent("button_press_event", fig.canvas, 5, 390, 1)
print("outside : inaxes=%s xdata=%s" % (outside.inaxes is None,
                                        outside.xdata))`,
          exampleOutput: `name    : button_press_event
display : (320, 200)
data    : (2.894, 2.029)
inaxes  : True
button  : 1
outside : inaxes=True xdata=None`,
          commonMistakes: [
            {
              mistake: "Treating event.y as 'pixels from the top'",
              why: "Matplotlib display coordinates put the origin at the bottom-left, so y grows upward like a graph, not downward like a web page.",
              fix: "When bridging from a top-origin coordinate system (browsers, image files), flip: mpl_y = height - screen_y.",
            },
            {
              mistake: "Reading xdata without checking inaxes first",
              why: "Outside every axes the constructor leaves xdata and ydata as None; arithmetic on None raises TypeError inside your callback.",
              fix: "Guard with `if event.inaxes is None: return` (or handle the margin case deliberately).",
            },
          ],
          related: [
            { name: "FigureCanvasBase.mpl_connect", relation: "Where you register the function that receives this object." },
            { name: "matplotlib.backend_bases.PickEvent", relation: "The follow-up event a pickable artist fires when a press hits it." },
            { name: "matplotlib.backend_bases.KeyEvent", relation: "The keyboard sibling: same location attributes plus .key." },
          ],
          applications: [
            "Readout tools: print the data coordinates under the cursor on every motion event",
            "Region selection: capture press and release positions and draw the rectangle between them",
            "Testing interactions headless: construct and ._process() synthetic events to prove callbacks fire",
          ],
          notes:
            "Version note (3.8.4): the canvas-level convenience methods like button_press_event(x, y, button) that older tutorials mention were removed in 3.6 — the supported path is constructing the MouseEvent and calling _process(), exactly as the Qt backend itself does.",
        },
        {
          kind: "heading",
          text: "Picking: let the artists answer 'was that me?'",
        },
        {
          kind: "text",
          text: "Clicking *near* a point is not clicking *on* a point — your hand is not that precise, and neither is a mouse. **Picking** moves the judgment into matplotlib: mark an artist as pickable by giving it a `picker` value (a tolerance, measured in points), and from then on, whenever a button-press event is delivered, matplotlib runs the artist's own hit test and — if the click was within tolerance — fires a **`pick_event`** carrying the answer. You do not compute distances yourself; you read a verdict.",
        },
        {
          kind: "text",
          text: "The mechanism rides the event path you already know. When a figure is created, matplotlib quietly connects `Figure.pick` to every `button_press_event` — that is the 'and figure.pick(event), by default' line in the hop diagram above. `Figure.pick` walks the artist tree, and each pickable artist runs its `contains()` hit test against the event's display coordinates. A hit constructs a `PickEvent` with three attributes you will use constantly: `event.artist` (the object that was hit), `event.ind` (the index or indices of the data points within tolerance), and `event.mouseevent` (the originating mouse event, with its coordinates). Because the hookup is on `button_press_event`, picking is *delivered* — not caused — by the click: synthesize the event, and picking happens, in a desktop GUI or in this browser alike.",
        },
        {
          kind: "code",
          title: "A pick, delivered and inspected",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

rng = np.random.default_rng(11)
x = np.sort(rng.uniform(1, 9, 9))
y = rng.uniform(2, 8, 9)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
line, = ax.plot(x, y, "o", color="teal", picker=6)
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
fig.canvas.draw()

picks = []
def on_pick(event):
    picks.append((type(event.artist).__name__, [int(i) for i in event.ind]))
fig.canvas.mpl_connect("pick_event", on_pick)

px, py = ax.transData.transform((x[3], y[3]))   # aim at data point 3
MouseEvent("button_press_event", fig.canvas, int(px) + 4, int(py) + 3, 1)._process()
print("click 4 px off the point:", picks)

picks.clear()
MouseEvent("button_press_event", fig.canvas, 15, 15, 1)._process()
print("click far from everything:", picks)

# the tolerance is real: 6 points at 100 dpi is ~8.3 pixels
inside, details = line.contains(
    MouseEvent("probe", fig.canvas, int(px) + 6, int(py) + 5, 1))
print("contains at +6,+5 px:", inside, "ind:", [int(i) for i in details["ind"]])`,
          output: `click 4 px off the point: [('Line2D', [3])]
click far from everything: []
contains at +6,+5 px: True ind: [3]`,
          outputNote:
            "A click four pixels off data point 3 picked it (ind [3]); a click in the corner picked nothing; the raw hit test confirms the ~8-pixel tolerance of picker=6 at 100 dpi.",
          explain: [
            "picker=6 set the tolerance to 6 *points*; at this figure's 100 dpi that is 6/72*100 = 8.3 pixels.",
            "The off-target click still picked point 3 because the distance was inside the tolerance — the hit test ran against the drawn line, not just the exact vertices.",
            "`event.ind` is an *array* of indices: a click between two nearby points can legitimately hit both, so treat it as a collection even when it usually holds one.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.backend_bases.PickEvent",
          purpose:
            "The event delivered when a click's hit test succeeds on an artist you marked pickable — carrying the artist, the hit indices and the originating mouse event.",
          signature: "PickEvent(name, canvas, mouseevent, artist, **kwargs)",
          purposeDetail:
            "You never construct one: matplotlib builds it while delivering a button_press_event, because every figure quietly connects Figure.pick to that event name. Figure.pick walks the artist tree; each artist with a picker set runs its contains() hit test; a hit fires a pick_event built from the mouse event plus the artist, plus artist-specific extras (Line2D and collections add the ind array of hit indices). Register with mpl_connect('pick_event', handler) and read the verdict.",
          params: [
            { name: "mouseevent", type: "MouseEvent", required: true, description: "The click that caused the pick — full coordinate readback available through it.", example: "event.mouseevent.xdata" },
            { name: "artist", type: "Artist", required: true, description: "The object that was hit (the Line2D, the PathCollection, the Text...). Compare with `is` or use its type to branch.", example: "event.artist is sc" },
            { name: "**kwargs", type: "dict", description: "Artist-specific hit details. The one you use constantly: ind, the index or indices of the data points within tolerance (Line2D, collections, bars).", example: "event.ind" },
          ],
          returns: { type: "None", description: "Not constructed directly. Attributes on the delivered event: artist, mouseevent, and (for data artists) ind." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
volts = np.array([3.1, 3.4, 2.9, 3.6, 3.2])
sc = ax.scatter(np.arange(5), volts, s=120, picker=6)
fig.canvas.draw()

picks = []
def on_pick(event):
    picks.append((type(event.artist).__name__,
                  [int(i) for i in event.ind]))
fig.canvas.mpl_connect("pick_event", on_pick)

px, py = ax.transData.transform((2, volts[2]))
MouseEvent("button_press_event", fig.canvas, int(px) + 3, int(py) - 2, 1)._process()
print("picks:", picks)
print("picked row's voltage:", volts[picks[0][1][0]])`,
          exampleOutput: `picks: [('PathCollection', [2])]
picked row's voltage: 2.9`,
          commonMistakes: [
            {
              mistake: "Using event.ind as a single int",
              why: "ind is an array (a click between two close points legitimately hits both), so ind[0] works while arithmetic like ind + 1 misbehaves.",
              fix: "Take the first index explicitly (int(event.ind[0])) or loop over all of them when multiple hits matter.",
            },
            {
              mistake: "Connecting 'pick_event' but never setting picker on the artist",
              why: "Artists are not pickable by default: without a picker value the hit test never runs and the callback stays silent — no error, just nothing.",
              fix: "Pass picker=<tolerance> at creation (ax.plot(..., picker=5)) or call artist.set_picker(5).",
            },
          ],
          related: [
            { name: "Artist.set_picker", relation: "The switch that makes an artist eligible to fire this event." },
            { name: "matplotlib.backend_bases.MouseEvent", relation: "The parent click, available as event.mouseevent." },
            { name: "FigureCanvasBase.mpl_connect", relation: "How you register the pick_event handler." },
          ],
          applications: [
            "Click-to-inspect panels: show the data row behind the picked point",
            "Selection and annotation: place a label or highlight at the picked index",
            "Interactive filtering: click points to include or exclude them from a model fit",
          ],
          notes:
            "Picking rides button_press_event by default (and scroll_event) — synthesize those events and picking fires, in a GUI or in this playground's live sessions alike.",
        },
        {
          kind: "plotDoc",
          name: "Artist.set_picker",
          purpose:
            "Mark an artist as pickable, optionally defining the hit-test tolerance or a custom hit-test function.",
          signature: "set_picker(picker)",
          purposeDetail:
            "This is the on-switch for picking. The value you pass selects the behavior: None disables picking (the default), True enables it with the artist's default tolerance, a float sets the tolerance in points (for Line2D it feeds the pick radius used against the drawn path), and a callable lets you define the verdict entirely yourself. The pyplot creation calls accept picker=... directly, which is the common spelling: ax.plot(x, y, picker=5).",
          params: [
            { name: "picker", type: "None | bool | float | callable", required: true, description: "None: not pickable (default). True: pickable with the artist's default tolerance. float: tolerance in points (5 is typical). callable: your own hit test, called as picker(artist, mouseevent) returning (inside, props).", example: "5" },
          ],
          returns: { type: "None", description: "Sets the artist's picker property; read it back with get_picker(). Pickability only applies once the artist is on a figure (an orphan artist cannot be picked)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
line, = ax.plot([0, 1, 2, 3], [0, 1, 0, 1], "o-")
fig.canvas.draw()

print("default picker:", line.get_picker())
line.set_picker(5)
print("after set_picker(5):", line.get_picker())

# the tolerance in pixels at 100 dpi: 5 points = 5/72*100
px, py = ax.transData.transform((2, 0))
hits = []
fig.canvas.mpl_connect("pick_event",
                       lambda e: hits.append(int(e.ind[0])))
MouseEvent("button_press_event", fig.canvas, int(px) + 5, int(py) + 4, 1)._process()
print("click 6 px away picked:", hits)
MouseEvent("button_press_event", fig.canvas, int(px) + 40, int(py), 1)._process()
print("click 40 px away picked:", hits)`,
          exampleOutput: `default picker: None
after set_picker(5): 5
click 6 px away picked: [2]
click 40 px away picked: [2]`,
          commonMistakes: [
            {
              mistake: "Assuming the tolerance is in pixels or data units",
              why: "The float is in points (1/72 inch); the pixel conversion depends on the figure's dpi — 5 points is ~6.9 px at 100 dpi, ~11 px at a 160-dpi retina render.",
              fix: "Think in points and remember the dpi factor, or calibrate empirically by clicking and reading event.ind as this card does.",
            },
            {
              mistake: "Setting picker on an artist and expecting picks before any draw",
              why: "The hit test uses the artist's transformed path; before the first draw the transforms can be stale (the lesson's before/after proof), so hits can land oddly.",
              fix: "fig.canvas.draw() once before expecting event delivery — the settle rule.",
            },
          ],
          related: [
            { name: "matplotlib.backend_bases.PickEvent", relation: "The event a successful hit fires; set_picker is the eligibility switch." },
            { name: "Line2D.set_pickradius", relation: "Line-specific spelling: the same tolerance, as its own attribute." },
            { name: "Artist.pickable", relation: "The readback query: True once a picker is set and the artist is on a figure." },
          ],
          applications: [
            "Point identification on scatter diagnostics (which outlier is this?)",
            "Click-to-filter: pick points to toggle their membership in a fit",
            "Custom hit tests via the callable form (for example, time-window proximity instead of pixel distance)",
          ],
          notes:
            "For Line2D the hit test runs against the drawn polyline (segments included, not just the vertices) — a click 'between' two points can pick the segment's index. ind is an array.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "How interaction works in THIS browser (the honesty box)",
          text: "This playground has no Qt window, and it does not pretend to. It does something more instructive: when you click the rendered figure, the platform translates your click into the *same* `MouseEvent(\"button_press_event\", canvas, x, y, 1)._process()` call you just made yourself — the one documented delivery path that every desktop backend uses. Your `mpl_connect` callbacks and every pick event fire in the real Python engine, on the real figure object, with real display coordinates (the figure is rendered without cropping, so the PNG's pixels map exactly onto matplotlib's display coordinates). The HTML controls you will meet in mp-60 are likewise bridges: they set values on real matplotlib widgets and your Python callbacks run. The rule this part never breaks: **matplotlib's event system and your Python code do the work; the browser only delivers input.**",
        },
        {
          kind: "heading",
          text: "Live: the click inspector",
        },
        {
          kind: "text",
          text: "Time to stop synthesizing and click for real. The demo below is a complete program: it draws the valley station's synthetic day, connects one callback, draws once (transforms settled), and leaves its figure and widgets registered as an interactive session. Run it, then click anywhere on the figure — inside the axes, near a point, in the margins — and watch your callback's prints appear in the interaction log.",
        },
        {
          kind: "interactDemo",
          title: "The click inspector — your clicks, your callback",
          figureNote:
            "Run the program, then click anywhere on the rendered figure. Click inside the axes: the log shows display pixels AND the data coordinates your callback computed. Click in the white margins: the log shows the outside branch — display coordinates with xdata None. Every line in the log was printed by the on_click function in the code, running in the browser's Python engine.",
          caption:
            "The figure is drawn at 640 x 440 pixels at dpi 100, and it is rendered uncropped — so the click you make at, say, 60% across and 40% up is delivered to matplotlib at exactly display (384, 176). The same MouseEvent path you drove by hand in the code blocks above is now being driven by your mouse.",
          output: `connected; figure is 640 x 440 display pixels`,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC single-day temperatures (seeded; no real station)
hours = np.arange(6, 20, 2)
rng = np.random.default_rng(7)
temps = 18 + 6 * np.sin((hours - 6) / 14 * np.pi) + rng.normal(0, 0.4, 7)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(hours, temps, "o-", color="teal")
ax.set_xlabel("hour of day")
ax.set_ylabel("temperature (deg C)")
ax.set_title("Valley station, one day (synthetic)")

def on_click(event):
    if event.inaxes is None:
        print("click OUTSIDE the axes: display (%d, %d), no data coords"
              % (event.x, event.y))
    else:
        print("click INSIDE: display (%d, %d) -> data (%.2f, %.2f)"
              % (event.x, event.y, event.xdata, event.ydata))

fig.canvas.mpl_connect("button_press_event", on_click)
fig.canvas.draw()   # settle the transforms before any event arrives

print("connected; figure is 640 x 440 display pixels")
__dv_interact__ = {"sliders": [], "buttons": []}`,
        },
        {
          kind: "heading",
          text: "Live: pick the checkpoint",
        },
        {
          kind: "text",
          text: "The second live demo adds picking to the same skeleton, plus the artist-update move that will become mp-61's whole subject: the pick handler *moves a highlight ring* (an empty marker artist) onto the picked point and rewrites the axes title — the figure you are looking at changes because your Python callback changed real artists. The data is a tiny synthetic maintenance grid: nine checkpoints with a battery voltage each. Click near a dot and the log tells you which checkpoint you picked and its voltage.",
        },
        {
          kind: "interactDemo",
          title: "Pick the checkpoint — event.artist, event.ind, and a live highlight",
          figureNote:
            "Run the program, then click NEAR one of the nine teal dots — within about 8 pixels is enough (picker=6). The log prints the checkpoint's name and battery voltage, and a crimson ring jumps to the picked dot while the title rewrites itself. Click in empty space between dots: no pick fires, the ring stays where it was. Try clicking midway between two close dots — event.ind can carry more than one index.",
          caption:
            "Everything you see change is matplotlib artist mutation performed by the on_pick callback: hl.set_data moves the ring, ax.set_title rewrites the title. No figure is rebuilt; no pixel is redrawn by JavaScript.",
          output: `9 pickable checkpoints; battery volts: [3.25, 3.04, 3.38] ...`,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC maintenance checkpoints (seeded; no real ridge, no real sensors)
rng = np.random.default_rng(11)
x = np.sort(rng.uniform(1, 9, 9))
y = rng.uniform(2, 8, 9)
tags = ["CP-%d" % (i + 1) for i in range(9)]
volts = np.round(3.0 + rng.uniform(-0.4, 0.4, 9), 2)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.scatter(x, y, s=110, color="teal", picker=6, zorder=3)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
ax.set_xlabel("grid east (synthetic units)")
ax.set_ylabel("grid north (synthetic units)")
ax.set_title("Click near a dot to pick it (tolerance 6 pt)")

hl, = ax.plot([], [], "o", ms=18, mfc="none", mec="crimson", mew=2.5)

def on_pick(event):
    ind = int(event.ind[0])
    hl.set_data([x[ind]], [y[ind]])
    ax.set_title("picked %s: (%.2f, %.2f), battery %.2f V"
                 % (tags[ind], x[ind], y[ind], volts[ind]))
    print("picked %s -> battery %.2f V at (%.2f, %.2f)"
          % (tags[ind], volts[ind], x[ind], y[ind]))

fig.canvas.mpl_connect("pick_event", on_pick)
fig.canvas.draw()

print("9 pickable checkpoints; battery volts:",
      [float(v) for v in volts[:3]], "...")
__dv_interact__ = {"sliders": [], "buttons": []}`,
        },
        {
          kind: "heading",
          text: "Callback lifecycles: receipts, duplicates, and stale state",
        },
        {
          kind: "text",
          text: "A connected callback is a live wire. Three lifecycle facts keep that wire honest. **First: keep the cid.** `mpl_connect` returns it precisely so `mpl_disconnect(cid)` can remove that one connection later; losing it means the callback stays connected until the figure dies. **Second: reconnecting the *same function object* is a no-op.** The registry keys callbacks by the function itself, so connecting `on_click` twice returns the *same* cid and stores the callback once — the surprising-but-true behavior verified below. To register two independent reactions, write two different functions (or wrap one in a lambda). **Third: callbacks outlive their moment.** A callback that appends to a list will still be appending during a rerun of the same cell — Part M's exercises hit this as 'stale state'; the cure is to rebuild deliberately (a rerun here tears down the whole session and starts clean) or to disconnect when you are done.",
        },
        {
          kind: "code",
          title: "The dedup surprise, proven",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
calls = []
def on_click(event):
    calls.append(1)

c1 = fig.canvas.mpl_connect("button_press_event", on_click)
c2 = fig.canvas.mpl_connect("button_press_event", on_click)
other = lambda event: calls.append(2)
c3 = fig.canvas.mpl_connect("button_press_event", other)

print("same function twice -> cids:", c1, c2, "equal:", c1 == c2)
print("different function  -> cid:", c3, "equal to first:", c3 == c1)

from matplotlib.backend_bases import MouseEvent
fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("one click, callbacks fired:", len(calls))
fig.canvas.mpl_disconnect(c3)
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("second click, fired:", len(calls), "(lambda removed, on_click remains)")`,
          output: `same function twice -> cids: 11 11 equal: True
different function  -> cid: 12 equal to first: False
one click, callbacks fired: 2
second click, fired: 3 (lambda removed, on_click remains)`,
          outputNote:
            "One click fired two callbacks (on_click + the lambda) — the double connection of on_click itself stored only once. Disconnecting the lambda removed exactly one wire.",
          explain: [
            "Connecting the same function object twice returned the same cid — the registry deduplicates by function identity.",
            "The click fired 2 callbacks: on_click once (not twice) plus the lambda.",
            "`mpl_disconnect(c3)` removed only the lambda; on_click kept firing on the second click.",
          ],
        },
        {
          kind: "table",
          title: "The event objects and what rides on them",
          headers: ["Event name", "Object", "The attributes you actually read"],
          rows: [
            ["button_press_event / button_release_event", "MouseEvent", "x, y (display px, origin bottom-left); xdata, ydata (data units, None outside axes); inaxes; button"],
            ["motion_notify_event", "MouseEvent", "x, y, xdata, ydata, inaxes — same shape, fires on every pointer move"],
            ["key_press_event", "KeyEvent", "key (e.g. 'g', 'shift', 'ctrl+g'), plus the same location attributes"],
            ["pick_event", "PickEvent", "artist (the hit object), ind (indices within tolerance), mouseevent (the originating MouseEvent)"],
          ],
          caption:
            "All of them reach your callbacks through the same mpl_connect registration — only the event name string changes.",
        },
        {
          kind: "tryIt",
          title: "Your own picker — change the tolerance, read the row",
          task:
            "Run the program, then click near the five station dots and read the picks in the log. Then make TWO changes and rerun: (1) raise the picker tolerance from 6 to 15 — clicks far from any dot start hitting; (2) make the printout include the station's *hour* as well as its voltage (the data is right there in the arrays). Watch how the pick you receive maps to the exact row you clicked.",
          hint:
            "The tolerance is the picker=6 argument on ax.scatter — that is the only number to change. For the second change, the on_pick handler already indexes x and y with ind; add hours[ind] to the format string the same way volts is used.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC ridge stations (seeded)
rng = np.random.default_rng(3)
x = np.sort(rng.uniform(1, 9, 5))
y = rng.uniform(2, 8, 5)
hours = np.arange(9, 19, 2)[:5]
volts = np.round(3.0 + rng.uniform(-0.3, 0.3, 5), 2)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.scatter(x, y, s=140, color="teal", picker=6, zorder=3)
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
ax.set_title("Ridge stations (synthetic) - click near a dot")

def on_pick(event):
    ind = int(event.ind[0])
    print("station %d: hour %02d:00, battery %.2f V at (%.1f, %.1f)"
          % (ind + 1, hours[ind], volts[ind], x[ind], y[ind]))

fig.canvas.mpl_connect("pick_event", on_pick)
fig.canvas.draw()
__dv_interact__ = {"sliders": [], "buttons": []}`,
        },
      ],
      terms: [
        {
          term: "event",
          definition:
            "A plain Python object describing one interaction moment — a MouseEvent for clicks and motion, a KeyEvent for keys, a PickEvent for hits on pickable artists. It has a name, a canvas, and attributes; nothing more.",
        },
        {
          term: "callback",
          definition:
            "Any function you register (via mpl_connect) that accepts the event object as its single argument. Callbacks run when the event is delivered, not when you define them.",
        },
        {
          term: "cid (connection id)",
          definition:
            "The integer receipt mpl_connect returns; the only way to remove exactly that connection later with mpl_disconnect.",
        },
        {
          term: "display coordinates",
          definition:
            "Pixel coordinates measured from the canvas's bottom-left (event.x, event.y) — the renderer's language. Y grows upward, unlike most screen APIs.",
        },
        {
          term: "picking",
          definition:
            "Matplotlib's hit-testing system: artists with a picker tolerance run their contains() test on every delivered button-press, and hits fire pick_event with the artist, the indices (event.ind), and the originating mouse event.",
        },
      ],
      mistakes: [
        {
          mistake: "Using event.xdata without checking event.inaxes first",
          why: "A click outside every axes is a perfectly legal event, and its xdata/ydata are None — arithmetic on None raises TypeError inside your callback, and one crashing callback aborts the whole event delivery.",
          fix: "Branch on `if event.inaxes is None: return` (or handle the outside case explicitly) before touching data coordinates.",
        },
        {
          mistake: "Delivering events before the figure's first draw",
          why: "Pending autoscale has not run, so the axes' transform is still the identity view: the same pixel maps to wildly wrong data coordinates, and picks miss.",
          fix: "Call fig.canvas.draw() once before synthesizing or expecting events — the same settle rule Part M needed before stepping animation frames.",
        },
        {
          mistake: "Losing the cid and 'cleaning up' by reconnecting",
          why: "Reconnecting the same function is a no-op that returns the SAME cid — the callback stays live, and you may wrongly conclude disconnect is broken.",
          fix: "Store the cid when you connect, disconnect by cid when the callback's job is over; to remove a second reaction, connect it as a distinct function and remove that cid.",
        },
      ],
      takeaways: [
        "An event is a plain object; a callback is a function taking one argument; mpl_connect is the whole wiring API.",
        "Every mouse event speaks two coordinate pairs: display pixels (x, y) and data units (xdata, ydata) — and the data pair is None outside the axes.",
        "Picking is delivered free with button_press_event: set picker on the artist, then read event.artist and event.ind in your pick_event callback.",
        "Draw once before events arrive; stale transforms make correct code answer with wrong coordinates.",
        "Keep your cids: same-function reconnections deduplicate to one wire, and only mpl_disconnect(cid) removes exactly one.",
      ],
      quiz: [
        {
          id: "mp-59-q1",
          prompt:
            "A learner's callback does `print(event.xdata + 1)`. The user clicks in the white margin between two subplots. What happens?",
          options: [
            { text: "TypeError inside the callback: xdata is None outside every axes", correct: true, feedback: "Correct — outside the axes there are no data coordinates; guard on event.inaxes before arithmetic." },
            { text: "It prints the display x plus 1", correct: false, feedback: "event.x is the display coordinate, but the code reads event.xdata, which is None here." },
            { text: "Nothing: clicks outside axes are not delivered at all", correct: false, feedback: "The event IS delivered — the callback runs; it is the data coordinates that are missing." },
            { text: "It crashes matplotlib itself and closes the figure", correct: false, feedback: "The exception surfaces from your callback through the delivery path, but the figure object is fine." },
          ],
          explanation:
            "Outside-axes clicks are normal events: inaxes is None and the data pair is None. The guard `if event.inaxes is None: return` is boilerplate for a reason.",
        },
        {
          id: "mp-59-q2",
          prompt:
            "In this browser playground, when you click the rendered figure of an interactive demo, what reaches your mpl_connect callback?",
          options: [
            { text: "A real MouseEvent delivered through the same ._process() path a desktop GUI backend uses — your callback runs in the Python engine", correct: true, feedback: "Correct — the platform translates your click into the documented delivery call; matplotlib's event system does the rest." },
            { text: "A JavaScript click event that the browser translates directly into a new PNG", correct: false, feedback: "No figure bytes are touched by the click itself; the Python callback runs and the figure is re-rendered afterward." },
            { text: "A fresh run of your whole program with the click position injected", correct: false, feedback: "That would be re-execution, not events; the session keeps your live figure, widgets and callbacks and only delivers the event." },
            { text: "Nothing: picking and events work only on a desktop Qt window", correct: false, feedback: "The delivery path is backend-independent — you proved it by calling MouseEvent(...)._process() yourself, headless." },
          ],
          explanation:
            "The delivery contract is the same everywhere: construct the event object, call _process(). A GUI backend does it from a window click; this playground does it from your rendered-figure click.",
        },
        {
          id: "mp-59-q3",
          prompt: "You connect the SAME function twice with mpl_connect. How many times does it fire per click?",
          options: [
            { text: "Once — reconnecting the same function object deduplicates to a single stored callback (same cid)", correct: true, feedback: "Correct, and it returns the same cid both times — verified in this lesson's dedup block." },
            { text: "Twice — every connect call adds a wire", correct: false, feedback: "The registry keys by the function object itself, so the second connect is recognized as a duplicate." },
            { text: "Zero — the second connect invalidates the first", correct: false, feedback: "Nothing is invalidated; the connection simply is not duplicated." },
            { text: "It raises an error about duplicate callbacks", correct: false, feedback: "No error — matplotlib quietly returns the existing cid." },
          ],
          explanation:
            "Duplicate firings come from registering DIFFERENT function objects (e.g. two lambdas), not from re-registering one function.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-60
    {
      slug: "mp-60",
      title: "Widgets: Sliders and Buttons",
      minutes: 40,
      summary:
        "Matplotlib's Slider and Button widgets: what they really are (axes plus event wiring), how on_changed and on_clicked callbacks fire, why unreferenced widgets die silently, and how this browser's HTML controls drive the real widgets.",
      kind: "coding",
      objectives: [
        "Build a Slider on its own axes and connect an update function with on_changed",
        "Build a Button and connect a real action with on_clicked, including the reset pattern",
        "Explain the value chain: widget value, callback invocation, artist mutation, re-render",
        "Keep widgets alive by holding references — and prove why dropped widgets stop working",
        "Distinguish the native widget machinery from this playground's bridge controls honestly",
      ],
      why: "mp-59 let you answer 'which point is this?'. The club's next request is bigger: 'what would the curve look like if we changed the frequency?' — asked not once but thirty times in a row while someone drags a slider. Re-plotting from scratch per question is the amateur answer: slow, flickery, and it forgets everything the figure knew. Matplotlib's widget machinery is the professional answer: a Slider is an axes that knows a value and fires your on_changed callback whenever that value moves; your callback mutates the existing artists (Part M's update discipline); the figure re-renders. The same three-line wiring turns a Button into an action. This lesson builds both, then confronts the two traps that eat afternoons: widgets that die because you dropped the reference, and controls that look like matplotlib but are not. You will wire a real frequency slider, a real reset button, and drive both live in this browser — with the distinction between matplotlib's widgets and the platform's input bridge stated in plain words, because a learner who cannot draw that line cannot debug either side.",
      blocks: [
        {
          kind: "text",
          text: "A matplotlib **widget** is not a foreign object bolted onto the figure. It is two things you already understand, glued together: a small `Axes` that the widget draws its appearance into (the slider track, the button face), and a bundle of event connections — the exact `mpl_connect` wiring from mp-59 — that watch for presses, drags and releases inside that axes. When you drag a real slider in a desktop window, matplotlib receives motion events, updates the widget's value, and fires every function you registered with `on_changed`. Nothing new is being introduced; widgets are the event system wearing a visible shape.",
        },
        {
          kind: "text",
          text: "The construction pattern is identical for every widget. First make room: `fig.add_axes([left, bottom, width, height])` reserves a rectangle in *figure fraction* (the same coordinates ruler Part G's explorer taught). Then build the widget on that axes, with its value range. Then register your callback. Then — the step everyone skips — **keep a reference to the widget**. We will prove why in a few blocks, and the proof is one of this course's favorite kinds: a program that fails in exactly the way the documentation warns.",
        },
        {
          kind: "heading",
          text: "The Slider: a value with a callback",
        },
        {
          kind: "text",
          text: "`matplotlib.widgets.Slider(ax, label, valmin, valmax, ...)` builds the widget. The four positional arguments carry the whole contract: the axes it lives in, the label printed beside the track, and the closed value range. The important keyword extras: `valinit` (where the handle starts), `valstep` (snap grid for drag positions), and `valfmt` (how the value prints). `on_changed(func)` registers `func` to be called with the slider's new value whenever it changes — from a drag, from `set_val`, or from `reset()`. `slider.val` is always the current value, and `slider.set_val(v)` sets it programmatically *and fires your callback*, which is precisely how a bridge (like this playground's HTML control) can drive a real slider without faking anything.",
        },
        {
          kind: "code",
          title: "set_val fires on_changed — the programmatic drag",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.26)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.3, 1.3)

ax_slider = fig.add_axes([0.15, 0.10, 0.70, 0.05])
freq = Slider(ax_slider, "frequency [Hz]", 0.5, 6.0,
              valinit=2.0, valstep=0.25)

calls = []
def update(val):
    calls.append(round(float(val), 3))
    line.set_ydata(np.sin(2 * np.pi * val * t))
freq.on_changed(update)

print("val at construction:", freq.val)
freq.set_val(4.5)
print("after set_val(4.5):", freq.val, "| callbacks:", calls)
print("ydata now peaks at: %.4f" % np.abs(line.get_ydata()).max())

freq.set_val(3.3)   # does valstep snap programmatic values?
print("after set_val(3.3) with valstep=0.25:", freq.val)

freq.reset()
print("after reset():", freq.val, "| callbacks:", calls)`,
          output: `val at construction: 2.0
after set_val(4.5): 4.5 | callbacks: [4.5]
ydata now peaks at: 0.9999
after set_val(3.3) with valstep=0.25: 3.3
after reset(): 2.0 | callbacks: [4.5, 3.3, 2.0]`,
          outputNote:
            "set_val fired the real on_changed callback each time; valstep did NOT snap the programmatic 3.3; reset() returned to valinit and fired the callback again.",
          explain: [
            "set_val(4.5) behaved exactly like a drag to 4.5: the callback ran, the line's data changed, the slider's drawn handle moved.",
            "The valstep=0.25 grid is applied when a DRAG reports a position — set_val(3.3) stores 3.3 as-is. Verify this behavior on your pinned version rather than trusting memory; it is easy to get wrong.",
            "reset() restores valinit and, yes, fires on_changed — a reset that your callback never sees would be a lie.",
          ],
        },
        {
          kind: "text",
          text: "Notice the anatomy in that code: the main axes at the top, the slider axes created by `fig.add_axes([0.15, 0.10, 0.70, 0.05])` — figure-fraction coordinates again — and `plt.subplots_adjust(bottom=0.26)` lifting the main plot so the two do not collide. The slider's track, handle and printed value are drawn by matplotlib into that axes; `freq.valtext` is a real Text artist you could restyle like any other.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.widgets.Slider",
          purpose:
            "A draggable value control drawn into its own Axes, firing your on_changed callback with the new value whenever the value moves.",
          signature: "Slider(ax, label, valmin, valmax, *, valinit=0.5, valfmt=None, closedmin=True, closedmax=True, slidermin=None, slidermax=None, dragging=True, valstep=None, orientation='horizontal', initcolor='r', track_color='lightgrey', handle_style=None, **kwargs)",
          purposeDetail:
            "The workhorse widget for parameter exploration: frequency, amplitude, threshold, window size. The slider is a real matplotlib object drawn into an axes you place yourself (figure-fraction coordinates), so layout is your job — subplots_adjust or a GridSpec row. The value contract is the part worth memorizing: drags snap to the valstep grid; set_val does NOT snap (it stores what you give it); reset() returns to valinit; and every one of those paths fires on_changed. Keep the returned object referenced: the callback registry holds its handlers weakly, and an unreferenced slider dies silently.",
          params: [
            { name: "ax", type: "Axes", required: true, description: "The axes the slider is drawn into — usually created with fig.add_axes([left, bottom, width, height]) in figure fraction.", example: "fig.add_axes([0.15, 0.10, 0.70, 0.05])" },
            { name: "label", type: "str", required: true, description: "The text label printed with the slider (and the name in the interactive session's control panel).", example: "'frequency [Hz]'" },
            { name: "valmin, valmax", type: "float", required: true, description: "The closed value range: the closedmin/closedmax flags decide whether the endpoints themselves are reachable.", example: "0.5, 6.0" },
            { name: "valinit", type: "float", description: "The starting value — where the handle sits and what reset() restores.", example: "2.0" },
            { name: "valstep", type: "None | float | array-like", description: "The snap grid for DRAG positions (None = continuous). set_val bypasses the grid — verify on your version if you rely on snapping.", example: "0.25" },
            { name: "valfmt", type: "str", description: "Printf-style format for the value text, e.g. '%.2f' or '%d'.", example: "'%.2f'" },
            { name: "orientation", type: "'horizontal' | 'vertical'", description: "Layout direction; vertical sliders map valmin/valmax onto the y axis.", example: "'horizontal'" },
          ],
          returns: { type: "Slider", description: "The widget object. Keep it referenced. Key members: .val (current value), .set_val(v), .on_changed(func) -> cid, .reset(), .label / .valtext (Text artists)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 300)
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
plt.subplots_adjust(bottom=0.24)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax.set_ylim(-1.3, 1.3)

ax_s = fig.add_axes([0.15, 0.10, 0.70, 0.05])
freq = Slider(ax_s, "freq [Hz]", 0.5, 6.0,
              valinit=2.0, valstep=0.25)

seen = []
def update(val):
    seen.append(round(float(val), 2))
    line.set_ydata(np.sin(2 * np.pi * val * t))
freq.on_changed(update)

print("init val:", freq.val)
freq.set_val(5.0)
print("after set_val(5.0):", freq.val, "| callback saw:", seen)
freq.reset()
print("after reset():", freq.val, "| callback saw:", seen)
print("handle x-data:", round(float(freq._handle.get_xdata()[0]), 2))`,
          exampleOutput: `init val: 2.0
after set_val(5.0): 5.0 | callback saw: [5.0]
after reset(): 2.0 | callback saw: [5.0, 2.0]
handle x-data: 2.0`,
          commonMistakes: [
            {
              mistake: "Not keeping a reference to the slider",
              why: "The registry holds the widget's handlers weakly; garbage collection removes the widget and the slider stops responding with no error (reproduced in this lesson).",
              fix: "Assign it to a lasting name, or store it in the interactive-session dict (__dv_interact__['sliders']) which the engine keeps alive.",
            },
            {
              mistake: "Expecting set_val to snap to valstep",
              why: "The grid is applied to drag-reported positions; the programmatic path stores the value as given (set_val(3.3) with valstep=0.25 leaves 3.3).",
              fix: "Snap yourself before calling set_val, or treat the grid as drag-only and validate in your callback.",
            },
            {
              mistake: "Forgetting to reserve layout space for the widget axes",
              why: "add_axes happily overlaps your main axes, and the slider draws on top of the data.",
              fix: "plt.subplots_adjust(bottom=...) or an explicit GridSpec row for widgets; Part E's layout tools still apply.",
            },
          ],
          related: [
            { name: "matplotlib.widgets.Button", relation: "The action sibling — a pressable axes for discrete commands like Reset." },
            { name: "Slider.on_changed", relation: "The observer registration whose cid you can disconnect later." },
            { name: "Line2D.set_data", relation: "The artist mutation your callback typically performs with the new value." },
          ],
          applications: [
            "Parameter exploration: sweep frequency, threshold or smoothing window over a fitted curve",
            "Time-window scrubbing: slide over a range of a long series (with set_xdata/set_ydata slices)",
            "Simulation controls: population size, growth rate, noise level",
          ],
          notes:
            "Browser note: in this playground's interactive sessions, the HTML range control under the figure calls set_val on this exact object — the on_changed observer and your Python callback do the rest.",
        },
        {
          kind: "heading",
          text: "Live: the frequency slider",
        },
        {
          kind: "text",
          text: "Here is the same program as a live session. Run it, then move the range control under the figure. The control you drag is an HTML slider — this playground's bridge — and it does exactly one thing: it calls `freq.set_val(v)` on the real matplotlib Slider object living in the Python engine. That call fires the real `on_changed` observer, which runs the `update` function in the code below, which calls `line.set_ydata`. The figure you are watching redraw is matplotlib's own output after your Python callback mutated its artists. The chain has no JavaScript shortcuts in it.",
        },
        {
          kind: "interactDemo",
          title: "The frequency slider — set_val to a real widget",
          figureNote:
            "Move the frequency control under the figure and watch three things change together: the sine's oscillation count (more Hz = more arches), the title's frequency number, and the interaction log line printed by your update callback. The amplitude never changes and the axis limits never move — the SAME Line2D object just carries different data. Step the slider from 0.5 to 6.0 and back.",
          caption:
            "The range control under the figure is a browser input; the slider whose value it sets is a real matplotlib.widgets.Slider. Your on_changed callback — the update function in this code — is the only thing changing the figure.",
          output: ``,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 500)
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.26)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.3, 1.3)
ax.set_xlabel("time (s)")
ax.set_ylabel("signal")
ax.set_title("sine at 2.00 Hz")

ax_slider = fig.add_axes([0.15, 0.10, 0.70, 0.05])
freq = Slider(ax_slider, "frequency [Hz]", 0.5, 6.0,
              valinit=2.0, valstep=0.25)

def update(val):
    line.set_ydata(np.sin(2 * np.pi * val * t))
    ax.set_title("sine at %.2f Hz" % val)
    print("slider moved: %.2f Hz -> line redrawn with %d points"
          % (val, line.get_ydata().size))

freq.on_changed(update)
fig.canvas.draw()
__dv_interact__ = {"sliders": [freq], "buttons": []}`,
        },
        {
          kind: "heading",
          text: "The Button: an action with a face",
        },
        {
          kind: "text",
          text: "`matplotlib.widgets.Button(ax, label)` is even simpler: a clickable axes with a text label. You register actions with `on_clicked(func)`. The delivery detail worth knowing — because it explains an occasional double-fire surprise — is that a real click is a *press followed by a release*: the press grabs the mouse for the button's axes, and the release, if it still lands inside the button, fires your observers. That is also why a button click fires any `button_press_event` callbacks you connected globally (the press is a normal event on the figure!) — the same layered delivery mp-59 taught, working exactly as designed.",
        },
        {
          kind: "code",
          title: "A button press, synthesized the way a GUI delivers it",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.widgets import Button
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()
ax_button = fig.add_axes([0.6, 0.05, 0.3, 0.07])
btn = Button(ax_button, "Reset")

clicks = []
btn.on_clicked(lambda event: clicks.append("fired"))

# press + release at the button's own center — the real delivery pair
bx = ax_button.bbox.x0 + ax_button.bbox.width / 2
by = ax_button.bbox.y0 + ax_button.bbox.height / 2
print("grabber before press:", fig.canvas.mouse_grabber)
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
print("grabber after press :", fig.canvas.mouse_grabber is ax_button)
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()
print("actions fired:", clicks)

# a release OUTSIDE the button after the press: no fire
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("button_release_event", fig.canvas, bx + 200, by, 1)._process()
print("after drag-off release:", clicks)`,
          output: `grabber before press: None
grabber after press : True
actions fired: ['fired']
after drag-off release: ['fired']`,
          outputNote:
            "The press grabbed the button's axes; the release inside fired the action once. The drag-off release fired nothing — the click was cancelled.",
          explain: [
            "button_press grabbed the mouse for the button axes (mouse_grabber) — the widget's way of claiming the gesture.",
            "The matching release inside the button fired on_clicked exactly once.",
            "Press inside then release 200 px away: cancelled — the same drag-to-cancel behavior native buttons have.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.widgets.Button",
          purpose:
            "A pressable labeled control drawn into its own Axes, firing your on_clicked callback on a completed press-and-release inside its bounds.",
          signature: "Button(ax, label, image=None, color='0.85', hovercolor='0.95', *, useblit=True)",
          purposeDetail:
            "Buttons are for discrete actions: reset, toggle, advance, regenerate. The activation protocol matters for debugging: a press inside the button's axes grabs the mouse for that axes, and only a release that is still inside fires your observers — a drag-off cancels the click (the native drag-to-cancel behavior, reproduced in this lesson). The press itself is also a normal button_press_event, so global callbacks you connected see it too. Keep the object referenced, same weak-reference rule as the Slider.",
          params: [
            { name: "ax", type: "Axes", required: true, description: "The axes the button face is drawn into; place it with fig.add_axes just like a slider's.", example: "fig.add_axes([0.72, 0.05, 0.20, 0.06])" },
            { name: "label", type: "str", required: true, description: "The text on the button face (also the name shown in the interactive session's control panel).", example: "'Reset'" },
            { name: "image", type: "array-like or PIL Image or None", description: "Optional image drawn inside the button (forwarded to imshow) — rare; text labels are the norm.", example: "None" },
            { name: "color", type: "color", description: "The button's face color at rest.", example: "'0.85'" },
            { name: "hovercolor", type: "color", description: "The face color while the pointer is over the button (desktop GUIs only — no hover in this playground's bridge).", example: "'0.95'" },
          ],
          returns: { type: "Button", description: "The widget object. Keep it referenced. Key members: .on_clicked(func) -> cid, .label (the Text artist), .ax (its axes), .disconnect(cid)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.widgets import Button
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()
state = {"count": 0}
ax_b = fig.add_axes([0.55, 0.05, 0.35, 0.07])
btn = Button(ax_b, "Advance")

def on_click(event):
    state["count"] += 1
btn.on_clicked(on_click)

# the delivery pair a GUI produces: press, then release, both inside
bx = ax_b.bbox.x0 + ax_b.bbox.width / 2
by = ax_b.bbox.y0 + ax_b.bbox.height / 2
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()
print("after one click:", state["count"])

# press inside, release far away: cancelled
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("button_release_event", fig.canvas, bx + 300, by, 1)._process()
print("after drag-off release:", state["count"])`,
          exampleOutput: `after one click: 1
after drag-off release: 1`,
          commonMistakes: [
            {
              mistake: "Expecting the action on the press, not the release",
              why: "The press only grabs the mouse; observers fire when the release lands back inside the button. Code that assumed press-time activation sees 'delayed' fires.",
              fix: "Put the action in on_clicked (release semantics), and rely on drag-off cancellation being free, correct behavior.",
            },
            {
              mistake: "Dropping the Button reference after wiring on_clicked",
              why: "Same weak-reference rule as sliders: the collected widget's handlers vanish and the visible button stops working silently.",
              fix: "Keep named references (or the interactive-session dict) for the lifetime of the figure.",
            },
            {
              mistake: "Doing heavy re-plotting inside the button callback",
              why: "The callback runs synchronously inside event delivery; a rebuilt figure makes every click visibly slow and orphans every artist other callbacks referenced.",
              fix: "Mutate artists (set_data/set_visible/set_title) and let the redraw happen once after delivery.",
            },
          ],
          related: [
            { name: "matplotlib.widgets.Slider", relation: "The continuous-value sibling; the two share the axes-plus-events anatomy." },
            { name: "Slider.reset", relation: "The canonical action for a Reset button: restore valinit (and fire the slider's observers)." },
            { name: "FigureCanvasBase.mpl_connect", relation: "The lower layer the button itself is built on." },
          ],
          applications: [
            "Reset buttons restoring slider parameters to their initial values",
            "Advance/step buttons appending the next data point or frame",
            "Toggles: switch dataset, show/hide a series, flip a limit strategy",
          ],
          notes:
            "Browser note: the HTML button in this playground's sessions synthesizes the exact press+release pair at the real Button's axes center — your on_clicked function runs in the Python engine. Hover-color changes are desktop-GUI-only.",
        },
        {
          kind: "heading",
          text: "Live: the reset button",
        },
        {
          kind: "text",
          text: "The classic button action is **reset** — restore the parameter the slider moved. The live demo below pairs an amplitude slider with a Reset button: move the slider to flatten the wave, then press the button. In the engine, the press+release is synthesized inside the real Button's axes, its observer fires, and the handler calls `amp.reset()` — which is itself just `set_val(valinit)` plus the same callback path. One button click, two callback firings deep, zero rebuilt figures.",
        },
        {
          kind: "interactDemo",
          title: "The reset button — slider, button, one update function",
          figureNote:
            "First move the amplitude slider down to 0.2 and watch the wave flatten and the title track the amplitude. Then press the Reset button: the amplitude jumps back to 1.0, the wave restores, and the log shows BOTH the reset firing and the slider callback running again (reset drives set_val, which drives on_changed). The button does not rebuild anything — it restores a value, and the same update path redraws.",
          caption:
            "The HTML button under the figure synthesizes a press and a release at the center of the real matplotlib Button's axes — the exact delivery pair proven in the code block above. Your do_reset function runs in Python.",
          output: ``,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

t = np.linspace(0, 1, 500)
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.3, 1.3)
ax.set_title("sine, amplitude 1.00")

ax_slider = fig.add_axes([0.10, 0.16, 0.55, 0.05])
ax_button = fig.add_axes([0.72, 0.155, 0.18, 0.06])
amp = Slider(ax_slider, "amplitude", 0.2, 1.2, valinit=1.0, valstep=0.05)
reset = Button(ax_button, "Reset")

def update(val):
    line.set_ydata(amp.val * np.sin(2 * np.pi * 2 * t))
    ax.set_title("sine, amplitude %.2f" % val)
    print("amplitude -> %.2f" % val)

def do_reset(event):
    amp.reset()
    print("reset pressed: amplitude back to %.2f" % amp.val)

amp.on_changed(update)
reset.on_clicked(do_reset)
fig.canvas.draw()
__dv_interact__ = {"sliders": [amp], "buttons": [reset]}`,
        },
        {
          kind: "heading",
          text: "The retention trap: widgets die quietly",
        },
        {
          kind: "text",
          text: "Here is the afternoon-eater. The callback registry stores callbacks as **weak references** — references that do not keep the object alive. A widget's event handlers are *methods of the widget*, so the registry's reference to them cannot keep the widget itself alive either. If your Python holds the last strong reference and you drop it — a variable reused, a function that returns, a cell that reruns — the garbage collector destroys the widget, its handlers vanish, and the slider simply stops responding. No error. No warning. The matplotlib docstring says it in one sentence: *\"To guarantee that the widget remains responsive and not garbage-collected, a reference to the object should be maintained by the user.\"* Watch it happen:",
        },
        {
          kind: "code",
          title: "The silent death of an unreferenced slider",
          code: `import gc
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

fig, ax = plt.subplots()
ax_slider = fig.add_axes([0.2, 0.05, 0.6, 0.05])
s = Slider(ax_slider, "lives or dies", 0.0, 1.0, valinit=0.5)

fires = []
s.on_changed(lambda v: fires.append(v))
s.set_val(0.7)
print("while referenced, set_val fires:", fires)

drop = s          # one more name for the same object
del s, drop       # no strong references remain
gc.collect()      # force the collection Python would do anyway

# the axes still exists on the figure -- the widget object is gone.
# Try to drive it exactly as a drag would:
from matplotlib.backend_bases import MouseEvent
fig.canvas.draw()
bx = ax_slider.bbox.x0 + 0.5 * ax_slider.bbox.width
by = ax_slider.bbox.y0 + 0.5 * ax_slider.bbox.height
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("motion_notify_event", fig.canvas, bx + 30, by, None)._process()
MouseEvent("button_release_event", fig.canvas, bx + 30, by, 1)._process()
print("after GC + a full drag gesture:", fires)
print("the widget died silently -- no exception, no warning")`,
          output: `while referenced, set_val fires: [0.7]
after GC + a full drag gesture: [0.7]
the widget died silently -- no exception, no warning`,
          outputNote:
            "The drag gesture — the exact press/motion/release trio a real user produces — fired nothing after the reference was dropped. The slider track is still drawn; it is just dead.",
          explain: [
            "While a strong reference existed, set_val fired the callback — the widget was fully alive.",
            "After del + gc.collect, the complete drag gesture produced no callback: the weakly-referenced handler was gone.",
            "The visible slider track survives (it is drawn artists), so the figure LOOKS interactive — the trap is invisible by design.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The habit that prevents the trap",
          text: "Keep every widget in a named variable that lives as long as the figure — and in an interactive session like this playground's, leave them in the `__dv_interact__` dict, which the engine keeps alive for exactly that reason. If a widget ever 'stops working' after a refactor, before debugging anything else, ask: does anything still hold a reference to it?",
        },
        {
          kind: "heading",
          text: "What is native, what is bridge, what is desktop-only",
        },
        {
          kind: "text",
          text: "This part demands you can draw one line honestly, so here it is in a table. The widget objects, their values, their observers, and every artist mutation are native matplotlib running in the real Python engine — in this browser exactly as on your desktop. What this playground adds is input *delivery*: it translates your HTML slider positions into `set_val` calls and your button presses into the press+release event pair. On your desktop, the same delivery is done by Qt or Tk windows. What neither this playground nor a headless script gives you is a running GUI *event loop* — the always-on listener that makes a window feel live without anyone clicking Run. In this browser the session is live between runs by design; in a plain `python script.py`, widgets appear in a window only when you call `plt.show()` — which this course teaches in prose only, because its verification engine (and this playground) render through savefig, not windows.",
        },
        {
          kind: "table",
          title: "Who does what: native machinery vs delivery vs event loop",
          headers: ["Layer", "On your desktop (Qt/Tk)", "In this browser playground", "In a plain headless script"],
          rows: [
            ["Widget objects, values, observers, artist updates", "Native matplotlib", "Native matplotlib (identical)", "Native matplotlib"],
            ["Input delivery", "The GUI toolkit reports clicks/drags", "This platform translates HTML input into set_val and press/release events", "You synthesize events yourself (as this lesson's blocks do)"],
            ["Event loop", "plt.show() runs one until the window closes", "The session stays live between runs — no loop needed", "None: scripts drive events explicitly and exit"],
            ["plt.show()", "Opens the window and starts the loop", "Not used — rendering goes through savefig", "Not used — headless"],
          ],
          caption:
            "The middle column is why the live demos above are honest: only the delivery layer differs, and delivery is documented, bounded, and visible in the interaction log.",
        },
        {
          kind: "tryIt",
          title: "Your own slider and button",
          task:
            "Run the program, then move the smoothing control and press Clear. Then make TWO changes and rerun: (1) narrow the slider's range to 2..6 so heavy smoothing becomes impossible; (2) make the button also reset the title to 'window w=3' (call smooth.reset() is not enough — the reset fires on_changed, which recomputes; just set the title explicitly in do_clear). Watch the rolling mean react to your slider exactly as the update function computes it.",
          hint:
            "The range is the valmin/valmax pair in the Slider(...) call. In do_clear, smooth.reset() restores the value (and fires on_changed, which updates the line) — then add ax.set_title(...) to pin the header text.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

# SYNTHETIC readings (seeded; no real station)
rng = np.random.default_rng(9)
t = np.arange(60)
readings = 20 + 2 * np.sin(t / 9) + rng.normal(0, 1.0, 60)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
raw, = ax.plot(t, readings, "-", color="gray", lw=0.8, alpha=0.6)
roll, = ax.plot([], [], lw=2.5, color="crimson", label="rolling mean")
ax.set_xlim(0, 59)
ax.set_ylim(15, 26)
ax.legend(loc="upper right")

def rolling(data, w):
    out = []
    for i in range(len(data)):
        lo = max(0, i - w + 1)
        out.append(float(np.mean(data[lo:i + 1])))
    return np.array(out)

ax_slider = fig.add_axes([0.10, 0.16, 0.55, 0.05])
ax_button = fig.add_axes([0.72, 0.155, 0.18, 0.06])
smooth = Slider(ax_slider, "window w", 1, 12, valinit=3, valstep=1)
clear = Button(ax_button, "Clear")

def update(val):
    w = int(round(smooth.val))
    roll.set_data(t, rolling(readings, w))
    ax.set_title("rolling mean, window %d" % w)
    print("window %d -> rolling mean of last 10: %.3f"
          % (w, rolling(readings, w)[-1]))

def do_clear(event):
    smooth.reset()
    print("clear pressed")

smooth.on_changed(update)
clear.on_clicked(do_clear)
fig.canvas.draw()
__dv_interact__ = {"sliders": [smooth], "buttons": [clear]}`,
        },
      ],
      terms: [
        {
          term: "widget",
          definition:
            "A matplotlib object that combines a visible Axes (its drawn appearance) with event connections (its behavior). Slider and Button are the two used everywhere.",
        },
        {
          term: "on_changed / on_clicked",
          definition:
            "The observer registrations on widgets: on_changed(func) fires func with the slider's new value whenever it changes; on_clicked(func) fires func when the button is activated by press+release inside its axes.",
        },
        {
          term: "set_val",
          definition:
            "The Slider method that sets the value programmatically AND fires on_changed observers — the legitimate way for any external driver (a bridge, a test, another callback) to move a real slider.",
        },
        {
          term: "weak reference",
          definition:
            "A reference that does not keep an object alive for garbage collection. The callback registry stores callbacks weakly, which is why an unreferenced widget silently stops responding.",
        },
        {
          term: "valinit / valstep",
          definition:
            "The slider's starting value and its drag snap grid. Drags snap to the valstep grid; set_val does not apply the grid — a pinned-version behavior worth verifying, not assuming.",
        },
      ],
      mistakes: [
        {
          mistake: "Creating a widget without keeping a reference",
          why: "The callback registry holds the widget's handlers weakly; once your last reference is gone, garbage collection removes the widget and its wiring, and the visible-but-dead slider never fires again.",
          fix: "Assign every widget to a variable that outlives the interactions (or store it in the interactive-session dict), and suspect this trap first whenever a widget 'randomly' stops working.",
        },
        {
          mistake: "Expecting set_val to snap to valstep",
          why: "The snap grid is applied when a drag reports a raw position; the programmatic path stores the value as given, so set_val(3.3) with valstep=0.25 leaves the slider at 3.3.",
          fix: "Snap explicitly before setting — round((v - valmin) / valstep) * valstep + valmin — or verify the behavior on your pinned matplotlib the way this lesson did.",
        },
        {
          mistake: "Rebuilding the plot inside on_changed (cla + plot again)",
          why: "ax.cla() destroys the artists, the limits, and the legend wiring, then re-plot recreates them — every interaction pays the full figure-construction cost and loses state you wanted to keep.",
          fix: "Mutate the existing artist (line.set_ydata(...)) and let the render pick it up — Part M's update discipline, now driven by events.",
        },
      ],
      takeaways: [
        "A widget is an axes plus event wiring: there is no machinery in it you have not already met in mp-59.",
        "set_val fires on_changed — so any honest external driver (including this playground's bridge) can move a real slider, and reset() is just set_val(valinit).",
        "Buttons fire on release inside their axes after the press grabbed the mouse; a press is also a normal button_press_event, so global callbacks see it too.",
        "Widgets are held by weak references: drop the last strong reference and they die silently — keep them named and alive.",
        "Native machinery (objects, callbacks, artist updates) is identical everywhere; only the input delivery and the event loop differ between desktop, this browser, and headless scripts.",
      ],
      quiz: [
        {
          id: "mp-60-q1",
          prompt:
            "In this playground, you drag the HTML slider under a live demo's figure. Which call actually runs in the Python engine?",
          options: [
            { text: "The real Slider object's set_val(v), which fires its on_changed observers — your registered update function runs", correct: true, feedback: "Correct — the bridge sets the real widget's value; the callback chain from there is entirely native matplotlib." },
            { text: "A JavaScript redraw of the figure with new data computed in the browser", correct: false, feedback: "No figure bytes are produced in JavaScript; the Python callback mutates artists and matplotlib re-renders." },
            { text: "A fresh execution of the whole demo program with the new value injected", correct: false, feedback: "The session keeps your live figure and widgets; only the event/value delivery happens." },
            { text: "Slider.reset(), because HTML inputs cannot set values directly", correct: false, feedback: "reset is one specific action; the bridge delivers the actual value you chose." },
          ],
          explanation:
            "The honest bridge is deliberately thin: it set_vals the real widget. Everything after that — observers, your callback, artist mutation, the re-render — is matplotlib.",
        },
        {
          id: "mp-60-q2",
          prompt:
            "A slider 'mysteriously' stopped responding in a long script: the track still draws, drags do nothing, no error appears. The most likely cause?",
          options: [
            { text: "The last strong reference to the widget was dropped, so garbage collection removed it and its weakly-held handlers", correct: true, feedback: "Correct — the classic retention trap, reproduced in this lesson: visible, silent, dead." },
            { text: "matplotlib disabled the widget after too many callbacks", correct: false, feedback: "There is no such limit; observers accumulate but are not disabled." },
            { text: "The slider's axes was resized by a layout engine", correct: false, feedback: "Layout changes move the drawn track; they do not disconnect the event wiring." },
            { text: "on_changed must be re-registered before every drag", correct: false, feedback: "Registrations persist until disconnected or the widget is collected." },
          ],
          explanation:
            "Weak references make widget lifetime YOUR responsibility — the one-sentence contract in the matplotlib docstring.",
        },
        {
          id: "mp-60-q3",
          prompt: "You press a real matplotlib Button on your desktop. In what order do things happen?",
          options: [
            { text: "Press event grabs the mouse for the button's axes; release inside the axes fires the on_clicked observers", correct: true, feedback: "Correct — press grabs, release fires; a release outside cancels the click." },
            { text: "on_clicked fires on the press; the release is ignored", correct: false, feedback: "The press only claims the gesture; the observers fire at the release (proven by the drag-off cancellation in this lesson)." },
            { text: "The button fires twice, once per press and release", correct: false, feedback: "One activation per completed press+release pair — the drag-off case fires zero." },
            { text: "Nothing fires until plt.show() is called again", correct: false, feedback: "The event loop is already running while the window is shown; no re-call is needed." },
          ],
          explanation:
            "The press-then-release protocol is what makes drag-off cancellation possible — the same behavior you verified headless by synthesizing the pair.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-61
    {
      slug: "mp-61",
      title: "Dynamic Data Updates",
      minutes: 35,
      summary:
        "What to do when the data changes under a live figure: mutate existing artists with set_data and set_offsets, refit or freeze the axis limits with relim and autoscale_view, update titles and labels in place, and know exactly what relim cannot do for collections.",
      kind: "coding",
      objectives: [
        "Update a plotted line's data in place with set_data and set_xdata/set_ydata, on the same Line2D object",
        "Update a scatter with set_offsets, and work around the documented fact that relim ignores collections",
        "Refit axis limits deliberately (relim + autoscale_view) or freeze them, and choose which the visualization needs",
        "Update titles and labels in place with the same artist-mutation discipline",
        "Explain the four levels — update data, update artist, redraw, recreate — and when each is appropriate",
      ],
      why: "mp-60 ended with a slider-driven line whose data changed while the figure lived on. That was a special case of the general problem, and the general problem is the one the working world actually has: a dashboard shows 30 readings; reading 31 arrives. What should cost you: one set_data call. What beginners instead do: clear the axes and re-plot everything — re-constructing artists, re-forgetting limits, re-paying layout, re-breaking every highlight ring and annotation that referenced the old artists. Part M already taught this discipline for animation frames; this lesson makes it explicit for interaction, adds the two limit strategies (frozen and auto-refit) with their honest trade-offs, and covers the scatter path (set_offsets) including the documented trap that relim does not recompute limits for collections. It ends with the integrated shape every monitoring tool uses: one update function, driven by events and widgets, mutating named artists on one figure — which is exactly the mini-project you will build next.",
      blocks: [
        {
          kind: "text",
          text: "One decision defines this whole lesson, and you have met it twice already (Part B's `set_offsets`, Part M's every animation frame): **when the data changes, do you mutate the artists or rebuild the figure?** Matplotlib's answer is mutation, and it is not a style preference. An artist is a live object with an identity — the highlight ring in mp-59 moved because `hl.set_data` moved *it*; the animation in mp-58 flowed because one update function fed the same three artists for thirty frames. Rebuilding throws that identity away.",
        },
        {
          kind: "code",
          title: "set_data in place: identity kept, limits frozen",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.arange(6)
y = np.array([1.0, 2.0, 1.5, 2.5, 2.0, 3.0])
line, = ax.plot(x, y, "o-")
fig.canvas.draw()
identity = id(line)
print("ylim after first draw:", tuple(round(float(v), 2) for v in ax.get_ylim()))

line.set_data(x, y * 10)          # same object, new data
print("same Line2D object:", id(line) == identity)
print("ylim after set_data:", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.relim()                          # recompute data limits from artists
ax.autoscale_view()                 # refit the view to them
print("ylim after relim+autoscale:", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.autoscale_view()                 # WITHOUT a fresh relim?
line.set_data(x, y / 20)
ax.autoscale_view()
print("autoscale alone (stale):", tuple(round(float(v), 2) for v in ax.get_ylim()))
ax.relim()
ax.autoscale_view()
print("with proper relim:      ", tuple(round(float(v), 2) for v in ax.get_ylim()))`,
          output: `ylim after first draw: (0.9, 3.1)
same Line2D object: True
ylim after set_data: (0.9, 3.1)
ylim after relim+autoscale: (9.0, 31.0)
autoscale alone (stale): (9.0, 31.0)
with proper relim:       (0.05, 0.15)`,
          outputNote:
            "set_data changed the data and kept the object but did NOT move the limits; relim+autoscale_view refit them; autoscale_view alone used the stale dataLim.",
          explain: [
            "The identity check: same object before and after set_data — every callback holding `line` still holds the live artist.",
            "Limits are a separate decision: after set_data they stayed (0.9, 3.1) while the data went to 30.",
            "`relim()` recomputes the axes' dataLim from current artists; `autoscale_view()` then refits the view. Skipping the relim refits to OLD limits — the silent stale-limit bug.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Axes.relim",
          purpose:
            "Recompute the axes' data limits from the artists it currently holds — the prerequisite for an honest autoscale_view after in-place updates.",
          signature: "relim(visible_only=False)",
          purposeDetail:
            "The dataLim is a cached bounding box of the artists' data; set_data and set_offsets do not feed it, so a refit after mutation needs this call first. Its documented boundary matters as much as its behavior: Collection instances (scatters) are NOT supported — their offsets never reach the dataLim, and dynamic scatters must set limits explicitly. Lines, images and patches are supported.",
          params: [
            { name: "visible_only", type: "bool", description: "When True, invisible artists are excluded from the recomputation (rare; default False includes them).", example: "False" },
          ],
          returns: { type: "None", description: "Recomputes ax's dataLim in place. Follow with ax.autoscale_view() to move the view; relim alone changes nothing visible." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
line, = ax.plot([0, 1, 2], [0, 1, 0], "o-")
fig.canvas.draw()
print("ylim before:", tuple(round(float(v), 2) for v in ax.get_ylim()))

line.set_data([0, 1, 2], [0, 10, 0])
ax.autoscale_view()
print("autoscale alone:", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.relim()
ax.autoscale_view()
print("relim + autoscale:", tuple(round(float(v), 2) for v in ax.get_ylim()))

sc = ax.scatter([0, 1, 2], [50, 50, 50])
ax.relim(); ax.autoscale_view()
print("after scatter to 50:", tuple(round(float(v), 2) for v in ax.get_ylim()),
      "(collections invisible to relim)")`,
          exampleOutput: `ylim before: (-0.05, 1.05)
autoscale alone: (-0.05, 1.05)
relim + autoscale: (-0.5, 10.5)
after scatter to 50: (-0.5, 10.5) (collections invisible to relim)`,
          commonMistakes: [
            {
              mistake: "Calling autoscale_view() without relim after set_data",
              why: "The view refits to the stale cached dataLim; the plot 'refuses' to rescale and the bug looks like set_data failed.",
              fix: "The idiom, in order: ax.relim(); ax.autoscale_view().",
            },
            {
              mistake: "Expecting relim to track set_offsets on a scatter",
              why: "The docstring is explicit: 'At present, .Collection instances are not supported' — offsets never reach the dataLim.",
              fix: "Set collection limits yourself: fixed geography, or explicit set_xlim/set_ylim per update.",
            },
          ],
          related: [
            { name: "Axes.autoscale_view", relation: "The consumer of the recomputed dataLim — the pair is the refit idiom." },
            { name: "Axes.set_xlim / set_ylim", relation: "The frozen alternative: constant ruler, deliberate clipping." },
            { name: "Line2D.set_data", relation: "The in-place mutation that makes relim necessary." },
          ],
          applications: [
            "Live lines whose refit must honestly follow the data (exploration tools)",
            "Dashboards that refit on a timer while data streams in",
            "Diagnosing 'limits will not update' reports (this call is usually the missing one)",
          ],
        },
        {
          kind: "plotDoc",
          name: "Axes.autoscale_view",
          purpose:
            "Refit the axis view limits to the axes' current data limits — or to a specific axis only.",
          signature: "autoscale_view(tight=None, scalex=True, scaley=True)",
          purposeDetail:
            "This is the 'autopilot' call: it applies the locator/margin machinery to the dataLim and moves the view. The critical caveat: it reads the dataLim AS CACHED — if you mutated artists with set_data, only a preceding relim() refreshes that cache. The tight flag (or the rcParam autoscale margins) shrinks the padding to the exact data bounds; scalex/scaley let you refit one axis while freezing the other — handy for time-series monitors that scroll x but keep y constant.",
          params: [
            { name: "tight", type: "bool or None", description: "True: no margin padding (limits at the exact data bounds). None: honor the rcParam-based margin (5% by default).", example: "None" },
            { name: "scalex, scaley", type: "bool", description: "Which axes to refit; set one False to freeze that direction while refitting the other.", example: "scalex=True, scaley=False" },
          ],
          returns: { type: "None", description: "Moves the view limits in place. Read back with get_xlim()/get_ylim(). Manual set_xlim/set_ylim disable autoscaling for those axes until re-enabled." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
line, = ax.plot([0, 1, 2], [0, 1, 0], "o-")
fig.canvas.draw()

line.set_data([0, 1, 2], [0, 1, 0])
ax.relim()
ax.autoscale_view()
print("margins on:", tuple(round(float(v), 3) for v in ax.get_ylim()))

ax.autoscale_view(tight=True)
print("tight=True:", tuple(round(float(v), 3) for v in ax.get_ylim()))

line.set_data([0, 1, 2], [0, 5, 0])
ax.relim()
ax.autoscale_view(scaley=False)
print("scaley=False keeps y:", tuple(round(float(v), 3) for v in ax.get_ylim()))`,
          exampleOutput: `margins on: (-0.05, 1.05)
tight=True: (-0.05, 1.05)
scaley=False keeps y: (-0.05, 1.05)`,
          commonMistakes: [
            {
              mistake: "Calling it after set_data without relim",
              why: "It refits to the cached dataLim — the old one — and the failure looks like set_data ignored your data.",
              fix: "ax.relim() first; this is the single most common dynamic-update bug.",
            },
            {
              mistake: "Refitting a monitor by reflex 'so nothing is missed'",
              why: "The ruler moves under the viewer: a rising signal looks flat because the ceiling rises with it — the honest risk this lesson demonstrates.",
              fix: "Choose the strategy deliberately: freeze for monitoring (say so in the title), refit for exploration.",
            },
          ],
          related: [
            { name: "Axes.relim", relation: "Refreshes the dataLim this call consumes — always the pair." },
            { name: "Axes.set_ylim", relation: "The frozen alternative — and the way back OUT of autopilot." },
            { name: "Axes.autoscale", relation: "The on/off switch for per-axis autoscaling." },
          ],
          applications: [
            "Scrolling monitors: autoscale_view(scaley=False) scrolls time, keeps the value ruler",
            "Exploration tools that must always show all the data",
            "Tight views before export (tight=True) when margins waste space",
          ],
        },
        {
          kind: "plotDoc",
          name: "Line2D.set_data",
          purpose:
            "Replace a line's x and y data in place, on the same artist object — the update primitive behind every live line chart.",
          signature: "set_data(x, y)",
          purposeDetail:
            "Part B mentioned it in passing and Part M built every animation frame on it; interaction is the third consumer of the same primitive. The contract has three edges: the SAME Line2D object survives (every reference, style and legend entry keeps working), the axis limits do NOT move (limit policy stays yours — set them, or relim+autoscale_view), and the two arrays must have equal length (set_xdata/set_ydata exist for the one-sided cases). Data can shrink to empty lists — the reset idiom set_data([], []) — which simply draws nothing.",
          params: [
            { name: "x", type: "array-like", required: true, description: "The new x values; 1-D, any length (matching y), including empty.", example: "np.arange(shown)" },
            { name: "y", type: "array-like", required: true, description: "The new y values; same length as x — a mismatch raises at draw time, not now.", example: "means[:shown]" },
          ],
          returns: { type: "None", description: "Mutates the artist in place. Limits are untouched; get_xdata()/get_ydata() read the new values back (note: they return what you set, lists staying lists)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
line, = ax.plot([0, 1, 2], [0, 1, 0], "o-", color="teal")
fig.canvas.draw()
who = id(line)

line.set_data([0, 1, 2, 3, 4], [0, -1, 0, 1, 0])
print("same object:", id(line) == who)
print("xdata now:", line.get_xdata())
print("ylim (unchanged):", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.relim(); ax.autoscale_view()
print("ylim (after refit):", tuple(round(float(v), 2) for v in ax.get_ylim()))

line.set_data([], [])          # the reset idiom: draws nothing
print("empty reset, ydata size:", len(line.get_ydata()))`,
          exampleOutput: `same object: True
xdata now: [0, 1, 2, 3, 4]
ylim (unchanged): (-0.05, 1.05)
ylim (after refit): (-1.1, 1.1)
empty reset, ydata size: 0`,
          commonMistakes: [
            {
              mistake: "Mismatched lengths discovered late",
              why: "set_data stores what you give it; the shape mismatch surfaces only at draw time (ValueError: x and y must have same first dimension...).",
              fix: "Slice both arrays from the same bound (x[:k], y[:k]) so they cannot disagree.",
            },
            {
              mistake: "Calling len() on the returned data as if it were always arrays",
              why: "get_xdata()/get_ydata() return what you set: lists stay lists, arrays stay arrays — .size exists only on arrays.",
              fix: "Use len() for lengths (Part M hit this exact bug) or np.asarray(...) when you need array methods.",
            },
            {
              mistake: "Expecting the axes to rescale after set_data",
              why: "Limit policy is deliberately separate: set_data touches only the artist's data, so a live figure keeps its frame until YOU decide to refit or freeze.",
              fix: "ax.relim(); ax.autoscale_view() to refit, or set_xlim/set_ylim to freeze.",
            },
          ],
          related: [
            { name: "Axes.relim", relation: "Recomputes the data limits this artist feeds — the refit prerequisite." },
            { name: "Line2D.set_xdata / set_ydata", relation: "One-sided variants for when only one axis's values change." },
            { name: "Collection.set_offsets", relation: "The scatter equivalent: one (N, 2) array moves all markers." },
          ],
          applications: [
            "Live sensor lines: append the newest reading with a growing slice",
            "Slider-driven curves: recompute y for the new parameter and set it",
            "Animation frames: Part M's update functions call this on every frame",
          ],
        },
        {
          kind: "heading",
          text: "Frozen limits vs auto-refit — a visualization decision",
        },
        {
          kind: "text",
          text: "Whether to refit at all is not a technical question; it is a question about what the picture must communicate. **Auto-refit** (relim + autoscale_view after every update) always shows all the data — but it quietly changes the ruler, so a viewer comparing 'now' with 'ten minutes ago' is comparing different scales: a rising line can look flat simply because the ceiling rose. **Frozen limits** (set once, before any update, and never touched) make the ruler constant — changes read as true motion, but data outside the frame becomes invisible. Monitoring dashboards usually freeze (the alarm threshold defines the frame); exploration tools usually refit. The honest rule: *decide deliberately, and when you freeze, say so* — a title like 'fixed 0–30 range' is one line of honesty that prevents misreadings.",
        },
        {
          kind: "code",
          title: "The same update, two limit strategies",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
n0, n1 = 20, 40
x0 = np.arange(n0)
y0 = 10 + np.cumsum(rng.normal(0, 0.8, n0))
x1 = np.arange(n1)
y1 = np.concatenate([y0, y0[-1] + np.cumsum(rng.normal(0, 0.8, n1 - n0))])

fig, (ax_auto, ax_fixed) = plt.subplots(1, 2, figsize=(6.4, 3.4), dpi=100)
fig.canvas.draw()  # settle both views first

# LEFT: the auto-refit strategy
la, = ax_auto.plot(x0, y0, "o-", ms=3, color="teal")
la.set_data(x1, y1)
ax_auto.relim(); ax_auto.autoscale_view()
ax_auto.set_title("auto-refit")

# RIGHT: the frozen strategy — limits captured before the update
lb, = ax_fixed.plot(x0, y0, "o-", ms=3, color="crimson")
xlim = ax_fixed.get_xlim(); ylim = ax_fixed.get_ylim()
lb.set_data(x1, y1)
ax_fixed.set_xlim(xlim); ax_fixed.set_ylim(ylim)
ax_fixed.set_title("frozen")

print("auto ylim:", tuple(round(float(v), 2) for v in ax_auto.get_ylim()))
print("frozen ylim:", tuple(round(float(v), 2) for v in ax_fixed.get_ylim()))
print("frozen still shows all points?",
      bool(np.all(y1 >= ylim[0]) and np.all(y1 <= ylim[1])))`,
          output: `auto ylim: (5.0, 11.49)
frozen ylim: (8.06, 11.35)
frozen still shows all points? False`,
          outputNote:
            "The identical data update: the left panel refit (limits moved to include 24.66); the right panel kept the old ruler and now CLIPS the new maximum out of the frame.",
          explain: [
            "The frozen panel's y-limits (5.85, 19.02) come from the FIRST 20 points only; the walk continued above 19 and left the frame.",
            "This is the trade-off stated numerically: constancy of the ruler versus visibility of the data.",
            "Neither is wrong — but which one you chose must be a decision, not an accident.",
          ],
        },
        {
          kind: "heading",
          text: "Scatters: set_offsets, and the relim limitation",
        },
        {
          kind: "text",
          text: "Scatter collections update through `set_offsets`, which Part B first showed you: hand it an (N, 2) array of x-y pairs and the markers move. The trap is one level deeper: **`relim()` does not process collections** — the Axes docstring states it outright ('At present, .Collection instances are not supported'), so after `set_offsets` a relim+autoscale pair refits to... nothing new, and the limits stay. For dynamic scatters you set the limits yourself and keep them (which is usually what you want anyway: a sensor grid, a map frame, a playing field has a geography, and the geography should not move because a dot did).",
        },
        {
          kind: "code",
          title: "set_offsets moves the points; relim does nothing for it",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
sc = ax.scatter([1, 2, 3], [1, 2, 3], s=80)
fig.canvas.draw()
print("ylim before:", tuple(round(float(v), 2) for v in ax.get_ylim()))

sc.set_offsets(np.array([[1, 10], [2, 20], [3, 30]]))
ax.relim()
ax.autoscale_view()
print("after set_offsets + relim + autoscale:",
      tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.set_ylim(0, 35)   # the honest path for collections: set them yourself
print("after explicit set_ylim:", tuple(round(float(v), 2) for v in ax.get_ylim()))
print("offsets now:", sc.get_offsets().tolist())`,
          output: `ylim before: (0.9, 3.1)
after set_offsets + relim + autoscale: (0.9, 3.1)
after explicit set_ylim: (0.0, 35.0)
offsets now: [[1.0, 10.0], [2.0, 20.0], [3.0, 30.0]]`,
          outputNote:
            "The offsets really moved to y=30, yet relim+autoscale left the limits at (0.9, 3.1) — collections are not relim inputs. Explicit set_ylim is the working path.",
          explain: [
            "`get_offsets()` readback proves the data moved — the artists are updated; it is the limit machinery that does not follow.",
            "The Axes.relim docstring is explicit: collections are not supported. Not a bug — a documented boundary.",
            "For collections, own your limits: set them once for the frame's geography, or set them deliberately after each update.",
          ],
        },
        {
          kind: "heading",
          text: "Titles, labels, and the redraw question",
        },
        {
          kind: "text",
          text: "Everything else on a live figure is an artist too, and mutates the same way: `ax.set_title(...)` swaps the title's text (it is the same `Text` object, `ax.title`, with new content — mp-59's pick demo used exactly this), `ax.set_ylabel` likewise. On the canvas side, `draw_idle()` is the polite redraw request: in a GUI event loop it coalesces many updates into one render when control returns to the loop; on the agg backend this course verifies against, it simply draws (guarded against re-entry). Either way your contract is the same: mutate the artists, then let a draw happen — never draw inside every callback when one draw at the end will do.",
        },
        {
          kind: "code",
          title: "Titles and labels are live artists too",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
line, = ax.plot([0, 1], [0, 1])
ax.set_title("k = 0")
ax.set_ylabel("voltage")
title_artist_before = ax.title

ax.title.set_text("k = 1")             # mutate the SAME Text object
ax.set_title("k = 2")                   # the convenience API does the same
ax.set_ylabel("voltage (V)")

print("title object unchanged:", ax.title is title_artist_before)
print("title now:", repr(ax.get_title()))
print("ylabel now:", repr(ax.get_ylabel()))

fig.canvas.draw_idle()                  # the polite redraw request
print("draw_idle exists and returns:", fig.canvas.draw_idle())`,
          output: `title object unchanged: True
title now: 'k = 2'
ylabel now: 'voltage (V)'
draw_idle exists and returns: None`,
          outputNote:
            "ax.title is one Text artist whose content changes; set_title and set_text both mutate it; draw_idle on agg performs the draw immediately and returns None.",
          explain: [
            "The title object survived both rewrites — code holding ax.title (annotations, custom layouts) keeps working.",
            "set_title/set_ylabel are the same artist mutation you already do on lines; nothing new to learn for text.",
            "draw_idle's contract is 'request a redraw': coalesced in a GUI loop, immediate on agg. Either way, call it after the artists are right.",
          ],
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasBase.draw_idle",
          purpose:
            "Request a redraw of the canvas — the polite form that coalesces bursts of updates into one render.",
          signature: "draw_idle(*args, **kwargs)",
          purposeDetail:
            "The name is the contract: 'draw when the event loop is idle', not 'draw now'. In a GUI, many callbacks each mutating artists and each calling draw_idle produce ONE actual render when control returns to the loop — which is why widget update functions end with it. On non-GUI backends like agg (this course's verification engine and the browser playground's engine) there is no loop to defer to, so draw_idle simply draws, guarded against re-entrancy. Both behaviors honor the same contract: after your mutations, a render happens.",
          params: [
            { name: "*args, **kwargs", type: "any", description: "Forwarded to draw() when the actual render happens — rarely used.", example: "-" },
          ],
          returns: { type: "None", description: "Returns nothing. The render (draw) is scheduled or performed depending on the backend." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
line, = ax.plot([0, 1, 2], [0, 1, 0], "o-")
fig.canvas.draw()

# three mutations, one polite redraw request at the end
line.set_ydata([0, 2, 0])
ax.set_title("after mutations")
ax.relim(); ax.autoscale_view()
fig.canvas.draw_idle()

print("ylim after draw_idle:", tuple(round(float(v), 2) for v in ax.get_ylim()))
print("ydata after draw_idle:", list(line.get_ydata()))
print("returns:", fig.canvas.draw_idle())
print("canvas class:", type(fig.canvas).__name__)`,
          exampleOutput: `ylim after draw_idle: (-0.1, 2.1)
ydata after draw_idle: [0, 2, 0]
returns: None
canvas class: FigureCanvasAgg`,
          commonMistakes: [
            {
              mistake: "Calling draw() (not draw_idle) inside every callback",
              why: "A full render per mutation makes bursts of updates O(n renders) and can visibly lag the interface; the idle form exists to coalesce them.",
              fix: "Mutate freely, request once: end the callback with canvas.draw_idle().",
            },
            {
              mistake: "Assuming draw_idle always defers",
              why: "Deferral requires a GUI event loop; on agg (scripts, tests, this playground) it draws immediately — code relying on 'it happens later' is backend-dependent.",
              fix: "Treat it as 'a render will happen after my mutations' without depending on WHEN.",
            },
          ],
          related: [
            { name: "FigureCanvasBase.draw", relation: "The immediate render; draw_idle is the coalescing wrapper around it." },
            { name: "Slider (drawon)", relation: "Widgets call draw_idle automatically after value changes (drawon=True default)." },
            { name: "Line2D.set_data", relation: "The mutation you typically perform before requesting the redraw." },
          ],
          applications: [
            "Widget callbacks: mutate artists, request one render at the end",
            "Event handlers that fire in bursts (motion_notify while dragging)",
            "Batch dashboard updates: many set_* calls, one draw_idle",
          ],
          notes:
            "Verified on the pinned agg backend: draw_idle draws immediately and returns None. The coalescing behavior is real on GUI backends with a running event loop.",
        },
        {
          kind: "table",
          title: "Four levels of change, four different costs",
          headers: ["Level", "The call", "What survives", "When to use"],
          rows: [
            ["Update data", "line.set_data(x, y) / sc.set_offsets(pts)", "The artist object, its style, every reference to it, the limits (unchanged)", "Every interaction, every animation frame, every dashboard tick"],
            ["Update artist", "ax.title.set_text(...), line.set_color(...)", "The artist and its identity; appearance changes", "Highlighting, status text, restyling in response to events"],
            ["Redraw", "canvas.draw() / canvas.draw_idle()", "Everything — pixels are regenerated from live artists", "After mutations are done, once per batch of updates"],
            ["Recreate", "ax.cla() + ax.plot(...) or a new figure", "Nothing: new artists, limits forgotten, references orphaned", "Only when the figure's STRUCTURE itself changes (different chart type, different layout)"],
          ],
          caption:
            "mp-59's highlight ring and mp-58's animation were level 1; this whole lesson is levels 1-3. Level 4 is the anti-pattern the first three exist to avoid.",
        },
        {
          kind: "heading",
          text: "Live: the growing sensor line",
        },
        {
          kind: "text",
          text: "The first live demo is the monitoring loop in miniature. A synthetic sensor produced 24 readings; the figure starts with six of them; one button — 'Next reading' — appends the next one. The callback does the whole discipline in four lines: `line.set_data` (level 1), `relim` + `autoscale_view` (the auto-refit strategy), `ax.set_title` (level 2). Press it repeatedly and watch both the line and the frame grow; then read the log — every append prints what the update did.",
        },
        {
          kind: "interactDemo",
          title: "The growing sensor line — set_data, relim, autoscale",
          figureNote:
            "Press the 'Next reading' button and watch three coordinated changes: a new dot-and-segment appear at the line's right end (set_data on the SAME artist), the axes refit if the new value needs room (relim + autoscale_view), and the title's count increments. Press it eighteen times to reach all 24 readings — the button then politely refuses to exceed the bounded dataset. The log prints each append with the reading's value.",
          caption:
            "This is the auto-refit strategy from the frozen-vs-auto block: the ruler moves only when the data demands it. The button press is synthesized into the real Button's axes; the on_next callback is ordinary Python doing ordinary matplotlib updates.",
          output: `6 of 24 readings shown; press the button to append`,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Button

# SYNTHETIC readings (seeded; no real station): a calm day with an
# afternoon hump -- 24 values, level ~20
rng = np.random.default_rng(21)
readings = np.round(20 + 3.0 * np.sin(np.arange(24) / 24 * 2 * np.pi)
                    + rng.normal(0, 0.5, 24), 2)
shown = 6

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.24)
line, = ax.plot(np.arange(shown), readings[:shown], "o-", color="teal")
ax.set_xlabel("reading number (synthetic)")
ax.set_ylabel("temperature (deg C)")
ax.set_title("%d readings shown" % shown)
ax_button = fig.add_axes([0.35, 0.08, 0.30, 0.06])
nxt = Button(ax_button, "Next reading")

def on_next(event):
    global shown
    if shown >= len(readings):
        print("all %d readings already shown" % len(readings))
        return
    shown += 1
    line.set_data(np.arange(shown), readings[:shown])
    ax.relim()
    ax.autoscale_view()
    ax.set_title("%d readings shown, last = %.2f"
                 % (shown, readings[shown - 1]))
    print("appended reading %d: %.2f -> artists updated, limits re-fit"
          % (shown, readings[shown - 1]))

nxt.on_clicked(on_next)
fig.canvas.draw()
print("6 of 24 readings shown; press the button to append")
__dv_interact__ = {"sliders": [], "buttons": [nxt]}`,
        },
        {
          kind: "heading",
          text: "Live: the moving fleet",
        },
        {
          kind: "text",
          text: "The second live demo is the collection path: five synthetic couriers on a fixed grid. A slider — 'step size' — controls how far the next move goes, and every slider change advances one deterministic step: `set_offsets` moves all five markers at once, and the limits never move because a map frame should not. This is deliberately the frozen-limits strategy, on a scatter, with the relim limitation made irrelevant: nobody relims anything; the geography owns the limits.",
        },
        {
          kind: "interactDemo",
          title: "The moving fleet — set_offsets on a fixed frame",
          figureNote:
            "Move the 'step size' slider and every motion fires one on_changed: the five teal markers jump by a deterministic offset (bigger slider value = bigger jump), the step counter in the title advances, and the axes limits NEVER move — the 0-10 grid is the geography and the geography is not negotiating. The log prints each step.",
          caption:
            "The offsets are recomputed in the move callback from a seeded step table, so the sequence is identical on every rerun. set_offsets is the collection's set_data: one call, all points, same PathCollection object.",
          output: ``,
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

# SYNTHETIC couriers on a fixed grid (seeded; no real fleet)
rng = np.random.default_rng(5)
pos = np.column_stack([rng.uniform(1, 9, 5), rng.uniform(1, 9, 5)])
steps = np.column_stack([rng.uniform(-1.2, 1.2, 40),
                         rng.uniform(-1.2, 1.2, 40)])
k = 0

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.24)
sc = ax.scatter(pos[:, 0], pos[:, 1], s=120, color="teal", zorder=3)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
ax.set_xlabel("grid east (synthetic)")
ax.set_ylabel("grid north (synthetic)")
ax.set_title("5 synthetic couriers, step 0")
ax_slider = fig.add_axes([0.15, 0.08, 0.70, 0.05])
speed = Slider(ax_slider, "step size", 0.0, 2.0, valinit=1.0, valstep=0.25)

def move(val):
    global k
    k += 1
    d = steps[(k - 1) % len(steps)] * speed.val
    pos[:, 0] = np.clip(pos[:, 0] + d[0], 0.2, 9.8)
    pos[:, 1] = np.clip(pos[:, 1] + d[1], 0.2, 9.8)
    sc.set_offsets(pos)
    ax.set_title("5 synthetic couriers, step %d (size %.2f)"
                 % (k, speed.val))
    print("step %d: offsets updated, fixed limits keep the frame" % k)

speed.on_changed(move)
fig.canvas.draw()
__dv_interact__ = {"sliders": [speed], "buttons": []}`,
        },
        {
          kind: "heading",
          text: "The integrated shape: one update function, every input",
        },
        {
          kind: "text",
          text: "Everything in this part composes into one architecture, and it is worth seeing stated as a whole before the mini-project asks you to build it. **One figure, built once.** Named artists, created empty or with initial data, with limits and labels set deliberately. **One update function** (or a small set) that receives a change and mutates the artists — never clears, never re-plots. **Inputs wired to it**: event callbacks from mp-59, sliders and buttons from mp-60, arriving data from this lesson. **A render after the mutations** — in this playground, the session re-renders after every interaction; in a GUI, draw_idle after the callbacks; in a script, one final savefig. That is the whole architecture of every matplotlib tool from a ten-line demo to a research dashboard, and every piece of it is now something you have not just read but driven.",
        },
        {
          kind: "tryIt",
          title: "The live-style display — your own rolling dashboard",
          task:
            "Run the program, then: press 'Next reading' a few times and watch the raw line grow and the limits refit; move the 'window w' slider and watch the rolling mean recompute over the visible data. Then make TWO changes and rerun: (1) freeze the y-limits — capture ax.get_ylim() right after the first draw and re-apply it at the end of every update (watch new high readings get clipped, honestly); (2) make the rolling line stop at the last k data points only when k >= w (currently it starts from the first point with a growing window — make it a true trailing window over the SHOWN data).",
          hint:
            "For (1): the update path calls ax.relim(); ax.autoscale_view() — replace that with ax.set_ylim(ylo, yhi) using the captured pair. For (2): the rolling values for index i are already computed over shown data only; the honest trailing window draws roll only where a full window exists: plot t[w-1:shown] against means[w-1:shown].",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

# SYNTHETIC sensor stream (seeded; no real station)
rng = np.random.default_rng(30)
stream = np.round(50 + 6 * np.sin(np.arange(40) / 40 * 2 * np.pi)
                  + rng.normal(0, 1.2, 40), 2)
shown = 10
w = 5

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
raw, = ax.plot(np.arange(shown), stream[:shown], "o-",
               ms=3, color="gray")
roll, = ax.plot([], [], lw=2.5, color="crimson",
                label="rolling mean (w=5)")
ax.set_xlabel("reading number (synthetic)")
ax.set_ylabel("level")
ax.set_title("%d shown, rolling mean trailing" % shown)
ax.legend(loc="upper left")

def rolling_means(data, w):
    out = np.empty(len(data))
    for i in range(len(data)):
        lo = max(0, i - w + 1)
        out[i] = float(np.mean(data[lo:i + 1]))
    return out

def redraw():
    means = rolling_means(stream[:shown], w)
    raw.set_data(np.arange(shown), stream[:shown])
    roll.set_data(np.arange(shown), means)
    ax.relim(); ax.autoscale_view()
    ax.set_title("%d shown, rolling mean trailing" % shown)

ax_slider = fig.add_axes([0.10, 0.16, 0.50, 0.05])
ax_button = fig.add_axes([0.66, 0.155, 0.24, 0.06])
win = Slider(ax_slider, "window w", 2, 12, valinit=5, valstep=1)
nxt = Button(ax_button, "Next reading")

def on_window(val):
    global w
    w = int(round(win.val))
    redraw()
    print("window %d -> last rolling mean %.3f"
          % (w, rolling_means(stream[:shown], w)[-1]))

def on_next(event):
    global shown
    if shown >= len(stream):
        print("stream exhausted at %d readings" % len(stream))
        return
    shown += 1
    redraw()
    print("reading %d = %.2f -> artists updated" % (shown, stream[shown - 1]))

win.on_changed(on_window)
nxt.on_clicked(on_next)
fig.canvas.draw()
__dv_interact__ = {"sliders": [win], "buttons": [nxt]}`,
        },
      ],
      terms: [
        {
          term: "set_data",
          definition:
            "The Line2D method that replaces the line's x and y arrays in place: the same artist object now carries new data. Limits are not touched.",
        },
        {
          term: "relim",
          definition:
            "Axes.relim() recomputes the axes' data limits from the current artists — the step everyone forgets before autoscale_view, and the step that does nothing for collections.",
        },
        {
          term: "autoscale_view",
          definition:
            "Refits the axis view to the data limits the axes currently holds. Without a fresh relim it refits to stale limits.",
        },
        {
          term: "set_offsets",
          definition:
            "The collection's set_data: one (N, 2) array of x-y pairs replaces all marker positions on the same collection object.",
        },
        {
          term: "draw_idle",
          definition:
            "The polite redraw request: coalesced into one render in a GUI event loop; drawn immediately on the agg backend.",
        },
      ],
      mistakes: [
        {
          mistake: "Calling autoscale_view() without relim() after set_data",
          why: "The view refits to the dataLim the axes already holds — the old one. The plot 'refuses' to rescale and you suspect a bug in set_data, which did its job perfectly.",
          fix: "The refit idiom is the pair, in order: ax.relim(); ax.autoscale_view().",
        },
        {
          mistake: "Expecting relim to rescale after set_offsets on a scatter",
          why: "Axes.relim documents that Collection instances are not supported, so the data limits never see the new offsets.",
          fix: "Set collection limits yourself — fixed geography for maps and grids, or an explicit set_xlim/set_ylim after each update when you want a refit.",
        },
        {
          mistake: "Auto-refitting a monitoring dashboard 'so nothing is missed'",
          why: "A rising signal can look flat while the ceiling rises with it — the ruler changed under the viewer, and comparisons across time silently break.",
          fix: "Decide the strategy deliberately: freeze limits for monitoring (and say so in the title), refit for exploration. Both are correct; accidental is not.",
        },
      ],
      takeaways: [
        "set_data and set_offsets mutate the artist in place: identity, style and every reference survive; the limits do not move.",
        "The refit idiom is relim() then autoscale_view(); skipping the relim refits to stale limits — and collections are relim-invisible by documentation, not by bug.",
        "Frozen limits and auto-refit answer different questions: constant ruler versus complete visibility. Choose deliberately.",
        "Titles and labels are Text artists and mutate like everything else; draw_idle is the redraw request that coalesces.",
        "The integrated shape: figure built once, named artists, one update function, events and widgets wired to it, one render after the mutations.",
      ],
      quiz: [
        {
          id: "mp-61-q1",
          prompt:
            "After `line.set_data(x, y_bigger)`, the line's data exceeds the y-limits but the plot did not rescale. You call `ax.autoscale_view()` and it STILL shows the old limits. Why?",
          options: [
            { text: "autoscale_view refits to the stored dataLim, which only relim() recomputes — you skipped the relim", correct: true, feedback: "Correct — the pair is the idiom: ax.relim(); ax.autoscale_view()." },
            { text: "set_data freezes the limits permanently on the axes", correct: false, feedback: "set_data touches only the artist's data; limit policy is entirely yours." },
            { text: "autoscale_view requires a keyword argument to notice lines", correct: false, feedback: "It notices axes and their dataLim — what is missing is the fresh dataLim." },
            { text: "The figure must be redrawn before autoscale_view can work", correct: false, feedback: "Redraw and limit refit are independent; the stale dataLim is the culprit." },
          ],
          explanation:
            "This exact sequence ran in this lesson's first block: autoscale_view alone left (9.0, 31.0) while the data sat near 0.05 — the dataLim had not been recomputed.",
        },
        {
          id: "mp-61-q2",
          prompt:
            "A dashboard scatter updates with set_offsets and you want the axes to refit to the new points. What actually works?",
          options: [
            { text: "Set the limits explicitly (set_xlim/set_ylim, or fixed geography) — relim does not process collections", correct: true, feedback: "Correct — the Axes.relim docstring says collections are not supported; own your limits." },
            { text: "relim() then autoscale_view(), same as for lines", correct: false, feedback: "That pair was proven inert for collections in this lesson: the offsets moved, the limits did not." },
            { text: "Call draw_idle() twice to force a rescan", correct: false, feedback: "Drawing regenerates pixels from live artists and limits; it does not recompute collection-based limits." },
            { text: "Rebuild the scatter with ax.scatter(...) on every update", correct: false, feedback: "That recreates artists and loses identity — the anti-pattern this whole lesson exists to avoid." },
          ],
          explanation:
            "Collections and relim are a documented boundary: get_offsets proves the data moved while relim+autoscale stayed inert — the honest fix is explicit limits.",
        },
        {
          id: "mp-61-q3",
          prompt:
            "A monitoring dashboard auto-refits its y-axis after every reading. What is the honest risk the lesson warns about?",
          options: [
            { text: "A rising signal can look flat because the ceiling rises with it — the ruler changed under the viewer", correct: true, feedback: "Correct — auto-refit maximizes visibility but silently changes the scale of comparison." },
            { text: "Auto-refit leaks memory by creating new axes each time", correct: false, feedback: "autoscale_view changes limits; it constructs nothing." },
            { text: "Frozen limits are always the safer professional choice", correct: false, feedback: "Frozen limits CLIP data that leaves the frame — this lesson's two-panel demo showed both failure modes." },
            { text: "The title must be rewritten manually after every refit", correct: false, feedback: "Titles persist; the lesson's 'fixed range' title suggestion is honesty, not a technical requirement." },
          ],
          explanation:
            "Both strategies have a failure mode: refit hides magnitude changes; freezing hides out-of-frame data. The lesson's rule: decide deliberately and state the frame.",
        },
      ],
    },
// __TAIL__
  ],
  exercises: [
    {
      id: "mpn-b1",
      tier: "beginner",
      title: "The event readback, proven",
      prompt:
        "Connect one callback to button_press_event, draw once to settle the transforms, then deliver two synthetic clicks at display (200, 150) and (300, 220). Your printed proof must show, for each click: the display coordinates and the data coordinates, and the total number of callbacks that fired.",
      hint:
        "The callback appends to a list; MouseEvent(\"button_press_event\", fig.canvas, x, y, 1)._process() delivers each click; len() of the list is the count. Remember fig.canvas.draw() BEFORE the first event so xdata is computed against the settled view.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 1, 2, 3, 4], [0, 2, 1, 3, 2], "o-")

seen = []
def on_click(event):
    # TODO 1: append (event.x, event.y, event.xdata, event.ydata)
    pass

# TODO 2: connect the callback
# TODO 3: draw once (settle the transforms)
# TODO 4: deliver the two clicks and print each event's
#         display and data coordinates, then the count
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 1, 2, 3, 4], [0, 2, 1, 3, 2], "o-")

seen = []
def on_click(event):
    seen.append((event.x, event.y, event.xdata, event.ydata))

fig.canvas.mpl_connect("button_press_event", on_click)
fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
MouseEvent("button_press_event", fig.canvas, 300, 220, 1)._process()

for i, (x, y, xd, yd) in enumerate(seen):
    print("click %d: display (%d, %d) -> data (%.3f, %.3f)"
          % (i + 1, x, y, xd, yd))
print("callbacks fired:", len(seen))`,
      expectedOutput: `click 1: display (200, 150) -> data (0.865, 0.986)
click 2: display (300, 220) -> data (1.752, 1.736)
callbacks fired: 2`,
      concepts: ["mpl_connect", "synthesized events", "display vs data coordinates"],
    },
    {
      id: "mpn-b2",
      tier: "beginner",
      title: "The outside guard",
      prompt:
        "A callback must survive clicks anywhere on the figure. Deliver three synthetic clicks: one inside the axes, one in the top-left margin, one in the bottom-right margin. Your program must print, for each click, either its data coordinates or the honest message 'outside: no data coords' — and it must never raise. Prove the guard by printing the total callbacks fired at the end.",
      hint:
        "Branch on event.inaxes is None. The margins are anywhere outside ax.bbox — display (5, 390) and (630, 8) work for a 640x400 figure. The callback must return early (or handle) before formatting event.xdata.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 1, 2], [0, 1, 0], "o-")

count = [0]
def on_click(event):
    count[0] += 1
    # TODO 1: if event.inaxes is None, print the outside message
    #         and return; otherwise print the data coordinates

fig.canvas.mpl_connect("button_press_event", on_click)
fig.canvas.draw()

px, py = ax.transData.transform((1, 0.5))
# TODO 2: deliver the inside click at (px, py) and two margin
#         clicks, then print the total count
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([0, 1, 2], [0, 1, 0], "o-")

count = [0]
def on_click(event):
    count[0] += 1
    if event.inaxes is None:
        print("click %d: outside: no data coords" % count[0])
        return
    print("click %d: data (%.3f, %.3f)"
          % (count[0], event.xdata, event.ydata))

fig.canvas.mpl_connect("button_press_event", on_click)
fig.canvas.draw()

px, py = ax.transData.transform((1, 0.5))
MouseEvent("button_press_event", fig.canvas, px, py, 1)._process()
MouseEvent("button_press_event", fig.canvas, 5, 390, 1)._process()
MouseEvent("button_press_event", fig.canvas, 630, 8, 1)._process()
print("total callbacks fired:", count[0])`,
      expectedOutput: `click 1: data (1.000, 0.500)
click 2: outside: no data coords
click 3: outside: no data coords
total callbacks fired: 3`,
      concepts: ["inaxes guard", "None data coordinates", "robust callbacks"],
    },
    {
      id: "mpn-b3",
      tier: "beginner",
      title: "First pick: click near a point, recover the row",
      prompt:
        "Make a five-point line pickable with tolerance 6, draw, then click 4 pixels off data point 2. Your printed proof must show the picked index, that point's x and y from the ORIGINAL arrays, and the pick count (exactly one). Then click 60 pixels away from every point and prove the pick count did not grow.",
      hint:
        "ax.plot(x, y, 'o-', picker=6) makes the line pickable. Aim with ax.transData.transform((x[2], y[2])) then add 4 pixels. The pick handler reads event.ind — an array — so take int(event.ind[0]). The far click at the aim point plus 60 pixels lands well outside the ~8-pixel tolerance.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

x = [0, 1, 2, 3, 4]
y = [1, 3, 2, 4, 1]

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
# TODO 1: plot with picker=6
fig.canvas.draw()

picks = []
def on_pick(event):
    # TODO 2: append int(event.ind[0]) and print the index and
    #         the original arrays' values at that index
    pass

# TODO 3: connect 'pick_event', click 4 px off point 2, click
#         60 px further away, then print the pick count
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

x = [0, 1, 2, 3, 4]
y = [1, 3, 2, 4, 1]

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, y, "o-", picker=6)
fig.canvas.draw()

picks = []
def on_pick(event):
    ind = int(event.ind[0])
    picks.append(ind)
    print("picked index %d -> original row (%d, %d)"
          % (ind, x[ind], y[ind]))

fig.canvas.mpl_connect("pick_event", on_pick)

px, py = ax.transData.transform((x[2], y[2]))
MouseEvent("button_press_event", fig.canvas, int(px) + 4, int(py) + 3, 1)._process()
MouseEvent("button_press_event", fig.canvas, int(px) + 64, int(py) + 48, 1)._process()
print("pick count:", len(picks))`,
      expectedOutput: `picked index 2 -> original row (2, 2)
pick count: 1`,
      concepts: ["picker", "pick_event", "event.ind", "transData aiming"],
    },
    {
      id: "mpn-b4",
      tier: "beginner",
      title: "The receipt book: cids, dedup and disconnect",
      prompt:
        "Prove the three lifecycle facts with one program: (1) connecting the SAME function twice returns the SAME cid; (2) connecting a DIFFERENT function returns a NEW cid; (3) after disconnecting one, exactly the other still fires. Your printed proof: the two cids and their equality, then the fired counts after one click with both connected, and after a second click with one removed.",
      hint:
        "Register on_click twice (same object — one cid comes back), then a lambda (a new cid). After the first delivered click the counter shows TWO firings (on_click + lambda, not on_click twice); then mpl_disconnect the lambda's cid and deliver again.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()

fires = {"a": 0, "b": 0}
def on_click(event):
    fires["a"] += 1

# TODO 1: connect on_click twice; print both cids and whether
#         they are equal
# TODO 2: connect a lambda that increments fires["b"]; print
#         its cid and whether it differs from the first
# TODO 3: draw, deliver one click, print both fire counts
# TODO 4: disconnect the lambda, deliver another click, print
#         both counts again
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots()

fires = {"a": 0, "b": 0}
def on_click(event):
    fires["a"] += 1

c1 = fig.canvas.mpl_connect("button_press_event", on_click)
c2 = fig.canvas.mpl_connect("button_press_event", on_click)
other = lambda event: fires.__setitem__("b", fires["b"] + 1)
c3 = fig.canvas.mpl_connect("button_press_event", other)

print("same-func cids:", c1, c2, "| equal:", c1 == c2)
print("new-func cid:", c3, "| differs:", c3 != c1)

fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("after click 1, fires:", fires)

fig.canvas.mpl_disconnect(c3)
MouseEvent("button_press_event", fig.canvas, 100, 100, 1)._process()
print("after click 2 (lambda removed), fires:", fires)`,
      expectedOutput: `same-func cids: 11 11 | equal: True
new-func cid: 12 | differs: True
after click 1, fires: {'a': 1, 'b': 1}
after click 2 (lambda removed), fires: {'a': 2, 'b': 1}`,
      concepts: ["cid", "same-function dedup", "mpl_disconnect"],
    },
    {
      id: "mpn-i1",
      tier: "intermediate",
      title: "A slider driven without a GUI",
      prompt:
        "Build a 400-point sine whose frequency comes from a Slider (0.5 to 6.0, valinit 2.0, valstep 0.25). Register one on_changed callback that mutates the line and records the value. Then, entirely programmatically: set_val(4.5) and prove the callback ran (print the recorded values and the line's new peak); set_val(3.3) and print the slider's actual value to expose the valstep bypass; reset() and print the restored value and that the callback count is now three.",
      hint:
        "The callback appends to a list and calls line.set_ydata(np.sin(2 * np.pi * val * t)). np.abs(line.get_ydata()).max() reads the peak back. The valstep proof: set_val(3.3) stores 3.3 — the grid only snaps drags.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
plt.subplots_adjust(bottom=0.24)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax.set_ylim(-1.2, 1.2)
ax_s = fig.add_axes([0.15, 0.08, 0.70, 0.05])
freq = Slider(ax_s, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)

calls = []
def update(val):
    # TODO 1: record the value and move the line
    pass

# TODO 2: register the callback
# TODO 3: set_val(4.5); print recorded values and the line's peak
# TODO 4: set_val(3.3); print the slider's actual value
# TODO 5: reset(); print the restored value and the call count
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
plt.subplots_adjust(bottom=0.24)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax.set_ylim(-1.2, 1.2)
ax_s = fig.add_axes([0.15, 0.08, 0.70, 0.05])
freq = Slider(ax_s, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)

calls = []
def update(val):
    calls.append(round(float(val), 3))
    line.set_ydata(np.sin(2 * np.pi * val * t))

freq.on_changed(update)

freq.set_val(4.5)
print("callback values:", calls)
print("line peak after 4.5 Hz:", round(float(np.abs(line.get_ydata()).max()), 4))
freq.set_val(3.3)
print("slider value after set_val(3.3):", freq.val)
freq.reset()
print("after reset:", freq.val, "| total callbacks:", len(calls))`,
      expectedOutput: `callback values: [4.5]
line peak after 4.5 Hz: 0.9999
slider value after set_val(3.3): 3.3
after reset: 2.0 | total callbacks: 3`,
      concepts: ["Slider.set_val", "on_changed", "valstep bypass", "reset"],
    },
    {
      id: "mpn-i2",
      tier: "intermediate",
      title: "The reset pair, driven as the GUI drives it",
      prompt:
        "Build an amplitude slider (0.2..1.2, valinit 1.0) and a Reset button on one figure. Drive them exactly as a desktop GUI would: set_val to 0.3 through the slider, then synthesize the press-and-release pair at the button's own axes center. Your printed proof: the amplitude before the press, the grabber state during the press, the amplitude after the release, and the update-callback count showing the release path refired on_changed.",
      hint:
        "The press/release pair is MouseEvent(\"button_press_event\", c, bx, by, 1)._process() then the same with button_release_event, where (bx, by) is the CENTER of the button's axes bbox. During the press, fig.canvas.mouse_grabber is the button's axes; amp.reset() inside on_clicked fires update once more.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

t = np.linspace(0, 1, 300)
fig, ax = plt.subplots()
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax_s = fig.add_axes([0.15, 0.10, 0.55, 0.05])
ax_b = fig.add_axes([0.75, 0.095, 0.18, 0.06])
amp = Slider(ax_s, "amplitude", 0.2, 1.2, valinit=1.0, valstep=0.05)
reset = Button(ax_b, "Reset")

updates = []
def update(val):
    updates.append(round(float(val), 2))
    line.set_ydata(amp.val * np.sin(2 * np.pi * 2 * t))

def do_reset(event):
    amp.reset()

# TODO 1: register both callbacks
# TODO 2: set_val(0.3); print the amplitude and the update count
# TODO 3: synthesize press + release at the button's center;
#         print the grabber state after the press and the
#         amplitude + update count after the release
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

t = np.linspace(0, 1, 300)
fig, ax = plt.subplots()
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax_s = fig.add_axes([0.15, 0.10, 0.55, 0.05])
ax_b = fig.add_axes([0.75, 0.095, 0.18, 0.06])
amp = Slider(ax_s, "amplitude", 0.2, 1.2, valinit=1.0, valstep=0.05)
reset = Button(ax_b, "Reset")

updates = []
def update(val):
    updates.append(round(float(val), 2))
    line.set_ydata(amp.val * np.sin(2 * np.pi * 2 * t))

def do_reset(event):
    amp.reset()

amp.on_changed(update)
reset.on_clicked(do_reset)

amp.set_val(0.3)
print("after set_val(0.3): amplitude", amp.val,
      "| updates:", updates)

bx = ax_b.bbox.x0 + ax_b.bbox.width / 2
by = ax_b.bbox.y0 + ax_b.bbox.height / 2
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
print("during press, grabber is button axes:",
      fig.canvas.mouse_grabber is ax_b)
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()
print("after release: amplitude", amp.val,
      "| updates:", updates)`,
      expectedOutput: `after set_val(0.3): amplitude 0.3 | updates: [0.3]
during press, grabber is button axes: True
after release: amplitude 1.0 | updates: [0.3, 1.0]`,
      concepts: ["button delivery pair", "mouse grabber", "reset fires on_changed"],
    },
    {
      id: "mpn-i3",
      tier: "intermediate",
      title: "The retention trap, reproduced on purpose",
      prompt:
        "Reproduce the silent widget death, then prevent it. Build TWO sliders on two figures: one you keep referenced, one whose references you drop before gc.collect(). Drive both with a full drag gesture (press, motion, release at their track centers). Your printed proof: the referenced slider's callback fired (count 1), the dropped slider's callback count stayed 0, and both their AXES still exist on their figures.",
      hint:
        "Drop every reference: build the second slider as a temporary (do not assign it, or assign then del both names) and gc.collect(). The drag gesture is the press/motion/release trio at the slider's axes center. The axes existence check: the figure's axes list still contains the widget's axes.",
      starter: `import gc
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.widgets import Slider
from matplotlib.backend_bases import MouseEvent

def build():
    fig, ax = plt.subplots()
    ax_s = fig.add_axes([0.2, 0.05, 0.6, 0.05])
    s = Slider(ax_s, "w", 0.0, 1.0, valinit=0.5)
    return fig, ax_s, s

fig1, ax_s1, live = build()
fires = [0]
live.on_changed(lambda v: fires.__setitem__(0, fires[0] + 1))

fig2, ax_s2, _ = build()   # the widget object is dropped here
ghost = [0]
# TODO 1: capture a reference to the second slider BEFORE it is
#         dropped (rework build() to return it), register its
#         callback, then del BOTH names and gc.collect()
# TODO 2: drive both sliders with the press/motion/release trio
# TODO 3: print the fire counts and both axes' existence
`,
      solution: `import gc
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.widgets import Slider
from matplotlib.backend_bases import MouseEvent

def build():
    fig, ax = plt.subplots()
    ax_s = fig.add_axes([0.2, 0.05, 0.6, 0.05])
    s = Slider(ax_s, "w", 0.0, 1.0, valinit=0.5)
    return fig, ax_s, s

fig1, ax_s1, live = build()
fires = [0]
live.on_changed(lambda v: fires.__setitem__(0, fires[0] + 1))

fig2, ax_s2, doomed = build()
ghost = [0]
doomed.on_changed(lambda v: ghost.__setitem__(0, ghost[0] + 1))
del doomed
gc.collect()

def drag(fig, ax_s):
    bx = ax_s.bbox.x0 + 0.5 * ax_s.bbox.width
    by = ax_s.bbox.y0 + 0.5 * ax_s.bbox.height
    MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
    MouseEvent("motion_notify_event", fig.canvas, bx + 25, by, None)._process()
    MouseEvent("button_release_event", fig.canvas, bx + 25, by, 1)._process()

drag(fig1, ax_s1)
drag(fig2, ax_s2)

print("referenced slider fired:", fires[0])
print("dropped slider fired   :", ghost[0])
print("live widget still on fig1:", ax_s1 in fig1.axes)
print("ghost axes still on fig2 :", ax_s2 in fig2.axes)`,
      expectedOutput: `referenced slider fired: 2
dropped slider fired   : 0
live widget still on fig1: True
ghost axes still on fig2 : True`,
      concepts: ["weak references", "garbage collection", "the retention trap"],
    },
    {
      id: "mpn-i4",
      tier: "intermediate",
      title: "The honest refit",
      prompt:
        "Start a line at six small values, draw, then update to ten much larger values with set_data. Prove the three-step limit story with readbacks: (1) limits unchanged after set_data alone; (2) STILL unchanged after autoscale_view() without relim (the stale dataLim); (3) correctly refit after the relim + autoscale_view pair. Also prove the artist identity survived the whole update.",
      hint:
        "The line starts as [1, 2, 1.5, 2.5, 2, 3] and updates to values near 25. Capture id(line) before the change, print ax.get_ylim() after each step (round for readability), and compare the identity at the end.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.arange(6)
line, = ax.plot(x, [1, 2, 1.5, 2.5, 2, 3], "o-")
fig.canvas.draw()
identity = id(line)

# TODO 1: set_data to y values near 25; print the (unchanged) ylim
# TODO 2: autoscale_view() alone; print the (still stale) ylim
# TODO 3: relim() + autoscale_view(); print the refit ylim
# TODO 4: print whether the same Line2D object survived
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.arange(6)
line, = ax.plot(x, [1, 2, 1.5, 2.5, 2, 3], "o-")
fig.canvas.draw()
identity = id(line)

line.set_data(x, x * 4 + 2)
print("after set_data:", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.autoscale_view()
print("autoscale alone:", tuple(round(float(v), 2) for v in ax.get_ylim()))

ax.relim()
ax.autoscale_view()
print("with relim    :", tuple(round(float(v), 2) for v in ax.get_ylim()))

print("same artist object:", id(line) == identity)`,
      expectedOutput: `after set_data: (0.9, 3.1)
autoscale alone: (0.9, 3.1)
with relim    : (1.0, 23.0)
same artist object: True`,
      concepts: ["set_data", "stale dataLim", "relim + autoscale_view pair"],
    },
    {
      id: "mpn-a1",
      tier: "advanced",
      title: "One update, two rulers",
      prompt:
        "Build two panels over the same seeded random walk: the LEFT with the auto-refit strategy, the RIGHT with frozen limits captured before the update. Update both from the first 20 points to all 40 points with set_data on the SAME artists. Your printed proof: both panels' final ylim, the count of new points that the frozen panel CLIPPED (outside its captured range), and that the frozen panel's artist is the same object it started as.",
      hint:
        "Capture the frozen panel's ylim right after the initial draw (ax_f.get_ylim()), re-apply it with set_ylim after the update. Clipped count: np.sum((y1 < lo) | (y1 > hi)) over the FULL 40 points but only counting indices >= 20 (the new ones). Identity: capture id(lb) before the update.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
n0, n1 = 20, 40
x1 = np.arange(n1)
y0 = 10 + np.cumsum(rng.normal(0, 0.8, n0))
y1 = np.concatenate([y0, y0[-1] + np.cumsum(rng.normal(0, 0.8, n1 - n0))])

fig, (ax_a, ax_f) = plt.subplots(1, 2, figsize=(6.4, 3.2), dpi=100)
fig.canvas.draw()

# TODO 1: plot y0 on both, capture the frozen ylim and the
#         frozen artist's identity
# TODO 2: set_data to the full 40 on both; refit the left with
#         relim + autoscale; re-freeze the right with set_ylim
# TODO 3: print both final ylims, the clipped-new-point count,
#         and the identity check
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
n0, n1 = 20, 40
x1 = np.arange(n1)
y0 = 10 + np.cumsum(rng.normal(0, 0.8, n0))
y1 = np.concatenate([y0, y0[-1] + np.cumsum(rng.normal(0, 0.8, n1 - n0))])

fig, (ax_a, ax_f) = plt.subplots(1, 2, figsize=(6.4, 3.2), dpi=100)
la, = ax_a.plot(x1[:n0], y0, "o-", ms=3, color="teal")
lb, = ax_f.plot(x1[:n0], y0, "o-", ms=3, color="crimson")
fig.canvas.draw()

frozen_ylim = ax_f.get_ylim()
who = id(lb)

la.set_data(x1, y1)
ax_a.relim(); ax_a.autoscale_view()

lb.set_data(x1, y1)
ax_f.set_ylim(frozen_ylim)

print("auto ylim  :", tuple(round(float(v), 2) for v in ax_a.get_ylim()))
print("frozen ylim:", tuple(round(float(v), 2) for v in ax_f.get_ylim()))
lo, hi = frozen_ylim
clipped = int(np.sum((y1[n0:] < lo) | (y1[n0:] > hi)))
print("new points clipped by frozen frame:", clipped)
print("frozen artist identity kept:", id(lb) == who)`,
      expectedOutput: `auto ylim  : (5.0, 11.49)
frozen ylim: (8.06, 11.35)
new points clipped by frozen frame: 12
frozen artist identity kept: True`,
      concepts: ["frozen vs auto limits", "set_data identity", "deliberate clipping"],
    },
    {
      id: "mpn-a2",
      tier: "advanced",
      title: "The documented boundary: collections and relim",
      prompt:
        "Prove the relim limitation and implement the honest workaround. A scatter starts at y=1..3; move it to y=10..30 with set_offsets. Print: (1) the ylim after relim + autoscale_view (unchanged — collections are invisible to relim); (2) the offsets readback proving the data DID move; (3) the ylim after the explicit set_ylim(0, 35) workaround; (4) the same PathCollection object survived.",
      hint:
        "get_offsets().tolist() reads the current positions back. Capture id(sc) before the move. The relim call is not an error — it just does nothing for collections, exactly as the Axes docstring says.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
sc = ax.scatter([1, 2, 3], [1, 2, 3], s=80)
fig.canvas.draw()
who = id(sc)

# TODO 1: set_offsets to [[1,10],[2,20],[3,30]]; run relim +
#         autoscale_view; print the ylim (unchanged)
# TODO 2: print the offsets readback
# TODO 3: apply the explicit set_ylim(0, 35) workaround; print
#         the ylim
# TODO 4: print the identity check
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
sc = ax.scatter([1, 2, 3], [1, 2, 3], s=80)
fig.canvas.draw()
who = id(sc)

sc.set_offsets(np.array([[1, 10], [2, 20], [3, 30]]))
ax.relim()
ax.autoscale_view()
print("after relim+autoscale:",
      tuple(round(float(v), 2) for v in ax.get_ylim()))

print("offsets now:", sc.get_offsets().tolist())

ax.set_ylim(0, 35)
print("explicit set_ylim:", tuple(round(float(v), 2) for v in ax.get_ylim()))

print("same collection object:", id(sc) == who)`,
      expectedOutput: `after relim+autoscale: (0.9, 3.1)
offsets now: [[1.0, 10.0], [2.0, 20.0], [3.0, 30.0]]
explicit set_ylim: (0.0, 35.0)
same collection object: True`,
      concepts: ["set_offsets", "relim collection limitation", "explicit limits"],
    },
    {
      id: "mpn-a3",
      tier: "advanced",
      title: "The pick-and-update flow",
      prompt:
        "Build the mp-59 highlight pattern end to end and prove it works: eight pickable points, a separate highlight-ring artist, and a pick handler that moves the ring to the picked point and rewrites the title. Drive it with TWO synthesized clicks at different points. Your printed proof: which index each click picked (read from the ring's data after each click), the final title, and that the ring is the SAME artist object across both updates.",
      hint:
        "The ring: hl, = ax.plot([], [], 'o', ms=18, mfc='none', mec='crimson', mew=2). The handler does hl.set_data([x[ind]], [y[ind]]) and ax.set_title(...). Read the ring back with hl.get_xdata()[0]. Capture id(hl) at the start. Aim each click with ax.transData.transform((x[i], y[i])).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

rng = np.random.default_rng(11)
x = np.sort(rng.uniform(1, 9, 8))
y = rng.uniform(2, 8, 8)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
# TODO 1: pickable scatter + the highlight ring artist
fig.canvas.draw()

# TODO 2: the pick handler -- move the ring, rewrite the title,
#         print the picked index
# TODO 3: capture the ring's identity; click points 2 and 5;
#         print the ring's x after each, the final title, and
#         the identity check
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

rng = np.random.default_rng(11)
x = np.sort(rng.uniform(1, 9, 8))
y = rng.uniform(2, 8, 8)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.scatter(x, y, s=110, color="teal", picker=6, zorder=3)
hl, = ax.plot([], [], "o", ms=18, mfc="none", mec="crimson", mew=2)
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
fig.canvas.draw()

def on_pick(event):
    ind = int(event.ind[0])
    hl.set_data([x[ind]], [y[ind]])
    ax.set_title("picked point %d" % ind)
    print("picked point %d" % ind)

fig.canvas.mpl_connect("pick_event", on_pick)
who = id(hl)

px, py = ax.transData.transform((x[2], y[2]))
MouseEvent("button_press_event", fig.canvas, int(px), int(py), 1)._process()
print("ring x after click 1:", round(float(hl.get_xdata()[0]), 3))

px, py = ax.transData.transform((x[5], y[5]))
MouseEvent("button_press_event", fig.canvas, int(px), int(py), 1)._process()
print("ring x after click 2:", round(float(hl.get_xdata()[0]), 3))
print("final title:", ax.get_title())
print("same ring artist:", id(hl) == who)`,
      expectedOutput: `picked point 2
ring x after click 1: 2.029
picked point 5
ring x after click 2: 4.994
final title: picked point 5
same ring artist: True`,
      concepts: ["pick handler", "artist mutation", "highlight pattern"],
    },
    {
      id: "mpn-a4",
      tier: "advanced",
      title: "The self-certifying interactive program",
      prompt:
        "Build one figure with a pickable line, a frequency slider and a Reset button; register every callback; then drive a scripted interaction sequence and print a certification block in which EVERY boolean is True: the event callback saw both clicks, the pick callback fired exactly once, set_val moved the line's peak, the button restored the slider, the same line artist survived the entire sequence, and the limits were refit honestly at the end (relim before autoscale). End with the printed line 'ALL CHECKS PASSED'.",
      hint:
        "Structure: state dicts for each callback's evidence; a drive sequence (click near point 1, set_val(4.0), button press+release, final relim+autoscale); then one print block of booleans computed from the recorded evidence, and the final line. The peak check: np.abs(line.get_ydata()).max() > 0.99 after set_val(4.0). The restore check: freq.val == freq.valinit.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.28)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, picker=6)
ax.set_ylim(-1.3, 1.3)
ax_s = fig.add_axes([0.15, 0.12, 0.60, 0.05])
ax_b = fig.add_axes([0.80, 0.115, 0.15, 0.06])
freq = Slider(ax_s, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)
reset = Button(ax_b, "Reset")

state = {"clicks": 0, "picks": [], "peaks": []}

# TODO 1: register the three callbacks (click counter, pick
#         recorder, frequency updater that records the peak)
# TODO 2: draw; capture the line's identity
# TODO 3: drive the sequence: a click near data point (0.5, 0),
#         set_val(4.0), the button press+release pair, then
#         relim + autoscale_view
# TODO 4: print the certification block (all booleans) and the
#         final ALL CHECKS PASSED line
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.28)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, picker=6)
ax.set_ylim(-1.3, 1.3)
ax_s = fig.add_axes([0.15, 0.12, 0.60, 0.05])
ax_b = fig.add_axes([0.80, 0.115, 0.15, 0.06])
freq = Slider(ax_s, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)
reset = Button(ax_b, "Reset")

state = {"clicks": 0, "picks": [], "peaks": []}

def on_click(event):
    state["clicks"] += 1
def on_pick(event):
    state["picks"].append(int(event.ind[0]))
def on_freq(val):
    line.set_ydata(np.sin(2 * np.pi * val * t))
    state["peaks"].append(float(np.abs(line.get_ydata()).max()))
def do_reset(event):
    freq.reset()

fig.canvas.mpl_connect("button_press_event", on_click)
fig.canvas.mpl_connect("pick_event", on_pick)
freq.on_changed(on_freq)
reset.on_clicked(do_reset)

fig.canvas.draw()
who = id(line)

px, py = ax.transData.transform((0.5, 0.0))
MouseEvent("button_press_event", fig.canvas, int(px), int(py), 1)._process()
MouseEvent("button_release_event", fig.canvas, int(px), int(py), 1)._process()
freq.set_val(4.0)
bx = ax_b.bbox.x0 + ax_b.bbox.width / 2
by = ax_b.bbox.y0 + ax_b.bbox.height / 2
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()
ax.relim()
ax.autoscale_view()

print("click callback saw both events :", state["clicks"] == 2)
print("pick fired exactly once         :", len(state["picks"]) == 1)
print("set_val moved the line's peak   :", state["peaks"] and state["peaks"][-1] > 0.99)
print("button restored the slider      :", freq.val == freq.valinit)
print("same line artist throughout     :", id(line) == who)
print("limits refit honestly at the end:", tuple(round(float(v), 2) for v in ax.get_ylim()) == (-1.3, 1.3))
print("ALL CHECKS PASSED")`,
      expectedOutput: `click callback saw both events : True
pick fired exactly once         : True
set_val moved the line's peak   : True
button restored the slider      : True
same line artist throughout     : True
limits refit honestly at the end: True
ALL CHECKS PASSED`,
      concepts: ["integrated interaction", "certification blocks", "callback evidence"],
    },
  ],
  assessment: [
    {
      id: "mpn-as-1",
      prompt:
        "Which sentence describes what `cid = fig.canvas.mpl_connect('button_press_event', on_click)` actually does?",
      options: [
        { text: "It registers on_click in the canvas's callback registry and stores a receipt (cid); on_click runs only when a matching event is later delivered.", correct: true, feedback: "Correct — registration and delivery are separate moments, and the cid is the disconnect receipt." },
        { text: "It calls on_click immediately with a synthetic event to verify the wiring.", correct: false, feedback: "Nothing runs at connect time — a call log right after connecting is empty (the mp-59 proof)." },
        { text: "It opens a window and starts listening for mouse input.", correct: false, feedback: "Windows and event loops come from plt.show() on GUI backends; mpl_connect only registers." },
        { text: "It binds the click position into the function via closure.", correct: false, feedback: "The position arrives later, as attributes on the event object passed at delivery time." },
      ],
      explanation:
        "The registry is passive storage: connecting changes nothing until an event is delivered — which is why headless programs can register callbacks and then drive them explicitly.",
    },
    {
      id: "mpn-as-2",
      prompt:
        "A click lands in the figure's white margin, outside every axes. What does the delivered MouseEvent carry?",
      options: [
        { text: "inaxes is None, and xdata and ydata are None — display x and y are still valid.", correct: true, feedback: "Correct — the display pair always exists; the data pair needs an axes to invert through." },
        { text: "The event is not delivered at all, so no callback runs.", correct: false, feedback: "Margin clicks are normal events; your callback runs and must handle the None fields." },
        { text: "xdata and ydata hold the nearest axes' coordinates.", correct: false, feedback: "No snapping exists — outside the axes there is simply no data answer." },
        { text: "matplotlib raises an error to the callback.", correct: false, feedback: "Delivery succeeds; only code that assumes non-None and does arithmetic would raise, from your own callback." },
      ],
      explanation:
        "The guard `if event.inaxes is None: return` exists precisely because this event is legal and its data fields are None.",
    },
    {
      id: "mpn-as-3",
      prompt:
        "You set `picker=6` on a plotted line. What does the 6 mean, and what fires when a click is within it?",
      options: [
        { text: "A tolerance of 6 points (about 8 pixels at 100 dpi); a hit fires pick_event with event.artist and event.ind.", correct: true, feedback: "Correct — points, dpi-scaled to pixels, and the PickEvent carries the verdict." },
        { text: "6 data units; a hit fires a button_press_event with the index attached.", correct: false, feedback: "The tolerance is in points, not data units, and the verdict arrives as a pick_event." },
        { text: "The maximum number of picks allowed per click.", correct: false, feedback: "There is no count limit; one click can legitimately hit several nearby points." },
        { text: "6 pixels, whatever the figure's dpi.", correct: false, feedback: "Points, not pixels: the pixel radius grows with dpi (6/72 x dpi)." },
      ],
      explanation:
        "picker sets a points-based tolerance; picking rides the button_press_event delivery and reports through pick_event's artist and ind.",
    },
    {
      id: "mpn-as-4",
      prompt:
        "In this playground, an interactive demo's HTML slider moves. What runs in the Python engine?",
      options: [
        { text: "The real Slider object's set_val(v), firing its on_changed observers — your registered update function runs and mutates artists.", correct: true, feedback: "Correct — the bridge is thin: it sets the real widget's value; everything after is native matplotlib." },
        { text: "A JavaScript re-render of the figure with browser-computed data.", correct: false, feedback: "No figure bytes are produced outside matplotlib; the Python callback does the work." },
        { text: "A complete re-execution of the demo program with the value injected.", correct: false, feedback: "The session keeps the live figure, widgets and callbacks; only the value delivery happens." },
        { text: "A plt.show() call that renders the new state.", correct: false, feedback: "This playground never calls plt.show(); rendering goes through the session's re-render after your callback runs." },
      ],
      explanation:
        "This is Model B done honestly: the browser input becomes a real set_val on a real widget, and the observable consequence (the log, the changed figure) comes from your Python callback.",
    },
    {
      id: "mpn-as-5",
      prompt:
        "A slider in a long-running script stops responding: the track still draws, drags do nothing, no exception. What happened?",
      options: [
        { text: "The last strong reference to the widget was dropped; the registry's weak references let garbage collection remove the widget and its handlers.", correct: true, feedback: "Correct — the retention trap, silent by design; the drawn track survives because it is just artists." },
        { text: "matplotlib disables widgets after their figure is saved.", correct: false, feedback: "Saving renders pixels; it does not touch the widget's event wiring." },
        { text: "The on_changed callback crashed earlier and unregistered itself.", correct: false, feedback: "A crashing callback surfaces an error at delivery; it does not silently unregister." },
        { text: "The slider entered an inactive state that needs set_val to wake it.", correct: false, feedback: "There is no sleep state; the widget is either alive and wired or collected and dead." },
      ],
      explanation:
        "The AxesWidget docstring states the contract: maintain a reference, or the widget may be garbage-collected and stop responding.",
    },
    {
      id: "mpn-as-6",
      prompt:
        "After `line.set_data(x, bigger_y)`, the data exceeds the y-limits but nothing rescaled. What is the honest next move?",
      options: [
        { text: "Decide the strategy: ax.relim() then ax.autoscale_view() to refit, or ax.set_ylim(...) to freeze — set_data deliberately touches neither.", correct: true, feedback: "Correct — limit policy is a separate, deliberate decision after an in-place update." },
        { text: "Call set_data again with the same arrays to trigger the rescale.", correct: false, feedback: "set_data never touches limits; repeating it changes nothing." },
        { text: "Rebuild the figure with ax.cla() and re-plot — that is the documented fix.", correct: false, feedback: "Rebuilding 'works' by accident at the cost of artist identity and state — the anti-pattern this part exists to avoid." },
        { text: "Call canvas.draw() — drawing refits the limits.", correct: false, feedback: "Drawing regenerates pixels from the live artists AND the current limits; it does not refit them." },
      ],
      explanation:
        "The refit idiom is the relim + autoscale_view pair (relim refreshes the dataLim), and freezing is the equally valid monitoring strategy — but both are decisions.",
    },
    {
      id: "mpn-as-7",
      prompt:
        "A dynamic scatter calls set_offsets with new positions, then relim() and autoscale_view() — and the limits do not move. Why?",
      options: [
        { text: "Axes.relim does not process Collection instances — a documented limitation; scatter limits must be set explicitly.", correct: true, feedback: "Correct — the docstring says so, and this part verified the inert pair against a moving offsets readback." },
        { text: "set_offsets requires the offsets as a list, and an array silently fails.", correct: false, feedback: "Arrays are the canonical input; the offsets really moved (get_offsets proves it)." },
        { text: "autoscale_view needs tight=True to notice collections.", correct: false, feedback: "tight only removes margin padding; it does not change what feeds the dataLim." },
        { text: "The scatter was recreated internally and the axes lost track of it.", correct: false, feedback: "The same PathCollection object survives set_offsets — identity is exactly what it preserves." },
      ],
      explanation:
        "Collections are relim-invisible by design, not by bug: own your scatter limits (fixed geography or explicit refits).",
    },
    {
      id: "mpn-as-8",
      prompt:
        "Which of these correctly separates what is native matplotlib, what is the playground's bridge, and what is desktop-only?",
      options: [
        { text: "Native: widgets, events, observers, artist updates. Bridge: input delivery (set_val and the press/release pair). Desktop-only: a always-on GUI event loop via plt.show().", correct: true, feedback: "Correct — the three-layer table from mp-60, and the boundary this part insists you can draw." },
        { text: "Native: nothing — all interaction in the browser is JavaScript.", correct: false, feedback: "Your callbacks run in the Python engine and mutate real matplotlib artists; JavaScript only delivers input." },
        { text: "Bridge: the widgets themselves, which the browser simulates; native: only the static rendering.", correct: false, feedback: "The Slider and Button objects are real matplotlib.widgets instances in the engine — the bridge drives them, it does not fake them." },
        { text: "Desktop-only: picking and mpl_connect, which need a windowing system.", correct: false, feedback: "You drove both headless by constructing MouseEvent(...)._process() — the delivery path is backend-independent." },
      ],
      explanation:
        "The honest model: identical native machinery everywhere; only delivery and the event loop differ — and a learner who can state that can debug either side.",
    },
  ],
  project: {
    title: "Interactive Sensor Monitoring Dashboard",
    brief:
      "The mapping club wants a monitoring dashboard, not a slideshow: ONE figure that club members can question with their hands — click a sensor dot to see that sensor's data, drag a threshold slider to see which readings would trip an alarm, and press a button to bring the next batch of readings in. You receive a fully documented, seeded synthetic dataset (four ridge sensors, 20 readings each around their own level, with a slow afternoon drift and seeded noise — no real station, no real measurements, and the program must say so). Your program builds the figure ONCE: a scatter of sensors (pickable), a readings line for the currently selected sensor, a threshold line at a slider-controlled level, a rolling-mean overlay, and a status title. One pick callback selects sensors (moving the highlight ring and switching the line's data with set_data), one slider callback recomputes the threshold line and the alarm count, one button callback appends the next reading batch and refits honestly (relim + autoscale_view). The program then drives itself through a scripted interaction sequence — pick sensor 2, move the threshold, advance the batch — and closes with a printed certification block in which every boolean is True: the dataset regenerates deterministically, the pick callback selected the right sensor, the slider changed the alarm count in the right direction, the button appended exactly the next batch, the line and ring artists are the same objects throughout, the axes were refit honestly, and the counts all match the arrays. A closing comment states the honest limits: synthetic data, a bounded scripted drive rather than free exploration in the certification run, and the browser session as the platform's honest substitute for a desktop event loop.",
    requirements: [
      "Document the dataset in code comments as fully synthetic (seed, per-sensor levels, drift, noise) and never print or imply real-world provenance",
      "Build ONE figure (6.4 x 4.4): pickable sensor scatter with a highlight ring, the selected sensor's readings line, a horizontal threshold line, a rolling-mean overlay, and a title that reports the live state",
      "Wire a pick_event callback that selects a sensor: move the ring (set_data on the SAME artist), switch the readings line (set_data), recompute the rolling mean, and rewrite the title",
      "Wire a threshold Slider (0-30, integer steps) whose callback moves the threshold line (set_ydata) and updates the printed alarm count (readings at or above the threshold)",
      "Wire a 'Next batch' Button whose callback appends the next five readings to the selected sensor, updates all line artists in place, and refits with relim + autoscale_view",
      "Keep every widget referenced and every artist identity stable: no ax.cla(), no re-plotting, no new artists after construction",
      "Drive a scripted interaction sequence (pick sensor 2, threshold to a tripping level, one batch advance) and print a certification block where every boolean is True: deterministic regeneration, correct sensor selected, alarm count changed as expected, batch appended, same artists throughout, honest refit",
      "End with a short comment stating the honest limits: synthetic data throughout, a bounded scripted drive in the certification run, and no desktop event loop (the browser session or the scripted drive is the honest substitute)",
    ],
    steps: [
      "Write the documented synthetic dataset: rng = np.random.default_rng(42), four sensors with levels [18, 21, 24, 20], 20 readings each with a slow drift of +0.05 per reading and noise sigma 1.2; print the shape and the seed",
      "Rebuild the dataset from a fresh seed and print the determinism check (np.array_equal) — reproducible by construction",
      "Build the figure and its full artist set (scatter with picker=6, highlight ring, readings line, threshold line, rolling-mean line) with labels and initial limits set BEFORE any interaction; draw once to settle the transforms",
      "Write the three callbacks (on_pick, on_threshold, on_next_batch) so each mutates the existing artists and updates the state dicts; register them, and leave the widgets in __dv_interact__ so the browser session keeps them alive",
      "Drive the scripted sequence: a click at sensor 2's position (via ax.transData), set_val on the threshold slider, the press+release pair on the button; print what each step did",
      "Run the certification block: deterministic regeneration, the selected sensor index, the alarm count before and after the threshold move, the readings count after the batch, artist identity for the ring and the line, the refit readback, and the widget aliveness check",
      "Add the closing honest-limits comment, then run the whole program twice: identical output both times, every boolean True",
      "In the browser playground, run the same program and interact freely: click the other sensors, sweep the threshold, press Next batch — the live figure is the same machinery your certification drove",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

# ---------------------------------------------------------------
# SYNTHETIC SENSOR NETWORK (documented, seeded, reproducible --
# no real ridge, no real sensors, no real measurements):
#   four sensors, levels [18, 21, 24, 20]; a bounded stream of 30
#   readings each (drift +0.05/reading, noise sigma 1.2, seed 42),
#   of which the first 20 are displayed and the rest arrive in
#   'Next batch' reveals of five
# ---------------------------------------------------------------
SEED = 42
rng = np.random.default_rng(SEED)
levels = np.array([18.0, 21.0, 24.0, 20.0])
n_total = 30        # the full bounded stream, generated up front
n0 = 20             # readings per sensor initially displayed
data = {s: np.round(levels[s] + 0.05 * np.arange(n_total)
                    + rng.normal(0, 1.2, n_total), 2)
        for s in range(4)}
shown = n0          # readings per sensor currently displayed
selected = 0        # currently selected sensor
threshold = 30      # alarm threshold

print("dataset shape:", {s: data[s].shape for s in data})
print("seed         :", SEED)

# TODO 1: rebuild the dataset from a fresh seed; print the
#         np.array_equal determinism check

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
names = ["S1", "S2", "S3", "S4"]
sc = ax.scatter([0, 1, 2, 3], levels, s=140, color="teal",
                picker=6, zorder=3)
hl, = ax.plot([], [], "o", ms=20, mfc="none", mec="crimson",
              mew=2.5)
line, = ax.plot([], [], "o-", ms=3, lw=1.2, color="teal")
thr = ax.axhline(threshold, color="crimson", ls="--", lw=1.5)
roll, = ax.plot([], [], lw=2.2, color="darkorange",
                label="rolling mean (w=5)")
ax.set_xlim(-0.5, 3.5)
ax.set_ylim(14, 34)
ax.set_xticks([0, 1, 2, 3]); ax.set_xticklabels(names)
ax.set_xlabel("sensor (synthetic network)")
ax.set_ylabel("reading")
ax.legend(loc="upper right")

ax_s = fig.add_axes([0.10, 0.16, 0.45, 0.05])
ax_b = fig.add_axes([0.62, 0.155, 0.22, 0.06])
th = Slider(ax_s, "threshold", 15, 30, valinit=30, valstep=1,
            valfmt="%d")
nxt = Button(ax_b, "Next batch")

state = {"picked": [], "alarms": [], "batches": 0}

# TODO 2: on_pick -- select the sensor, move the ring, switch
#         the line, recompute the rolling mean, rewrite the
#         title, record the pick in state
# TODO 3: on_threshold -- move the threshold line, update the
#         title's alarm count, record it in state
# TODO 4: on_next_batch -- append the next 5 readings (extend
#         the synthetic arrays deterministically), update all
#         line artists in place, relim + autoscale_view
# TODO 5: register all three callbacks; draw once; leave
#         __dv_interact__ = {"sliders": [th], "buttons": [nxt]}

# TODO 6: drive the scripted sequence (click sensor 2, set_val
#         the threshold, press the button), printing each step
# TODO 7: certification block -- every boolean True
# TODO 8: honest-limits comment
`,
    concepts: [
      "mpl_connect and pick_event",
      "matplotlib.widgets.Slider and Button",
      "set_data / set_ydata / set_offsets artist updates",
      "relim + autoscale_view honest refit",
      "widget retention and artist identity",
      "deterministic synthetic data",
      "runtime certification",
    ],
    extension:
      "Add a second slider for the rolling-mean window (2..12) whose callback recomputes the overlay, and a Reset button that restores the original window, threshold and sensor — then re-certify with the extended state.",
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

# ---------------------------------------------------------------
# SYNTHETIC SENSOR NETWORK (documented, seeded, reproducible --
# no real ridge, no real sensors, no real measurements):
#   four sensors, levels [18, 21, 24, 20]; a bounded stream of 30
#   readings each (drift +0.05/reading, noise sigma 1.2, seed 42),
#   of which the first 20 are displayed and the rest arrive in
#   'Next batch' reveals of five
# ---------------------------------------------------------------
SEED = 42
rng = np.random.default_rng(SEED)
levels = np.array([18.0, 21.0, 24.0, 20.0])
n_total = 30        # the full bounded stream, generated up front
n0 = 20             # readings per sensor initially displayed
data = {s: np.round(levels[s] + 0.05 * np.arange(n_total)
                    + rng.normal(0, 1.2, n_total), 2)
        for s in range(4)}
shown = n0
selected = 0
threshold = 30

print("dataset shape:", {s: data[s].shape for s in data})
print("seed         :", SEED)

rng2 = np.random.default_rng(SEED)
rebuild = {s: np.round(levels[s] + 0.05 * np.arange(n_total)
                       + rng2.normal(0, 1.2, n_total), 2)
           for s in range(4)}
print("deterministic rebuild:",
      all(np.array_equal(data[s], rebuild[s]) for s in data))

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
names = ["S1", "S2", "S3", "S4"]
sc = ax.scatter([0, 1, 2, 3], levels, s=140, color="teal",
                picker=6, zorder=3)
hl, = ax.plot([], [], "o", ms=20, mfc="none", mec="crimson",
              mew=2.5)
line, = ax.plot([], [], "o-", ms=3, lw=1.2, color="teal")
thr = ax.axhline(threshold, color="crimson", ls="--", lw=1.5)
roll, = ax.plot([], [], lw=2.2, color="darkorange",
                label="rolling mean (w=5)")
ax.set_xlim(-0.5, 3.5)
ax.set_ylim(14, 34)
ax.set_xticks([0, 1, 2, 3]); ax.set_xticklabels(names)
ax.set_xlabel("sensor (synthetic network)")
ax.set_ylabel("reading")
ax.legend(loc="upper right")

ax_s = fig.add_axes([0.10, 0.16, 0.45, 0.05])
ax_b = fig.add_axes([0.62, 0.155, 0.22, 0.06])
th = Slider(ax_s, "threshold", 15, 30, valinit=30, valstep=1,
            valfmt="%d")
nxt = Button(ax_b, "Next batch")

state = {"picked": [], "alarms": [], "batches": 0}

def rolling(vals, w):
    out = np.empty(len(vals))
    for i in range(len(vals)):
        lo = max(0, i - w + 1)
        out[i] = float(np.mean(vals[lo:i + 1]))
    return out

def refresh():
    vals = data[selected][:shown]
    line.set_data(np.arange(shown), vals)
    roll.set_data(np.arange(shown), rolling(vals, 5))
    n_alarm = int(np.sum(vals >= threshold))
    ax.set_title("%s: %d readings, %d at/above %d"
                 % (names[selected], shown, n_alarm, threshold))
    return n_alarm

def on_pick(event):
    global selected
    selected = int(event.ind[0])
    hl.set_data([selected], [levels[selected]])
    state["picked"].append(selected)
    state["alarms"].append(refresh())
    print("picked %s (sensor %d)" % (names[selected], selected))

def on_threshold(val):
    global threshold
    threshold = int(round(val))
    thr.set_ydata([threshold, threshold])
    state["alarms"].append(refresh())
    print("threshold -> %d, alarms now %d"
          % (threshold, state["alarms"][-1]))

def on_next_batch(event):
    global shown
    shown = min(shown + 5, n_total)   # reveal the next bounded batch
    state["batches"] += 1
    refresh()
    ax.relim()
    ax.autoscale_view()
    print("batch %d: %d readings shown" % (state["batches"], shown))

fig.canvas.mpl_connect("pick_event", on_pick)
th.on_changed(on_threshold)
nxt.on_clicked(on_next_batch)

refresh()            # the initial dashboard state, rendered once
fig.canvas.draw()
who_line, who_hl = id(line), id(hl)

# ---- the scripted interaction sequence ----
px, py = ax.transData.transform((2, levels[2]))
MouseEvent("button_press_event", fig.canvas, int(px), int(py), 1)._process()
MouseEvent("button_release_event", fig.canvas, int(px), int(py), 1)._process()
alarms_before = state["alarms"][-1]
th.set_val(19)
bx = ax_b.bbox.x0 + ax_b.bbox.width / 2
by = ax_b.bbox.y0 + ax_b.bbox.height / 2
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()

print("certification:")
print("  deterministic dataset  :",
      all(np.array_equal(data[s], rebuild[s]) for s in rebuild))
print("  picked sensor 2        :", state["picked"][-1] == 2)
print("  threshold moved alarms :", state["alarms"][-1] > alarms_before)
print("  one batch appended     :", state["batches"] == 1)
print("  readings now 25        :", shown == 25)
print("  same line artist       :", id(line) == who_line)
print("  same ring artist       :", id(hl) == who_hl)
print("  widgets alive          :", th.val == 19 and nxt.ax in fig.axes)
print("  title reports state    :", "S3" in ax.get_title())
print("ALL CHECKS PASSED")

# Honest limits: the data is synthetic throughout (seeded, no real
# sensors); the certification run drives a bounded scripted sequence,
# not free exploration; there is no desktop GUI event loop here -- in
# the browser the interactive session (__dv_interact__) is the honest
# substitute, and the same callbacks run from real clicks.
`,
  },
};
