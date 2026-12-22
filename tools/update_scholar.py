"""Weekly: copy citations and h-index from Google Scholar into data/members.csv.

Only rows that already have a value in the `citations` column are updated.
If Google Scholar can't be read (blocked, layout changed), nothing is changed.
"""
import csv, datetime, io, re, sys, urllib.request

PATH = "data/members.csv"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def scholar_stats(url):
    req = urllib.request.Request(url + "&hl=en", headers={"User-Agent": UA, "Accept-Language": "en"})
    page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    # Stats table: Citations (all, since), h-index (all, since), i10-index (all, since)
    cells = re.findall(r'class="gsc_rsb_std">(\d+)<', page)
    if len(cells) < 4:
        raise ValueError("stats table not found")
    return cells[0], cells[2]


def main():
    with open(PATH, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
        fields = list(rows[0].keys())
    changed = False
    for r in rows:
        if not (r.get("scholar") and r.get("citations")):
            continue
        try:
            cites, h = scholar_stats(r["scholar"])
        except Exception as e:  # keep last week's values
            print(f"skip {r['name']}: {e}")
            continue
        asof = datetime.date.today().strftime("%Y.%m")
        if (r["citations"], r["h_index"], r["asof"]) != (cites, h, asof):
            print(f"{r['name']}: {r['citations']}->{cites}, h {r['h_index']}->{h}")
            r.update(citations=cites, h_index=h, asof=asof)
            changed = True
    if changed:
        out = io.StringIO()
        w = csv.DictWriter(out, fieldnames=fields, lineterminator="\r\n")  # keep the file's CRLF line endings
        w.writeheader()
        w.writerows(rows)
        with open(PATH, "w", newline="", encoding="utf-8") as f:
            f.write(out.getvalue())
    print("updated" if changed else "no change")


if __name__ == "__main__":
    sys.exit(main())
