#!/usr/bin/env python3
"""
School D Part C ("Cleaning: Finding and Fixing What's Wrong") — the compute
script. Every python block that will ship in da-14..da-20 runs here EXACTLY as
it will appear in the lesson (standalone, stdlib only), and its stdout is
captured verbatim below each delimiter. Outputs pasted into the lesson
fragments must match byte-for-byte (scripts/verify-data-outputs.ts enforces).

Stages of the spine file:
  RAW    : durian.csv exactly as Part B introduced it (16 physical rows)
  STAGE1 : RAW with D-1003's misaligned row repaired (da-15)
  CLEAN  : the 15-row durian_clean.csv this part ships (da-20)
"""
import csv
import io
from collections import Counter
from datetime import datetime

SEP = "=" * 72

RAW = """order_id,order_date,product,qty,unit_price,total,customer_name,customer_email,zone,paid
D-1001,2025-10-03,durian,2,18.50,37.00,Alicia Tan,alicia.tan@fastmail.com,riverside,yes
D-1002,10/04/2025,Durian ,1,$18.50,18.50,Alicia Tan,alicia.tan@fastmail.com,riverside,YES
D-1003,Oct 5, 2025,mangosteen,3,7.25,,Cara Lim,,riverside,no
D-1004,2025-10-06T09:30,DURIAN (monthong),2 boxes,18.50,37.00,Bo Bae,bo.bae@fastmail.com,riverside,y
D-1005,2025-10-07,"bananas, loose",1,0.75,0.75,Devi Rao,devi.rao@fastmail.com,market,true
D-1006,2025-10-07,mangosteen,2,7.25,14.50,Cara Lim,cara.lim@fastmail.com,market,no
D-1007,2025-10-08,durian,1,1850,18.50,Emeka Okafor,emeka.o@fastmail.com,riverside,yes
D-1008,2025-10-08,rambutan,4,5.00,20.00,Bo Bae,bo.bae@fastmail.com,Riverside,y
D-1009,2025-10-09,durian,3,18.50,55.00,Fen Wu,fen.wu@fastmail.com,riverside,yes
D-1010,2025-10-09,,2,1.10,2.20,Devi Rao,devi.rao@fastmail.com,market,true
D-1011,10/10/2025,mangosteen,"2,5",7.25,18.13,Fen Wu,fen.wu@fastmail.com,riverside,yes
D-1011,10/10/2025,mangosteen,"2,5",7.25,18.13,Fen Wu,fen.wu@fastmail.com,riverside,yes
D-1013,2025-10-11,banana,6,0.75,4.50,Alicia Tan,alicia.tan@fastmail.com,market,Y
D-1014,2025-10-11,durian,-1,18.50,-18.50,Emeka Okafor,emeka.o@fastmail.com,riverside,no
D-1015,2025-10-12,Mangosteen,2,7.25,14.50,Devi Rao,devi.rao@fastmail.com,,yes
D-1016,2025-10-12,bananas,5,0.75,3.75,Cara Lim,cara.lim@fastmail.com,MARKET,y"""

# STAGE1 — RAW with D-1003 repaired (date now quoted, as csv.writer would)
STAGE1 = RAW.replace(
    "D-1003,Oct 5, 2025,mangosteen,3,7.25,,Cara Lim,,riverside,no",
    'D-1003,"Oct 5, 2025",mangosteen,3,7.25,,Cara Lim,,riverside,no',
)


def show(title):
    print()
    print(SEP)
    print(title)
    print(SEP)


# ===========================================================================
# da-14 — The Audit: Turn Suspicion into a Worklist
# ===========================================================================

# --- da-14 #1: the marker zoo -----------------------------------------------
show("da-14 #1 — the missing-marker zoo")
import math

blank_from_csv = ""
blank_in_memory = None
not_a_number = float("nan")
print("from CSV  :", repr(blank_from_csv), "-> blank?", blank_from_csv == "")
print("in memory :", repr(blank_in_memory), "-> is None?", blank_in_memory is None)
print("pandas NaN:", repr(not_a_number), "== itself?", not_a_number == not_a_number)
print("math.isnan(NaN):", math.isnan(not_a_number))

# --- da-14 #2: the defect register -------------------------------------------
show("da-14 #2 — the defect register")
rows = list(csv.reader(io.StringIO(RAW)))
header, data = rows[0], rows[1:]
NCOL = len(header)


def numeric(v):
    try:
        float(v)
        return True
    except ValueError:
        return False


register = []
for r in data:
    if len(r) != NCOL:
        register.append((r[0], "(whole row)", f"{len(r)} fields, header promises {NCOL}"))
counts = Counter(r[0] for r in data)
for rid, n in counts.items():
    if n > 1:
        register.append((rid, "(whole row)", f"appears {n} times"))
for r in data:
    for i, col in enumerate(header):
        v = r[i] if i < len(r) else ""
        if v.strip() == "":
            register.append((r[0], col, "missing"))
for r in data:
    for col, idx in (("qty", 3), ("unit_price", 4), ("total", 5)):
        if not numeric(r[idx]):
            register.append((r[0], col, f"not a number: {r[idx]!r}"))
    if r[9] not in ("yes", "no"):
        register.append((r[0], "paid", f"not a flag: {r[9]!r}"))

print(f"defect register: {len(register)} entries")
for rid, col, problem in register:
    print(f"  {rid:8s} {col:14s} {problem}")

# --- da-14 tryIt: your own check --------------------------------------------
show("da-14 tryIt — extend the register")
rows_small = [
    ("D-1001", "alicia.tan@fastmail.com"),
    ("D-1003", ""),
    ("D-1006", "cara.lim@fastmail.com"),
]
for rid, email in rows_small:
    verdict = "ok" if "@" in email else "MISSING '@'"
    print(f"{rid}: {email or '(blank)'} -> {verdict}")

# ===========================================================================
# da-15 — Missing Data: Ask Why Before You Fill
# ===========================================================================

# --- da-15 #1: blanks that travel together ----------------------------------
show("da-15 #1 — blanks that travel together")
rows = list(csv.reader(io.StringIO(RAW)))
header, data = rows[0], rows[1:]
print("rows carrying at least one blank field:")
for r in data:
    blanks = [header[i] for i, v in enumerate(r) if v.strip() == ""]
    if blanks:
        print(f"  {r[0]}: {', '.join(blanks)}")

# --- da-15 #2: repair the cause, not the symptom ----------------------------
show("da-15 #2 — the shift repair")
rows = list(csv.reader(io.StringIO(RAW)))
header, data = rows[0], rows[1:]
NCOL = len(header)
repaired, notes = [], []
for r in data:
    if len(r) == NCOL + 1 and "," in r[1]:
        date = r[1] + "," + r[2]      # the comma the export forgot to quote
        rebuilt = [r[0], date] + r[3:]
        notes.append(f"{r[0]}: {len(r)} fields -> {len(rebuilt)} (date '{date}' re-joined)")
        repaired.append(rebuilt)
    else:
        repaired.append(r)
for note in notes:
    print(note)
print("true blanks after the repair:")
for r in repaired:
    cols = [header[i] for i, v in enumerate(r) if v.strip() == ""]
    if cols:
        print(f"  {r[0]}: {', '.join(cols)}")

# --- da-15 #3: drop with a receipt -------------------------------------------
show("da-15 #3 — drop with a receipt")
returns = [
    ("R-01", "broken on arrival", "refund"),
    ("R-02", "", "pending"),
    ("R-03", "wrong size", "exchange"),
    ("R-04", "", "pending"),
    ("R-05", "changed mind", "refund"),
]
kept = [r for r in returns if r[1].strip() != ""]
dropped = [r for r in returns if r[1].strip() == ""]
print(f"kept {len(kept)} of {len(returns)} rows")
print("dropped, with ids:", [r[0] for r in dropped])
print("rule: a row with no return reason cannot answer 'why do returns happen?'")

# --- da-15 #4: the mean lies --------------------------------------------------
show("da-15 #4 — the mean lies")
incomes = [42, 48, 45, 51, 2400]        # five households; one is an outlier
mean = sum(incomes) / len(incomes)
s = sorted(incomes)
median = s[len(s) // 2]
print(f"mean   : {mean:.2f}")
print(f"median : {median:.2f}")
print(f"fill the blank with the mean   -> the household now 'earns' {mean:.2f}")
print(f"fill the blank with the median -> the household now 'earns' {median:.2f}")

# --- da-15 tryIt: median fill with a flag -------------------------------------
show("da-15 tryIt — median fill, flagged")
rows = [("Alicia", 4), ("Bo", 5), ("Cara", None), ("Devi", 4), ("Emeka", 5), ("Fen", 4)]
known = [r for _, r in rows if r is not None]
median = sorted(known)[len(known) // 2]
for name, r in rows:
    if r is None:
        print(f"{name}: {median} (filled with the median -- flagged)")
    else:
        print(f"{name}: {r}")

# ===========================================================================
# da-16 — Duplicates and Broken Types
# ===========================================================================

# --- da-16 #1: the duplicate hunter ------------------------------------------
show("da-16 #1 — the duplicate hunter")
rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]
row_counts = Counter(tuple(r) for r in data)
for row, n in row_counts.items():
    if n > 1:
        print(f"exact duplicate: {row[0]} appears {n} times (byte-identical rows)")
seen_rows, kept, dropped = set(), [], 0
for r in data:
    key = tuple(r)
    if key in seen_rows:
        dropped += 1
    else:
        seen_rows.add(key)
        kept.append(r)
print(f"dedupe (keep first): {len(data)} in -> {len(kept)} out ({dropped} dropped)")

# --- da-16 #2: the coercion audit ---------------------------------------------
show("da-16 #2 — the coercion audit")
rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]


def to_number(v):
    try:
        return float(v)
    except ValueError:
        return None


for col in ("qty", "unit_price", "total"):
    i = header.index(col)
    bad = [(r[0], r[i]) for r in data if to_number(r[i]) is None]
    print(f"{col:10s}: {len(data) - len(bad)} parse, {len(bad)} fail -> {bad}")

# --- da-16 tryIt: the paid audit ----------------------------------------------
show("da-16 tryIt — the paid audit")
paid_rows = [
    ("D-1001", "yes"), ("D-1002", "YES"), ("D-1003", "no"), ("D-1004", "y"),
    ("D-1005", "true"), ("D-1006", "no"), ("D-1007", "yes"), ("D-1008", "y"),
    ("D-1009", "yes"), ("D-1010", "true"), ("D-1011", "yes"), ("D-1013", "Y"),
    ("D-1014", "no"), ("D-1015", "yes"), ("D-1016", "y"),
]
allowed = {"yes", "no"}
odd = [(rid, v) for rid, v in paid_rows if v not in allowed]
print(f"{len(paid_rows)} rows checked, {len(odd)} outside {{'yes', 'no'}}:")
for rid, v in odd:
    print(f"  {rid}: {v!r}")

# ===========================================================================
# da-17 — Strings and Canonical Categories
# ===========================================================================

# --- da-17 #1: value counts ----------------------------------------------------
show("da-17 #1 — value counts on product")
rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]
i = header.index("product")
counts = Counter(r[i] for r in data)
for value, n in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])):
    print(f"{n:2d} x {value!r}")
print(f"distinct spellings: {len(counts)}")

# --- da-17 #2: normalize first --------------------------------------------------
show("da-17 #2 — normalize first")
rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]
i = header.index("product")
raw_values = [r[i] for r in data]
normalized = [v.strip().lower() for v in raw_values]
print(f"distinct before normalize: {len(set(raw_values))}")
print(f"distinct after  normalize: {len(set(normalized))}")
collisions = {}
for raw_v, norm_v in zip(raw_values, normalized):
    if raw_v != norm_v:
        collisions[raw_v] = norm_v
for raw_v, norm_v in collisions.items():
    print(f"  {raw_v!r} and {norm_v!r} collapse into one spelling")

# --- da-17 #3: the canonical map ------------------------------------------------
show("da-17 #3 — the canonical map")
CANON = {
    "durian": "durian",
    "durian (monthong)": "durian",
    "mangosteen": "mangosteen",
    "banana": "banana",
    "bananas": "banana",
    "bananas, loose": "banana",
    "rambutan": "rambutan",
}


def canon_product(v):
    key = v.strip().lower()
    return CANON.get(key, "unknown" if key == "" else key)


rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]
i = header.index("product")
final = Counter(canon_product(r[i]) for r in data)
for value, n in sorted(final.items(), key=lambda kv: (-kv[1], kv[0])):
    print(f"{n:2d} x {value}")
print(f"canonical categories: {len(final)}")

# --- da-17 #4: the long tail -----------------------------------------------------
show("da-17 #4 — the long tail")
countries = [
    "Malaysia", "malaysia ", "SINGAPORE", "Singapore", "Indonesia",
    "indonesia", "Thailand", "THAILAND ", "Vietnam", "vietnam ",
    "Myanmar", "Cambodia", "Laos", "Brunei",
]
counts = Counter(v.strip().lower() for v in countries)
top = counts.most_common(3)
other = sum(n for _, n in counts.items()) - sum(n for _, n in top)
for country, n in top:
    print(f"{country:10s}: {n}")
print(f"{'other':10s}: {other}   ({len(counts) - len(top)} more countries rolled up)")
print(f"distinct before rollup: {len(counts)}")

# --- da-17 tryIt: canonicalize zone ----------------------------------------------
show("da-17 tryIt — canonicalize zone")
zones = [
    ("D-1001", "riverside"), ("D-1002", "riverside"), ("D-1003", "riverside"),
    ("D-1004", "riverside"), ("D-1005", "market"), ("D-1006", "market"),
    ("D-1007", "riverside"), ("D-1008", "Riverside"), ("D-1009", "riverside"),
    ("D-1010", "market"), ("D-1011", "riverside"), ("D-1013", "market"),
    ("D-1014", "riverside"), ("D-1015", ""), ("D-1016", "MARKET"),
]
canonical = [z.strip().lower() or "unknown" for _, z in zones]
counts = Counter(canonical)
for zone, n in sorted(counts.items()):
    print(f"{zone:9s}: {n}")

# ===========================================================================
# da-18 — Repairing Rows, Dates, and Encodings
# ===========================================================================

# --- da-18 #1: the shift repair, concretely -------------------------------------
show("da-18 #1 — repair the misaligned row")
rows = list(csv.reader(io.StringIO(RAW)))
header, data = rows[0], rows[1:]
NCOL = len(header)
bad = [r for r in data if len(r) != NCOL][0]
print("before:", bad)
date = bad[1] + "," + bad[2]
rebuilt = [bad[0], date] + bad[3:]
print("after :", rebuilt)

# --- da-18 #2: a mask for every date ----------------------------------------------
show("da-18 #2 — four masks")
samples = [
    ("2025-10-03", "%Y-%m-%d"),
    ("10/04/2025", "%m/%d/%Y"),
    ("Oct 5, 2025", "%b %d, %Y"),
    ("2025-10-06T09:30", "%Y-%m-%dT%H:%M"),
]
for raw, mask in samples:
    parsed = datetime.strptime(raw, mask)
    print(f"{raw!r:22s} mask {mask:16s} -> {parsed.date()}")

# --- da-18 #3: the mask cascade -----------------------------------------------------
show("da-18 #3 — the mask cascade")
MASKS = ["%Y-%m-%d", "%m/%d/%Y", "%b %d, %Y", "%Y-%m-%dT%H:%M"]


def parse_date(v):
    for m in MASKS:
        try:
            return datetime.strptime(v, m)
        except ValueError:
            pass
    return None


rows = list(csv.reader(io.StringIO(STAGE1)))
header, data = rows[0], rows[1:]
used = Counter()
unparsed = []
for r in data:
    got = parse_date(r[1])
    if got is None:
        unparsed.append((r[0], r[1]))
    else:
        for m in MASKS:
            try:
                datetime.strptime(r[1], m)
                used[m] += 1
                break
            except ValueError:
                pass
for m in MASKS:
    print(f"mask {m:16s}: {used[m]:2d} dates")
print(f"unparsed: {len(unparsed)} {unparsed}")

# --- da-18 #4: the ambiguity ---------------------------------------------------------
show("da-18 #4 — the ambiguity no parser can fix")
raw = "10/04/2025"
us = datetime.strptime(raw, "%m/%d/%Y")
eu = datetime.strptime(raw, "%d/%m/%Y")
print(f"read as US (mm/dd/yyyy): {us.date()}  -> October 4th")
print(f"read as EU (dd/mm/yyyy): {eu.date()}  -> April 10th")
print("the file cannot tell you which is right; the export docs can (ours say: US)")

# --- da-18 #5: mojibake repair ---------------------------------------------------------
show("da-18 #5 — mojibake repair")
suspects = ["CafÃ© Corner", "SÃ¼shi bar", "Banana stall", "durian â special", "KopÃ­ tiam"]
for s in suspects:
    try:
        fixed = s.encode("latin-1").decode("utf-8")
        print(f"{s!r} -> {fixed!r}")
    except UnicodeDecodeError:
        print(f"{s!r} -> not mojibake: investigate by hand")

# --- da-18 #6: the hour that vanishes ----------------------------------------------------
show("da-18 #6 — timezones")
from datetime import timezone, timedelta

kl = timezone(timedelta(hours=8))            # Kuala Lumpur, UTC+8
sale_local = datetime(2025, 10, 3, 9, 30, tzinfo=kl)
sale_utc = sale_local.astimezone(timezone.utc)
print(f"sale stamped locally : {sale_local.isoformat()}")
print(f"the same moment, UTC : {sale_utc.isoformat()}")
print("the 8 hours between them are what naive timestamps silently lose")

# --- da-18 tryIt: the T-mask ---------------------------------------------------------------
show("da-18 tryIt — date only")
raw = "2025-10-06T09:30"                 # D-1004's order date, with a time of day
parsed = datetime.strptime(raw, "%Y-%m-%dT%H:%M")
print("full value :", parsed)
print("date only  :", parsed.date())

# ===========================================================================
# da-19 — Outliers: Investigate, Don't Amputate
# ===========================================================================

# --- da-19 #1: the arithmetic is the evidence -----------------------------------------------
show("da-19 #1 — the consistency check")
suspects = [
    ("D-1007", 1, 1850.00, 18.50),     # qty, unit_price, total
    ("D-1014", -1, 18.50, -18.50),
]
for rid, qty, price, total in suspects:
    implied = total / qty
    consistent = abs(implied - price) < 0.01
    print(f"{rid}: qty={qty}, price={price}, total={total}")
    print(f"     implied price = total / qty = {implied:.2f} -> {'consistent' if consistent else 'NOT consistent'}")

# --- da-19 #2: the x100 fingerprint -----------------------------------------------------------
show("da-19 #2 — the x100 fingerprint")
stated, implied = 1850.00, 18.50
print(f"stated / implied = {stated / implied:.1f}")
print("a clean factor of 100 is the fingerprint of a dropped decimal point")

# --- da-19 #3: the IQR screen -------------------------------------------------------------------
show("da-19 #3 — the IQR screen")
def median(xs):
    s = sorted(xs)
    n = len(s)
    mid = n // 2
    return (s[mid - 1] + s[mid]) / 2 if n % 2 == 0 else s[mid]


totals = [37.00, 18.50, None, 37.00, 0.75, 14.50, 18.50, 20.00, 55.00,
          2.20, 18.13, 4.50, -18.50, 14.50, 3.75]      # D-1003 still missing
values = sorted(v for v in totals if v is not None)
n = len(values)
q1 = median(values[: n // 2])
q3 = median(values[n // 2:])
iqr = q3 - q1
lo_fence, hi_fence = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(f"n={n}  Q1={q1}  Q3={q3}  IQR={iqr}")
print(f"fences: [{lo_fence}, {hi_fence}]")
flags = [v for v in values if v < lo_fence or v > hi_fence]
print("flagged by the screen:", flags)

# --- da-19 tryIt: IQR on unit_price ---------------------------------------------------------------
show("da-19 tryIt — IQR on unit_price")
prices = [18.50, 18.50, 7.25, 18.50, 0.75, 7.25, 1850.00, 5.00,
          18.50, 1.10, 7.25, 7.25, 0.75, 18.50, 7.25, 0.75]
n = len(prices)
q1 = median(sorted(prices)[: n // 2])
q3 = median(sorted(prices)[n // 2:])
iqr = q3 - q1
print(f"Q1={q1}  Q3={q3}  IQR={iqr}")
print("flagged:", [p for p in prices if p < q1 - 1.5 * iqr or p > q3 + 1.5 * iqr])

# ===========================================================================
# da-20 — The Cleaning Script: One Pass, Every Decision Logged
# ===========================================================================

# --- da-20 #1: the pipeline ------------------------------------------------------------------------
show("da-20 #1 — the pipeline")

import csv as _csv
from collections import Counter as _Counter
from datetime import datetime as _datetime

RAWP = RAW
log = []


def step(name, rows_in, rows_out, note):
    log.append(f"{name:30s} {rows_in:3d} in -> {rows_out:3d} out   {note}")


rows = list(_csv.reader(io.StringIO(RAWP)))
header, data = rows[0], rows[1:]

# 1. repair the misaligned row
repaired = []
for r in data:
    if len(r) == len(header) + 1 and "," in r[1]:
        repaired.append([r[0], r[1] + "," + r[2]] + r[3:])
    else:
        repaired.append(r)
step("1 repair misaligned row", len(data), len(repaired), "D-1003's date re-joined")

# 2. drop exact duplicates
seen, deduped = set(), []
for r in repaired:
    key = tuple(r)
    if key not in seen:
        seen.add(key)
        deduped.append(r)
step("2 drop exact duplicates", len(repaired), len(deduped), "D-1011 uploaded twice")

# 3. parse and repair types
def to_float(v):
    try:
        return float(v)
    except ValueError:
        return None


def parse_qty(v):
    if v.lstrip("-").isdigit():
        return float(v)
    v2 = v.replace(",", ".")
    if v2.endswith(" boxes"):
        return float(v2[: -len(" boxes")])
    return to_float(v2)


def parse_price(v):
    return to_float(v.replace("$", ""))


MASKS = ["%Y-%m-%d", "%m/%d/%Y", "%b %d, %Y", "%Y-%m-%dT%H:%M"]


def parse_date(v):
    for m in MASKS:
        try:
            return _datetime.strptime(v, m).strftime("%Y-%m-%d")
        except ValueError:
            pass
    return None


typed = []
money_fix = qty_fix = date_fix = 0
for r in deduped:
    rid, date, product, qty, price, total, name, email, zone, paid = r
    q, p, d = parse_qty(qty), parse_price(price), parse_date(date)
    if "$" in price:
        money_fix += 1
    if q is not None and q != to_float(qty):
        qty_fix += 1
    if d is not None and d != date:
        date_fix += 1
    typed.append([rid, d, product, q, p, to_float(total), name, email, zone, paid])
step("3 parse and repair types", len(deduped), len(typed),
     f"${money_fix} stripped, {qty_fix} qty repairs, {date_fix} dates normalized")

# 4. canonicalize categories
CANON = {
    "durian": "durian", "durian (monthong)": "durian",
    "mangosteen": "mangosteen",
    "banana": "banana", "bananas": "banana", "bananas, loose": "banana",
    "rambutan": "rambutan",
}
PAID = {"yes": "yes", "y": "yes", "true": "yes", "no": "no"}
canon_rows = []
spell_before = len({r[2].strip().lower() for r in typed})
for rid, d, product, q, p, t, name, email, zone, paid in typed:
    key = product.strip().lower()
    canon_rows.append([rid, d, CANON.get(key, "unknown" if key == "" else key),
                       q, p, t, name, email, zone.strip().lower(), PAID.get(paid, paid)])
spell_after = len({r[2] for r in canon_rows})
step("4 canonicalize categories", len(typed), len(canon_rows),
     f"product spellings {spell_before} -> {spell_after}; zone/paid folded")

# 5. handle missing values
email_by_name, zone_by_name = {}, {}
for r in canon_rows:
    if r[7]:
        email_by_name.setdefault(r[6], []).append(r[7])
    if r[8] and r[8] != "unknown":
        zone_by_name.setdefault(r[6], []).append(r[8])


def modal(pairs):
    return _Counter(pairs).most_common(1)[0][0]


filled_email = filled_zone = filled_total = unknowns = 0
final_rows = []
for rid, d, product, q, p, t, name, email, zone, paid in canon_rows:
    if not email and name in email_by_name:
        email = modal(email_by_name[name])
        filled_email += 1
    if (not zone or zone == "unknown") and name in zone_by_name:
        zone = modal(zone_by_name[name])
        filled_zone += 1
    if t is None and q is not None and p is not None:
        t = round(q * p, 2)
        filled_total += 1
    if product == "unknown":
        unknowns += 1
    final_rows.append([rid, d, product, q, p, t, name, email, zone, paid])
step("5 handle missing values", len(canon_rows), len(final_rows),
     f"{filled_email} email + {filled_zone} zone by history, {filled_total} total by rule, {unknowns} unknown kept")

# 6. the outlier repair
scale_fixes = []
for r in final_rows:
    q, p, t = r[3], r[4], r[5]
    if q in (None, 0) or t is None or p is None:
        continue
    implied = t / q
    if abs(implied - p) > 0.01 and abs(p / implied - 100) < 0.01:
        scale_fixes.append(f"{r[0]}: {p} -> {implied:.2f}")
        r[4] = round(implied, 2)
step("6 repair the scale error", len(final_rows), len(final_rows),
     "; ".join(scale_fixes) if scale_fixes else "none found")

# 7. assemble the clean text
def fmt_qty(x):
    return str(int(x)) if x is not None and x == int(x) else str(x)


def fmt_money(x):
    return f"{x:.2f}" if x is not None else ""


CLEAN = []
for rid, d, product, q, p, t, name, email, zone, paid in final_rows:
    CLEAN.append([rid, d, product, fmt_qty(q), fmt_money(p), fmt_money(t),
                  name, email, zone, paid])

print("=== CLEANING LOG (raw -> clean) ===")
for line in log:
    print(line)
print()
print(f"clean rows: {len(CLEAN)} (from {len(data)} physical rows)")
print()
print("=== CLEAN OUTPUT (durian_clean.csv) ===")
print(",".join(header))
for r in CLEAN:
    print(",".join(r))

# --- da-20 #2: the validation suite --------------------------------------------------------------
show("da-20 #2 — the validation suite")
CLEAN_TEXT = "\n".join([",".join(header)] + [",".join(r) for r in CLEAN])
rows = list(_csv.reader(io.StringIO(CLEAN_TEXT)))
header2, data2 = rows[0], rows[1:]
checks = []

# 1. every row has 10 fields
checks.append(("field count 10", all(len(r) == 10 for r in data2)))
# 2. order ids unique
ids = [r[0] for r in data2]
checks.append(("order_id unique", len(ids) == len(set(ids))))
# 3. qty numeric
checks.append(("qty numeric", all(to_float(r[3]) is not None for r in data2)))
# 4. unit_price numeric
checks.append(("unit_price numeric", all(to_float(r[4]) is not None for r in data2)))
# 5. total numeric
checks.append(("total numeric", all(to_float(r[5]) is not None for r in data2)))
# 6. dates parse as ISO
checks.append(("dates ISO-parse",
               all(_datetime.strptime(r[1], "%Y-%m-%d") for r in data2)))
# 7. paid in {yes, no}
checks.append(("paid in {yes, no}", all(r[9] in ("yes", "no") for r in data2)))
# 8. total = qty x unit_price (within a cent)
checks.append(("total = qty x unit_price",
               all(abs(to_float(r[5]) - to_float(r[3]) * to_float(r[4])) <= 0.01
                   for r in data2)))
for name, ok in checks:
    print(f"{name:24s} {'PASS' if ok else 'FAIL'}")
print(f"{sum(1 for _, ok in checks if ok)}/{len(checks)} checks passed")

# --- da-20 tryIt: add your own check --------------------------------------------------------------
show("da-20 tryIt — your own check")
email_rows = [("D-1001", "alicia.tan@fastmail.com"), ("D-1003", "cara.lim@fastmail.com")]
ok = all("@" in e for _, e in email_rows)
print("every email carries an '@':", "PASS" if ok else "FAIL")

print()
print(SEP)
print("ALL BLOCK OUTPUTS CAPTURED ABOVE — paste verbatim into fragments")
print(SEP)
