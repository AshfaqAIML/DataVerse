#!/usr/bin/env python3
"""Post-process the prompt-pack docx:
1. remove docx-js's built-in empty TOC hyperlink entry (duplicate of the first
   placeholder entry injected by add_toc_placeholders.py);
2. map each section's footerReference to its footer part;
3. patch front-matter footer instrText PAGE -> PAGE \\* ROMAN, body -> PAGE \\* arabic;
4. strip empty <w:pgNumType/> tags from the cover section.
Usage: python3 patch-footers.py <file.docx>
"""
import re
import shutil
import sys
import zipfile
from pathlib import Path


def strip_builtin_toc_entry(doc: str) -> tuple[str, int]:
    """docx-js TableOfContents emits a first cached hyperlink entry (with an
    empty PAGEREF result) inside the field-opening paragraph. add_toc_placeholders
    injects the full placeholder list after it, so the first heading would render
    twice (once without a page number). Remove the built-in hyperlink."""
    m = re.search(r'<w:instrText[^>]*>\s*TOC[^<]*</w:instrText>', doc)
    if not m:
        return doc, 0
    p_end = doc.find("</w:p>", m.end())
    if p_end < 0:
        return doc, 0
    seg = doc[m.end():p_end]
    seg2, n = re.subn(r"<w:hyperlink\b.*?</w:hyperlink>", "", seg, flags=re.S)
    if n:
        doc = doc[: m.end()] + seg2 + doc[p_end:]
    return doc, n


def main(path: str) -> None:
    src = Path(path)
    tmp = src.with_suffix(".tmp.docx")
    zin = zipfile.ZipFile(src)
    doc = zin.read("word/document.xml").decode("utf-8")

    doc, removed = strip_builtin_toc_entry(doc)
    rels = zin.read("word/_rels/document.xml.rels").decode("utf-8")

    rid_to_target = dict(re.findall(r'<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"', rels))

    # sectPr blocks in document order (the last sectPr is body-level, others inline)
    sect_blocks = re.findall(r"<w:sectPr[^>]*>.*?</w:sectPr>", doc, flags=re.S)
    # order: cover (sect inside last paragraph of section 1), front matter, body
    footer_fmt = {}  # footer file -> roman|arabic
    for i, block in enumerate(sect_blocks):
        refs = re.findall(r'<w:footerReference[^>]*w:type="default"[^>]*r:id="([^"]+)"', block)
        fmt = None
        m = re.search(r'<w:pgNumType[^>]*w:fmt="([^"]+)"', block)
        if m:
            fmt = "roman" if "oman" in m.group(1) else "arabic"
        for rid in refs:
            target = rid_to_target.get(rid)
            if target and fmt:
                footer_fmt["word/" + target] = fmt

    # strip empty pgNumType (cover section)
    doc2 = doc.replace("<w:pgNumType/>", "")

    out = zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED)
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == "word/document.xml":
            data = doc2.encode("utf-8")
        elif item.filename in footer_fmt:
            xml = data.decode("utf-8")
            fmt = footer_fmt[item.filename]
            switch = "ROMAN" if fmt == "roman" else "arabic"
            xml = re.sub(
                r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
                r"\g<1> PAGE \\* " + switch + r" \\* MERGEFORMAT \g<2>",
                xml,
            )
            data = xml.encode("utf-8")
        out.writestr(item, data)
    out.close()
    zin.close()
    shutil.move(tmp, src)
    print("removed builtin TOC entry:", removed,
          "| patched footers:", footer_fmt or "none found",
          "| stripped empty pgNumType:", doc.count("<w:pgNumType/>"))


if __name__ == "__main__":
    main(sys.argv[1])
