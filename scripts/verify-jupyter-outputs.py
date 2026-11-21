#!/usr/bin/env python3
"""
verify-jupyter-outputs.py — produces the REAL outputs embedded in
"Jupyter Notebook: The Complete Course" (src/content/jupyter/*.ts).

Every notebook session below is executed by a real Jupyter kernel
(python3, jupyter_client 8.8 / ipykernel), in exactly the story order the
lessons tell, so every execution count (In [n]), every output, and every
error traceback the learner sees is genuine and reproducible:

    python3 scripts/verify-jupyter-outputs.py

Output: scratch/jupyter-outputs.txt — a single transcript, sectioned by
lesson, that the course content must match verbatim.
"""
import json
import pathlib
import shutil
import subprocess
import sys

import nbformat as nbf
from jupyter_client.manager import KernelManager

ROOT = pathlib.Path(__file__).resolve().parent.parent
WORK = pathlib.Path("/tmp/jupytercourse")
OUT = ROOT / "scratch" / "jupyter-outputs.txt"

if WORK.exists():
    shutil.rmtree(WORK)
WORK.mkdir(parents=True)
OUT.parent.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------------- helpers
class Kernel:
    """A live python3 kernel executing code with real execution counts."""

    def __init__(self):
        self.km = KernelManager(kernel_name="python3")
        self.km.start_kernel()
        self.kc = self.km.client()
        self.kc.start_channels()
        self.kc.wait_for_ready(timeout=30)

    def run(self, code):
        """Execute code; return (execution_count, [output dicts]).

        Each output dict: {"kind": "stdout"|"html"|"png"|"repr"|"error",
        "text": str, "png": base64 str (png kind only)}.
        """
        msg_id = self.kc.execute(code)
        outputs = []
        count = None
        while True:
            msg = self.kc.get_iopub_msg(timeout=30)
            if msg["parent_header"].get("msg_id") != msg_id:
                continue
            mtype = msg["header"]["msg_type"]
            content = msg["content"]
            if mtype == "execute_input":
                count = content["execution_count"]
            elif mtype == "stream":
                outputs.append({"kind": "stdout", "text": content["text"]})
            elif mtype in ("execute_result", "display_data"):
                data = content["data"]
                if "image/png" in data:
                    outputs.append({"kind": "png", "text": data.get("text/plain", "(image)"),
                                    "png": data["image/png"]})
                elif "text/html" in data:
                    outputs.append({"kind": "html", "text": data["text/html"]})
                elif "text/plain" in data:
                    outputs.append({"kind": "repr", "text": data["text/plain"]})
            elif mtype == "error":
                outputs.append({"kind": "error", "text": "\n".join(content["traceback"])})
            elif mtype == "status" and content["execution_state"] == "idle":
                break
        return count, outputs

    def shutdown(self):
        self.kc.stop_channels()
        self.km.shutdown_kernel()


def section(title):
    print()
    print(f"=== {title} " + "=" * max(0, 58 - len(title)))


def show_cells(nb, only=None):
    """Print an executed notebook the way a learner reads it."""
    for i, cell in enumerate(nb.cells, start=1):
        if only and i not in only:
            continue
        if cell.cell_type == "markdown":
            print(f"--- markdown cell #{i} " + "-" * 38)
            print(cell.source)
        else:
            tag = f"In [{cell.execution_count}]:" if cell.execution_count is not None else "In [ ]:"
            print(f"--- code cell #{i}: {tag} " + "-" * 24)
            print(cell.source)
            for out in cell.get("outputs", []):
                if out.output_type == "stream":
                    print(out.text, end="" if out.text.endswith("\n") else "\n")
                elif out.output_type in ("execute_result", "display_data"):
                    if "image/png" in out.data:
                        print("[(image/png output — the picture renders inline in the notebook)]")
                    elif "text/html" in out.data:
                        print(f"Out [{cell.execution_count}]:", out.data["text/html"][:80], "…")
                    else:
                        text = out.data.get("text/plain", "")
                        print(f"Out [{cell.execution_count}]:", text, end="" if text.endswith("\n") else "\n")
                elif out.output_type == "error":
                    print("\n".join(out.traceback))


def attach(nb, runs):
    """Attach real outputs (from Kernel.run) to a notebook's code cells."""
    code_cells = [c for c in nb.cells if c.cell_type == "code"]
    for cell, (count, outputs) in zip(code_cells, runs):
        cell.execution_count = count
        cell.outputs = []
        for o in outputs:
            if o["kind"] == "stdout":
                cell.outputs.append(nbf.v4.new_output("stream", name="stdout", text=o["text"]))
            elif o["kind"] == "html":
                cell.outputs.append(nbf.v4.new_output("display_data", data={"text/html": o["text"]}))
            elif o["kind"] == "png":
                cell.outputs.append(nbf.v4.new_output("display_data",
                    data={"image/png": o["png"], "text/plain": o["text"]}))
            elif o["kind"] == "repr":
                cell.outputs.append(nbf.v4.new_output(
                    "execute_result", data={"text/plain": o["text"]}, execution_count=count))
            elif o["kind"] == "error":
                cell.outputs.append(nbf.v4.new_output("error",
                    ename="Error", evalue="", traceback=o["text"].splitlines()))


def print_run(count, outputs, code):
    """Print one executed cell as the transcript shows it."""
    print(code)
    for o in outputs:
        kind = o["kind"]
        text = o["text"]
        if kind == "stdout":
            print(text, end="" if text.endswith("\n") else "\n")
        elif kind == "png":
            print("[(image/png output — the picture renders inline in the notebook)]")
        elif kind == "error":
            print(text)
        else:  # html or repr
            print(f"Out [{count}]:", text, end="" if text.endswith("\n") else "\n")


def save(nb, name):
    path = WORK / name
    nbf.write(nb, path)
    return path


def term(cmd, cwd=None):
    """Run a terminal command; print the command and its real output.

    nbconvert logs its application messages ("Writing N bytes…") to
    stderr, so both streams are real transcript material.
    """
    print(f"$ {cmd}")
    r = subprocess.run(cmd, shell=True, cwd=cwd or WORK, capture_output=True, text=True)
    if r.stdout:
        sys.stdout.write(r.stdout)
    if r.stderr:
        sys.stdout.write(r.stderr)
    if r.returncode != 0:
        print(f"(exit code {r.returncode})")
    return r


# ================================================================ capture
def main():
    # kernels and terminals share the workspace directory
    import os
    os.chdir(WORK)
    print("=" * 66)
    print(" JUPYTER COURSE OUTPUT VERIFICATION — jupyter_client 8.8 / python3")
    print(" every block below is a real executed session; compare verbatim")
    print("=" * 66)

    # ------------------------------------------------------- [L1] a-01
    section("[a-01] Code Cells and Output — jupyter --version")
    term("jupyter --version")

    k = Kernel()

    section("[a-01] first.ipynb — three code cells, executed in order")
    nb = nbf.v4.new_notebook()
    nb.cells = [
        nbf.v4.new_code_cell('print("Hello, notebook!")'),
        nbf.v4.new_code_cell("40 + 2"),
        nbf.v4.new_code_cell('"py" + "thon"'),
    ]
    runs = [k.run(c.source) for c in nb.cells]
    attach(nb, runs)
    k.shutdown()
    save(nb, "first.ipynb")
    show_cells(nb)

    section("[a-01] first.ipynb — the raw JSON (first 30 lines)")
    text = (WORK / "first.ipynb").read_text()
    print("\n".join(text.splitlines()[:30]))

    # ------------------------------------------------------- [L2] a-02
    section("[a-02] kernel.ipynb — state lives in the kernel, not the file")
    k = Kernel()
    nb2 = nbf.v4.new_notebook()
    nb2.cells = [
        nbf.v4.new_code_cell("threshold = 18\nprint('threshold set to', threshold)"),
        nbf.v4.new_code_cell("daily_high = 21\nprint('above threshold?', daily_high > threshold)"),
        nbf.v4.new_code_cell("import sys\nbig = list(range(1_000_000))\nsys.getsizeof(big)"),
    ]
    runs = [k.run(c.source) for c in nb2.cells]
    attach(nb2, runs)
    save(nb2, "kernel.ipynb")
    show_cells(nb2)

    section("[a-02] after a kernel restart: cell 2 alone — real NameError")
    k.shutdown()
    k2 = Kernel()
    count, outputs = k2.run(nb2.cells[1].source)
    print_run(count, outputs, nb2.cells[1].source)
    k2.shutdown()

    section("[a-02] jupyter kernelspec list — the kernels installed here")
    term("jupyter kernelspec list")

    # ------------------------------------------------------- [L3] a-03
    section("[a-03] run-order.ipynb — the out-of-order trap, really executed")
    k3 = Kernel()
    c1 = "prices = [10, 20, 30]"
    c2 = "total = sum(prices)\nprint('Total:', total)"
    c3 = "prices.append(40)\nprint('prices is now', prices)"
    # story order: cell1, cell2, cell3, then the learner re-runs cell2
    for label, code in [("cell 1", c1), ("cell 2", c2), ("cell 3", c3), ("cell 2 AGAIN", c2)]:
        count, outputs = k3.run(code)
        print(f"--- ran {label} → In [{count}]")
        print_run(count, outputs, code)
    k3.shutdown()

    section("[a-03] the same notebook, Restart & Run All (fresh kernel, in order)")
    nb3 = nbf.v4.new_notebook()
    nb3.cells = [nbf.v4.new_code_cell(c1), nbf.v4.new_code_cell(c2), nbf.v4.new_code_cell(c3)]
    k4 = Kernel()
    runs = [k4.run(c.source) for c in nb3.cells]
    attach(nb3, runs)
    k4.shutdown()
    save(nb3, "run-order.ipynb")
    show_cells(nb3)

    # ------------------------------------------------------- [L4] a-04
    section("[a-04] notes.ipynb — a markdown cell, then nbconvert to HTML")
    nb4 = nbf.v4.new_notebook()
    nb4.cells = [
        nbf.v4.new_markdown_cell(
            "# Field notes: city temperatures\n\n"
            "Tracking **daily highs** for one week in Kyoto.\n\n"
            "## Questions\n\n"
            "- Which day was hottest?\n"
            "- How far apart were the extremes?\n\n"
            "Data source: our own thermometer readings."
        ),
        nbf.v4.new_markdown_cell(
            "| day | high °C |\n|-----|---------|\n| Mon | 21 |\n| Tue | 24 |\n| Wed | 19 |"
        ),
    ]
    save(nb4, "notes.ipynb")
    print("--- markdown cell sources (as typed into the notebook)")
    show_cells(nb4)
    term("jupyter nbconvert --to html notes.ipynb")
    html = (WORK / "notes.html").read_text()
    section("[a-04] the rendered HTML — real excerpt (heading, list, table)")
    import re
    for pattern in [r"<h1[^>]*>.*?</h1>", r"<li>.*?</li>", r"<th>.*?</th>"]:
        m = re.search(pattern, html, re.S)
        if m:
            print(" ".join(m.group(0).split())[:160])

    # ------------------------------------------------------- [L5] a-05
    section("[a-05] rich.ipynb — display() renders rich outputs")
    k5 = Kernel()
    nb5 = nbf.v4.new_notebook()
    nb5.cells = [
        nbf.v4.new_code_cell(
            "from IPython.display import display, HTML\n"
            "display(HTML('<table><tr><th>Day</th><th>High</th></tr>"
            "<tr><td>Mon</td><td>21</td></tr></table>'))"
        ),
        nbf.v4.new_code_cell(
            "from IPython.display import Image\n"
            "chart = Image(filename='tiny-chart.png')\n"
            "chart"
        ),
    ]
    # make the tiny chart first, outside any notebook story (matplotlib, Agg)
    subprocess.run(
        "python3 -c \"import matplotlib; matplotlib.use('Agg'); "
        "import matplotlib.pyplot as plt; "
        "fig, ax = plt.subplots(figsize=(3, 2)); "
        "ax.plot([1, 2, 3, 4], [21, 24, 19, 23], marker='o'); "
        "ax.set_title('Daily highs'); fig.savefig('tiny-chart.png', dpi=80)\"",
        shell=True, cwd=WORK, check=True,
    )
    print("(chart file created for real with matplotlib — the cell below loads it)")
    runs = [k5.run(c.source) for c in nb5.cells]
    attach(nb5, runs)
    k5.shutdown()
    save(nb5, "rich.ipynb")
    show_cells(nb5, only=[1])
    print("--- cell 2 output: image/png (the picture renders inline; binary not shown)")
    term("ls -la tiny-chart.png")

    # ------------------------------------------------------- [b-01]
    section("[b-01] temps.csv — the practice dataset (created for the course)")
    (WORK / "temps.csv").write_text(
        "date,high_c,low_c\n"
        "2026-11-09,21,12\n"
        "2026-11-10,24,14\n"
        "2026-11-11,19,11\n"
        "2026-11-12,17,10\n"
        "2026-11-13,18,11\n"
        "2026-11-14,22,13\n"
        "2026-11-15,25,15\n"
    )
    print((WORK / "temps.csv").read_text())

    section("[b-01] the honest first look — a missing file, real error")
    k_missing = Kernel()
    count, outputs = k_missing.run("open('missing.csv')")
    print_run(count, outputs, "open('missing.csv')")
    k_missing.shutdown()

    section("[b-01] explore.ipynb — read a CSV with pure Python")
    k6 = Kernel()
    nb6 = nbf.v4.new_notebook()
    nb6.cells = [
        nbf.v4.new_code_cell(
            "import csv\n\n"
            "with open('temps.csv', newline='') as f:\n"
            "    reader = csv.DictReader(f)\n"
            "    rows = list(reader)\n\n"
            "print('columns:', reader.fieldnames)\n"
            "print('rows:', len(rows))\n"
            "print('first row:', rows[0])"
        ),
        nbf.v4.new_code_cell(
            "highs = [int(r['high_c']) for r in rows]\n"
            "print('highs:', highs)\n"
            "print('max high:', max(highs))\n"
            "print('min high:', min(highs))\n"
            "print('mean high:', round(sum(highs) / len(highs), 1))"
        ),
        nbf.v4.new_code_cell(
            "hottest = max(rows, key=lambda r: int(r['high_c']))\n"
            "coolest = min(rows, key=lambda r: int(r['low_c']))\n"
            "print('hottest day:', hottest['date'], 'at', hottest['high_c'], 'C')\n"
            "print('coolest night:', coolest['date'], 'at', coolest['low_c'], 'C')"
        ),
    ]
    runs = [k6.run(c.source) for c in nb6.cells]
    attach(nb6, runs)
    k6.shutdown()
    save(nb6, "explore.ipynb")
    show_cells(nb6)

    # ------------------------------------------------------- [b-02]
    section("[b-02] plot.ipynb — matplotlib renders inline")
    k7 = Kernel()
    nb7 = nbf.v4.new_notebook()
    nb7.cells = [
        nbf.v4.new_markdown_cell("# One week of Kyoto highs\nA first inline chart."),
        nbf.v4.new_code_cell(
            "import csv\n"
            "import matplotlib.pyplot as plt\n\n"
            "with open('temps.csv', newline='') as f:\n"
            "    rows = list(csv.DictReader(f))\n"
            "days = [r['date'][8:] for r in rows]      # day-of-month\n"
            "highs = [int(r['high_c']) for r in rows]\n"
            "print('ready to plot', len(highs), 'days')"
        ),
        nbf.v4.new_code_cell(
            "fig, ax = plt.subplots(figsize=(6, 3))\n"
            "ax.plot(days, highs, marker='o', color='#117488')\n"
            "ax.set_title('Daily high temperatures, Kyoto, Nov 2026')\n"
            "ax.set_xlabel('Day of month')\n"
            "ax.set_ylabel('High (°C)')\n"
            "fig.savefig('kyoto-highs.png', dpi=100)\n"
            "print('chart built; saved a copy as kyoto-highs.png')"
        ),
        nbf.v4.new_code_cell("from IPython.display import Image\nImage(filename='kyoto-highs.png')"),
    ]
    runs = [k7.run(c.source) for c in nb7.cells if c.cell_type == "code"]
    attach(nb7, runs)
    k7.shutdown()
    save(nb7, "plot.ipynb")
    show_cells(nb7, only=[2, 3, 4])
    print("--- cell 4 output: image/png (the chart renders inline under the cell)")
    term("ls -la kyoto-highs.png")

    # ------------------------------------------------------- [b-03]
    section("[b-03] export explore.ipynb to HTML — real nbconvert run")
    term("jupyter nbconvert --to html explore.ipynb")
    term("ls -la explore.html")

    section("[b-03] export to PDF without LaTeX installed — the real failure")
    term("jupyter nbconvert --to pdf explore.ipynb")

    section("[b-03] export to a plain script — real nbconvert run")
    term("jupyter nbconvert --to script explore.ipynb")
    print("--- explore.txt (first 12 lines, as converted)")
    print("\n".join((WORK / "explore.txt").read_text().splitlines()[:12]))

    section("[b-03] execute a notebook headless — the reproducibility test")
    term("jupyter nbconvert --to notebook --execute --inplace plot.ipynb")
    term("jupyter nbconvert --clear-output --inplace notes.ipynb")

    print()
    print("=" * 66)
    print("END OF TRANSCRIPT — course content must match these outputs.")
    print("=" * 66)


if __name__ == "__main__":
    main()
