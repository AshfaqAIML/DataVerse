#!/usr/bin/env python3
"""
School D Part B ("Getting Data: Collection, Sources, Structure") — the compute
script. Every python block that will ship in da-07..da-13 runs here EXACTLY as
it will appear in the lesson (standalone, stdlib only), and its stdout is
captaptured verbatim below each delimiter. Outputs pasted into the lesson
fragments must match byte-for-byte (scripts/verify-data-outputs.ts enforces).

Also generates and prints the canonical durian.csv spine text (the messy
orders file that Parts B-E carry).
"""
import csv
import hashlib
import io
import json
import zlib
import zipfile

SEP = "=" * 72

# ---------------------------------------------------------------------------
# THE SPINE — durian.csv, the till's raw export (introduced da-07, carried
# through da-09/da-13, cleaned in Part C). 17 physical lines, 15 logical
# orders, every field broken in a different realistic way.
# ---------------------------------------------------------------------------
DURIAN = """order_id,order_date,product,qty,unit_price,total,customer_name,customer_email,zone,paid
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
D-1016,2025-10-12,bananas,5,0.75,3.75,Cara Lim,cara.lim@fastmail.com,MARKET,y
"""

with open("/home/z/my-project/scripts/tmp/durian.csv", "w", newline="") as f:
    f.write(DURIAN)

print(SEP)
print("SPINE: durian.csv written (%d bytes, %d physical lines)" % (len(DURIAN), DURIAN.count("\n")))
print(SEP)

# ---------------------------------------------------------------------------
# da-07 — Where Data Comes From: The Source Landscape
# ---------------------------------------------------------------------------

# --- da-07 block 1: the till LOG (data born as events) ----------------------
print("### da-07 #1 — count sales in a till log")
till_log = """2025-10-03 08:12:01 SALE durian qty=2 total=37.00 zone=riverside
2025-10-03 08:41:55 SALE mangosteen qty=3 total=21.75 zone=riverside
2025-10-03 09:03:02 VOID qty=1 reason=card_declined
2025-10-04 10:15:44 SALE durian qty=1 total=18.50 zone=riverside
2025-10-04 10:16:59 SALE banana qty=6 total=4.50 zone=market
2025-10-04 12:00:00 SYNC ok rows_uploaded=5"""
sales = {}
voids = 0
for line in till_log.splitlines():
    parts = line.split()
    if parts[2] == "SALE":
        product = parts[3]
        qty = int(parts[4].split("=")[1])
        sales[product] = sales.get(product, 0) + qty
    elif parts[2] == "VOID":
        voids += 1
print("units sold by product:", dict(sorted(sales.items())))
print("voided transactions :", voids)
print("total units         :", sum(sales.values()))

# --- da-07 block 2: first look at durian.csv ---------------------------------
print()
print("### da-07 #2 — first look at the till's CSV export")
durian = """order_id,order_date,product,qty,unit_price,total,customer_name,customer_email,zone,paid
D-1001,2025-10-03,durian,2,18.50,37.00,Alicia Tan,alicia.tan@fastmail.com,riverside,yes
D-1002,10/04/2025,Durian ,1,$18.50,18.50,Alicia Tan,alicia.tan@fastmail.com,riverside,YES
D-1003,Oct 5, 2025,mangosteen,3,7.25,,Cara Lim,,riverside,no
D-1004,2025-10-06T09:30,DURIAN (monthong),2 boxes,18.50,37.00,Bo Bae,bo.bae@fastmail.com,riverside,y"""
lines = durian.splitlines()
reader = csv.reader(lines)
header = next(reader)
rows = list(reader)
print("the header promises", len(header), "columns:", header[:4], "...")
for r in rows:
    print(f"row {r[0]}: {len(r)} fields — {'ok' if len(r) == len(header) else 'ONE EXTRA'}")
print("the extra field on D-1003: a date with a comma in it, unquoted")

# --- da-07 tryIt: classify sources ------------------------------------------
print()
print("### da-07 tryIt (starter runs cleanly)")
sources = [
    ("bank app transaction feed", "API"),
    ("a government open-data CSV download", "file"),
    ("the till's event stream", "log"),
    ("the supplier's shared product database", "database"),
]
kinds = {"API": "an API", "file": "a file", "log": "a log", "database": "a database"}
for name, kind in sources:
    print(f"{name:40s} -> born as {kinds[kind]}")

# ---------------------------------------------------------------------------
# da-08 — Shapes of Data: rows, documents, streams
# ---------------------------------------------------------------------------

# --- da-08 block 1: one sale, three shapes ----------------------------------
print()
print("### da-08 #1 — one sale, three shapes")
row = "D-1001,2025-10-03,durian,2,37.00,riverside"
doc = '{"order_id": "D-1001", "when": "2025-10-03", "items": [{"product": "durian", "qty": 2, "unit_price": 18.50}], "zone": "riverside"}'
stream = "2025-10-03T08:12:01 SALE order=D-1001 product=durian qty=2 zone=riverside"

print("ROW     :", row.split(","))
sale = json.loads(doc)
print("DOCUMENT: order", sale["order_id"], "->", sale["items"][0]["qty"], "x", sale["items"][0]["product"])
event = dict(kv.split("=") for kv in stream.split()[2:])
print("STREAM  :", event["order"], event["product"], "qty=" + event["qty"])

# --- da-08 block 2: the shape decides the tool ------------------------------
print()
print("### da-08 #2 — same three orders, asked a question")
rows_shape = [
    ["D-1001", "durian", 2],
    ["D-1005", "banana", 6],
    ["D-1006", "mangosteen", 2],
]
print("tabular:  total units =", sum(q for _, _, q in rows_shape))
docs = [
    {"order_id": "D-1001", "items": [{"product": "durian", "qty": 2}]},
    {"order_id": "D-1005", "items": [{"product": "banana", "qty": 6}]},
    {"order_id": "D-1006", "items": [{"product": "mangosteen", "qty": 2}]},
]
print("document: total units =", sum(i["qty"] for d in docs for i in d["items"]))
log_lines = ["product=durian qty=2", "product=banana qty=6", "product=mangosteen qty=2"]
print("stream:   total units =", sum(int(l.split("qty=")[1]) for l in log_lines))

# --- da-08 tryIt -------------------------------------------------------------
print()
print("### da-08 tryIt (starter runs cleanly)")
guesses = [
    ("a folder of scanned receipts (PNG)", "unstructured"),
    ("a monthly JSON export from the delivery app", "semi-structured"),
    ("the till's daily sales table (CSV)", "structured"),
]
for name, shape in guesses:
    print(f"{name:45s} -> {shape}")

# ---------------------------------------------------------------------------
# da-09 — CSV and JSON: text formats and their traps
# ---------------------------------------------------------------------------

# --- da-09 block 1: csv module handles the quoting trap ---------------------
print()
print("### da-09 #1 — the quoting trap, handled")
text = '''order_id,product,qty
D-1005,"bananas, loose",1
D-1013,banana,6'''
rows = list(csv.reader(io.StringIO(text)))
header, data = rows[0], rows[1:]
print("header:", header)
for r in data:
    print("row:", r)
print("the product field on row 1 has", len(data[0][1]), "characters — comma included, still one field")

# --- da-09 block 2: naive split breaks the same file ------------------------
print()
print("### da-09 #2 — the same file, split on commas by hand")
text = '''order_id,product,qty
D-1005,"bananas, loose",1
D-1013,banana,6'''
for line in text.splitlines()[1:]:
    fields = line.split(",")
    print("split gives", len(fields), "fields:", fields)

# --- da-09 block 3: delimiter + encoding traps ------------------------------
print()
print("### da-09 #3 — the regional delimiter trap")
semicolon = """order_id;product;qty
D-1005;bananas, loose;1
D-1013;banana;6"""
rows_a = list(csv.reader(io.StringIO(semicolon)))                    # wrong delimiter
rows_b = list(csv.reader(io.StringIO(semicolon), delimiter=";"))     # right one
print("split on ',' ->", len(rows_a[1]), "fields (mangled):", rows_a[1])
print("split on ';' ->", len(rows_b[1]), "fields (intact):", rows_b[1])

# --- da-09 block 4: BOM/encoding trap ---------------------------------------
print()
print("### da-09 #4 — the invisible BOM")
text_plain = "order_id,product\nD-1001,durian"
text_bom = "order_id,product\nD-1001,durian"
rows_plain = list(csv.reader(io.StringIO(text_plain)))
rows_bom = list(csv.reader(io.StringIO("\ufeff" + text_bom)))
print("plain utf-8      : first header cell =", repr(rows_plain[0][0]))
print("with a utf-8 BOM : first header cell =", repr(rows_bom[0][0]))
print("the BOM hides in the first cell and breaks column lookups by name")

# --- da-09 block 5: JSON nesting ---------------------------------------------
print()
print("### da-09 #5 — reading a JSON response")
response = '''{
  "page": 1,
  "per_page": 2,
  "orders": [
    {"order_id": "D-1001", "product": "durian", "qty": 2, "buyer": {"name": "Alicia Tan", "zone": "riverside"}},
    {"order_id": "D-1005", "product": "banana", "qty": 6, "buyer": {"name": "Devi Rao", "zone": "market"}}
  ]
}'''
data = json.loads(response)
print("keys at the top:", list(data.keys()))
for o in data["orders"]:
    print(o["order_id"], "->", o["qty"], "x", o["product"], "for", o["buyer"]["name"])

# --- da-09 block 6: shape shock, caught honestly -------------------------------
print()
print("### da-09 #6 — shape shock, caught honestly")
data = json.loads('{"orders": []}')
print("keys:", list(data.keys()))
try:
    first = data["orders"][0]
except IndexError as e:
    print("error:", type(e).__name__, "-", e)
    print("the list is empty: a day with no orders is not a broken API")

# --- da-09 tryIt: repair a broken parse --------------------------------------
print()
print("### da-09 tryIt (starter runs cleanly)")
broken = '''order_id;product;qty;unit_price
D-1001;durian;2;18,50
D-1013;banana;6;0,75'''
rows = list(csv.reader(io.StringIO(broken), delimiter=";"))
print("repaired rows:")
for r in rows:
    print(" ", r)
print("note the prices: comma decimals (18,50) — a European export")

# ---------------------------------------------------------------------------
# da-10 — Excel, Parquet, and choosing the right format
# ---------------------------------------------------------------------------

# --- da-10 block 1: an .xlsx IS a zip of XML --------------------------------
print()
print("### da-10 #1 — look inside a workbook")
# build a minimal but valid xlsx (one sheet, one shared string, two numbers)
ct = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>'''
rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>'''
wb = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="orders" sheetId="1" r:id="rId1"/></sheets>
</workbook>'''
wbrels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>'''
sheet = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData>
<row r="1"><c r="A1" t="inlineStr"><is><t>order_id</t></is></c><c r="B1" t="inlineStr"><is><t>qty</t></is></c></row>
<row r="2"><c r="A2" t="inlineStr"><is><t>D-1001</t></is></c><c r="B2"><v>2</v></c></row>
<row r="3"><c r="A3" t="inlineStr"><is><t>D-1013</t></is></c><c r="B3"><v>6</v></c></row>
</sheetData>
</worksheet>'''
buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", ct)
    z.writestr("_rels/.rels", rels)
    z.writestr("xl/workbook.xml", wb)
    z.writestr("xl/_rels/workbook.xml.rels", wbrels)
    z.writestr("xl/worksheets/sheet1.xml", sheet)
xlsx_bytes = buf.getvalue()
print("orders.xlsx is", len(xlsx_bytes), "bytes and contains:")
with zipfile.ZipFile(io.BytesIO(xlsx_bytes)) as z:
    for name in z.namelist():
        print("  ", name)
    sheet_xml = z.read("xl/worksheets/sheet1.xml").decode()
print("qty cells in sheet1.xml:", sheet_xml.count("<v>"))

# --- da-10 block 2: silent corruption — 15 digits & date serials --------------
print()
print("### da-10 #2 — what the grid does to your values")
import datetime
card = "4111111111111111"                       # a 16-digit card number, pasted as text
excel_keeps = card[:15] + "0"                   # Excel stores only 15 significant digits
serial = (datetime.date(2025, 10, 3) - datetime.date(1899, 12, 30)).days
print("you paste   :", card)
print("Excel keeps :", excel_keeps, "(digits past the 15th become zeros)")
print("you paste   : 2025-10-03   Excel thinks: a date — serial number", serial,
      "(days since 1899-12-30)")
print("re-export may print 10/3/2025 — same date, new costume, broken joins")

# --- da-10 block 3: columnar storage = columns + runs --------------------------
print()
print("### da-10 #3 — why columnar files are small: columns make runs")
products = ["durian", "durian", "mangosteen", "durian", "banana", "mangosteen", "durian",
            "rambutan", "durian", "banana", "mangosteen", "banana", "durian",
            "mangosteen", "banana", "rambutan"]
zones = ["riverside", "riverside", "riverside", "riverside", "market", "market",
         "riverside", "riverside", "riverside", "market", "riverside", "market",
         "riverside", "market", "market", "market"]
def rle(seq):
    out, prev, n = [], seq[0], 0
    for v in seq:
        if v == prev:
            n += 1
        else:
            out.append(f"{prev}x{n}")
            prev, n = v, 1
    out.append(f"{prev}x{n}")
    return ";".join(out)
for label, seq in [("product", products), ("zone", zones)]:
    raw = "\n".join(seq)
    print(f"{label} column: {len(raw.encode()):3d} bytes raw, "
          f"{len(rle(seq).encode()):3d} as runs in arrival order, "
          f"{len(rle(sorted(seq)).encode()):3d} as runs once sorted")
print("sorting turns repetition into long runs — that is the columnar trick parquet rides")

# --- da-10 tryIt ---------------------------------------------------------------
print()
print("### da-10 tryIt (starter runs cleanly)")
products = ["durian", "durian", "durian", "durian", "banana", "banana", "mangosteen"]
def rle(seq):
    out, prev, n = [], seq[0], 0
    for v in seq:
        if v == prev:
            n += 1
        else:
            out.append(f"{prev}x{n}")
            prev, n = v, 1
    out.append(f"{prev}x{n}")
    return ";".join(out)
print("seven product values:", products)
print("stored as runs      :", rle(products))
print(len(rle(products)), "bytes instead of", len(",".join(products)), "— repetition is nearly free")

# ---------------------------------------------------------------------------
# da-11 — Collecting from APIs: the polite pipeline
# ---------------------------------------------------------------------------

# --- da-11 block 1: a cached response, parsed --------------------------------
print()
print("### da-11 #1 — parse a cached API response")
cached = '''{
  "page": 1, "per_page": 3, "total": 7, "total_pages": 3,
  "orders": [
    {"order_id": "D-1001", "product": "durian", "qty": 2},
    {"order_id": "D-1005", "product": "banana", "qty": 6},
    {"order_id": "D-1006", "product": "mangosteen", "qty": 2}
  ]
}'''
data = json.loads(cached)
print("collection says:", data["total"], "orders in", data["total_pages"], "pages")
print("this page carries:", [o["order_id"] for o in data["orders"]])

# --- da-11 block 2: the pagination loop ---------------------------------------
print()
print("### da-11 #2 — walk every page")
pages = [
    '{"page": 1, "total_pages": 3, "orders": [{"order_id": "D-1001"}, {"order_id": "D-1005"}, {"order_id": "D-1006"}]}',
    '{"page": 2, "total_pages": 3, "orders": [{"order_id": "D-1007"}, {"order_id": "D-1008"}, {"order_id": "D-1009"}]}',
    '{"page": 3, "total_pages": 3, "orders": [{"order_id": "D-1011"}]}',
]
collected = []
for body in pages:
    data = json.loads(body)          # in real life: data = requests.get(url, params={"page": p}).json()
    collected.extend(o["order_id"] for o in data["orders"])
    print(f"page {data['page']}/{data['total_pages']}: running total {len(collected)} orders")
print("final tally:", len(collected), "orders collected")

# --- da-11 block 3: rate limits and backoff schedule ---------------------------
print()
print("### da-11 #3 — the polite pause schedule")
for attempt in range(1, 5):
    wait = min(2 ** (attempt - 1), 8)   # 1s, 2s, 4s, capped at 8s
    print(f"attempt {attempt}: if the server says slow down, sleep {wait}s and retry")

# --- da-11 block 4: retries against flaky outcomes (simulated) -----------------
print()
print("### da-11 #4 — retries until it works")
outcomes = ["timeout", "timeout", "ok"]     # a cache of what the server did
for attempt, outcome in enumerate(outcomes, 1):
    print(f"attempt {attempt}: {outcome}")
    if outcome == "ok":
        print("got it — stop retrying")
        break

# --- da-11 tryIt -----------------------------------------------------------------
print()
print("### da-11 tryIt (starter runs cleanly)")
pages = [
    '{"page": 1, "total_pages": 2, "orders": [{"order_id": "D-1001"}, {"order_id": "D-1005"}]}',
    '{"page": 2, "total_pages": 2, "orders": [{"order_id": "D-1007"}]}',
]
total = 0
for body in pages:
    data = json.loads(body)
    total += len(data["orders"])
    print(f"page {data['page']}: +{len(data['orders'])} orders -> {total}")
print("reconcile with the API's own total: 3 orders promised, 3 collected")

# ---------------------------------------------------------------------------
# da-12 — Asking humans: surveys
# ---------------------------------------------------------------------------

# --- da-12 block 1: the wording trap -------------------------------------------
print()
print("### da-12 #1 — a leading question, tallied")
responses_leading = ["excellent", "excellent", "excellent", "good", "poor"]
responses_neutral = ["excellent", "good", "good", "poor"]
from collections import Counter
print("leading  ('How excellent was...'):", dict(Counter(responses_leading)))
print("neutral  ('How would you rate..'):", dict(Counter(responses_neutral)))

# --- da-12 block 2: options that hide truth --------------------------------------
print()
print("### da-12 #2 — the missing middle")
bad_options = ["love it", "hate it"]
good_options = ["love it", "like it", "neutral", "dislike it", "hate it"]
true_feelings = ["like it", "like it", "neutral", "dislike it", "love it", "neutral"]
from collections import Counter
tallied_bad = Counter()
for feeling in true_feelings:
    tallied_bad["love it" if feeling in ("love it", "like it") else "hate it"] += 1
tallied_good = Counter(true_feelings)
print("forced into two options:", dict(tallied_bad))
print("with the middle restored :", dict(tallied_good))

# --- da-12 block 3: who actually answers -----------------------------------------
print()
print("### da-12 #3 — non-response, honestly counted")
surveyed = 200
answered = 48
happy_among_answerers = 39
print(f"sent to      : {surveyed} customers")
print(f"answered     : {answered}  ({answered / surveyed:.0%} response rate)")
print(f"happy among them: {happy_among_answerers / answered:.0%}")
print(f"happy among ALL customers: somewhere between {0 / surveyed:.0%} and {surveyed / surveyed:.0%} — the 152 silent ones decide")
print("the honest headline: '39 of 48 responders are happy', never '81% of customers are happy'")

# --- da-12 tryIt -------------------------------------------------------------------
print()
print("### da-12 tryIt (starter runs cleanly)")
question_bad = "Don't you love our new durian smoothie?"
question_fixed = "How would you rate our new durian smoothie?"
print("leading  :", question_bad)
print("rewritten:", question_fixed)
print("fix recipe: neutral verb, full scale, no opinion baked into the sentence")

# ---------------------------------------------------------------------------
# da-13 — Provenance, consent, and the data dictionary
# ---------------------------------------------------------------------------

# --- da-13 block 1: the four hops ---------------------------------------------
print()
print("### da-13 #1 — provenance in four hops")
hops = [
    ("1. origin", "the riverside stall's electronic till software (v3.2)"),
    ("2. export", "the owner clicked 'Export orders' on 2025-10-13, CSV, UTF-8 with BOM"),
    ("3. transport", "USB stick, handed to you, no modification claimed"),
    ("4. you", "read into pandas on 2025-10-14, nothing altered yet"),
]
for hop, what in hops:
    print(f"{hop:12s}: {what}")

# --- da-13 block 2: profile the spine (the dictionary's facts) -----------------
print()
print("### da-13 #2 — a programmatic profile of durian.csv")
import csv, io
durian_full = open("/home/z/my-project/scripts/tmp/durian.csv").read()
rows = list(csv.reader(io.StringIO(durian_full)))
header, data = rows[0], rows[1:]
print(f"{len(header)} columns, {len(data)} physical rows")
for i, col in enumerate(header):
    values = [r[i] for r in data]
    missing = sum(1 for v in values if v == "")
    distinct = len(set(values))
    print(f"{col:14s} missing={missing:2d}  distinct={distinct:2d}")
odd_qty = sorted({r[3] for r in data if not r[3].strip().lstrip("-").isdigit()})
odd_paid = sorted({r[9] for r in data if r[9] not in {"yes", "no", "YES", "Y", "y", "true"}})
print("values that are not numbers in qty :", odd_qty)
print("values that are not flags in paid  :", odd_paid)

# --- da-13 block 3: versioning with hashes --------------------------------------
print()
print("### da-13 #3 — snapshots, named by content")
snapshots = [DURIAN, DURIAN.replace("D-1016,2025-10-12,bananas,5,0.75,3.75", "D-1016,2025-10-12,bananas,6,0.75,4.50")]
names = ["orders_2025-10-13.csv", "orders_2025-10-14.csv"]
for name, text in zip(names, snapshots):
    digest = hashlib.sha256(text.encode()).hexdigest()
    print(f"{name}: sha256 {digest[:16]}…  ({len(text)} bytes)")
print("same name would lie; the hash says these are different data")

# --- da-13 block 4: quasi-identifiers re-identify --------------------------------
print()
print("### da-13 #4 — the 'anonymous' row that isn't")
rows_pii = [
    {"zone": "riverside", "fruit": "durian", "orders": 3, "name": "(hidden)"},
    {"zone": "market", "fruit": "banana", "orders": 2, "name": "(hidden)"},
    {"zone": "riverside", "fruit": "rambutan", "orders": 4, "name": "(hidden)"},
]
combos = {}
for r in rows_pii:
    key = (r["zone"], r["fruit"])
    combos.setdefault(key, 0)
    combos[key] += r["orders"]
print("combinations that appear exactly once are re-identifiable:")
for (zone, fruit), n in combos.items():
    print(f"  zone={zone:10s} fruit={fruit:11s} -> {n} orders — unique in this file")
print("three rows, three unique combinations: 'anonymous' bought nothing")

# --- da-13 tryIt -------------------------------------------------------------------
print()
print("### da-13 tryIt (starter runs cleanly)")
dictionary = {
    "order_id": "till receipt number, e.g. D-1001; duplicates exist (double-scans)",
    "order_date": "date of sale; FOUR formats in one column (ISO, US, verbose, ISO+time)",
    "qty": "units; may carry text ('2 boxes'), comma decimals ('2,5'), blanks, negatives",
    "customer_email": "PII — direct identifier; missing for some rows",
}
for col, note in dictionary.items():
    print(f"{col:15s}: {note}")

print()
print(SEP)
print("ALL BLOCKS EXECUTED")
print(SEP)
