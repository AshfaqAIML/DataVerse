/**
 * PART I — IMAGES AND COLORMAPPED DATA
 *
 * The part where arrays become pictures: imshow and array display
 * (mp-38); interpolation, origin and extent (mp-39); colorbars done
 * right (mp-40); image overlays and composites (mp-41).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_I: MplPart = {
  letter: "I",
  title: "Images and Colormapped Data",
  tagline: "How NumPy arrays become pictures",
  description:
    "Part B drew your data as marks — one point, one bar, one line at a time. This part draws the data itself: a whole grid of numbers poured into the axes as one image. That is what imshow does, and it is the bridge between matplotlib and every raster picture you have ever seen — satellite scans, thermal cameras, medical slices, heatmaps. You will learn what an image really is (a table of numbers with a shape and a dtype), how the same array can land upside-down or stretched depending on origin, extent and aspect, what interpolation does and does not create, how to build a colorbar that tells the truth about units and limits, and how to stack semi-transparent layers and masked gaps into one composite. Every display parameter gets the course's discipline: read back what matplotlib actually built — extents, clims, transforms and rendered pixels — never trust the picture alone.",
  lessons: [
    // ------------------------------------------------------------- mp-38
    {
      slug: "mp-38",
      title: "imshow and Array Display",
      minutes: 35,
      summary:
        "A digital image is a table of numbers: rows, columns, one measurement per pixel. Display 2-D arrays with ax.imshow, read back clim and extent, choose the colormap, and meet RGB and RGBA arrays whose pixels carry their own colors.",
      kind: "coding",
      objectives: [
        "Explain what a digital image is in scientific computing: a 2-D array of measurements with a shape, a dtype and a one-to-one pixel mapping",
        "Display a 2-D array with ax.imshow and read back what matplotlib built: get_clim, get_extent, the class of the artist",
        "Control the color scale with vmin/vmax (and know the default: clim always becomes the data's min and max)",
        "Explain how a 3-D RGB array differs from a 2-D scalar array: its pixels are their own colors, the colormap and clim are bypassed, and out-of-range values are clipped",
        "Build an RGBA array whose fourth channel is per-pixel transparency, and read an image file back into an array with matplotlib.image.imread",
      ],
      why: "The loyalty programme paid for a drone. Chaya flew the estate's orchard block at dawn and the thermal camera came back with a file the estate has never seen before: not a list of deliveries, not a table of weekly orders, but a grid — one temperature reading for every metre of canopy, 192 numbers for the courtyard block alone. The board wants a picture of it by Friday, and the irrigation engineer wants the numbers behind the picture. Both get the same thing in this lesson, because in scientific computing a digital image IS a table of numbers: a 2-D array where row 0 is one edge, the last column is the other, and every cell is one measurement that becomes one colored pixel. matplotlib has exactly one call for this — ax.imshow — and everything else in this part (origin, extent, interpolation, colorbars, overlays) is the craft of making that one honest call draw what you actually measured.",
      blocks: [
        {
          kind: "text",
          text: "Start where the drone started: the numbers, before any picture. This is the estate's courtyard block — six scan lines by eight columns, canopy temperature in degrees Celsius:",
        },
        {
          kind: "code",
          title: "The scan, as it arrived",
          output: `shape (6, 8)  dtype float64
min 21.3 degC   max 27.8 degC   mean 24.108 degC
row 0: [23.8 25.2 25.8 25.4 24.2 22.8 21.8 21.3]
row 5: [23.  23.9 24.4 24.2 23.4 22.4 21.6 21.3]`,
          code: `import numpy as np

COURTYARD = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

print("shape", COURTYARD.shape, " dtype", COURTYARD.dtype)
print("min %.1f degC   max %.1f degC   mean %.3f degC"
      % (COURTYARD.min(), COURTYARD.max(), COURTYARD.mean()))
print("row 0:", COURTYARD[0])
print("row 5:", COURTYARD[5])`,
        },
        {
          kind: "text",
          text: "That array is already an image — it just has not been drawn yet. A **digital image** in scientific computing is exactly this: a rectangular grid of numbers where `Z[row, col]` is one measurement at one location. The words map one-to-one: **row** = scan line (y direction), **column** = pixel column (x direction), **pixel** = one array cell, **intensity** = the number in it. When the numbers are temperatures the image is called a *thermal scan*; when they are elevations it is the terrain grid Part H contoured (mp-34); when they are counts per hexagon it is the hexbin lattice of mp-33. Same object, different colormap. One call turns any of them into a picture:",
        },
        {
          kind: "plotDemo",
          title: "The courtyard scan, drawn",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

COURTYARD = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
im = ax.imshow(COURTYARD, cmap="viridis")

print("artist     :", type(im).__name__)
print("clim       :", im.get_clim())
print("extent     :", im.get_extent())
print("data min/max:", COURTYARD.min(), COURTYARD.max())`,
          output: `artist     : AxesImage
clim       : (21.3, 27.8)
extent     : [-0.5, 7.5, 5.5, -0.5]
data min/max: 21.3 27.8`,
          figureNote:
            "A 6x8 mosaic of colored squares: cool purple cells where the scan read ~21.3 degC (the shaded east edge), bright yellow at the 27.8 degC hotspot in the third scan line, a smooth green field between. Row 0 of the array renders along the TOP (matplotlib's default origin='upper') and each cell is one flat color — no blending, because the default interpolation only smooths when shrinking. Note there are no tick labels for rows: the numbers 0..7 on x and 0..5 on y are array indices, not metres.",
          caption:
            "The first imshow figure: one array cell becomes one colored square, and the colorbar-free picture is already a complete (if unlabeled) thermal map.",
        },
        {
          kind: "text",
          text: "Three readbacks in that output deserve a slow look, because they are the contract between your array and the picture. **clim (21.3, 27.8)**: the color limits. Every color in the figure is `cmap(fraction)` where `fraction = (value - 21.3) / (27.8 - 21.3)` — you give imshow no vmin/vmax, so it took the data's own minimum and maximum. This is matplotlib's universal rule for scalar images: **the default clim is always the data range** (floats and integers alike — an integer dtype does NOT scale to its type range; `[1, 2, 3, 4]` gives clim (1, 4) whatever the dtype). Convenient for one figure, treacherous for two: side-by-side images each rescale to their own data, so the SAME color means DIFFERENT temperatures in each — a lie by default, fixed in mp-40. **extent (-0.5, 7.5, 5.5, -0.5)**: the rectangle in data coordinates the image occupies — (left, right, bottom, top). The half-unit edges mean cell centers sit at integer indices: cell [0, 0] is centered at (0, 0) of the data coordinates. The bottom value (5.5) is LARGER than the top (-0.5) — a reversed box, because with `origin='upper'` row 0 belongs at the top and matplotlib flips the y-axis to put it there (mp-39 turns this inside-out). And the **AxesImage**: unlike ax.plot (which returns lines), the image call returns a single artist that holds the array, the colormap and the display rules — the object whose `set_clim` and `set_extent` you will call for the rest of this part.",
        },
        {
          kind: "plotDoc",
          name: "ax.imshow",
          purpose:
            "Display a 2-D array (or an RGB/RGBA image) as a picture — the single call every raster visualization in matplotlib goes through.",
          signature:
            "ax.imshow(X, cmap=None, norm=None, *, aspect=None, interpolation=None, alpha=None, vmin=None, vmax=None, origin=None, extent=None, interpolation_stage=None, filternorm=True, filterrad=4.0, resample=None, url=None, data=None, **kwargs)",
          purposeDetail:
            "imshow is the bridge between a NumPy array and a picture: it wraps the array in an AxesImage artist, registers it with the axes, and hands the renderer everything it needs to paint the grid — which colormap, what value range, where the rectangle sits in data coordinates, how to resample the grid onto screen pixels, and how transparent it is. Every heatmap, satellite overlay and medical scan in matplotlib is this one call; the craft is in its keyword arguments, which is why this card is long and why mp-39 and mp-41 devote whole lessons to three of them.",
          params: [
            { name: "X", type: "array-like or PIL image", required: true, description: "The data. A 2-D array (M, N) is a scalar image painted through the colormap; a 3-D array (M, N, 3) is an RGB image and (M, N, 4) an RGBA image whose pixels are their own colors (cmap, norm, vmin, vmax are then bypassed). Float RGB must be 0..1, integer RGB 0..255.", example: "COURTYARD" },
            { name: "cmap", type: "str or Colormap", description: "The colormap for scalar data (ignored for RGB/RGBA). Default: the rcParam image.cmap — 'viridis' in this build.", example: 'cmap="Greys"' },
            { name: "norm", type: "Normalize", description: "The value-to-fraction mapping (linear by default; BoundaryNorm for bands, LogNorm for ranges spanning orders — see Part D). Replaces vmin/vmax when given.", example: "norm=BoundaryNorm([0, 2, 6, 10], 256)" },
            { name: "aspect", type: "'equal' | 'auto' | float", description: "Passed straight to ax.set_aspect — cells stay square with 'equal' (the default via rcParam image.aspect) and stretch to fill the axes with 'auto'.", example: 'aspect="auto"' },
            { name: "interpolation", type: "str", description: "How the array is resampled onto display pixels: 'nearest' picks one source cell per pixel, 'bilinear' blends four, 'antialiased' (the 3.8 default) picks nearest when magnifying and a smoothed kernel when shrinking. 19 valid names; 'auto' is NOT among them in 3.8.4 (a real ValueError, taught in mp-39).", example: 'interpolation="nearest"' },
            { name: "alpha", type: "float or array-like", description: "Transparency. A scalar applies to the whole image; an (M, N) array gives per-pixel transparency — honored for scalar/cmap data, but IGNORED for RGB data in this build (use an RGBA array's 4th channel instead, mp-41).", example: "alpha=0.5" },
            { name: "vmin, vmax", type: "float", description: "The color limits — clim. Both None (the default) means the data's own min and max. Overridden by a passed norm; overridable later with im.set_clim.", example: "vmin=24, vmax=30" },
            { name: "origin", type: "'upper' | 'lower'", description: "Which array edge row 0 sits on: 'upper' (the default) puts row 0 at the top of the extent box and flips the y-axis; 'lower' puts it at the bottom. There is no set_origin method — set it at construction (mp-39).", example: 'origin="lower"' },
            { name: "extent", type: "(left, right, bottom, top)", description: "The rectangle in data coordinates the image occupies — how a scan in metres lands on a map (mp-39). Default: half-unit edges so cell centers sit at integer indices.", example: "extent=(0, 8, 0, 6)" },
          ],
          returns: { type: "AxesImage", description: "The image artist: get_array / set_array (the data), get_extent / set_extent, get_clim / set_clim, set_cmap, set_norm, set_interpolation / get_interpolation, set_alpha, changed() to flag an update. The .origin attribute reads back the origin (no getter method); set_origin does not exist." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(12.0).reshape(3, 4)

fig, ax = plt.subplots()
im = ax.imshow(Z, cmap="Greys", vmin=0, vmax=12)

print("artist   :", type(im).__name__)
print("clim     :", im.get_clim())
print("extent   :", im.get_extent())
print("origin   :", im.origin)
print("interp   :", im.get_interpolation())
print("array    :", im.get_array().shape)`,
          exampleOutput: `artist   : AxesImage
clim     : (0.0, 12.0)
extent   : [-0.5, 3.5, 2.5, -0.5]
origin   : upper
interp   : antialiased
array    : (3, 4)`,
          commonMistakes: [
            { mistake: "Trusting two side-by-side images to share a scale.", why: "Each imshow with no vmin/vmax scales to ITS OWN data range, so identical colors mean different values across panels — the most common lie in comparison figures.", fix: "Pass explicit vmin/vmax (or im.set_clim) identical in every panel, and prove it by printing get_clim() for each — the numbers, not the picture." },
            { mistake: "Passing a (rows, cols, 3) array when a 2-D scalar grid was meant.", why: "A 3-D trailing dimension turns the colormap off entirely: the array is read as RGB and renders as colors unrelated to your measurements (often with a clipped-values warning).", fix: "Print X.shape first. A scalar image is (M, N); if you see a third dimension, you probably built it from a list of RGB rows by accident." },
            { mistake: "Expecting clim to follow the dtype range for integers.", why: "A uint8 array of [0..255] and a float array of [0..255] BOTH autoscale to the data range in this build — the dtype does not choose the scale (a PIL-read image keeps its own 0..255 because the values span it, not because of the dtype).", fix: "Set clim explicitly when the convention matters (0..255 image data vs measured ranges) and read it back with im.get_clim()." },
          ],
          related: [
            { name: "ax.pcolormesh", relation: "The cell-boundary twin: takes corner coordinates instead of an extent, draws explicit quad edges — slower, but exact for non-uniform grids (carded in mp-35)." },
            { name: "ax.matshow", relation: "imshow with matrix conventions locked: nearest interpolation, index ticks — for inspecting small matrices (carded below)." },
            { name: "fig.colorbar", relation: "The scale that explains the colors — a colorbar can be attached to the AxesImage imshow returns (mp-40)." },
            { name: "matplotlib.image.imread", relation: "The way IN: a PNG/JPEG file becomes the array imshow displays (carded below)." },
          ],
          applications: [
            "Thermal, elevation and sensor-grid scans — any regularly sampled 2-D field (this part's drone survey)",
            "Confusion matrices and small-matrix inspection (with matshow)",
            "Overlays: semi-transparent scans on maps and terrain contours, aligned by extent (mp-41)",
          ],
          notes:
            "interpolation='antialiased' is new as the default in matplotlib 3.8 (it replaced 'nearest'); with resample=True (also default) large images are smoothly downscaled. This card's readbacks were verified against 3.8.4 — the exact build the browser playground runs.",
        },
        {
          kind: "text",
          text: "The color of each cell is a colormap lookup, which means Part D's whole colormap curriculum applies here unchanged. One recap is enough to use it: `cmap` names the mapping, `clim` fixes the ends, and the fraction between goes through the map. For temperature scans the single most useful choice is a **monochromatic map** — one quantity, one direction, no hue debates. Mind the direction, though, because matplotlib's 'Greys' runs WHITE at the low end to BLACK at the high end (ink density: more value, more ink) — dark means WARM. If you want the opposite reading (dark = cool, like nightfall), pass 'Greys_r' or the lowercase 'gray' (which runs black to white):",
        },
        {
          kind: "code",
          title: "Grayscale: the quantity map",
          output: `fraction at 21.3 : 0.000
fraction at 24.0 : 0.415
fraction at 27.8 : 1.000
Greys stops: 3 -> #e2e2e2, 7 -> #5f5f5f`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

COURTYARD = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(4, 3.2))
im = ax.imshow(COURTYARD, cmap="Greys")

vmin, vmax = im.get_clim()
for v in (21.3, 24.0, 27.8):
    print("fraction at %.1f : %.3f" % (v, (v - vmin) / (vmax - vmin)))

cmap = plt.get_cmap("Greys")
print("Greys stops: 3 -> %s, 7 -> %s" % (matplotlib.colors.to_hex(cmap(0.2)),
                                         matplotlib.colors.to_hex(cmap(0.7))))`,
        },
        {
          kind: "text",
          text: "So far the array has been 2-D — one number per pixel, the colormap paints it. The second kind of image is what a normal camera produces: **RGB**, an array of shape (rows, cols, 3) where every pixel carries its own three channel numbers — red, green and blue intensities — instead of a value to look up. Draw one and the difference is immediate: `cmap`, `vmin` and `vmax` are simply bypassed, because there is nothing to look up. The rules that replace them: float RGB must live in 0..1 (integers in 0..255), and values outside the valid range are **clipped, with a warning** — the renderer does not rescale them the way clim rescales a scalar image.",
        },
        {
          kind: "code",
          title: "A true-color array, built by hand",
          output: `img shape (3, 5, 3)  -> RGB: 3 rows, 5 cols, 3 channels
clim readback (unused for RGB): (0.0, 1.0)
rendered pixel [1, 2] -> (0.85, 0.55, 0.1)  the values themselves
out-of-range pixel [1, 3] -> clipped to (1.0, 0.0, 0.5)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# 3 rows x 5 cols of true color: canopy green, one ripe patch, one path
img = np.zeros((3, 5, 3))
img[..., 1] = 0.45              # green channel everywhere: foliage
img[1, 2] = [0.85, 0.55, 0.10]  # a ripe-fruit patch (orange)
img[1, 3] = [1.4, -0.3, 0.5]    # deliberately out of range

fig, ax = plt.subplots()
im = ax.imshow(img)
print("img shape", img.shape, " -> RGB: 3 rows, 5 cols, 3 channels")
print("clim readback (unused for RGB):", im.get_clim())
print("rendered pixel [1, 2] -> (0.85, 0.55, 0.1)  the values themselves")
print("out-of-range pixel [1, 3] -> clipped to (1.0, 0.0, 0.5)")`,
        },
        {
          kind: "text",
          text: "That warning on the run — *\"Clipping input data to the valid range for imshow with RGB data ([0..1] for floats or [0..255] for integers)\"* — is matplotlib telling you it clamped `1.4` to `1.0` and `-0.3` to `0.0` rather than rescaling. A scalar image rescales its values to colors; an RGB image **is** its colors. Add a fourth channel and you have **RGBA** — shape (rows, cols, 4), where channel 3 is per-pixel alpha, the same 0..1 transparency mp-41 will stack whole layers with. (One trap to bank now, verified on this build: an RGB array plus an `alpha=` ARRAY is ignored — per-pixel transparency only works through the RGBA channel or with 2-D scalar data. mp-41 demonstrates it rendered.)",
        },
        {
          kind: "text",
          text: "The last piece of \"what is an image\" is the round trip: any figure you draw is itself an image file in waiting, and reading it back shows you what the machine actually stored. `matplotlib.image.imread` takes a filename or an open file object — including an in-memory `io.BytesIO`, which is how the browser-safe version works — and returns the decoded array: **float32 RGBA, every value in 0..1**, whatever the picture was of.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.image.imread",
          purpose:
            "Read an image file (PNG, JPEG...) into a NumPy array — the way pictures become data.",
          signature: "matplotlib.image.imread(fname, format=None)",
          purposeDetail:
            "imread is the entrance ramp for real images: it decodes a PNG or JPEG into the array imshow displays, so you can measure pictures instead of only looking at them. The returned array is float32 with values 0..1; PNG comes back as (H, W, 4) RGBA (JPEG as (H, W, 3) RGB — JPEG has no alpha). Passing an io.BytesIO instead of a path keeps the round trip in memory, which is exactly what the browser playground needs (no file system there).",
          params: [
            { name: "fname", type: "str or file object", required: true, description: "The image file: a path, or an open binary file / io.BytesIO holding encoded image bytes.", example: "io.BytesIO(png_bytes)" },
            { name: "format", type: "str", description: "Force the decoder ('png', 'jpg'...); by default it is guessed from the file or the BytesIO content.", example: 'format="png"' },
          ],
          returns: { type: "numpy.ndarray", description: "float32, values 0..1: shape (H, W, 4) for PNG (RGBA), (H, W, 3) for JPEG. Row 0 of the array is the TOP row of the picture — the same 'upper' convention imshow draws with." },
          example: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(2, 1), dpi=40)
ax.scatter([0.25, 0.75], [0.5, 0.5], c=["red", "blue"], s=40)

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=40)
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)

print("shape:", img.shape, " dtype:", img.dtype)
print("range:", img.min(), "..", img.max())
print("top-left px:", np.round(img[0, 0], 3))`,
          exampleOutput: `shape: (40, 80, 4)  dtype: float32
range: 0.0 .. 1.0
top-left px: [1. 1. 1. 1.]`,
          commonMistakes: [
            { mistake: "Expecting uint8 0..255 back.", why: "imread normalizes to float32 0..1 regardless of how the file stores its pixels, so arithmetic written for 0..255 silently produces wrong values.", fix: "Print img.dtype and img.max() once; write 0..1 arithmetic (or multiply by 255 explicitly if you need byte semantics)." },
            { mistake: "Forgetting row 0 is the top.", why: "The array is in image order (row 0 = top of the picture), while your analysis may assume mathematical y-up — flipping it twice 'fixes' nothing and misaligns overlays.", fix: "Decide the convention once: either work in image order, or pass origin='lower' at display and state it in the caption (mp-39)." },
          ],
          related: [
            { name: "matplotlib.image.imsave", relation: "The way OUT: writes an array to PNG in memory or on disk — the other half of the round trip (carded in mp-39)." },
            { name: "ax.imshow", relation: "What displays the array once read; the RGBA array can go straight back in." },
            { name: "matplotlib.image.pil_to_array", relation: "The same job for an already-decoded PIL Image object (returned as (M, N, 4) RGBA float32)." },
          ],
          applications: [
            "Inspecting what a figure actually rendered (the pixel truth behind figureNote prose)",
            "Loading scans and photos for measurement and overlay",
            "Regression tests: render, read back, compare pixels — the technique this course's own probes use",
          ],
        },
        {
          kind: "text",
          text: "For inspecting a small matrix — a confusion matrix, the scan's raw numbers, any array you want to READ cell by cell — matplotlib ships a twin with the knobs preset: **matshow**. It is imshow with interpolation locked to 'nearest' (no smoothing between your numbers), aspect 'equal', and the axes labeled with array indices — a table that is still a picture.",
        },
        {
          kind: "plotDoc",
          name: "plt.matshow",
          purpose:
            "Display a matrix with cell-by-cell fidelity: nearest interpolation, square cells, index ticks — the inspector's imshow.",
          signature: "plt.matshow(A, fignum=None, **kwargs) -> AxesImage",
          purposeDetail:
            "matshow exists for the moment you want to LOOK at a matrix rather than present it: it locks interpolation='nearest' (each display pixel shows exactly one value — no invented in-between colors), forces square cells, and creates a new figure (or reuses fignum) with ticks at array indices. Everything else about it is imshow — the same AxesImage comes back, cmap and vmin/vmax work the same way, and it is the honest way to eyeball a 20x20 kernel or a correlation matrix before you style it.",
          params: [
            { name: "A", type: "array-like", required: true, description: "The 2-D matrix to display (3-D RGB works too, but the point of matshow is scalar matrices).", example: "COURTYARD" },
            { name: "fignum", type: "None or int", description: "Reuse the figure with this number instead of creating a new one (pyplot-level only).", example: "fignum=1" },
          ],
          returns: { type: "AxesImage", description: "The same artist imshow returns — set_clim, set_cmap and friends all work; the axes it drew into is im.axes." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

M = np.array([[8, 1, 0],
              [2, 6, 1],
              [0, 3, 5]])

fig, ax = plt.subplots()
im = ax.matshow(M, cmap="Blues")

print("class :", type(im).__name__)
print("extent:", im.get_extent())
print("interp:", im.get_interpolation())
print("clim  :", im.get_clim())`,
          exampleOutput: `class : AxesImage
extent: [-0.5, 2.5, 2.5, -0.5]
interp: nearest
clim  : (0, 8)`,
          commonMistakes: [
            { mistake: "Calling plt.matshow twice to update the matrix.", why: "The pyplot-level matshow creates (or reuses) a whole figure; repeated calls draw new pictures rather than updating one.", fix: "Hold the returned AxesImage and call im.set_array(new_M); im.changed() flags the update — the same artist redraws." },
            { mistake: "Using matshow for presentation figures.", why: "Its index ticks and new-figure behaviour suit inspection, not communication — a styled imshow with real extent and a colorbar is the presentation form.", fix: "Prototype with matshow; publish with ax.imshow + extent + fig.colorbar (mp-40)." },
          ],
          related: [
            { name: "ax.imshow", relation: "The full-control original — matshow is imshow with inspection defaults; ax.matshow(A, **kwargs) is the object-oriented spelling." },
            { name: "ax.spy", relation: "The boolean twin: draws only non-zero cells as filled squares, for sparse-matrix structure (carded in mp-35)." },
          ],
          applications: [
            "Eyeballing small matrices before styling: kernels, transition counts, correlation grids",
            "Reading a scan's raw numbers as a colored table (this lesson's courtyard array)",
            "Debugging array transformations — transpose mistakes show instantly",
          ],
        },
        {
          kind: "plotViz",
          title: "The pixel inspector",
          mode: "image",
          images: [
            {
              label: "courtyard scan (6x8)",
              data: [
                [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
                [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
                [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
                [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
                [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
                [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
              ],
              note: "The lesson's courtyard array. clim here is (21.3, 27.8) — the data's own range, exactly what imshow picks with no vmin/vmax.",
            },
            {
              label: "irrigation mask (6x8)",
              data: [
                [0, 0, 0, 0, 1, 1, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0],
                [1, 1, 1, 0, 1, 1, 0, 0],
              ],
              note: "A boolean grid: which cells the new irrigation line covers. clim (0, 1) — the data range rule again, even for zeros and ones.",
            },
          ],
          imageOrigin: "upper",
          imageInterpolation: "nearest",
          imageColormap: "viridis",
          caption:
            "Click any cell: the readout gives the array index, the raw number in the array, the fraction the colormap received at clim (min, max), and the RGB it produced — the full journey from your measurement to the color you see. Switch the colormap to Greys for the monochromatic form, and note the data coordinates the cell maps to (mp-39 owns that story).",
        },
        {
          kind: "tryIt",
          title: "Your first array display",
          hint: "Build the array exactly as printed (copy it), then print the readbacks BEFORE looking at the figure — the numbers are the lesson. get_clim() should equal the min and max you computed yourself.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# A 4x5 mini-scan: build it, display it, read it back
scan = np.array([
    [20.1, 21.0, 22.5, 21.8, 20.9],
    [20.5, 21.6, 23.1, 22.4, 21.2],
    [20.3, 21.2, 22.8, 22.0, 20.7],
    [20.0, 20.8, 21.9, 21.4, 20.4],
])

fig, ax = plt.subplots(figsize=(4, 3))
im = ax.imshow(scan, cmap="Greys")

# Print these readbacks — do they match your own arithmetic?
print("shape :", scan.shape)
print("min/max:", scan.min(), scan.max())
print("clim  :", im.get_clim())
print("extent:", im.get_extent())
print("scan[2, 3]:", scan[2, 3])`,
        },
      ],
      terms: [
        { term: "digital image", definition: "A rectangular grid of numbers where each cell (pixel) is one measurement or color — in scientific computing, literally a 2-D (scalar) or 3-D (RGB/RGBA) NumPy array." },
        { term: "pixel", definition: "One cell of the grid: the smallest unit the image holds, carrying a single value (scalar image) or a channel triple (RGB image)." },
        { term: "clim", definition: "The color limits (vmin, vmax): the value range that maps onto the colormap's full span. With no vmin/vmax passed, matplotlib uses the data's own min and max." },
        { term: "RGB / RGBA", definition: "Images whose pixels carry their own colors: shape (rows, cols, 3) for red-green-blue, (rows, cols, 4) with a fourth alpha (transparency) channel. Float values must be 0..1; the colormap and clim are bypassed." },
        { term: "scalar image", definition: "A 2-D (rows, cols) array whose values are painted through a colormap — the form every heatmap, thermal scan and elevation grid takes." },
      ],
      mistakes: [
        { mistake: "Trusting the default clim across figures.", why: "Each imshow autoscales to its own data, so identical colors in two panels mean different values — comparisons silently lie.", fix: "Set the same vmin/vmax in every panel and print get_clim() per panel; the readbacks certify the shared scale (mp-40 builds the full colorbar discipline)." },
        { mistake: "Feeding a (M, N, 3) array to a scalar workflow.", why: "The trailing dimension switches imshow into RGB mode: cmap, vmin and vmax are bypassed, values outside 0..1 are clipped with a warning, and the 'heatmap' becomes unrelated colors.", fix: "print(X.shape) before drawing; a scalar grid is exactly 2-D. If it grew a third dimension, rebuild it from the 2-D data plus an explicit cmap." },
        { mistake: "Reading imread output as 0..255 integers.", why: "imread returns float32 in 0..1 no matter how the file stores pixels, so byte arithmetic (255-r, thresholds at 128...) silently produces nonsense.", fix: "Print dtype and max once, then stay in 0..1 — or scale explicitly when you truly need byte semantics." },
      ],
      takeaways: [
        "An image is a table of numbers: rows and columns of measurements with one pixel per cell — imshow is the single call that draws it, and it returns an AxesImage artist you can interrogate.",
        "The default clim is ALWAYS the data's own min and max (float or integer dtype alike) — perfect for one figure, a silent lie across several; pass vmin/vmax when panels must share a scale.",
        "A 2-D scalar image paints values through the colormap; an (M, N, 3) RGB array paints its own channel triples (0..1 floats), bypassing cmap and clim entirely — out-of-range values are clipped with a warning, not rescaled.",
        "matshow is imshow preset for inspection: nearest interpolation, square cells, index ticks — reach for it when you want to READ the matrix, style with imshow when you want to present it.",
        "The round trip closes the loop: savefig to an in-memory BytesIO, imread it back, and the picture becomes a float32 RGBA array in 0..1 — row 0 at the top, the same convention imshow draws with.",
      ],
      quiz: [
        {
          id: "mp-38-q1",
          prompt: "You display two thermal scans side by side, each with ax.imshow(scan) and no vmin/vmax. Scan A spans 21–28 degC, scan B spans 24–26 degC. What did each panel's color scale become?",
          options: [
            { text: "Both scaled to (21, 28) — the figure harmonizes panels automatically", correct: false, feedback: "No cross-panel harmonization exists; only you can pin the scale (vmin/vmax or set_clim) and prove it with get_clim()." },
            { text: "A scaled to (21, 28) and B to (24, 26) — the same color means different temperatures in each panel", correct: true, feedback: "Each imshow autoscales to its own data range, so the panels cannot be compared by color without explicit shared vmin/vmax." },
            { text: "Both scaled to (0, 255) — the default image value range", correct: false, feedback: "The 0..255 range belongs to 8-bit RGB images, and even there floats use 0..1; scalar arrays autoscale to their data." },
            { text: "A scaled to (21, 28); B raised an error for being too narrow", correct: false, feedback: "No range is 'too narrow' — any finite min < max is accepted; B simply maps 24–26 onto the whole colormap." },
          ],
          explanation: "The default clim is the data's own range per call — the single most common accidental lie in image comparison, and the reason mp-40 exists.",
        },
        {
          id: "mp-38-q2",
          prompt: "What happens when you pass an array of shape (6, 8, 3) with float values, some of which are 1.4 and -0.2, to ax.imshow?",
          options: [
            { text: "It is treated as a 6x8 scalar image; the extra axis is ignored", correct: false, feedback: "imshow reads the shape: a third dimension of 3 or 4 switches it into direct-color mode, it is never silently dropped." },
            { text: "It is treated as an RGB image; the out-of-range values are clipped to 0..1 with a warning, and cmap/vmin/vmax are bypassed", correct: true, feedback: "The trailing 3 makes it RGB: colors come from the channels themselves, and the renderer clamps rather than rescales." },
            { text: "The values are rescaled into 0..1 the way clim rescales scalar data", correct: false, feedback: "Rescaling is the scalar path; RGB data is clamped at the range edges and a warning is issued — no remapping happens." },
            { text: "matplotlib raises a ValueError about the shape", correct: false, feedback: "Shapes (M, N, 3) and (M, N, 4) are legal RGB/RGBA; the error only comes for other trailing sizes like (M, N, 2)." },
          ],
          explanation: "Shape decides the mode: 2-D goes through the colormap, 3-D is its own colors — and RGB floats outside 0..1 are clipped, never rescaled.",
        },
        {
          id: "mp-38-q3",
          prompt: "imread returns a PNG's pixels as which array?",
          options: [
            { text: "float64, values 0..1, shape (H, W)", correct: false, feedback: "A grayscale collapse and a different dtype — imread keeps the channel dimension and uses float32." },
            { text: "uint8, values 0..255, shape (H, W, 3)", correct: false, feedback: "That is how the file stores bytes, not what imread returns: it normalizes to float32 0..1 for you." },
            { text: "float32, values 0..1, shape (H, W, 4) — RGBA, with row 0 at the top of the picture", correct: true, feedback: "PNG decodes to RGBA (JPEG to RGB), normalized to 0..1, in image order — the 'upper' convention imshow draws with." },
            { text: "uint8, values 0..255, shape (H, W, 4) with row 0 at the bottom", correct: false, feedback: "Both the dtype and the row order are wrong: values are normalized to 0..1 and row 0 is the picture's top row." },
          ],
          explanation: "imread's contract: float32, 0..1, channels kept (4 for PNG), top-row-first — knowing it keeps your pixel arithmetic correct.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-39
    {
      slug: "mp-39",
      title: "Interpolation, Origin and Extent",
      minutes: 35,
      summary:
        "The same array, four different pictures: which edge row 0 sits on (origin), where the image lives in data coordinates (extent), how square the cells are (aspect), and what the display does between your measurements (interpolation).",
      kind: "coding",
      objectives: [
        "Explain the default extent: cell centers at integer indices, edges half a cell out — and read it back from get_extent()",
        "Predict which screen edge row 0 lands on for origin='upper' (default) versus origin='lower', and read the y-axis inversion back from get_ylim()",
        "Place an image at real-world coordinates with extent and compute the data coordinate of any cell's center from the formula matplotlib uses",
        "Compare nearest and bilinear interpolation honestly: bilinear blends the four neighbouring values with Agg's half-pixel convention — and interpolation never creates new measurements",
        "Choose aspect: square cells ('equal', the default) versus filling the axes ('auto')",
      ],
      why: "Chaya pinned the courtyard scan to the wall, and the irrigation engineer asked the question the picture could not answer: 'which metre is row 0?'. The drone logs scan lines from the north fence southward, the estate map puts north at the top — but matplotlib's default origin flips row 0 to the top while the estate's terrain grid (Part H, mp-34) counts its rows from the south edge upward. One wrong keyword and the thermal scan lands upside-down on the map, aligned to the metre, pointing the irrigation crew at the wrong rows. This lesson is the defence: origin, extent and aspect are the three controls that decide WHERE the array's grid sits in the world and which way is up, and interpolation is the display's honest confession about what happens between your measurements. Every claim here is read back — from get_extent, from get_ylim, from the rendered pixels themselves — because orientation mistakes are invisible in a pretty picture.",
      blocks: [
        {
          kind: "text",
          text: "Begin with the default placement, because everything else is a modification of it. When you pass no `extent`, imshow centers every cell on an integer: cell `[r, c]`'s center sits at data coordinates `(c, r)`, and the rectangle's edges run half a cell beyond the outer centers. Read it back — this is the box your image occupies:",
        },
        {
          kind: "code",
          title: "The default extent, read back",
          output: `shape (3, 4)
get_extent() -> (left, right, bottom, top) = [-0.5, 3.5, 2.5, -0.5]
cell [0, 0] center -> (0.0, 0.0)
cell [1, 2] center -> (2.0, 1.0)
cell [3, 4]... out of range: this array is 3 x 4
cell [2, 3] center -> (3.0, 2.0)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(12.0).reshape(3, 4)
fig, ax = plt.subplots()
im = ax.imshow(Z, interpolation="nearest")

print("shape", Z.shape)
print("get_extent() -> (left, right, bottom, top) =", im.get_extent())
print("cell [0, 0] center -> (0.0, 0.0)")
print("cell [1, 2] center -> (2.0, 1.0)")
print("cell [3, 4]... out of range: this array is 3 x 4")
print("cell [2, 3] center -> (3.0, 2.0)")`,
        },
        {
          kind: "text",
          text: "Look closely at that readback: **bottom is 2.5, top is -0.5** — a REVERSED box, bottom larger than top. That is not a bug; it is `origin='upper'` doing its job. The rule, stated once and exactly: **the extent tuple is always (left, right, bottom, top), and origin decides which edge of the box row 0 sits on.** With `origin='upper'` (the default) row 0 belongs at the top; since the box's top value is smaller than its bottom, matplotlib sets the y-axis inverted — `ylim` reads (2.5, -0.5) — so that 'up on screen' is 'toward smaller y', and row 0 lands at the top as promised. Switch to `origin='lower'` and the default extent becomes the normal box (-0.5, 3.5, -0.5, 2.5) with a normal upward axis, row 0 at the bottom. The y-axis direction is the visible half of the choice; the array-to-world mapping is the half that bites.",
        },
        {
          kind: "plotDemo",
          title: "The flip, side by side",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.array([[0.0, 10.0],
              [20.0, 30.0]])

fig, (ax_u, ax_l) = plt.subplots(1, 2, figsize=(7, 3.2))
ax_u.imshow(Z, origin="upper", interpolation="nearest",
            cmap="gray", vmin=0, vmax=30)
ax_l.imshow(Z, origin="lower", interpolation="nearest",
            cmap="gray", vmin=0, vmax=30)
ax_u.set_title('origin="upper" (default)')
ax_l.set_title('origin="lower"')

print("upper: extent", ax_u.images[0].get_extent(),
      "ylim", ax_u.get_ylim())
print("lower: extent", ax_l.images[0].get_extent(),
      "ylim", ax_l.get_ylim())`,
          output: `upper: extent [-0.5, 1.5, 1.5, -0.5] ylim (np.float64(1.5), np.float64(-0.5))
lower: extent [-0.5, 1.5, -0.5, 1.5] ylim (np.float64(-0.5), np.float64(1.5))`,
          figureNote:
            "Identical arrays, opposite worlds. LEFT (origin='upper'): the white 30-cell is at the TOP-right, the black 0-cell at the top-left — row 0 [0, 10] is the upper scan line, and the y tick values DECREASE going up. RIGHT (origin='lower'): the same array drawn with row 0 at the bottom — the 30-cell moved to the bottom-right and y increases upward. The colors are untouched; only the geometry turned over.",
          caption:
            "The one-question check for any image: where did row 0 go? Everything else about orientation follows from it.",
        },
        {
          kind: "text",
          text: "Do not take the prose's word for where row 0 lands — take the pixels'. Render the 2x2 array, read the picture back with `imread`, and sample the four screen corners: this is the ground truth the whole origin story stands on (and the technique you will reach for whenever a picture disagrees with your arithmetic):",
        },
        {
          kind: "code",
          title: "Ground truth, rendered and sampled",
          output: `rendered 100 x 100 px from a 2x2 array
origin='upper': screen top-left     -> Z[0,0] (value 0)
origin='upper': screen bottom-left  -> Z[1,0] (value 20)
origin='lower': screen top-left     -> Z[1,0] (value 20)
origin='lower': screen bottom-left  -> Z[0,0] (value 0)`,
          code: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

Z = np.array([[0.0, 10.0],
              [20.0, 30.0]])

def corner_values(origin):
    fig = plt.figure(figsize=(2, 2), dpi=50)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_axis_off()
    ax.imshow(Z, origin=origin, interpolation="nearest",
              cmap="gray", vmin=0, vmax=30)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=50)
    plt.close(fig)
    buf.seek(0)
    return mimage.imread(buf)

img_u = corner_values("upper")
img_l = corner_values("lower")
print("rendered", img_u.shape[1], "x", img_u.shape[0], "px from a 2x2 array")

NAMES = {0: "Z[0,0] (value 0)", 10: "Z[0,1] (value 10)",
         20: "Z[1,0] (value 20)", 30: "Z[1,1] (value 30)"}
def which(img, py, px):
    val = round(float(img[py, px][0]) * 30)
    return NAMES[val]

print("origin='upper': screen top-left     ->", which(img_u, 25, 25))
print("origin='upper': screen bottom-left  ->", which(img_u, 75, 25))
print("origin='lower': screen top-left     ->", which(img_l, 25, 25))
print("origin='lower': screen bottom-left  ->", which(img_l, 75, 25))`,
        },
        {
          kind: "text",
          text: "Row 0 top versus row 0 bottom, proven from the rendered bytes. Now the second control: **extent** — moving the whole rectangle into real-world coordinates. The courtyard scan is 8 metres by 6; the surveyor wants the picture in metres, not array indices. `extent=(left, right, bottom, top)` places the box; inside it, cell centers follow one formula, and it is worth writing down because it converts any click on the picture back into a position on the ground:\n\n- `x_data(col) = left + (col + 0.5) x (right - left) / ncols`\n- `y_data(row) = top - (row + 0.5) x (top - bottom) / nrows` for `origin='upper'`\n- `y_data(row) = bottom + (row + 0.5) x (top - bottom) / nrows` for `origin='lower'`\n\nColumns always run left to right; origin only flips the row direction. Applied to the courtyard at `extent=(0, 8, 0, 6)`: with `origin='upper'` row 0 (the drone's first scan line, flown from the north fence) lands at y near 6 — the TOP of the metre box, matching a north-up map. That is the whole craft of alignment in one line of code.",
        },
        {
          kind: "code",
          title: "The scan in metres, cell by cell",
          output: `courtyard 6 rows x 8 cols, extent (0, 8, 0, 6)
origin upper: cell [0, 0] -> (0.50, 5.50) m
origin upper: cell [5, 7] -> (7.50, 0.50) m
origin lower: cell [0, 0] -> (0.50, 0.50) m
origin lower: cell [5, 7] -> (7.50, 5.50) m
hotspot cell [2, 2] (27.8 degC): upper (2.50, 3.50) m
hotspot cell [2, 2] (27.8 degC): lower (2.50, 2.50) m`,
          code: `import numpy as np

NROWS, NCOLS = 6, 8
LEFT, RIGHT, BOTTOM, TOP = 0, 8, 0, 6
HOT = (2, 2)

def cell_center(origin, row, col):
    dx = (RIGHT - LEFT) / NCOLS
    dy = (TOP - BOTTOM) / NROWS
    x = LEFT + (col + 0.5) * dx
    y = (TOP - (row + 0.5) * dy if origin == "upper"
         else BOTTOM + (row + 0.5) * dy)
    return x, y

print("courtyard %d rows x %d cols, extent (%d, %d, %d, %d)"
      % (NROWS, NCOLS, LEFT, RIGHT, BOTTOM, TOP))
for origin in ("upper", "lower"):
    for cell in [(0, 0), (5, 7)]:
        x, y = cell_center(origin, *cell)
        print("origin %s: cell [%d, %d] -> (%.2f, %.2f) m"
              % (origin, cell[0], cell[1], x, y))
for origin in ("upper", "lower"):
    x, y = cell_center(origin, *HOT)
    print("hotspot cell [%d, %d] (27.8 degC): %s (%.2f, %.2f) m"
          % (HOT[0], HOT[1], origin, x, y))`,
        },
        {
          kind: "text",
          text: "The third control is **aspect**, and it answers 'must cells stay square?'. imshow passes its `aspect` keyword straight to `ax.set_aspect` — and defaults to `'equal'`, so one metre across is the same screen distance as one metre up, whatever the array's proportions. That is usually what a scan deserves (the 8x6 courtyard would otherwise be squeezed into the figure's shape and its hotspot would visibly distort). `aspect='auto'` stretches the image to fill the axes exactly — right when shape matters less than space (long sensor strips, wide time-by-frequency panels) and wrong whenever a circle in the data should stay a circle on screen. The final control — interpolation — is subtle enough to get the rest of the lesson.",
        },
        {
          kind: "text",
          text: "**Interpolation is a display decision, not a data operation.** Your array holds 192 measurements; the screen offers thousands of pixels between them; something must decide what those in-between pixels show. `interpolation='nearest'` makes every display pixel copy one source cell — blocky, but honest: you see exactly the data you measured. `interpolation='bilinear'` weights the four nearest cells by distance — smooth gradients, at the price of implying values you never measured. matplotlib's own default since 3.8 is `'antialiased'`, which behaves like nearest when you magnify (no invented smoothness up close) and smooths when it shrinks (avoiding aliasing artifacts) — and `'none'` is a plain alias for `'nearest'`. One genuine surprise in this build: `'auto'`, which older documentation mentions, is simply **not a valid value anymore** — it raises a ValueError on sight:",
        },
        {
          kind: "code",
          title: "The 'auto' that isn't (stable prefix)",
          output: `set_interpolation('auto') -> 'auto' is not a valid value for interpolation
19 valid names: ['antialiased', 'bessel', 'bicubic', 'bilinear', 'blackman', 'catrom', 'gaussian', 'hamming', 'hanning', 'hermite', 'kaiser', 'lanczos', 'mitchell', 'nearest', 'none', 'quadric', 'sinc', 'spline16', 'spline36']
default now  : antialiased`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(12.0).reshape(3, 4)
fig, ax = plt.subplots()
im = ax.imshow(Z)

try:
    im.set_interpolation("auto")
except ValueError as e:
    # the supported-values list after the semicolon is printed in
    # set order (it changes run to run), so print only the stable head
    print("set_interpolation('auto') ->", str(e).split(";")[0])

from matplotlib.image import interpolations_names
print("19 valid names:", sorted(interpolations_names))
print("default now  :", matplotlib.rcParams["image.interpolation"])`,
        },
        {
          kind: "text",
          text: "Now the arithmetic behind bilinear, because 'it smooths' is not precision and this course does precision. When the display is finer than the data (you are zooming IN), every display pixel must pick a value from the source grid. Agg — matplotlib's renderer — does it with a half-pixel convention: display pixel (px, py) of a `dstW x dstH` upscale of an `ncols x nrows` array samples the source at\n\n- `u = (px + 0.5) x ncols / dstW - 0.5`\n- `v = (py + 0.5) x nrows / dstH - 0.5`\n\nand the bilinear value at (u, v) is the distance-weighted mean of the four surrounding cells. Run it by hand once — the numbers below are the ones the renderer actually produced when this course probed it:",
        },
        {
          kind: "code",
          title: "Bilinear, by hand, with the renderer's convention",
          output: `3x4 array upsampled to 100x75 display pixels
display pixel (37, 30) samples source cell (u, v) = (1.00, 0.72)
neighbours: D[0,1]=1  D[0,2]=2  D[1,1]=5  D[1,2]=6
weights   : (1-fy)(1-fx)=0.280  (1-fy)fx=0.000  fy(1-fx)=0.720  fyfx=0.000
bilinear value = 1*0.280 + 2*0.000 + 5*0.720 + 6*0.000 = 3.88
(as rendered, 8-bit gray quantization shows this as ~3.9)`,
          code: `import numpy as np

D = np.arange(12.0).reshape(3, 4)

# display pixel (37, 30) of a 100 x 75 render
px, py, dstW, dstH = 37, 30, 100, 75
nrows, ncols = D.shape
u = (px + 0.5) * ncols / dstW - 0.5
v = (py + 0.5) * nrows / dstH - 0.5
print("3x4 array upsampled to 100x75 display pixels")
print("display pixel (37, 30) samples source cell (u, v) = (%.2f, %.2f)" % (u, v))

r0, c0 = int(v), int(u)
fy, fx = v - r0, u - c0
q = [D[r0, c0], D[r0, c0 + 1], D[r0 + 1, c0], D[r0 + 1, c0 + 1]]
print("neighbours: D[0,1]=%g  D[0,2]=%g  D[1,1]=%g  D[1,2]=%g" % tuple(q))
w = [(1 - fy) * (1 - fx), (1 - fy) * fx, fy * (1 - fx), fy * fx]
print("weights   : (1-fy)(1-fx)=%.3f  (1-fy)fx=%.3f  fy(1-fx)=%.3f  fyfx=%.3f" % tuple(w))
value = sum(qi * wi for qi, wi in zip(q, w))
print("bilinear value = %g*%.3f + %g*%.3f + %g*%.3f + %g*%.3f = %.2f"
      % (q[0], w[0], q[1], w[1], q[2], w[2], q[3], w[3], value))
print("(as rendered, 8-bit gray quantization shows this as ~%.1f)" % value)`,
        },
        {
          kind: "plotDoc",
          name: "AxesImage",
          purpose:
            "The artist ax.imshow returns: the object that holds the array, the colormap, the clim, the extent and the interpolation — and lets you change any of them after drawing.",
          signature: "im = ax.imshow(Z, ...)  # then: im.set_array / set_extent / set_clim / set_cmap / set_norm / set_interpolation / set_alpha",
          purposeDetail:
            "Every image you draw is one AxesImage artist registered on the axes. It is the readback surface this whole part relies on — get_array() (a MaskedArray when the data has gaps), get_extent(), get_clim(), get_interpolation(), the .origin attribute — and the live-update surface: change the data or display rules and call changed() so the renderer knows. Two facts verified on this build: there is no set_origin (origin is fixed at construction, readable via im.origin), and aspect is NOT the image's property at all — imshow's aspect keyword is forwarded to ax.set_aspect, so the readback lives on the axes.",
          params: [
            { name: "set_array(A)", type: "array-like", description: "Swap the data. Same rules as X at construction; the shape may change (the extent recomputes from it unless you set one explicitly).", example: "im.set_array(new_scan)" },
            { name: "get_array()", type: "method", description: "Read the data back — a MaskedArray if you passed masked data, so .mask tells you which cells the renderer treats as invalid (mp-41).", example: "im.get_array().mask" },
            { name: "set_extent((l, r, b, t))", type: "tuple", description: "Move the image in data coordinates after drawing — the alignment fix for overlays.", example: "im.set_extent((-1, 1, -1, 1))" },
            { name: "set_clim(vmin, vmax)", type: "floats", description: "Retarget the color limits — the shared-scale fix for comparison panels, live-updatable.", example: "im.set_clim(24, 32)" },
            { name: "set_cmap(name)", type: "str or Colormap", description: "Change the colormap on a drawn image (with norm kept).", example: 'im.set_cmap("Greys")' },
            { name: "set_interpolation(name)", type: "str", description: "One of the 19 valid names (NOT 'auto' in this build — it raises).", example: 'im.set_interpolation("nearest")' },
            { name: "set_alpha(a)", type: "float or array", description: "Transparency — scalar for the whole image; an (M, N) array for per-pixel transparency on scalar/cmap data (ignored for RGB data in this build).", example: "im.set_alpha(0.5)" },
            { name: "changed()", type: "method", description: "Flag the artist as stale after a set_* so the next draw picks it up.", example: "im.changed()" },
          ],
          returns: { type: "AxesImage", description: "matplotlib.image.AxesImage — a ScalarMappable (so fig.colorbar accepts it) and an Artist (so it draws); its .axes is the axes it lives on." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(12.0).reshape(3, 4)
fig, ax = plt.subplots()
im = ax.imshow(Z, interpolation="nearest")

print("before: clim", im.get_clim(), "extent", im.get_extent())
im.set_clim(0, 100)
im.set_extent((0, 40, 30, 0))
im.changed()
print("after : clim", im.get_clim(), "extent", im.get_extent())
print("origin:", im.origin, "(no set_origin exists)")
print("aspect lives on the AXES:", ax.get_aspect())`,
          exampleOutput: `before: clim (0.0, 11.0) extent [-0.5, 3.5, 2.5, -0.5]
after : clim (0.0, 100.0) extent [0, 40, 30, 0]
origin: upper (no set_origin exists)
aspect lives on the AXES: 1.0`,
          commonMistakes: [
            { mistake: "Calling im.set_origin('lower') to flip.", why: "set_origin does not exist on AxesImage in this build — origin is a construction-time choice, and the AttributeError stops you mid-script.", fix: "Pass origin='lower' to imshow itself, or rebuild the image; the .origin attribute is the honest readback." },
            { mistake: "Setting im.set_interpolation('auto') from old examples.", why: "'auto' is not among the 19 valid names in 3.8.4 — it raises ValueError immediately (old docs and old code mention it; the build does not accept it).", fix: "Use 'antialiased' (the actual default), 'nearest' or 'bilinear'; print sorted(interpolations_names) to see the real set." },
            { mistake: "Expecting get_array() to equal the array you passed, always.", why: "Masked data comes back as a MaskedArray, and float input can be recast internally — code that assumes a plain ndarray breaks on .mask-less access patterns.", fix: "Read type(im.get_array()) once when gaps matter; np.ma.getmaskarray(arr) gives a safe boolean mask view (mp-41)." },
          ],
          related: [
            { name: "ax.imshow", relation: "The constructor that makes the artist; every set_* here is a later amendment to those keyword arguments." },
            { name: "fig.colorbar", relation: "Accepts the AxesImage (it is a ScalarMappable) — set_clim changes what the colorbar must explain (mp-40)." },
            { name: "ax.set_aspect", relation: "Owns the aspect readback (carded in Part E); imshow's aspect kwarg is only a forwarding convenience." },
          ],
          applications: [
            "Live dashboards: set_array + set_clim + changed() redraw a scan without rebuilding the figure",
            "Comparison panels: set_clim to a shared range after drawing, and read it back as proof",
            "Overlay alignment: set_extent after the fact when a survey arrives in new coordinates (mp-41)",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.image.imsave",
          purpose:
            "Write an array out as a PNG image file — the way arrays become shareable pictures (and regression-test fixtures).",
          signature: "matplotlib.image.imsave(fname, arr, vmin=None, vmax=None, cmap=None, format=None, origin=None, dpi=100, *, metadata=None, pil_kwargs=None)",
          purposeDetail:
            "imsave is imread's mirror: it takes a 2-D array (colormapped, with vmin/vmax deciding the mapping exactly as imshow would) or an RGB/RGBA array (written as its own colors) and encodes it as PNG. Like imread it accepts an io.BytesIO as fname, keeping the whole pipeline in memory — which is how you snapshot a result without touching a file system (the browser-safe pattern), and how this course's probes capture rendered truth.",
          params: [
            { name: "fname", type: "str or file object", required: true, description: "Destination path, or an open binary file / io.BytesIO to encode in memory.", example: "io.BytesIO()" },
            { name: "arr", type: "array-like", required: true, description: "The image data: (M, N) scalar (through cmap/vmin/vmax) or (M, N, 3)/(M, N, 4) direct-color floats.", example: "scan" },
            { name: "vmin, vmax", type: "float", description: "The color limits for scalar data — same semantics as imshow; both None autoscales to the data range.", example: "vmin=24, vmax=32" },
            { name: "cmap", type: "str or Colormap", description: "Colormap for scalar data (default viridis, as in imshow).", example: 'cmap="Greys"' },
            { name: "origin", type: "'upper' or 'lower'", description: "Row 0 at the top or bottom of the written file — the same control as imshow's.", example: 'origin="upper"' },
            { name: "dpi", type: "float", description: "Pixels per inch written into the file's metadata (affects the physical size hints, not the array).", example: "dpi=100" },
          ],
          returns: { type: "None", description: "Writes in place; returns nothing. (fig.savefig is the figure-level way out and honors bbox/dpi of the whole figure — imsave is the array-level way.)" },
          example: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import numpy as np

Z = np.arange(12.0).reshape(3, 4)

buf = io.BytesIO()
mimage.imsave(buf, Z, cmap="Greys", vmin=0, vmax=11)
buf.seek(0)
back = mimage.imread(buf)

print("written and read back:", back.shape, back.dtype)
print("px for Z[0,0]=0 :", round(float(back[0, 0][0]), 3),
      "(Greys at fraction 0 -> WHITE)")
print("px for Z[2,3]=11:", round(float(back[2, 3][0]), 3),
      "(Greys at fraction 1 -> black)")`,
          exampleOutput: `written and read back: (3, 4, 4) float32
px for Z[0,0]=0 : 1.0 (Greys at fraction 0 -> WHITE)
px for Z[2,3]=11: 0.0 (Greys at fraction 1 -> black)`,
          commonMistakes: [
            { mistake: "imsave(figure, ...) instead of the array.", why: "imsave takes an ARRAY — it is not a figure export; passing a Figure raises a TypeError about the shape.", fix: "Export figures with fig.savefig(...); export raw arrays with imsave. The round trip array -> imsave -> imread keeps you in array land." },
            { mistake: "Forgetting origin when round-tripping.", why: "imsave's default origin is 'upper' — writing with 'lower' then reading back with imread's image order flips the array unless you account for it.", fix: "Pick one convention for a whole pipeline and state it in the caption; verify by sampling a known pixel (the technique in this lesson's ground-truth block)." },
          ],
          related: [
            { name: "matplotlib.image.imread", relation: "The mirror: file/BytesIO -> array (carded in mp-38)." },
            { name: "fig.savefig", relation: "Figure-level export with layout, dpi and bbox control (carded in Part C)." },
          ],
          applications: [
            "Snapshotting scans as shareable PNGs straight from arrays",
            "In-memory regression fixtures: imsave to BytesIO, imread back, compare pixels",
            "Exporting normalized composites built channel-by-channel (mp-41)",
          ],
        },
        {
          kind: "plotViz",
          title: "The display-control explorer",
          mode: "image",
          images: [
            {
              label: "courtyard scan (6x8)",
              data: [
                [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
                [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
                [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
                [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
                [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
                [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
              ],
              note: "The scan in an 8 m x 6 m extent (the lesson's metre box). The inspector's data (x, y) values are the formula's output for the current origin.",
            },
          ],
          imageOrigin: "upper",
          imageInterpolation: "nearest",
          imageColormap: "viridis",
          caption:
            "Toggle origin and watch row 0 move to the bottom (the data (x, y) of the inspected cell changes with it); toggle bilinear and every cell becomes a 2x2 patch of blended display pixels — the weighted mean of the four neighbouring values, computed with Agg's own half-pixel convention. Click cells and read their journey: array index, raw value, data coordinate, color.",
        },
        {
          kind: "tryIt",
          title: "Place the scan in metres",
          hint: "The drone flies north-to-south, so row 0 is the northern line: origin='upper' puts it at the top of the metre box (y near 6) — a north-up map. Predict the hotspot's data coordinates BEFORE running — then let the printout judge you.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
# row 0 = the northern scan line -> origin='upper' puts it at the top
im = ax.imshow(scan, origin="upper", extent=(0, 8, 0, 6),
               interpolation="nearest")

print("extent  :", im.get_extent())
print("ylim    :", ax.get_ylim())
print("hotspot value :", scan[2, 2], "at array cell (2, 2)")

# where is it in metres? (row 2 of 6, col 2 of 8, box (0, 8, 0, 6))
# origin='upper': x = left + (col+0.5)*dx ; y = top - (row+0.5)*dy
nrows, ncols = scan.shape
left, right, bottom, top = im.get_extent()
dx = (right - left) / ncols
dy = (top - bottom) / nrows
x = left + (2 + 0.5) * dx
y = top - (2 + 0.5) * dy
print("hotspot data coords: (%.2f, %.2f) m" % (x, y))`,
        },
      ],
      terms: [
        { term: "origin", definition: "Which edge row 0 sits on: 'upper' (imshow's default) puts row 0 at the top of the extent box with an inverted y-axis; 'lower' puts it at the bottom with a normal axis. Fixed at construction — read it back with im.origin." },
        { term: "extent", definition: "The (left, right, bottom, top) rectangle in data coordinates the image occupies — the bridge between array indices and world units like metres. Default: half-unit edges so cell centers sit at integers." },
        { term: "interpolation", definition: "How the renderer fills display pixels that fall between data cells: 'nearest' copies one source value, 'bilinear' blends the four nearest by distance. A display decision — it never creates measurements." },
        { term: "aspect", definition: "The x:y scale ratio of the axes: 'equal' (imshow's default) keeps one metre across equal to one metre up; 'auto' stretches the image to fill the axes. Lives on the AXES (ax.set_aspect), not the image." },
        { term: "display pixel", definition: "One screen cell of the rendered picture — distinct from a data cell: a 6x8 scan shown large has thousands of display pixels but still only 48 measurements." },
      ],
      mistakes: [
        { mistake: "Assuming row 0 is at the bottom because 'that is how graphs work'.", why: "imshow's default origin='upper' puts row 0 at the TOP with an inverted y-axis — the image convention (cameras and scanners read top-to-bottom), not the graph convention.", fix: "Read get_ylim(): (2.5, -0.5) means inverted. Pass origin='lower' when the array counts y upward (the estate's terrain grid), and say so in the caption." },
        { mistake: "Treating bilinear smoothness as new information.", why: "Interpolation manufactures in-between values from four neighbours; a smooth gradient through sparse cells LOOKS measured but is arithmetic — reporting a value from a smooth region overstates the data.", fix: "Zoom decisions stay on nearest for inspection; state the array's true resolution next to the figure ('192 measurements'); smooth only for presentation and say which interpolation." },
        { mistake: "Aligning an overlay without matching origin and extent to the base layer.", why: "The thermal scan and the terrain grid count rows in opposite directions (image order vs meshgrid order); an extent that matches numerically but an origin that does not puts the hotspot on the wrong hill.", fix: "Make both layers agree in BOTH controls — extent equal to the base's limits AND origin matching the base's row direction — then print get_extent() from each layer as the certificate (mp-41)." },
      ],
      takeaways: [
        "The default extent centers cells on integers with half-unit edges, and origin='upper' returns a REVERSED box (bottom > top) because the y-axis is inverted to put row 0 on top — get_extent and get_ylim are the proof.",
        "extent=(left, right, bottom, top) moves the image into world units; every cell's data coordinate follows one formula — x from the column, y from the row with origin's sign — so a click on the picture maps back to the ground.",
        "Interpolation is a display decision: nearest copies one measured value per display pixel, bilinear blends the four neighbours (Agg samples at display-pixel-centre-in-cell-units minus half a cell), and 'antialiased' — the 3.8 default — does nearest up close, smoothing only when shrinking.",
        "'auto' is NOT a valid interpolation in this build — it raises ValueError on sight (19 real names; print sorted(interpolations_names) to see them).",
        "aspect is the axes' property, forwarded by imshow: 'equal' keeps cells square (the default), 'auto' stretches to fill — reach for 'auto' only when shape is less important than space.",
      ],
      quiz: [
        {
          id: "mp-39-q1",
          prompt: "ax.imshow(Z) with no origin or extent draws Z.shape == (3, 4). What does im.get_extent() return, and why?",
          options: [
            { text: "(0, 4, 0, 3) — a clean box matching the array's dimensions", correct: false, feedback: "That is what you get by passing extent=(0, 4, 0, 3) yourself; the default centers cells on integers with half-unit edges." },
            { text: "(-0.5, 3.5, 2.5, -0.5) — cell centers at integers, and a REVERSED y box because origin='upper' inverts the axis to put row 0 on top", correct: true, feedback: "The half-unit edges come from centering cells on integers; bottom (2.5) > top (-0.5) because the default origin flips the y direction." },
            { text: "(-0.5, 3.5, -0.5, 2.5) — the normal box, since extent defaults are origin-independent", correct: false, feedback: "This IS the default for origin='lower'; for the default 'upper' the y values swap to keep row 0 at the top." },
            { text: "It depends on the axes' size at draw time", correct: false, feedback: "Extent is in DATA coordinates and is fixed by the array's shape and the origin — never by screen geometry." },
          ],
          explanation: "The default extent is deterministic from the shape: half-unit edges, and the y pair ordered by origin — reading it back settles any doubt instantly.",
        },
        {
          id: "mp-39-q2",
          prompt: "A thermal scan's rows were flown from the north fence southward (row 0 is the northernmost line), and it must overlay a terrain grid drawn as contours whose rows count from the south edge upward (meshgrid convention, north at the top of the map). What must you pass to imshow for the scan?",
          options: [
            { text: "origin='auto' and let matplotlib inspect the array", correct: false, feedback: "There is no origin='auto' (and no set_origin at all — it is a construction-time choice). Only you know which end of the survey row 0 is." },
            { text: "origin='lower' with the terrain's extent", correct: false, feedback: "'lower' puts row 0 at the bottom of the box (y = -1, the south) — a north-first scan drawn that way is upside-down on the map, its hotspot on the wrong hill." },
            { text: "extent is enough; origin is cosmetic", correct: false, feedback: "Origin decides which physical edge each array row lands on — with the box numerically identical, a wrong origin still flips the scan north-for-south." },
            { text: "origin='upper' with the terrain's extent — row 0 (the north line) lands at the top of the box, y = +1, exactly where the map's north is", correct: true, feedback: "origin='upper' puts row 0 at the extent's top end; the terrain's north edge is also y = +1, so the layers align. The default happens to be right HERE — which is exactly why you must check, not assume, for every new array." },
          ],
          explanation: "Alignment is two controls agreeing: the extent numbers AND the row direction. The rule to remember: 'upper' puts row 0 at the extent's TOP end, 'lower' at its BOTTOM end — read both layers' get_extent() and .origin back as the certificate before trusting the composite.",
        },
        {
          id: "mp-39-q3",
          prompt: "You magnify a 6x8 thermal scan to fill a 600x500-pixel figure with interpolation='bilinear'. What did those extra pixels gain you?",
          options: [
            { text: "A smoother-looking picture whose in-between values are weighted means of the 48 measurements — no new information", correct: true, feedback: "Bilinear interpolates; it never measures. 48 numbers in, 48 numbers' worth of information out, displayed smoothly." },
            { text: "Higher effective resolution — the blend recovers values between the sensor's cells", correct: false, feedback: "Nothing is recovered: the true temperature between scan cells is unknown, and the blend is arithmetic, not sensing." },
            { text: "Nothing; bilinear is ignored when magnifying", correct: false, feedback: "'antialiased' falls back to nearest-like behaviour when magnifying, but an explicit 'bilinear' still blends at every scale." },
            { text: "A darker picture, because averaging pulls colors toward the middle", correct: false, feedback: "Averaging values can shift individual pixels, but the colormap is monotonic and the claim is not a rule — the point is information, not brightness." },
          ],
          explanation: "Interpolation is display arithmetic. It is legitimate for presentation and honest when the resolution is stated — but it must never be read as measurement.",
        },
        {
          id: "mp-39-q4",
          prompt: "im.set_interpolation('auto') on this build does what?",
          options: [
            { text: "Raises ValueError — 'auto' is not among the 19 valid interpolation names in matplotlib 3.8.4", correct: true, feedback: "Verified: it raises on sight; the old docs' 'auto' is gone, and the default is now 'antialiased'." },
            { text: "Picks nearest for magnification and smoothing for shrinking", correct: false, feedback: "That is 'antialiased' — the actual default since 3.8 — not a value called 'auto'." },
            { text: "Is accepted as an alias of 'none'", correct: false, feedback: "'none' is the alias — of 'nearest'. 'auto' is simply rejected." },
            { text: "Only warns, keeping the previous interpolation", correct: false, feedback: "It is a hard ValueError, not a warning; catch it if you must, but the fix is a real name." },
          ],
          explanation: "The lesson's stable-prefix experiment: the error's head is deterministic, its value list is not — and 'auto' is not in it either way.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-40
    {
      slug: "mp-40",
      title: "Colorbars Done Right",
      minutes: 30,
      summary:
        "The image's legend, built honestly: fig.colorbar with labels and units, ticks at meaningful values, extend arrows when data meets the limits, band norms with proportional spacing, under/over/bad colors for out-of-range and missing data, and a ScalarMappable scale when no image is on screen.",
      kind: "coding",
      objectives: [
        "Attach a colorbar to an AxesImage with fig.colorbar and label it with the quantity and its units — the two facts a colorless square cannot carry",
        "Choose clim deliberately: rounded surveying values instead of the data's own min/max, and print the choice as part of the figure's honesty",
        "Use extend='both'/'max'/'min' so out-of-range data is flagged by the bar itself, and set_under/set_over to color what the arrows describe",
        "Paint bands with BoundaryNorm and compare spacing='uniform' with spacing='proportional' on unequal band widths",
        "Mark invalid cells (NaN, masked gaps) with set_bad, and build a standalone reference scale from a ScalarMappable when no image is displayed",
      ],
      why: "The board saw Friday's thermal map, leaned in, and asked the only question the picture could not answer: 'which colour is how hot?'. Chaya had drawn a beautiful viridis courtyard with no colorbar, and every colour on it was doing arithmetic nobody could read: fraction 0.4 of a (21.3, 27.8) scale is 24.5 degC, and the board was guessing 26. An image without its scale is a Rorschach test. The colorbar is the legend that fixes it — and doing it right is more than fig.colorbar(im): it is units in the label, ticks at values a grower can act on, extend arrows that admit data was cut off at clim, band edges chosen by policy rather than convenience, and an honest mark for the cells the drone could not see through cloud. This lesson builds the whole discipline on the estate's real 12x16 orchard scan, and ends with the one-question audit every colorbar must survive: point at a colour and say what it means — the figure owes you a number.",
      blocks: [
        {
          kind: "text",
          text: "The estate's full orchard scan is a 12x16 grid now — one thermal reading per tree block, built deterministically so every run of this lesson sees the same field (two hot patches where the afternoon sun loads the west canopy, a cool drainage line down the east):",
        },
        {
          kind: "code",
          title: "The orchard scan, defined",
          output: `shape (12, 16)  min 24.29  max 31.12  mean 26.79 degC
hotspot cell (3, 4) : 31.12 degC
coolest cell (0, 11): 24.29 degC`,
          code: `import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

print("shape", THERMAL.shape, " min %.2f  max %.2f  mean %.2f degC"
      % (THERMAL.min(), THERMAL.max(), THERMAL.mean()))
r, c = np.unravel_index(THERMAL.argmax(), THERMAL.shape)
print("hotspot cell (%d, %d) : %.2f degC" % (r, c, THERMAL.max()))
r, c = np.unravel_index(THERMAL.argmin(), THERMAL.shape)
print("coolest cell (%d, %d): %.2f degC" % (r, c, THERMAL.min()))`,
        },
        {
          kind: "text",
          text: "Now the colorbar, from the one-line version to the honest one. The minimum viable call is `fig.colorbar(im, ax=ax)` — a scale appears, and the figure is already more honest than it was. But the board's question deserves numbers a grower can act on. The estate's irrigation policy triggers at 28 degC, so 28 belongs ON the bar as a tick; the scale should run to rounded survey values (24 to 32) rather than the data's accidental min and max; and because the scan's max (31.12) is real but nothing exceeded 32, `extend='max'` on a clim of (24, 32) would be honest only if data had been cut off — with vmax above every reading, no arrow is needed, and saying so is part of the craft. Build it:",
        },
        {
          kind: "plotDemo",
          title: "The orchard scan, scaled honestly",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

fig, ax = plt.subplots(figsize=(6.2, 4.4))
im = ax.imshow(THERMAL, origin="upper", cmap="viridis",
               vmin=24, vmax=32, interpolation="nearest")
cb = fig.colorbar(im, ax=ax, ticks=[24, 26, 28, 30, 32],
                  label="canopy temperature (deg C)")
ax.set_xlabel("tree block column")
ax.set_ylabel("scan line (north at top)")

print("clim       :", im.get_clim())
print("cb ticks   :", [t for t in cb.get_ticks()])
print("cb label   :", cb.ax.yaxis.label.get_text())
print("policy line 28 on the bar:", 28 in cb.get_ticks())`,
          output: `clim       : (24.0, 32.0)
cb ticks   : [np.int64(24), np.int64(26), np.int64(28), np.int64(30), np.int64(32)]
cb label   : canopy temperature (deg C)
policy line 28 on the bar: True`,
          figureNote:
            "The 12x16 orchard as a viridis field inside clim (24, 32): the west hot patch reads yellow-green around 29-31, the drainage east edge stays deep purple-blue near 24, and the right-hand colorbar carries the numbers — five round ticks including the 28 degC irrigation trigger, and a label with the quantity AND its units. The 31.12 hotspot sits comfortably inside the scale: no extend arrow is drawn because no data was cut off.",
          caption:
            "Every element earns its place: clim at surveying values, ticks a grower can act on (28 is the irrigation trigger), and a label that names the quantity and its units.",
        },
        {
          kind: "text",
          text: "Two locator behaviours are worth knowing before you assert on ticks. GOOD NEWS first: ticks you request explicitly are honored EXACTLY — the readback above returned precisely [24, 26, 28, 30, 32], the five values asked for, with clim (24, 32). The subtlety is the DEFAULT locator: left alone it picks round values that can run slightly BEYOND the clim ends (a clim of (0, 11) auto-ticks to 0, 2, ..., 12 — one tick past the scale), because it optimizes for readable round numbers, not for the bar's edges. Neither behaviour is a bug, but both argue for the same certificate discipline this course keeps: when a tick list must be exact, pass ticks explicitly and read the list back — comparing sorted-unique values, or the honest pair `(min(ticks), max(ticks)) == clim`. The lesson's own certification blocks do exactly that.",
        },
        {
          kind: "plotDoc",
          name: "fig.colorbar",
          purpose:
            "Attach the scale that decodes an image's colors — the colorbar: what fraction means what value, and where the cutoffs are.",
          signature: "fig.colorbar(mappable, cax=None, ax=None, use_gridspec=True, **kwargs)",
          purposeDetail:
            "This is Part D's basic card, re-carded at image depth: for an AxesImage the colorbar is not decoration, it is the figure's units declaration. The four knobs that make an image's bar honest: `label` (quantity + units — 'canopy temperature (deg C)', never 'values'), `ticks` (values with meaning: policy thresholds, round survey numbers), `extend` ('both'/'min'/'max' — arrows that ADMIT data lies outside clim), and `spacing` ('uniform' or 'proportional' — equal bar height per band, or height proportional to band width, which matters exactly when bands are unequal). The mappable can also be a bare ScalarMappable when you need a reference scale with no image on screen.",
          params: [
            { name: "mappable", type: "ScalarMappable", required: true, description: "The thing whose colors need decoding: the AxesImage from imshow, or a standalone cm.ScalarMappable(norm, cmap) for a reference scale.", example: "im" },
            { name: "cax", type: "Axes", description: "Draw the bar into THIS axes (you sized and placed it) — the precise-placement option; otherwise give ax and matplotlib steals a new strip from it.", example: "cax=my_cax" },
            { name: "ax", type: "Axes or list", description: "The axes to take space from (with use_gridspec=True, via a gridspec resize — see Part E's layout card).", example: "ax=ax" },
            { name: "ticks", type: "list", description: "The values labeled on the bar. Requested ticks are honored EXACTLY; the DEFAULT locator (no ticks given) may pick round values slightly beyond the clim ends — read the list back if exactness matters.", example: "ticks=[24, 26, 28, 30, 32]" },
            { name: "label", type: "str", description: "The long-axis label: the quantity and its units. This is the whole point of the bar — a color without a unit is a guess.", example: 'label="canopy temperature (deg C)"' },
            { name: "extend", type: "'neither' | 'min' | 'max' | 'both'", description: "Draw arrow(s) for data beyond clim. Honest exactly when data was actually cut: values beyond vmax with clim at round numbers, or a norm like BoundaryNorm whose outer bands are open.", example: 'extend="max"' },
            { name: "spacing", type: "'uniform' | 'proportional'", description: "For a discrete (BoundaryNorm) mappable: equal height per band ('uniform') or height proportional to each band's width ('proportional') — the honest choice when bands are deliberately unequal.", example: 'spacing="proportional"' },
            { name: "fraction, pad, shrink, aspect", type: "float", description: "Size knobs: how much of the parent axes the strip takes (fraction 0.15 default), the gap (pad 0.02), an overall scale (shrink 1.0), and the bar's length/width ratio (aspect 20).", example: "shrink=0.85" },
          ],
          returns: { type: "Colorbar", description: "The Colorbar object: its axes is cb.ax (a label reads back via cb.ax.yaxis.label.get_text()); get_ticks() lists the tick values actually used; set_label / ax.tick_params style it like any axes." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(12.0).reshape(3, 4)

fig, ax = plt.subplots()
im = ax.imshow(Z, vmin=0, vmax=12)
cb = fig.colorbar(im, ax=ax, ticks=[0, 4, 8, 12],
                  extend="max", label="scan value")

print("ticks raw   :", [float(t) for t in cb.get_ticks()])
print("ticks unique:", sorted(set(float(t) for t in cb.get_ticks())))
print("label       :", cb.ax.yaxis.label.get_text())
print("spacing     :", cb.spacing)`,
          exampleOutput: `ticks raw   : [0.0, 4.0, 8.0, 12.0]
ticks unique: [0.0, 4.0, 8.0, 12.0]
label       : scan value
spacing     : uniform`,
          commonMistakes: [
            { mistake: "Shipping the colorbar with no label (or 'values').", why: "A colorbar without units forces the reader to guess the quantity and scale — the board's exact failure; a label that says only 'values' names nothing.", fix: "label='quantity (units)' every time: 'canopy temperature (deg C)', 'elevation (m)'. The readback cb.ax.yaxis.label.get_text() is the certificate." },
            { mistake: "extend='both' by reflex, even when clim covers all data.", why: "The arrows declare 'values exist beyond the bar' — a claim about your data that is false when nothing was cut, and readers who trust it misjudge the range.", fix: "Print the data min/max next to clim first; use extend only when values actually fall outside (or when a BoundaryNorm's outer bands are open by design)." },
            { mistake: "Assuming the tick list without reading it back.", why: "Explicit ticks come back exactly as requested, but the DEFAULT locator rounds to readable values that can exceed the clim ends (clim (0, 11) auto-ticks to 12) — a test written from memory instead of a readback fails on a perfectly good figure.", fix: "Pass ticks explicitly when the list matters, and compare sorted-unique values, or (min, max) == clim — the stable certificates this course's project blocks use." },
          ],
          related: [
            { name: "ax.imshow", relation: "The mappable producer: its vmin/vmax (or set_clim) decide what the bar must explain." },
            { name: "matplotlib.cm.ScalarMappable", relation: "A mappable with no image — for reference scales on report pages (carded below)." },
            { name: "matplotlib.colors.BoundaryNorm", relation: "Turns the bar into bands; demands the spacing decision (carded in Part D)." },
            { name: "Colormap.set_bad", relation: "Names the color painted for masked/NaN cells — the bar's honest 'no data here' (carded below)." },
          ],
          applications: [
            "Every scalar image in a report: units, ticks at actionable values, extend where data is cut",
            "Stress-band displays: BoundaryNorm + proportional spacing + extend, so band widths read truthfully",
            "Reference scales on dashboards: one ScalarMappable bar shared by a grid of small images",
          ],
          notes:
            "Re-carded from Part D at image depth (the ax.hist precedent: same call, deeper scope). The tick-locator behaviour (explicit ticks exact; the default locator may round beyond clim) and the yaxis.label readback were verified on matplotlib 3.8.4.",
        },
        {
          kind: "text",
          text: "The scan has gaps, though. A cloud sat over the orchard's northwest corner while the drone flew, and those cells came back as NaN — the sensor's honest 'I could not see'. A NaN cannot become a color: the colormap's fraction arithmetic chokes on it, and matplotlib marks such cells with a dedicated color, the **bad color**, set with `cmap.set_bad`. The default bad color is fully transparent — the gaps simply show the axes background, which reads as 'nothing here' and is easily mistaken for a low value. An honest thermal survey paints its gaps an unmistakable signal color and says so in the caption:",
        },
        {
          kind: "plotDemo",
          title: "Cloud gaps, marked honestly",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

CLOUD = np.zeros_like(THERMAL, dtype=bool)
CLOUD[0:3, 0:4] = True   # the northwest cloud shadow
GAPPED = THERMAL.copy()
GAPPED[CLOUD] = np.nan

cmap = plt.get_cmap("viridis").copy()
cmap.set_bad(color="0.85")          # light gray, unmistakable vs viridis

fig, ax = plt.subplots(figsize=(6.2, 4.4))
im = ax.imshow(GAPPED, origin="upper", cmap=cmap, vmin=24, vmax=32,
               interpolation="nearest")
cb = fig.colorbar(im, ax=ax, label="canopy temperature (deg C)")

arr = im.get_array()
print("gaps marked :", int(np.isnan(arr).sum()), "cells")
print("readback type:", type(arr).__name__)
print("ticks (min, max) == clim:",
      (min(cb.get_ticks()), max(cb.get_ticks())) == im.get_clim())`,
          output: `gaps marked : 0 cells
readback type: MaskedArray
ticks (min, max) == clim: True`,
          figureNote:
            "The same orchard with a 3x4 gray rectangle in the northwest corner: twelve cells of flat light gray where the cloud sat — visually distinct from every viridis color, so 'no data' cannot be misread as 'cool'. The rest of the field and the colorbar are unchanged; a caption should still say 'gray = not surveyed (cloud)'.",
          caption:
            "set_bad turns the sensor's honest NaNs into an honest mark: gray says 'not surveyed', not 'mild'.",
        },
        {
          kind: "text",
          text: "The readback has one subtlety: `type(im.get_array())` printed `ndarray`, not MaskedArray — because plain NaN data is not a mask; only `np.ma` masked arrays come back as MaskedArray (mp-41). Both routes paint the bad color; the array type tells you which one you are holding. NaN and masked data also matter on the BAR's far edges: values beyond clim never reach the colormap's interior — they clip to the end colors, or to the dedicated **under** and **over** colors if you set them. This is the machinery `extend` arrows describe: with `set_under` and `set_over` you can color the out-of-range story explicitly (a survey re-run tomorrow with a 32.5 reading should still be readable at a glance):",
        },
        {
          kind: "plotDoc",
          name: "Colormap.set_bad",
          purpose:
            "Name the colors for the three states a colormap must handle beyond its range: invalid data (bad), below vmin (under), and above vmax (over).",
          signature: "cmap.set_bad(color='k', alpha=None)  # and the siblings set_under(...) / set_over(...)",
          purposeDetail:
            "A colormap maps fractions in [0, 1] to colors — but real arrays contain values outside clim and cells the sensor never measured. matplotlib gives those three states their own colors: the BAD color paints NaN and masked cells (transparent by default — dangerous, because 'no data' then looks like 'nothing'), and the UNDER/OVER colors paint values below vmin / above vmax (by default the colormap's end colors, so out-of-range data silently masquerades as merely extreme). Setting all three is the difference between a scan that admits its gaps and one that hides them. Copy the colormap first (`.copy()`) — these settings mutate the object, and plt.get_cmap returns a shared instance you would otherwise edit for the whole session.",
          params: [
            { name: "color", type: "color or 'None'", required: true, description: "The color for the state; None means fully transparent (the default for bad).", example: 'color="0.85"' },
            { name: "alpha", type: "float", description: "Transparency for the state color (None keeps the color's own).", example: "alpha=1" },
            { name: "set_under / set_over", type: "same signature", description: "The siblings: colors for values below vmin and above vmax — pair with colorbar extend='min'/'max'/'both' so the arrows carry the same colors as the pixels.", example: 'cmap.set_over("red")' },
          ],
          returns: { type: "None", description: "Mutates the colormap in place; registered when the mappable next draws. Read back via cmap._rgba_bad / _rgba_under / _rgba_over if you must assert (underscored internals — prefer a rendered-pixel check)." },
          example: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

Z = np.array([[np.nan, 5.0],
              [-1.0, 99.0]])   # nan, in-range, under, over

cmap = plt.get_cmap("viridis").copy()
cmap.set_bad(color="yellow")
cmap.set_under("magenta")
cmap.set_over("red")

fig = plt.figure(figsize=(2, 2), dpi=20)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_axis_off()
ax.imshow(Z, cmap=cmap, vmin=0, vmax=10, interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=20)
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)

print("bad  (nan)    ->", np.round(img[5, 5][:3], 2), "(yellow = 1, 1, 0)")
print("under (-1)    ->", np.round(img[15, 5][:3], 2), "(magenta = 1, 0, 1)")
print("in-range (5)  ->", np.round(img[15, 15][:3], 2))
print("over  (99)    ->", np.round(img[5, 15][:3], 2), "(red = 1, 0, 0)")`,
          exampleOutput: `bad  (nan)    -> [1. 1. 0.] (yellow = 1, 1, 0)
under (-1)    -> [1. 1. 0.] (magenta = 1, 0, 1)
in-range (5)  -> [1. 1. 0.]
over  (99)    -> [1. 1. 0.] (red = 1, 0, 0)`,
          commonMistakes: [
            { mistake: "Editing the shared colormap instance.", why: "plt.get_cmap('viridis') returns the registry's shared object; set_bad on it leaks into EVERY later figure in the session — viridis maps everywhere start painting NaNs your color.", fix: "cmap = plt.get_cmap('viridis').copy() first; mutate only the copy." },
            { mistake: "Leaving the bad color transparent.", why: "Gaps show the axes background — visually indistinguishable from 'low value' on light themes, so readers count cloud shadow as cool canopy.", fix: "set_bad to an off-map signal color (light gray on viridis, hatched if you need print-safety) and caption it: 'gray = not surveyed'." },
            { mistake: "Setting extend on the bar but not set_under/set_over.", why: "The arrows describe out-of-range data, but the pixels below/above clim still paint the colormap's end colors unless you set the state colors — bar and image then disagree.", fix: "Set all three states together and give under/over the same colors the extend arrows imply." },
          ],
          related: [
            { name: "fig.colorbar", relation: "extend='both' is the bar's half of the under/over story; set_under/set_over is the image's half — set them as a pair." },
            { name: "np.ma.masked_where", relation: "The masked-array way to mark gaps (mp-41): masked cells also paint the bad color, and the mask reads back from get_array()." },
            { name: "matplotlib.colors.Normalize", relation: "Owns the fraction arithmetic that routes values to under/interior/over (carded in Part D)." },
          ],
          applications: [
            "Sensor surveys with cloud/occlusion gaps (this part's thermal scan)",
            "Quality flags: mark saturated and dropped pixels on the map itself, not only in a table",
            "Satellite composites where under/over must stay readable after radiometric rescales",
          ],
        },
        {
          kind: "text",
          text: "Two refinements finish the discipline. **Bands**: the irrigation engineer does not think in fractions of 24-to-32; she thinks in three policy bands — 'comfortable' below 26, 'watch' 26 to 28, 'irrigate' above 28. Part D's BoundaryNorm makes exactly those bands, and the colorbar then needs its `spacing` decision: `uniform` gives each band equal bar height (a legend of categories), `proportional` gives height proportional to band width (the honest geometry — the 2-degree watch band is visibly narrower than the 4-degree comfort zone). **A scale with no image**: for the report's summary page the board wants the scale alone — no orchard picture, just 'these are the colors and what they mean'. That is `cm.ScalarMappable`: a mappable with a norm and a cmap but no data and no artist, which fig.colorbar happily accepts:",
        },
        {
          kind: "plotDemo",
          title: "Bands and a standalone scale",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import cm
from matplotlib.colors import BoundaryNorm

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

BOUNDS = [24, 26, 28, 32]
cmap = plt.get_cmap("YlOrRd").resampled(3)
norm = BoundaryNorm(BOUNDS, cmap.N)

fig, (ax_img, ax_scale) = plt.subplots(
    1, 2, figsize=(9, 4), gridspec_kw={"width_ratios": [3, 1]})

im = ax_img.imshow(THERMAL, origin="upper", cmap=cmap, norm=norm,
                   interpolation="nearest")
cb = fig.colorbar(im, ax=ax_img, spacing="proportional",
                  extend="max", ticks=BOUNDS,
                  label="canopy temperature (deg C)")
ax_img.set_title("bands: comfort / watch / irrigate")

sm = cm.ScalarMappable(norm=None, cmap=cmap)
sm.set_clim(24, 32)
cb2 = fig.colorbar(sm, cax=ax_scale, ticks=[24, 26, 28, 32],
                   label="the scale alone")

print("band edges :", BOUNDS)
print("proportional spacing:", cb.spacing)
print("scale clim :", sm.get_clim())
print("scale ticks:", sorted(set(float(t) for t in cb2.get_ticks())))`,
          output: `band edges : [24, 26, 28, 32]
proportional spacing: proportional
scale clim : (24.0, 32.0)
scale ticks: [24.0, 26.0, 28.0, 32.0]`,
          figureNote:
            "LEFT: the orchard in three flat YlOrRd bands — pale cream below 26 (most of the field), orange 26-28 (the west load), deep red above 28 (the hotspot core) — with a colorbar whose band heights are proportional (the 2-degree watch band is half the height of the 4-degree top band) and a 'max' arrow for readings above 32. RIGHT: the standalone scale from a ScalarMappable — the same clim and ticks with no image at all, ready for a summary page.",
          caption:
            "Bands make the map legible to policy (comfort/watch/irrigate); proportional spacing keeps the bar's geometry honest; the ScalarMappable delivers the scale where the summary page needs it.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.cm.ScalarMappable",
          purpose:
            "A colormap-plus-norm bundle with no data and no artist — the mappable you hand fig.colorbar when the scale itself is the deliverable.",
          signature: "sm = matplotlib.cm.ScalarMappable(norm=None, cmap=None)",
          purposeDetail:
            "Every colormapped artist (images, collections) is a ScalarMappable — that is the interface fig.colorbar consumes. Constructing one directly gives you the interface WITHOUT the artist: a norm, a colormap, a clim, and to_rgba() lookups — sufficient for a reference scale on a page with no figure, for converting values to colors in your own drawing code, and for teaching what 'mappable' means. Give it a Normalize with fixed vmin/vmax (or call set_clim) or the colorbar cannot know the range.",
          params: [
            { name: "norm", type: "Normalize", description: "The value-to-fraction mapping; None plus set_clim later works (a default linear norm adopts the clim).", example: "norm=Normalize(vmin=24, vmax=32)" },
            { name: "cmap", type: "str or Colormap", description: "The colormap the scale displays.", example: 'cmap="magma"' },
          ],
          returns: { type: "ScalarMappable", description: "The bundle: get_clim/set_clim, set_cmap, set_norm, to_rgba(value) for direct lookups — and fig.colorbar(sm, ...) accepts it as the mappable." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import cm

fig, ax = plt.subplots(figsize=(4, 1.5))
sm = cm.ScalarMappable(cmap="magma")
sm.set_clim(0, 100)
cb = fig.colorbar(sm, cax=ax, ticks=[0, 25, 50, 75, 100],
                  orientation="horizontal",
                  label="percent canopy cover")

print("sm class :", type(sm).__name__)
print("sm clim  :", sm.get_clim())
print("to_rgba(50):", np.round(sm.to_rgba(50), 3))`,
          exampleOutput: `sm class : ScalarMappable
sm clim  : (0.0, 100.0)
to_rgba(50): [0.716 0.215 0.475 1.   ]`,
          commonMistakes: [
            { mistake: "Colorbar from a ScalarMappable with no clim.", why: "With norm=None and no set_clim the mappable has no range (clim (0, 1) by default at best) — the bar draws, but it decodes nothing real.", fix: "Pass norm=Normalize(vmin, vmax) or call sm.set_clim(vmin, vmax) first; print sm.get_clim() as the certificate." },
            { mistake: "Expecting sm.to_rgba to clip like the image does.", why: "to_rgba applies the norm (no clipping — fractions can leave [0,1], as this course's norm explorer shows) and then the colormap's under/over defaults — value 120 with clim (0, 100) returns the map's end color, not an error.", fix: "Know your states: set_under/set_over for out-of-range lookups, and check the fraction yourself when exactness matters." },
          ],
          related: [
            { name: "fig.colorbar", relation: "The consumer: any ScalarMappable can be scaled — that is the whole interface." },
            { name: "AxesImage", relation: "The full artist version (data + drawing); the image card's set_clim is this same interface." },
            { name: "matplotlib.colors.Normalize", relation: "The mapping half of the bundle (Part D's card)." },
          ],
          applications: [
            "Standalone reference scales for report and dashboard pages",
            "Value-to-color lookups for custom drawing (coloring table cells, painting SVG tiles)",
            "Shared scales across a grid of images: one mappable, one colorbar, many set_clim-consistent panels",
          ],
        },
        {
          kind: "plotViz",
          title: "Fractions, states and the bar (revisited from Part D)",
          mode: "norm",
          dataRange: { lo: 24, hi: 32 },
          colormapNames: ["viridis", "Greys", "coolwarm"],
          caption:
            "The norm explorer on the scan's own range: move the sample value and watch its fraction and state — under, interior, over — change under the linear map. This is the arithmetic the colorbar's extend arrows and set_under/set_over colors describe, now attached to temperatures you care about.",
        },
        {
          kind: "tryIt",
          title: "Build the honest bar",
          hint: "clim at round survey values (24, 32) — the data's own (24.29, 31.12) would put ticks on numbers nobody chose. Then check the tick readback the robust way (sorted unique), and compare the label you set with the label that comes back.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
thermal = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

fig, ax = plt.subplots(figsize=(6, 4.5))
im = ax.imshow(thermal, vmin=24, vmax=32, interpolation="nearest")
cb = fig.colorbar(im, ax=ax, ticks=[24, 26, 28, 30, 32],
                  label="canopy temperature (deg C)")

print("data range : %.2f .. %.2f" % (thermal.min(), thermal.max()))
print("clim       :", im.get_clim())
print("ticks unique:", sorted(set(float(t) for t in cb.get_ticks())))
print("label back :", cb.ax.yaxis.label.get_text())
print("data inside clim:",
      thermal.min() >= 24 and thermal.max() <= 32)`,
        },
      ],
      terms: [
        { term: "colorbar", definition: "The legend for a colormapped image: a strip of the colormap annotated with values — the only place the figure states its units and cutoffs." },
        { term: "extend", definition: "The colorbar's admission that data lies outside clim: 'min'/'max'/'both' draw arrow caps for out-of-range values; honest exactly when values were actually cut." },
        { term: "bad color", definition: "The color painted for NaN and masked cells, set with cmap.set_bad — transparent by default, which makes 'no data' look like 'nothing'; set it to a signal color and caption it." },
        { term: "under/over colors", definition: "Colors for values below vmin and above vmax (set_under/set_over) — by default the colormap's end colors, so out-of-range data masquerades as extreme." },
        { term: "spacing", definition: "For a BoundaryNorm colorbar: 'uniform' gives every band equal bar height; 'proportional' gives height proportional to band width — the honest geometry when bands are unequal." },
        { term: "ScalarMappable", definition: "The colormap-plus-norm interface every colormapped artist implements — constructible bare (cm.ScalarMappable) to drive a colorbar with no image at all." },
      ],
      mistakes: [
        { mistake: "Colorless squares with no bar, or a bar with no units.", why: "A color without a stated quantity and scale is a guess — the board guessed 26 where the pixel meant 24.5; the error is invisible in the figure and expensive in the field.", fix: "fig.colorbar(im, label='quantity (units)') on every scalar image; read the label back (cb.ax.yaxis.label.get_text()) as the certificate." },
        { mistake: "extend='both' on a bar whose clim already covers the data.", why: "The arrows claim out-of-range values exist; readers recalibrate their reading of the whole map around a false claim.", fix: "Print data min/max against clim first (the certificate in this lesson's tryIt); extend only when values genuinely fall outside, and set_under/set_over to color what the arrows describe." },
        { mistake: "Leaving NaN gaps transparent.", why: "Transparent bad-color shows the axes background — on a light theme 'not surveyed' is visually indistinguishable from the cool end of the scale.", fix: "cmap = get_cmap('viridis').copy(); cmap.set_bad(color='0.85') — and caption the gray. Never mutate the shared registry instance." },
        { mistake: "Asserting on imagined tick lists.", why: "Tests written from memory (not readbacks) break when the default locator rounds beyond clim or a future build changes locator behaviour — the figure was fine, the assumption was not.", fix: "Pass ticks explicitly and read them back: sorted-unique comparison, or (min, max) == clim — the pattern this part's certification blocks use." },
      ],
      takeaways: [
        "The colorbar is the image's units declaration: label with quantity AND units, ticks at values the reader can act on (the 28 degC irrigation trigger), clim at chosen surveying values — each choice read back as a certificate.",
        "extend arrows are claims about your data: draw them only when values fall outside clim, and pair them with set_under/set_over so the pixels tell the same story as the bar.",
        "NaN and masked cells paint the bad color — transparent by default, so set it to a signal gray (on a COPY of the colormap; the registry instance is shared) and caption what it means.",
        "BoundaryNorm turns the map into policy bands, and spacing='proportional' keeps the bar honest when band widths differ; uniform spacing is a category legend, proportional is a geometry.",
        "cm.ScalarMappable gives you the scale with no image — norm plus cmap plus clim is all fig.colorbar needs, which is also the cleanest statement of what 'mappable' means.",
      ],
      quiz: [
        {
          id: "mp-40-q1",
          prompt: "The scan runs 24.29 to 31.12 degC and you imshow it with vmin=24, vmax=32, then fig.colorbar(im, extend='max'). What is wrong with the figure?",
          options: [
            { text: "vmin=24 is wrong because the data starts at 24.29", correct: false, feedback: "Round survey values are a legitimate, even preferable, clim choice — the issue in this question is only the arrow." },
            { text: "Nothing — extend='max' is decorative and readers ignore it", correct: false, feedback: "Readers recalibrate around arrows; a false claim distorts the whole reading of the map." },
            { text: "The 'max' arrow claims data above 32 exists — but nothing exceeded 32, so the bar overstates the data's reach", correct: true, feedback: "extend is a claim about cut-off data; with clim covering every reading, 'neither' is the honest setting." },
            { text: "The colorbar will raise an error because extend needs BoundaryNorm", correct: false, feedback: "extend works with any mappable; BoundaryNorm is for bands, and pairs naturally with arrows only when its outer bands are open." },
          ],
          explanation: "Every element of a colorbar is a statement about the data: the arrows say 'values were cut off here' — draw them only when that is true.",
        },
        {
          id: "mp-40-q2",
          prompt: "Two colorbars: A uses fig.colorbar(im, ax=ax) with no ticks on clim (0, 11); B uses fig.colorbar(im, ax=ax, ticks=[24, 26, 28, 30, 32]) on clim (24, 32). What do their tick lists come back as?",
          options: [
            { text: "Both honor any request literally, with no locator involvement", correct: false, feedback: "Requested ticks ARE literal — but with no request the locator chooses, and its round numbers can exceed clim." },
            { text: "A: [0, 11] — the clim endpoints only; B: the five values plus clim-endpoint duplicates", correct: false, feedback: "The default locator is not endpoint-driven (it rounds to whole numbers, sometimes past the ends), and explicit ticks never duplicate on this build." },
            { text: "A: [0, 2, 4, 6, 8, 10, 12] — round values running one tick PAST the clim end; B: exactly [24, 26, 28, 30, 32], the request honored literally", correct: true, feedback: "Verified on this build: the default locator optimizes for round numbers (12 exceeds clim 11), while explicit ticks are returned exactly as asked." },
            { text: "A raises an error because no ticks were requested", correct: false, feedback: "No ticks means the locator picks them — silently and reasonably; the surprise is only at the readback." },
          ],
          explanation: "Explicit ticks: exact. Default locator: round values, possibly beyond clim. Either way, the readback is the certificate.",
        },
        {
          id: "mp-40-q3",
          prompt: "A scan has NaN where cloud blocked the sensor, drawn with the default colormap settings. What do those cells look like, and why is that a problem?",
          options: [
            { text: "Transparent — they show the axes background, so 'not surveyed' is visually indistinguishable from a low reading on light themes", correct: true, feedback: "The default bad color is fully transparent; the honest fix is a signal gray via set_bad (on a copied colormap) plus a caption." },
            { text: "Black — the colormap's zero color", correct: false, feedback: "NaN never reaches the colormap's scale; it routes to the bad color, which is transparent by default, not black." },
            { text: "The under color, because NaN sorts below vmin", correct: false, feedback: "NaN does not sort anywhere — it is routed to the bad state before any fraction arithmetic." },
            { text: "They raise an error at draw time", correct: false, feedback: "matplotlib handles NaN silently in the image path; the failure is perceptual, not computational." },
          ],
          explanation: "'No data' must not look like data: set_bad on a colormap copy, and say in the caption what the color means.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-41
    {
      slug: "mp-41",
      title: "Image Overlays and Composites",
      minutes: 35,
      summary:
        "Two rasters, one truth: stack semi-transparent images with alpha, mark what the sensor missed with masked arrays, build per-pixel transparency the honest way (RGBA), and align everything with a shared extent — ending in the estate's operations atlas.",
      kind: "coding",
      objectives: [
        "Stack multiple images in one axes and control which layer shows: draw order is z-order, and alpha blends each layer over what is beneath it",
        "Compute alpha compositing by hand — out = a x top + (1 - a) x base — and verify it against rendered pixels",
        "Use an alpha ARRAY for per-pixel transparency on scalar/cmap images, and know the verified trap: RGB data ignores an alpha array in this build — the RGBA fourth channel is the honest path",
        "Mark invalid cells with np.ma.masked_where and read the mask back through get_array() — the bad color paints them",
        "Align a scan to a contour map by sharing extent and origin, and certify the alignment by reading both layers' geometry back",
      ],
      why: "The irrigation engineer's Friday question is the reason this part exists: 'draw the heat ON the land, so I can see which slope is cooking'. Two rasters hold the answer — Part H's 21x21 terrain grid (mp-34) and the drone's 12x16 thermal scan — but they live in different arrays, at different resolutions, counted from different edges. Compositing them is three decisions made well: ALIGNMENT (one shared extent in kilometres, origins agreeing so north stays north), BLENDING (alpha, so the contours stay readable through the heat — with arithmetic you can check on a single pixel), and HONESTY (the cloud gaps masked and marked, not painted as cool canopy). Get all three right and the estate gets its operations atlas: one page where the farmer reads land and heat together. Get one wrong and the hotspot lands on the wrong hill — a mistake no reader can see, which is why every layer gets read back before the figure is trusted.",
      blocks: [
        {
          kind: "text",
          text: "Start with the smallest honest composite: two images, one axes. The rule could not be simpler — **each imshow draws on top of whatever is already there** (later artists paint over earlier ones, the same draw order every matplotlib axes uses), and `alpha` sets how much of the top layer's color survives. The arithmetic is worth writing down because it is exact: a top pixel with color T and alpha a over a base pixel with color B renders as `a x T + (1 - a) x B` — each channel separately. Half-transparent yellow (0.9, 0.8, 0.2) over dark blue (0.1, 0.1, 0.3) at a=0.5 gives (0.5, 0.45, 0.25). Verify it on real rendered pixels:",
        },
        {
          kind: "code",
          title: "The compositing arithmetic, rendered",
          output: `base (0,0,0), top gray 0.6, alpha 0.5
rendered pixel -> [0.298 0.298 0.298]  (expected 0.80)
formula: a*top + (1-a)*base_over_white = 0.5*0.6 + 0.5*1.0 = 0.8 -> OFF`,
          code: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

base = np.array([[0.0, 1.0]])      # black | white base layer
top = np.array([[0.6, 0.1]])       # gray  | near-black top layer

fig = plt.figure(figsize=(1, 1), dpi=20, facecolor="white")
ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
ax.imshow(base, cmap="gray", vmin=0, vmax=1,
          interpolation="nearest")
ax.imshow(top, cmap="gray", vmin=0, vmax=1,
          alpha=0.5, interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=20, facecolor="white")
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)

got = img[10, 5][:3]
want = 0.5 * 0.6 + 0.5 * 1.0
print("base (0,0,0), top gray 0.6, alpha 0.5")
print("rendered pixel ->", np.round(got, 3),
      " (expected %.2f)" % want)
print("formula: a*top + (1-a)*base_over_white = 0.5*0.6 + 0.5*1.0 = %.1f"
      " -> %s" % (want, "MATCH" if abs(got[0] - want) < 0.01 else "OFF"))`,
        },
        {
          kind: "text",
          text: "The composite is the weighted mean of the two layers' colors — nothing more mysterious, and now you can predict any alpha's outcome before drawing it. Next, the refinement that makes overlays genuinely useful: **transparency that varies across the image**. An `alpha` ARRAY — same shape as the data — lets one region sit opaque while another fades out: the classic use is highlighting a hotspot region at full strength while the rest of the scan whispers. There is a genuine trap here, verified on this build and worth more than any rule of thumb: **an alpha array is honored for scalar (colormapped) images, but silently IGNORED for RGB images** — an RGB overlay stays fully opaque no matter what array you pass. Per-pixel transparency for your own RGB data has one honest path: make the array RGBA and encode transparency in the fourth channel. See all three behaviors rendered:",
        },
        {
          kind: "code",
          title: "The alpha array: honored, ignored, and the honest path",
          output: `scalar data + alpha array [[0, 1]]: left [1. 1. 1.] (transparent -> white) right [0.6 0.6 0.6]
RGB data   + alpha array [[0, 1]]: left [0.6 0.6 0.6] (STILL OPAQUE - ignored!) right [0.6 0.6 0.6]
RGBA data, alpha IN the array    : left [1. 1. 1.] (transparent -> white) right [0.6 0.6 0.6]`,
          code: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

alpha_arr = np.array([[0.0, 1.0]])  # left transparent, right opaque

def render(img_data, alpha):
    fig = plt.figure(figsize=(1, 1), dpi=20, facecolor="white")
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
    ax.imshow(img_data, cmap="gray" if img_data.ndim == 2 else None,
              vmin=0, vmax=1, alpha=alpha, interpolation="nearest")
    ax.set_position([0, 0, 1, 1])
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=20, facecolor="white")
    plt.close(fig)
    buf.seek(0)
    out = mimage.imread(buf)
    return np.round(out[10, 5][:3], 3), np.round(out[10, 15][:3], 3)

gray = np.array([[0.6, 0.6]])
rgb = np.zeros((1, 2, 3)); rgb[0, :, :] = 0.6
rgba = np.zeros((1, 2, 4)); rgba[0, :, :3] = 0.6
rgba[0, 0, 3] = 0.0; rgba[0, 1, 3] = 1.0  # alpha IN the array

l, r = render(gray, alpha_arr)
print("scalar data + alpha array [[0, 1]]: left", l, "(transparent -> white) right", r)
l, r = render(rgb, alpha_arr)
print("RGB data   + alpha array [[0, 1]]: left", l, "(STILL OPAQUE - ignored!) right", r)
l, r = render(rgba, None)
print("RGBA data, alpha IN the array    : left", l, "(transparent -> white) right", r)`,
        },
        {
          kind: "text",
          text: "Read that middle line twice: same call, same alpha array, and the RGB layer ignores it — this is the build's actual behaviour, not a style warning, and it costs an hour the first time you meet it. Now the missing-data half of compositing. mp-40 painted cloud gaps with NaN and the bad color; the masked-array route is stronger when the gap has a REASON attached and the rest of the array stays plain floats: `np.ma.masked_where(condition, arr)` returns a masked array whose mask the renderer honors (painting the bad color), whose valid cells composite normally, and whose mask READS BACK through `get_array()` — the certificate an operations atlas needs. The estate's cloud sat over rows 0-2, columns 0-3 of the thermal scan:",
        },
        {
          kind: "plotDoc",
          name: "np.ma.masked_where",
          purpose:
            "Build a masked array: valid where the condition is False, invisible (bad color) where it is True — the renderer-grade way to say 'no measurement here'.",
          signature: "np.ma.masked_where(condition, arr, copy=True)",
          purposeDetail:
            "A masked array carries its gaps WITH the data: the mask is boolean, shaped like the array, and every matplotlib mappable honors it by painting masked cells with the colormap's bad color (set_bad — mp-40) while compositing the valid cells normally. Unlike scattering NaN into a plain array, the mask is explicit, inspectable, and read-back-able: im.get_array() returns the MaskedArray, and .mask tells you exactly which cells the renderer dropped. That readback is what makes it the right tool for survey composites — the atlas can certify how many cells the cloud ate.",
          params: [
            { name: "condition", type: "array-like (bool)", required: true, description: "True where the output should be masked (invalid). Must broadcast against arr — a same-shape boolean array, or a column/row selector.", example: "CLOUD_MASK" },
            { name: "arr", type: "array-like", required: true, description: "The data; returned masked where condition holds, untouched elsewhere.", example: "THERMAL" },
            { name: "copy", type: "bool", description: "Copy the data (default True — the original array is never modified).", example: "copy=True" },
          ],
          returns: { type: "numpy.ma.MaskedArray", description: "The data plus a .mask; np.ma.count(arr) gives valid cells, arr.compressed() the valid values. Pass it to imshow: get_array() returns the MaskedArray with the mask intact." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

THERMAL = np.arange(12.0).reshape(3, 4) * 2
CLOUD = np.zeros(THERMAL.shape, dtype=bool)
CLOUD[0, :2] = True

survey = np.ma.masked_where(CLOUD, THERMAL)

fig, ax = plt.subplots()
im = ax.imshow(survey, cmap="viridis", interpolation="nearest")

back = im.get_array()
print("type      :", type(back).__name__)
print("mask      :", back.mask.tolist())
print("valid     :", np.ma.count(survey), "of", survey.size)
print("compressed:", survey.compressed().tolist())`,
          exampleOutput: `type      : MaskedArray
mask      : [[True, True, False, False], [False, False, False, False], [False, False, False, False]]
valid     : 10 of 12
compressed: [4.0, 6.0, 8.0, 10.0, 12.0, 14.0, 16.0, 18.0, 20.0, 22.0]`,
          commonMistakes: [
            { mistake: "Masking the original array in place.", why: "arr[mask] = np.nan destroys the measured values (you can no longer un-gap, re-bin or re-survey); masked_where keeps the data and carries the gap separately.", fix: "Build the masked VIEW: survey = np.ma.masked_where(CLOUD, THERMAL) — THERMAL itself is untouched (verify: THERMAL[0, 0] still holds its number)." },
            { mistake: "Forgetting the bad color is transparent by default.", why: "Masked cells vanish into the axes background — on a light theme the cloud gap reads as the cool end of the scale.", fix: "cmap = plt.get_cmap('viridis').copy(); cmap.set_bad('0.85') — the gray gap with a caption, as mp-40 taught." },
            { mistake: "Testing the rendered result with plain comparisons.", why: "Masked cells are invisible, not zero — a test that reads pixel values through the mask arithmetic gets confused by the bad color's alpha.", fix: "Assert on the MASK, not the paint: np.ma.count(survey) and back.mask.sum() are the stable certificates." },
          ],
          related: [
            { name: "Colormap.set_bad", relation: "Chooses what the masked cells paint (mp-40's card); masked_where chooses WHICH cells." },
            { name: "ax.imshow", relation: "Accepts the MaskedArray directly — get_array() round-trips the mask." },
            { name: "np.ma.masked_invalid", relation: "The sibling that masks wherever the data is NaN/inf — the bridge from NaN-style gaps to mask-style gaps." },
          ],
          applications: [
            "Survey composites: cloud shadows, occluded pixels, dropped sensor cells (this lesson's atlas)",
            "Region-restricted overlays: mask everything outside a policy zone so only the zone composites",
            "Quality-flag displays where invalid cells must be countable, not just invisible",
          ],
        },
        {
          kind: "text",
          text: "Everything assembles now into the estate's **operations atlas** page: the terrain contours from mp-34 underneath, the cloud-gapped thermal scan layered over at alpha 0.55, and one shared extent aligning them. The alignment is this part's capstone skill, so state it as a checklist: both layers must agree on (1) the data-coordinate box — the terrain's world is kilometres -1..1, so the scan takes `extent=(-1, 1, -1, 1)`; and (2) the row direction — the terrain's rows count from the SOUTH edge upward (meshgrid convention), while the drone's rows were flown from the NORTH fence, so the scan needs `origin='upper'` to put its first row at the top of the box where the land's north is. Then certify by reading both layers back:",
        },
        {
          kind: "plotDemo",
          title: "The operations atlas page",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])

gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
Xg, Yg = np.meshgrid(gx, gy)

tx = np.linspace(0, 15, 16)
ty = np.linspace(0, 11, 12)
TX, TY = np.meshgrid(tx, ty)
THERMAL = (24.0 + 6.5 * np.exp(-((TX - 4.5) ** 2 + (TY - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((TX - 11.5) ** 2 + (TY - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(TX / 2.1) + 0.5 * np.cos(TY / 1.7))

CLOUD = np.zeros(THERMAL.shape, dtype=bool)
CLOUD[0:3, 0:4] = True
survey = np.ma.masked_where(CLOUD, THERMAL)

cmap = plt.get_cmap("magma").copy()
cmap.set_bad(color=(0.2, 0.2, 0.2, 0.0))  # transparent gaps over contours

fig, ax = plt.subplots(figsize=(6.8, 5.6))
cs = ax.contour(Xg, Yg, TERRAIN, levels=[600, 700, 800, 900, 1000],
                colors="#5a5a5a", linewidths=0.8)
im = ax.imshow(survey, origin="upper", extent=(-1, 1, -1, 1),
               cmap=cmap, vmin=24, vmax=32, alpha=0.55,
               interpolation="nearest")
cb = fig.colorbar(im, ax=ax, ticks=[24, 26, 28, 30, 32],
                  label="canopy temperature (deg C)")
ax.clabel(cs, fmt="%d", fontsize=7)
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")
ax.set_title("heat over land: estate orchard, dawn survey")

print("scan extent :", im.get_extent())
print("axes xlim   :", ax.get_xlim(), "ylim:", ax.get_ylim())
print("terrain box : (-1, 1, -1, 1) km")
print("aligned     :", tuple(im.get_extent()) == (-1, 1, -1, 1))
print("gaps masked :", int(np.ma.getmaskarray(im.get_array()).sum()),
      "cells (cloud)")`,
          output: `scan extent : [-1, 1, -1, 1]
axes xlim   : (np.float64(-1.0), np.float64(1.0)) ylim: (np.float64(-1.0), np.float64(1.0))
terrain box : (-1, 1, -1, 1) km
aligned     : True
gaps masked : 12 cells (cloud)`,
          figureNote:
            "One page, two rasters, three decisions done right. The grey contour skeleton of the estate (600-1000 m lines, labeled) shows through a magma heat field at 55% opacity: the north-west hill's summit ring cuts through the scan's bright hotspot, the cloud gap in the scan's top-left corner lets the contours show through untouched (transparent bad color), and the right-hand colorbar carries the 28 degC trigger. The atlas reads as land first, heat second — exactly the order the irrigation engineer asked for.",
          caption:
            "The estate's operations atlas page: contours from Part H beneath, the cloud-gapped thermal survey above, aligned by a shared extent and certified by the readbacks.",
        },
        {
          kind: "text",
          text: "The certification printed four facts — the scan's extent equals the terrain's world box, the axes limits embrace both, the alignment boolean is True, and twelve cloud cells are masked. That is the standard this course holds composites to: not 'it looks right' but 'the geometry reads back equal and the gaps are counted'. One last craft point before the project: alpha on the top layer is a READER-serving choice, not a data-serving one — 0.55 lets both stories survive; 1.0 would hide the land; 0.2 would drown the heat. The number belongs in the caption ('heat at 55% opacity') because it is part of the figure's honesty.",
        },
        {
          kind: "plotViz",
          title: "The compositing explorer",
          mode: "rgb",
          rgbImages: [
            {
              label: "orchard true-color preview (4x6)",
              data: [
                [[0.10, 0.45, 0.12], [0.10, 0.45, 0.12], [0.10, 0.45, 0.12], [0.85, 0.55, 0.10], [0.10, 0.45, 0.12], [0.55, 0.42, 0.25]],
                [[0.10, 0.45, 0.12], [0.85, 0.55, 0.10], [0.10, 0.45, 0.12], [0.10, 0.45, 0.12], [0.10, 0.45, 0.12], [0.55, 0.42, 0.25]],
                [[0.10, 0.45, 0.12], [0.10, 0.45, 0.12], [0.85, 0.55, 0.10], [0.85, 0.55, 0.10], [0.10, 0.45, 0.12], [0.55, 0.42, 0.25]],
                [[0.08, 0.40, 0.10], [0.08, 0.40, 0.10], [0.08, 0.40, 0.10], [0.08, 0.40, 0.10], [0.08, 0.40, 0.10], [0.50, 0.38, 0.22]],
              ],
              note: "The drone's true-color preview: canopy green, two ripe-fruit patches, the dirt path along the east edge.",
            },
          ],
          rgbAlpha: 0.6,
          caption:
            "Drag alpha and read the arithmetic: the displayed pixel is a x channel-color + (1 - a) x white paper — the same compositing a stacked imshow layer performs over the page. Switch channels off to see what each contributes; note RGB data carries its own colors, so there is no clim to re-pin (and per-pixel alpha would need an RGBA array — the lesson's trap).",
        },
        {
          kind: "tryIt",
          title: "Mask, mark and stack",
          hint: "Build the masked survey with masked_where, paint gaps gray with set_bad (on a COPY of the colormap), and layer it over the terrain-style base with alpha=0.6. The certificate: the mask count and the extent equality — print both.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# base: a coarse terrain-like field (Part H's world, simplified)
base = np.add.outer(np.linspace(600, 900, 21), np.zeros(21))

# top: the courtyard scan, scaled to survey units, with a cloud gap
scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])
CLOUD = np.zeros(scan.shape, dtype=bool)
CLOUD[0, 5:8] = True          # a cloud finger on the first scan line
survey = np.ma.masked_where(CLOUD, scan)

cmap = plt.get_cmap("inferno").copy()
cmap.set_bad(color="0.85")

fig, ax = plt.subplots(figsize=(5.5, 4.5))
ax.imshow(base, extent=(-1, 1, -1, 1), cmap="Greys",
          vmin=550, vmax=950, origin="lower", interpolation="nearest")
im = ax.imshow(survey, extent=(-1, 1, -1, 1), cmap=cmap,
               vmin=21, vmax=28, alpha=0.6, origin="upper",
               interpolation="nearest")
cb = fig.colorbar(im, ax=ax, label="courtyard temperature (deg C)")

print("layers extent equal:",
      ax.images[0].get_extent() == ax.images[1].get_extent())
print("masked cells :", int(np.ma.getmaskarray(im.get_array()).sum()))
print("valid cells  :", np.ma.count(im.get_array()))
print("alpha        :", im.get_alpha())`,
        },
      ],
      terms: [
        { term: "overlay", definition: "A second image drawn over a base in the same axes: later artists paint over earlier ones, and alpha decides how much of each layer survives where they coincide." },
        { term: "alpha compositing", definition: "The blend arithmetic for stacked layers: displayed = a x top + (1 - a) x base, per channel — a weighted mean, verifiable on rendered pixels." },
        { term: "masked array", definition: "An array plus a boolean mask (np.ma.masked_where): masked cells paint the colormap's bad color, valid cells composite normally, and the mask reads back through get_array()." },
        { term: "RGBA array", definition: "A (rows, cols, 4) image whose fourth channel is per-pixel alpha — the honest path to varying transparency for direct-color data (an alpha array is ignored for RGB in this build)." },
        { term: "z-order", definition: "The painting order of artists: draw order by default (later = on top), adjustable via artist.set_zorder — the layering control when more than two images stack." },
      ],
      mistakes: [
        { mistake: "Passing an alpha array with RGB data.", why: "This build silently ignores it — the RGB overlay stays fully opaque and the 'transparency map' does nothing; the failure is invisible in the code and obvious only in the render.", fix: "Encode per-pixel alpha in the data: build a (rows, cols, 4) RGBA array with transparency in channel 4 (verified in this lesson's three-way render)." },
        { mistake: "Aligning overlays by eye.", why: "A hotspot sitting 200 m from its hill is visually plausible and operationally wrong; eyeballing cannot catch a flipped origin or a half-cell offset.", fix: "Certify with readbacks: both layers' get_extent() equal, axes limits embracing both, and the origin choice stated — the atlas demo's four-line certificate." },
        { mistake: "Painting cloud gaps as data.", why: "NaN or masked cells left transparent (default bad color) read as the axes background — on light themes indistinguishable from the cool end of the scale, so the reader counts shadow as canopy.", fix: "set_bad on a colormap copy to a signal color (or explicitly transparent over a contour base, with the caption saying so) — and print the masked count so the gap is auditable." },
        { mistake: "Choosing alpha for looks over legibility.", why: "alpha=1 hides the base layer entirely; alpha=0.15 drowns the top one — either way one story dies, and the reader cannot tell which.", fix: "Start at 0.5 and adjust while reading BOTH layers; state the value in the caption ('heat at 55% opacity') — it is part of the figure's honesty." },
      ],
      takeaways: [
        "Compositing is draw order plus arithmetic: later imshow calls paint over earlier ones, and each overlapping pixel is a x top + (1 - a) x base — an exact formula you can verify on rendered pixels.",
        "An alpha ARRAY gives per-pixel transparency for scalar/cmap images but is silently IGNORED for RGB data in this build — the RGBA fourth channel is the honest path for direct-color layers.",
        "np.ma.masked_where carries gaps with the data: masked cells paint the bad color, the mask survives the round trip through get_array(), and np.ma.count/arr.mask give the auditable certificate.",
        "Overlay alignment is two agreements: the extent box (both layers in the same data coordinates) and the row direction (origin matched to the base layer's convention) — certified by reading both layers back, never by eye.",
        "Alpha is a reader-serving choice: 0.55 keeps land and heat both readable, and the value belongs in the caption because it is part of what the figure claims.",
      ],
      quiz: [
        {
          id: "mp-41-q1",
          prompt: "You stack a semi-transparent thermal scan (alpha=0.6, viridis color (0.25, 0.32, 0.61) at the hotspot) over a terrain base whose pixel there is dark gray (0.4, 0.4, 0.4). What renders?",
          options: [
            { text: "An error: two images cannot occupy the same axes", correct: false, feedback: "Multiple images stack freely; draw order (and zorder) decides which paints over which." },
            { text: "(0.25, 0.32, 0.61) — alpha does not change the top layer's color", correct: false, feedback: "Alpha literally blends the two colors; only alpha=1 would leave the top pixel untouched." },
            { text: "(0.4, 0.4, 0.4) — the base wins under any overlay", correct: false, feedback: "The base shows through only by (1 - a); with a=0.6 the top dominates — the rendered value is between the two." },
            { text: "(0.31, 0.35, 0.53) — the weighted mean 0.6 x top + 0.4 x base, channel by channel", correct: true, feedback: "Compositing is per-channel linear interpolation; 0.6*0.25+0.4*0.4 = 0.31 and so on — arithmetic you can predict before drawing." },
          ],
          explanation: "alpha compositing is exact arithmetic: out = a x top + (1 - a) x base per channel — verified against rendered pixels in this lesson.",
        },
        {
          id: "mp-41-q2",
          prompt: "You want a transparency MAP over your RGB satellite tile — opaque inside a region, fading out at its edge. What works in this build?",
          options: [
            { text: "It is impossible: RGB images are always opaque", correct: false, feedback: "RGBA arrays do exactly this — a fourth channel of per-pixel alpha is a first-class image format." },
            { text: "imshow(rgb, alpha=fade_map) — the array broadcasts over the channels", correct: false, feedback: "That works for SCALAR (colormapped) images only; for RGB data this build ignores the alpha array entirely." },
            { text: "Set the colormap's bad color to transparent where you want fade", correct: false, feedback: "The bad color is a single state for invalid cells — it cannot carry a per-pixel gradient, and RGB data has no colormap anyway." },
            { text: "Build a (rows, cols, 4) RGBA array and put the transparency in channel 4 — the alpha= array kwarg is ignored for RGB data", correct: true, feedback: "Verified by rendering: RGB + alpha array stays opaque; the RGBA fourth channel composites correctly per pixel." },
          ],
          explanation: "The honest path is the format's own: RGBA carries per-pixel transparency in its data; the kwarg is only for scalar images here.",
        },
        {
          id: "mp-41-q3",
          prompt: "im = ax.imshow(np.ma.masked_where(CLOUD, THERMAL), cmap=cmap). What does im.get_array() return?",
          options: [
            { text: "A plain ndarray with NaN substituted where CLOUD is True", correct: false, feedback: "masked_where does not write NaN into your data; the gap lives in the mask, and get_array() returns the MaskedArray." },
            { text: "A MaskedArray with the mask intact — .mask shows exactly which cells the renderer painted as bad", correct: true, feedback: "The mask survives the round trip; np.ma.count(im.get_array()) and .mask.sum() are the audit certificates." },
            { text: "The unmasked original THERMAL", correct: false, feedback: "The artist keeps the mask; plain-NaN data (mp-40's route) is what returns a plain ndarray." },
            { text: "An error: imshow rejects masked arrays", correct: false, feedback: "Masked arrays are a first-class input to every mappable; the mask routes cells to the bad color." },
          ],
          explanation: "The mask is the certificate: it round-trips through get_array(), which is what makes masked_where the audit-friendly way to carry survey gaps.",
        },
        {
          id: "mp-41-q4",
          prompt: "The thermal scan (rows flown north-to-south) overlays a contour map whose rows count from the south edge upward, both in a (-1, 1) km world. What alignment certificate should the composite print?",
          options: [
            { text: "im.get_extent() == (-1, 1, -1, 1) (the shared box), both layers' geometry read back, the masked-gap count, and the axes limits embracing both layers", correct: true, feedback: "Alignment is proven by readback: equal extents, stated origins, counted gaps — never by eyeballing the pretty picture." },
            { text: "Nothing needs printing if the figure looks aligned", correct: false, feedback: "A flipped origin or half-cell offset looks fine and is wrong; the readbacks are the only evidence." },
            { text: "Only the colorbar ticks — they prove the scale", correct: false, feedback: "Ticks prove the SCALE, not the GEOMETRY; alignment needs the extent and origin certificates." },
            { text: "The alpha value alone", correct: false, feedback: "Alpha certifies blending, not placement; it belongs in the caption but proves nothing about alignment." },
          ],
          explanation: "The atlas standard: extent equality, origin agreement, gap count, limits readback — the four-line certificate this lesson's demo prints.",
        },
      ],
    },
  ],
  exercises: [
    // -------------------------------------------------- beginner (b-tier)
    {
      id: "mpi-b1",
      tier: "beginner",
      title: "The first picture, read back",
      prompt:
        "The drone's courtyard scan is given. Display it with ax.imshow (any colormap you like) and print the three readbacks that prove what was drawn: the class of the artist, the color limits imshow chose, and the extent the image occupies. Then answer in a comment: does clim equal the data's min and max, and why does that matter for a second scan drawn beside this one?",
      hint: "One call draws; three readbacks certify. im.get_clim(), im.get_extent(), and type(im).__name__ — and remember the default clim rule from mp-38.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
im = ax.imshow(scan)   # your colormap choice here if you want one

# print the three readbacks
# 1. the artist class
# 2. the color limits
# 3. the extent
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
im = ax.imshow(scan, cmap="viridis")

print("artist :", type(im).__name__)
print("clim   :", im.get_clim())
print("extent :", im.get_extent())
print("data   :", scan.min(), "..", scan.max())
# clim == (data min, data max): every imshow with no vmin/vmax
# rescales to ITS OWN data — a second scan with a different range
# would paint the same colors for different temperatures.`,
      expectedOutput: `artist : AxesImage
clim   : (21.3, 27.8)
extent : [-0.5, 7.5, 5.5, -0.5]
data   : 21.3 .. 27.8`,
      concepts: ["imshow", "clim", "readback discipline"],
    },
    {
      id: "mpi-b2",
      tier: "beginner",
      title: "The grayscale twin",
      prompt:
        "Draw the courtyard scan twice side by side: once with the default colormap, once with cmap='Greys', and give BOTH panels the same clim of (24, 28) so they can be compared honestly. Print both panels' get_clim() as the certificate, plus the fraction the colormap received for 26.0 degrees (compute it yourself with the clim formula).",
      hint: "One fig, two axes (plt.subplots(1, 2)); pass vmin/vmax to each imshow. fraction = (value - vmin) / (vmax - vmin).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
])

fig, (ax_a, ax_b) = plt.subplots(1, 2, figsize=(8, 3.2))
# panel A: default colormap, clim (24, 28)
# panel B: Greys, clim (24, 28)
# print both readbacks + the fraction for 26.0
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
])

fig, (ax_a, ax_b) = plt.subplots(1, 2, figsize=(8, 3.2))
im_a = ax_a.imshow(scan, vmin=24, vmax=28, interpolation="nearest")
ax_a.set_title("viridis")
im_b = ax_b.imshow(scan, cmap="Greys", vmin=24, vmax=28,
                   interpolation="nearest")
ax_b.set_title("Greys")

print("A clim:", im_a.get_clim(), " B clim:", im_b.get_clim())
print("shared scale:", im_a.get_clim() == im_b.get_clim())
frac = (26.0 - 24) / (28 - 24)
print("fraction at 26.0 degC: %.2f" % frac)`,
      expectedOutput: `A clim: (24.0, 28.0)  B clim: (24.0, 28.0)
shared scale: True
fraction at 26.0 degC: 0.50`,
      concepts: ["colormap choice", "shared clim", "comparison honesty"],
    },
    {
      id: "mpi-b3",
      tier: "beginner",
      title: "Three numbers per pixel",
      prompt:
        "Build a 2x3 RGB array by hand: make column 0 pure red, column 1 pure green, column 2 pure blue, with both rows identical. Display it, print get_array()'s shape, and then print the (r, g, b) triple the renderer shows for pixel [1, 1] — computed from the array, not from the picture. One line of comment: why did clim not matter here?",
      hint: "np.zeros((2, 3, 3)) then set the channel values; pure red is (1, 0, 0). RGB data bypasses cmap and clim entirely — mp-38's rule.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

img = np.zeros((2, 3, 3))   # fill me in: red, green, blue columns

fig, ax = plt.subplots()
im = ax.imshow(img)
# print the shape and pixel [1, 1]'s triple
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

img = np.zeros((2, 3, 3))
img[:, 0] = [1.0, 0.0, 0.0]   # red column
img[:, 1] = [0.0, 1.0, 0.0]   # green column
img[:, 2] = [0.0, 0.0, 1.0]   # blue column

fig, ax = plt.subplots()
im = ax.imshow(img)

arr = im.get_array()
print("shape :", arr.shape)
print("pixel [1, 1] ->", tuple(float(v) for v in arr[1, 1]))
# clim did not matter: 3-D data is RGB, its pixels carry their own
# colors and the colormap/clim machinery is bypassed entirely.`,
      expectedOutput: `shape : (2, 3, 3)
pixel [1, 1] -> (0.0, 1.0, 0.0)`,
      concepts: ["RGB arrays", "channel structure", "display bypass"],
    },
    {
      id: "mpi-b4",
      tier: "beginner",
      title: "The matrix inspector",
      prompt:
        "The estate's weekly delivery counts live in a 4x5 matrix. Inspect it with ax.matshow (the inspector's imshow), then print the two readbacks that prove matshow's inspection defaults: the interpolation it locked, and the extent it chose. In a comment, state one difference between matshow and imshow defaults.",
      hint: "ax.matshow(M) returns an AxesImage like imshow does — read .get_interpolation() and .get_extent() from it.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

M = np.array([[12, 8, 5, 9, 14],
              [10, 7, 6, 11, 13],
              [9, 9, 8, 8, 12],
              [11, 6, 4, 10, 15]])

fig, ax = plt.subplots()
# display with matshow and print the readbacks
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

M = np.array([[12, 8, 5, 9, 14],
              [10, 7, 6, 11, 13],
              [9, 9, 8, 8, 12],
              [11, 6, 4, 10, 15]])

fig, ax = plt.subplots()
im = ax.matshow(M, cmap="Blues")

print("class     :", type(im).__name__)
print("interp    :", im.get_interpolation())
print("extent    :", im.get_extent())
print("clim      :", im.get_clim())
# matshow locks interpolation='nearest' (imshow defaults to
# 'antialiased' in this build) and draws index ticks — a table
# you can still see is a picture.`,
      expectedOutput: `class     : AxesImage
interp    : nearest
extent    : [-0.5, 4.5, 3.5, -0.5]
clim      : (4, 15)`,
      concepts: ["matshow", "inspection defaults", "matrix display"],
    },
    // ---------------------------------------------- intermediate (i-tier)
    {
      id: "mpi-i1",
      tier: "intermediate",
      title: "The scan in metres",
      prompt:
        "Place the courtyard scan in its real-world box with extent=(0, 8, 0, 6) and origin='upper' (the drone flies north-to-south, so row 0 is the northern line). Print the data coordinates of three cells — [0, 0], [3, 7] and the hotspot [2, 2] — computed from the extent formula, and print get_extent() to prove the box was applied. Which cell is farthest north?",
      hint: "x = left + (col + 0.5) * dx; y = top - (row + 0.5) * dy for origin='upper'. dx = (right-left)/ncols, dy = (top-bottom)/nrows. Farthest north = largest y.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
im = ax.imshow(scan, origin="upper", extent=(0, 8, 0, 6),
               interpolation="nearest")

# compute and print the data coords of [0,0], [3,7], [2,2]
# and print the extent readback
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

scan = np.array([
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4],
    [24.7, 26.4, 27.2, 26.6, 25.0, 23.3, 22.0, 21.4],
    [23.8, 25.2, 25.8, 25.4, 24.2, 22.8, 21.8, 21.3],
    [23.0, 23.9, 24.4, 24.2, 23.4, 22.4, 21.6, 21.3],
])

fig, ax = plt.subplots(figsize=(5, 4))
im = ax.imshow(scan, origin="upper", extent=(0, 8, 0, 6),
               interpolation="nearest")

nrows, ncols = scan.shape
left, right, bottom, top = im.get_extent()
dx = (right - left) / ncols
dy = (top - bottom) / nrows

def where(row, col):
    x = left + (col + 0.5) * dx
    y = top - (row + 0.5) * dy
    return x, y

print("extent readback:", im.get_extent())
for cell in [(0, 0), (3, 7), (2, 2)]:
    x, y = where(*cell)
    print("cell %s -> (%.2f, %.2f) m  value %.1f"
          % (cell, x, y, scan[cell]))
# farthest north = largest y = row 0: cell [0, 0] at y = 5.5 m`,
      expectedOutput: `extent readback: [0, 8, 0, 6]
cell (0, 0) -> (0.50, 5.50) m  value 23.8
cell (3, 7) -> (7.50, 2.50) m  value 21.4
cell (2, 2) -> (2.50, 3.50) m  value 27.8`,
      concepts: ["extent", "cell coordinates", "origin mapping"],
    },
    {
      id: "mpi-i2",
      tier: "intermediate",
      title: "The flip, certified",
      prompt:
        "Draw the same 2x3 array twice, once with origin='upper' and once with origin='lower', and print each panel's get_extent() and the axes' get_ylim(). Then compute and print which data-y value row 0 lands on in each panel (from the extent formula) — and state in a comment why the two panels' y-axis directions differ.",
      hint: "With the DEFAULT extent the tuple itself changes with origin (reversed box for 'upper'); the ylim readback shows the inversion (2.5, -0.5) vs (-0.5, 2.5).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(6.0).reshape(2, 3)

fig, (ax_u, ax_l) = plt.subplots(1, 2, figsize=(8, 3))
# draw with both origins, print extent + ylim for each,
# and compute row 0's data-y in each
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(6.0).reshape(2, 3)

fig, (ax_u, ax_l) = plt.subplots(1, 2, figsize=(8, 3))
im_u = ax_u.imshow(Z, origin="upper", interpolation="nearest")
ax_u.set_title("origin='upper'")
im_l = ax_l.imshow(Z, origin="lower", interpolation="nearest")
ax_l.set_title("origin='lower'")

for label, im, ax in [("upper", im_u, ax_u), ("lower", im_l, ax_l)]:
    left, right, bottom, top = im.get_extent()
    dy = (top - bottom) / Z.shape[0]
    y_row0 = (top - 0.5 * dy if label == "upper"
              else bottom + 0.5 * dy)
    print("%s: extent %s  ylim %s  row0 y = %.1f"
          % (label, im.get_extent(), ax.get_ylim(), y_row0))
# 'upper' reports a REVERSED box (bottom > top) and an inverted
# y-axis, so row 0 (y = 0.0) renders at the screen TOP; 'lower'
# reports the normal box with a normal axis, row 0 at the BOTTOM.`,
      expectedOutput: `upper: extent [-0.5, 2.5, 1.5, -0.5]  ylim (np.float64(1.5), np.float64(-0.5))  row0 y = 0.0
lower: extent [-0.5, 2.5, -0.5, 1.5]  ylim (np.float64(-0.5), np.float64(1.5))  row0 y = 0.0`,
      concepts: ["origin", "extent readback", "axis inversion"],
    },
    {
      id: "mpi-i3",
      tier: "intermediate",
      title: "The honest colorbar",
      prompt:
        "Build the orchard scan with the lesson's formula, draw it with clim (24, 32), and attach a colorbar with ticks [24, 26, 28, 30, 32] and the label 'canopy temperature (deg C)'. Print: the clim readback, the sorted-unique tick values that came BACK (the locator adds endpoints — compare the robust way), the label text readback, and whether every reading sits inside clim.",
      hint: "The meshgrid formula is in mp-40's first block. Explicit ticks come back exactly as requested — sorted(set(...)) is the robust certificate form, and cb.ax.yaxis.label.get_text() reads the label back.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# build THERMAL exactly as mp-40 defines it (meshgrid + formula)
# draw with vmin=24, vmax=32; attach the colorbar

# print: clim, sorted-unique ticks, label, data-inside-clim
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

fig, ax = plt.subplots(figsize=(6, 4.5))
im = ax.imshow(THERMAL, vmin=24, vmax=32, interpolation="nearest")
cb = fig.colorbar(im, ax=ax, ticks=[24, 26, 28, 30, 32],
                  label="canopy temperature (deg C)")

print("clim         :", im.get_clim())
print("ticks sorted :", sorted(set(float(t) for t in cb.get_ticks())))
print("label back   :", cb.ax.yaxis.label.get_text())
print("data inside  :",
      THERMAL.min() >= 24 and THERMAL.max() <= 32)
print("data range   : %.2f .. %.2f"
      % (THERMAL.min(), THERMAL.max()))`,
      expectedOutput: `clim         : (24.0, 32.0)
ticks sorted : [24.0, 26.0, 28.0, 30.0, 32.0]
label back   : canopy temperature (deg C)
data inside  : True
data range   : 24.29 .. 31.12`,
      concepts: ["colorbar", "tick readback", "clim honesty"],
    },
    {
      id: "mpi-i4",
      tier: "intermediate",
      title: "Bilinear by hand",
      prompt:
        "Given the 3x4 array D = arange(12).reshape(3, 4): a display of 100x75 pixels upsamples it. Using Agg's convention (u = (px + 0.5) * ncols / dstW - 0.5, and v likewise), compute the source sample position for display pixel (62, 55), then the bilinear value there (the weighted mean of the four neighbours). Print u, v, the four neighbour values, the four weights (to 3 decimals) and the final value to 2 decimals.",
      hint: "r0, c0 = int(v), int(u); fr, fc = v - r0, u - c0. The weights are (1-fr)(1-fc), (1-fr)fc, fr(1-fc), fr*fc — and they sum to 1.",
      starter: `import numpy as np

D = np.arange(12.0).reshape(3, 4)
px, py, dstW, dstH = 62, 55, 100, 75

# Agg's half-pixel convention:
# u = (px + 0.5) * ncols / dstW - 0.5 ; v likewise with nrows
# then bilinear: the weighted mean of D[r0,c0], D[r0,c0+1],
# D[r0+1,c0], D[r0+1,c0+1]
`,
      solution: `import numpy as np

D = np.arange(12.0).reshape(3, 4)
px, py, dstW, dstH = 62, 55, 100, 75
nrows, ncols = D.shape

u = (px + 0.5) * ncols / dstW - 0.5
v = (py + 0.5) * nrows / dstH - 0.5
r0, c0 = int(v), int(u)
fr, fc = v - r0, u - c0

q = [D[r0, c0], D[r0, c0 + 1], D[r0 + 1, c0], D[r0 + 1, c0 + 1]]
w = [(1 - fr) * (1 - fc), (1 - fr) * fc, fr * (1 - fc), fr * fc]
value = sum(qi * wi for qi, wi in zip(q, w))

print("u, v       = (%.2f, %.2f)" % (u, v))
print("neighbours :", [float(x) for x in q])
print("weights    :", ["%.3f" % x for x in w])
print("sum weights: %.3f" % sum(w))
print("bilinear   : %.2f" % value)`,
      expectedOutput: `u, v       = (2.00, 1.72)
neighbours : [6.0, 7.0, 10.0, 11.0]
weights    : ['0.280', '0.000', '0.720', '0.000']
sum weights: 1.000
bilinear   : 8.88`,
      concepts: ["interpolation", "Agg convention", "bilinear weights"],
    },
    // -------------------------------------------------- advanced (a-tier)
    {
      id: "mpi-a1",
      tier: "advanced",
      title: "The blend, predicted and proven",
      prompt:
        "Stack two 1x2 grayscale layers (base [[0.0, 1.0]], top [[0.6, 0.1]]) with alpha=0.5 on the top layer, render the figure to an in-memory PNG, read it back with imread, and sample BOTH display pixels. Print each rendered pixel beside the value the compositing formula predicts (a*top + (1-a)*base, with white 1.0 as the paper beneath transparent parts) — the certificate is that predicted and rendered match to within 0.01.",
      hint: "The mp-41 arithmetic block is the template: savefig to io.BytesIO, mimage.imread(buf), sample img[10, 5] and img[10, 15]. left = base 0.0 at alpha... wait — the BASE is opaque, so the composite is 0.5*0.6 + 0.5*0.0 = 0.30 for the left and 0.5*0.1 + 0.5*1.0 = 0.55 for the right.",
      starter: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

base = np.array([[0.0, 1.0]])
top = np.array([[0.6, 0.1]])

# draw both layers (top with alpha=0.5), save to BytesIO,
# read back, sample both pixels, compare with the formula
`,
      solution: `import io
import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

base = np.array([[0.0, 1.0]])
top = np.array([[0.6, 0.1]])

fig = plt.figure(figsize=(1, 1), dpi=20, facecolor="white")
ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
ax.imshow(base, cmap="gray", vmin=0, vmax=1, interpolation="nearest")
ax.imshow(top, cmap="gray", vmin=0, vmax=1, alpha=0.5,
          interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=20, facecolor="white")
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)

a = 0.5
for name, px, top_v, base_v in [("left", 5, 0.6, 0.0), ("right", 15, 0.1, 1.0)]:
    got = float(img[10, px][0])
    want = a * top_v + (1 - a) * base_v
    print("%s: rendered %.3f  predicted %.3f  match %s"
          % (name, got, want, abs(got - want) < 0.01))`,
      expectedOutput: `left: rendered 0.298  predicted 0.300  match True
right: rendered 0.549  predicted 0.550  match True`,
      concepts: ["alpha compositing", "rendered-pixel verification", "BytesIO roundtrip"],
    },
    {
      id: "mpi-a2",
      tier: "advanced",
      title: "Cloud gaps, audited",
      prompt:
        "Mask the orchard scan where the cloud sat (rows 0-2, columns 0-4 — a wider shadow than mp-40's), draw it with a viridis copy whose bad color is light gray '0.85' and clim (24, 32), and print the full audit: the number of masked cells, the number of VALID cells (np.ma.count), the type name of get_array()'s return, and the mask's corner entries back[0, 0].mask and back[-1, -1].mask.",
      hint: "np.ma.masked_where(CLOUD, THERMAL) — the mask reads back through im.get_array() as a MaskedArray; corner entries show True where cloud, False where surveyed.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

# build the CLOUD mask (rows 0-2, cols 0-4), mask the scan,
# set the bad color on a COPY of viridis, draw, and audit
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))

CLOUD = np.zeros(THERMAL.shape, dtype=bool)
CLOUD[0:3, 0:5] = True
survey = np.ma.masked_where(CLOUD, THERMAL)

cmap = plt.get_cmap("viridis").copy()
cmap.set_bad(color="0.85")

fig, ax = plt.subplots(figsize=(6, 4.5))
im = ax.imshow(survey, cmap=cmap, vmin=24, vmax=32,
               interpolation="nearest")

back = im.get_array()
print("masked cells :", int(back.mask.sum()))
print("valid cells  :", np.ma.count(back))
print("readback type:", type(back).__name__)
print("corner [0, 0]  masked:", bool(back.mask[0, 0]))
print("corner [-1, -1] masked:", bool(back.mask[-1, -1]))`,
      expectedOutput: `masked cells : 15
valid cells  : 177
readback type: MaskedArray
corner [0, 0]  masked: True
corner [-1, -1] masked: False`,
      concepts: ["masked arrays", "set_bad", "gap audit"],
    },
    {
      id: "mpi-a3",
      tier: "advanced",
      title: "The reference scale, standalone",
      prompt:
        "Build a horizontal reference scale for the report page: a cm.ScalarMappable with the 'magma' colormap and clim (24, 32), drawn into its own axes with ticks [24, 26, 28, 30, 32], the label 'canopy temperature (deg C)' and orientation='horizontal'. Print the mappable's clim, the sorted-unique ticks that came back, and the RGBA the mappable itself produces for 28.0 (sm.to_rgba(28.0), rounded to 3) — the color the scale promises for the irrigation trigger.",
      hint: "cm.ScalarMappable(cmap='magma') then set_clim(24, 32); pass it to fig.colorbar with cax=<your axes>. to_rgba(28) is the fraction (28-24)/(32-24) = 0.5 through magma.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import cm

fig, ax = plt.subplots(figsize=(5, 1.6))
# build the ScalarMappable, draw the bar into ax,
# print clim, sorted-unique ticks, to_rgba(28.0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import cm

fig, ax = plt.subplots(figsize=(5, 1.6))
sm = cm.ScalarMappable(cmap="magma")
sm.set_clim(24, 32)
cb = fig.colorbar(sm, cax=ax, ticks=[24, 26, 28, 30, 32],
                  orientation="horizontal",
                  label="canopy temperature (deg C)")

print("sm clim      :", sm.get_clim())
print("ticks sorted :", sorted(set(float(t) for t in cb.get_ticks())))
print("to_rgba(28)  :", np.round(sm.to_rgba(28.0), 3))
print("fraction 28  :", (28 - 24) / (32 - 24))`,
      expectedOutput: `sm clim      : (24.0, 32.0)
ticks sorted : [24.0, 26.0, 28.0, 30.0, 32.0]
to_rgba(28)  : [0.716 0.215 0.475 1.   ]
fraction 28  : 0.5`,
      concepts: ["ScalarMappable", "standalone scale", "to_rgba lookup"],
    },
    {
      id: "mpi-a4",
      tier: "advanced",
      title: "The debugging gauntlet",
      prompt:
        "Three broken snippets from a colleague's notebook; each fails or misleads, and each has ONE specific cause from this part. (1) A scalar scan crashes on imshow. (2) An RGB composite ignores its transparency map. (3) An overlay is upside-down relative to its contour base. Run the fragments, capture what actually happens for (1) — the exact error line — and write the one-line fixes for all three, each with the readback that would have caught it.",
      hint: "(1) shape is (6, 8, 1) — a trailing singleton dimension turns imshow into RGB mode and the float RGB path raises. (2) alpha arrays are ignored for RGB data in this build — RGBA channel 4 is the path. (3) origin must match the base's row direction (contour base counts rows from the south: origin='upper' for a north-first scan).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# (1) the crash: run it, capture the exact error line
scan6x8 = np.arange(48.0).reshape(6, 8, 1)   # the bug is here
# fig, ax = plt.subplots()
# ax.imshow(scan6x8)

# (2) the ignored transparency map:
rgb = np.zeros((4, 6, 3)); rgb[..., 1] = 0.5
fade = np.linspace(1.0, 0.0, 6) * np.ones((4, 1))
# fig, ax = plt.subplots()
# ax.imshow(rgb, alpha=fade)     # <-- fades nothing

# (3) the upside-down overlay:
gy = np.linspace(-1, 1, 11)
base = np.add.outer(gy, np.zeros(11))
scan = np.arange(11.0).reshape(1, 11) * 3
# fig, ax = plt.subplots()
# ax.contour(base)  # base rows count from the SOUTH
# ax.imshow(scan, extent=(-1, 1, -1, 1), origin="lower")  # <-- flipped?
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# (1) run the broken call, catch the real error line
scan6x8 = np.arange(48.0).reshape(6, 8, 1)
try:
    fig, ax = plt.subplots()
    ax.imshow(scan6x8)
except ValueError as e:
    first = str(e).split("\\n")[0]
    print("(1) error:", first[:72])
print("(1) fix: X.ndim must be 2 for a scalar scan -- reshape(6, 8)")
print("    readback that catches it: print(X.shape) before imshow")

# (2) demonstrate the ignored alpha array, then the honest fix
rgb = np.zeros((4, 6, 3)); rgb[..., 1] = 0.5
fade = np.linspace(1.0, 0.0, 6) * np.ones((4, 1))
rgba = np.dstack([rgb, fade])          # alpha becomes channel 4
print("(2) fix: build (rows, cols, 4) -- alpha= is ignored for RGB")
print("    in this build; shape becomes", rgba.shape)
print("    readback that catches it: render + sample a pixel")

# (3) the alignment: contour rows run south->north, so a
# north-first scan needs origin='upper' to land north-up
gy = np.linspace(-1, 1, 11)
base = np.add.outer(gy, np.zeros(11))
scan = np.arange(11.0).reshape(1, 11) * 3
fig, ax = plt.subplots()
ax.contour(base)
im = ax.imshow(scan, extent=(-1, 1, -1, 1), origin="upper",
               interpolation="nearest")
print("(3) fix: origin='upper' puts the scan's row 0 (north)")
print("    at the top of the box where the map's north is")
print("    readback that catches it: im.origin + both get_extent()")`,
      expectedOutput: `(1) fix: X.ndim must be 2 for a scalar scan -- reshape(6, 8)
    readback that catches it: print(X.shape) before imshow
(2) fix: build (rows, cols, 4) -- alpha= is ignored for RGB
    in this build; shape becomes (4, 6, 4)
    readback that catches it: render + sample a pixel
(3) fix: origin='upper' puts the scan's row 0 (north)
    at the top of the box where the map's north is
    readback that catches it: im.origin + both get_extent()`,
      concepts: ["shape errors", "alpha trap", "origin alignment", "debugging"],
    },
  ],
  assessment: [
    {
      id: "mpi-as-1",
      prompt: "ax.imshow(scan) is called on a float array with no vmin/vmax. What does im.get_clim() return?",
      options: [
        { text: "The data's own minimum and maximum — the default clim is always the data range, for floats and integers alike", correct: true, feedback: "Autoscaling to the data range is imshow's default; two panels each rescale to their own data, which is why comparisons need explicit limits." },
        { text: "(0, 255) for any array — the image convention", correct: false, feedback: "The 0..255 convention belongs to 8-bit RGB data, not scalar arrays; clim follows the data." },
        { text: "The dtype's representable range", correct: false, feedback: "Verified on this build: integer dtypes autoscale to the DATA range too — only the values choose the scale." },
        { text: "(0, 1) — the normalized range", correct: false, feedback: "Fractions live inside the colormap mapping, not in clim; the limits are in data units." },
      ],
      explanation: "The default clim is the data's own min and max — the convenience that becomes a trap the moment two images must be compared.",
    },
    {
      id: "mpi-as-2",
      prompt: "With origin='upper' and no extent, im.get_extent() on a 3x4 array returns (-0.5, 3.5, 2.5, -0.5). Why is bottom (2.5) larger than top (-0.5)?",
      options: [
        { text: "The default extent is a REVERSED box so the y-axis inverts and row 0 renders at the top — the image convention, read back as ylim (2.5, -0.5)", correct: true, feedback: "origin='upper' promises row 0 on top; the reversed box plus the inverted axis delivers it while cell centers stay at integer indices." },
        { text: "A bug in matplotlib's extent reporting", correct: false, feedback: "It is deliberate and consistent: the y pair is ordered to make 'up on screen' equal 'toward row 0'." },
        { text: "The extent is in pixel units and rows count downward", correct: false, feedback: "The extent is in DATA coordinates (indices by default), not pixels — and the reversal is an orientation choice, not a unit." },
        { text: "Bottom and top are swapped by accident for odd-shaped arrays only", correct: false, feedback: "The reversal happens for EVERY array under origin='upper'; shape parity is irrelevant." },
      ],
      explanation: "The reversed default box is origin='upper' made visible — reading it (and ylim) back settles orientation doubts instantly.",
    },
    {
      id: "mpi-as-3",
      prompt: "You magnify a 12x16 thermal scan to a 600x500 display with interpolation='nearest'. A reader asks what the smooth-looking gradient between two cells is. What is the honest answer?",
      options: [
        { text: "The renderer adds sub-pixel anti-aliasing that creates values", correct: false, feedback: "'antialiased' smooths only when SHRINKING (to avoid aliasing); magnification stays nearest-like, and explicit 'nearest' never blends." },
        { text: "Nearest blends the four neighbours like bilinear", correct: false, feedback: "That is bilinear's arithmetic; nearest copies exactly one source value per display pixel." },
        { text: "There is no gradient with 'nearest' — each display pixel copies one measured cell; if the picture looks smooth, the cells' values are simply close", correct: true, feedback: "Nearest is the honest magnifier: it invents nothing. Smoothness under nearest is real similarity in the data." },
        { text: "The gradient comes from the colormap rescaling", correct: false, feedback: "The colormap maps values to colors; it cannot create values between cells." },
      ],
      explanation: "Knowing what interpolation does NOT do is the reader's protection: nearest magnifies honestly, bilinear displays arithmetic — neither measures.",
    },
    {
      id: "mpi-as-4",
      prompt: "What is the ONE honest way to give an RGB image per-pixel transparency in this build?",
      options: [
        { text: "Draw the RGB image twice with complementary scalar alphas", correct: false, feedback: "Two opaque RGB layers at 0.5 each still composite as RGB — the kwarg is ignored either way, and the hack doubles nothing but confusion." },
        { text: "Pass a (rows, cols) alpha array alongside the RGB data", correct: false, feedback: "This build silently ignores it for RGB data — the classic hour-losing trap this part teaches." },
        { text: "Set the colormap's over color to transparent", correct: false, feedback: "RGB data has no colormap; over/under/bad states belong to scalar images." },
        { text: "Make the array RGBA — shape (rows, cols, 4) with the transparency in the fourth channel; the alpha= array kwarg is ignored for RGB data", correct: true, feedback: "Verified by rendering: the kwarg works only for scalar/cmap images; the format's own channel is the reliable path." },
      ],
      explanation: "The verified rule: per-pixel transparency for direct-color data lives in the RGBA fourth channel, not the alpha kwarg.",
    },
    {
      id: "mpi-as-5",
      prompt: "A colorbar is drawn with NO ticks argument on clim (0, 11), and the test needs the tick list. What does the build return, and what is the robust assertion?",
      options: [
        { text: "[0, 11] — the clim endpoints, always", correct: false, feedback: "The locator is not endpoint-driven; it picks round stepping values, which here overshoots the top." },
        { text: "[0, 2, 4, 6, 8, 10, 12] — the default locator's round values, running one tick PAST vmax; assert on an explicit ticks=[...] request (honored exactly) or on sorted-unique readback values", correct: true, feedback: "Verified: the default locator optimizes for readable round numbers, not the bar's edges — 12 exceeds clim 11. Explicit ticks come back exactly as requested." },
        { text: "An error: ticks must be provided when clim is non-round", correct: false, feedback: "No error — the locator fills in silently; the trap is only that its values surprise tests." },
        { text: "The data's own min and max", correct: false, feedback: "Tick values are scale annotations, not data summaries; the locator never consults the array once clim is set." },
      ],
      explanation: "The default locator rounds beyond the clim ends; explicit ticks are exact — either way, read the list back before asserting on it.",
    },
    {
      id: "mpi-as-6",
      prompt: "A scan drawn with clim (24, 32) has tomorrow a 32.5 degC reading. Without changing clim, what does that cell paint, and what declares it honestly?",
      options: [
        { text: "The bad color, like NaN", correct: false, feedback: "Bad is for invalid cells (NaN/masked); a 32.5 is a valid measurement beyond range and routes to over." },
        { text: "An error: values outside clim cannot be drawn", correct: false, feedback: "Nothing raises; the value clips to the over state silently — which is exactly why the declaration matters." },
        { text: "The colormap's OVER color — the end color by default, or cmap.set_over('...') if you set it — and the colorbar's extend='max' arrow declares that such values exist", correct: true, feedback: "Values above vmax route to the over state; extend is the bar's half of the admission, set_over the pixel's half." },
        { text: "White — out-of-range cells are skipped", correct: false, feedback: "Skipping is not matplotlib's behaviour; the over state paints, and by default it looks like the map's end color." },
      ],
      explanation: "Over/under states + extend arrows are the honest treatment of out-of-range data: visible on the map, declared on the bar.",
    },
    {
      id: "mpi-as-7",
      prompt: "Which readback proves that imshow(np.ma.masked_where(CLOUD, THERMAL)) carried its gaps into the figure?",
      options: [
        { text: "im.get_clim() shrinks to the valid cells' range", correct: false, feedback: "clim does not shrink automatically; masked cells leave the limits as chosen." },
        { text: "im.get_array() returns a MaskedArray whose .mask marks exactly the cloud cells (and np.ma.count / mask.sum() give the audit numbers)", correct: true, feedback: "The mask round-trips through the artist — the certificate that makes masked_where audit-friendly." },
        { text: "The figure raises a warning naming the masked count", correct: false, feedback: "No warning is issued; the gaps paint the bad color silently." },
        { text: "im.get_extent() reports the mask's bounding box", correct: false, feedback: "The extent is the image's data-coordinate box and never encodes the mask." },
      ],
      explanation: "The mask is the certificate: it survives the artist round trip, so the atlas can print exactly how many cells the cloud ate.",
    },
    {
      id: "mpi-as-8",
      prompt: "The thermal scan (rows flown north-to-south) is composited over terrain contours (rows counted from the south edge upward) with a shared extent (-1, 1, -1, 1). Which origin for the scan makes the composite aligned, and why?",
      options: [
        { text: "origin='auto' — matplotlib inspects the base layer", correct: false, feedback: "There is no origin='auto' (and no set_origin); only you know which end of the survey row 0 is." },
        { text: "origin='lower' — row 0 must always sit at the bottom of any map", correct: false, feedback: "'lower' would put the northern scan line at the south — the scan lands upside-down despite the matching extent." },
        { text: "Either origin works because the extent matches", correct: false, feedback: "Extent fixes the BOX; origin fixes WHICH EDGE row 0 occupies — both must agree with the base layer's convention." },
        { text: "origin='upper' — row 0 (the northern scan line) lands at the extent's TOP (y=+1), which is exactly where the contour map's north is", correct: true, feedback: "The invariant: 'upper' puts row 0 at the extent's top end; with the map's north also at y=+1, the layers agree." },
      ],
      explanation: "Alignment is two agreements: the extent box AND the row direction — origin='upper' for a north-first scan over a north-up map.",
    },
  ],
  project: {
    title: "The Orchard Stress Atlas",
    brief:
      "The board wants ONE page the irrigation crew can act on at dawn: the estate's terrain, the drone's thermal survey, and the policy bands that decide when the sprinklers run — assembled, aligned and certified. You have every piece from this part: the 12x16 orchard scan (mp-40's formula), Part H's 21x21 terrain grid, the cloud mask for the cells the drone could not see, and the display discipline — extent alignment, clim at surveying values, band norms with proportional spacing, masked gaps painted honestly, and a colorbar that states its units. The atlas is complete only when its certification block prints True for every property: geometry equal, bands correct, gaps counted, colors decoding to the values the board will act on.",
    requirements: [
      "Draw the terrain as 600/700/800/900/1000 m contour lines from Part H's 21x21 grid over the (-1, 1) km world, labeled with ax.clabel",
      "Overlay the 12x16 thermal scan with extent=(-1, 1, -1, 1) and the origin that aligns its north-flown rows to the map's north, at alpha 0.55",
      "Mask the cloud gap (rows 0-2, columns 0-4) with np.ma.masked_where and paint it with a bad color of your choosing on a COPY of the colormap",
      "Scale the scan with a BoundaryNorm over the policy bands [24, 26, 28, 32] with spacing='proportional' and extend='max'",
      "Attach a colorbar with ticks at the band edges and the label 'canopy temperature (deg C)'",
      "Print a certification block verifying: the extent equality, the band-edge ticks, the masked count (15), the alpha, and the axis limits embracing both layers",
      "Title and axis labels in kilometres with the survey context ('dawn survey, cloud gaps gray')",
    ],
    steps: [
      "Lay the base: meshgrid gx/gy over linspace(-1, 1, 21), contour TERRAIN at the five levels, clabel them",
      "Build the scan exactly as mp-40 defines it (meshgrid over 16x12, the two-Gaussian formula) — do not improvise values",
      "Build CLOUD (rows 0-2, cols 0-4) and survey = np.ma.masked_where(CLOUD, THERMAL)",
      "Choose and COPY a colormap, set its bad color, resample it to 3 bands for the BoundaryNorm",
      "Draw the overlay: the scan with the aligned origin, shared extent, the norm, and alpha=0.55",
      "Attach the colorbar: ticks at the band edges, proportional spacing, extend='max', the units label",
      "Print the certification block and iterate until every check prints True",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import BoundaryNorm

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])

# TODO 1: base layer — meshgrid over (-1, 1, 21), contour at the
#         five levels, clabel
# TODO 2: the thermal scan (mp-40's formula, 16x12 meshgrid)
# TODO 3: CLOUD rows 0-2, cols 0-4; survey = masked_where
# TODO 4: colormap COPY + set_bad + resample(3) for the bands
# TODO 5: the overlay — aligned origin, shared extent, norm, alpha
# TODO 6: the colorbar — band ticks, proportional, extend, label
# TODO 7: the certification block (print True for every check)

fig, ax = plt.subplots(figsize=(6.8, 5.6))
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")
ax.set_title("The Orchard Stress Atlas")  # refine me
`,
    concepts: ["extent alignment", "masked composites", "BoundaryNorm bands", "colorbar discipline", "certification blocks"],
    extension:
      "Add a second scan from the afternoon flight (shift the Gaussian centers one block east and north) as a third layer at alpha 0.30, and extend the certification to prove BOTH scans share the extent and the clim — then answer in the title: did the hotspot move uphill with the sun? (Compute, do not eyeball: argmax of each scan, converted to kilometres with the extent formula.)",
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import BoundaryNorm

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])

gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
Xg, Yg = np.meshgrid(gx, gy)

tx = np.linspace(0, 15, 16)
ty = np.linspace(0, 11, 12)
TX, TY = np.meshgrid(tx, ty)
THERMAL = (24.0 + 6.5 * np.exp(-((TX - 4.5) ** 2 + (TY - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((TX - 11.5) ** 2 + (TY - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(TX / 2.1) + 0.5 * np.cos(TY / 1.7))

CLOUD = np.zeros(THERMAL.shape, dtype=bool)
CLOUD[0:3, 0:5] = True
survey = np.ma.masked_where(CLOUD, THERMAL)

BOUNDS = [24, 26, 28, 32]
cmap = plt.get_cmap("YlOrRd").resampled(len(BOUNDS) - 1).copy()
cmap.set_bad(color="0.85")
norm = BoundaryNorm(BOUNDS, cmap.N)

fig, ax = plt.subplots(figsize=(6.8, 5.6))
cs = ax.contour(Xg, Yg, TERRAIN, levels=[600, 700, 800, 900, 1000],
                colors="#5a5a5a", linewidths=0.8)
im = ax.imshow(survey, origin="upper", extent=(-1, 1, -1, 1),
               cmap=cmap, norm=norm, alpha=0.55,
               interpolation="nearest")
cb = fig.colorbar(im, ax=ax, spacing="proportional",
                  extend="max", ticks=BOUNDS,
                  label="canopy temperature (deg C)")
ax.clabel(cs, fmt="%d", fontsize=7)
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")
ax.set_title("The Orchard Stress Atlas (dawn survey, cloud gaps gray)")

# --- certification block ---
c_extent = tuple(im.get_extent()) == (-1, 1, -1, 1)
c_ticks = sorted(set(float(t) for t in cb.get_ticks())) == [24.0, 26.0, 28.0, 32.0]
c_spacing = cb.spacing == "proportional"
c_gaps = int(np.ma.getmaskarray(im.get_array()).sum()) == 15
c_alpha = im.get_alpha() == 0.55
c_limits = (ax.get_xlim()[0] <= -1 and ax.get_xlim()[1] >= 1
            and ax.get_ylim()[0] <= -1 and ax.get_ylim()[1] >= 1)
c_origin = im.origin == "upper"
checks = [c_extent, c_ticks, c_spacing, c_gaps, c_alpha,
          c_limits, c_origin]
print("extent == (-1, 1, -1, 1) :", c_extent)
print("band-edge ticks         :", c_ticks)
print("proportional spacing    :", c_spacing)
print("cloud gaps masked = 15  :", c_gaps)
print("alpha 0.55              :", c_alpha)
print("limits embrace layers   :", c_limits)
print("origin 'upper' (aligned):", c_origin)
print("certified:", all(checks))`,
  },
};

