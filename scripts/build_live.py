#!/usr/bin/env python3
"""يبني live.json (طيران فوق مصر + أخبار) ويحطه جاهز للنشر على فرع live-data."""
import json
import os
import re
import sys
import urllib.request
import urllib.error
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
import xml.etree.ElementTree as ET

OUT = os.environ.get("OUT_FILE", "live.json")
UA = "egypt-live-map/1.0 (github actions; +https://github.com/mzrtt367-ai/egypt-live-map)"

FEEDS = [
    ("المصري اليوم", "https://www.almasryalyoum.com/rss/rssfeed"),
    ("BBC عربي", "https://feeds.bbci.co.uk/arabic/rss.xml"),
    ("الجزيرة", "https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9"),
    ("سكاي نيوز عربية", "https://www.skynewsarabia.com/rss"),
]

# حدود مصر مع هامش
BBOX = {"lamin": 21.5, "lomin": 24.5, "lamax": 32.2, "lomax": 37.0}


def get(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def fetch_flights():
    url = ("https://opensky-network.org/api/states/all"
           "?lamin=%s&lomin=%s&lamax=%s&lomax=%s" % (BBOX["lamin"], BBOX["lomin"], BBOX["lamax"], BBOX["lomax"]))
    try:
        data = json.loads(get(url).decode("utf-8", "replace"))
    except Exception as e:
        print("opensky failed:", e, file=sys.stderr)
        return [], "error"
    out = []
    for s in data.get("states") or []:
        try:
            lon, lat = s[5], s[6]
            if lat is None or lon is None:
                continue
            out.append({
                "c": (s[1] or "").strip() or "—",
                "lat": round(float(lat), 4),
                "lon": round(float(lon), 4),
                "alt": round(float(s[13] or s[7] or 0), 0),
                "vel": round(float(s[9] or 0), 1),
                "hdg": round(float(s[10] or 0), 0),
                "country": s[2] or "",
                "gnd": bool(s[8]),
            })
        except Exception:
            continue
    return out, "opensky"


def clean(txt):
    txt = re.sub(r"<[^>]+>", "", txt or "")
    txt = (txt.replace("&amp;", "&").replace("&quot;", '"').replace("&#39;", "'")
              .replace("&lt;", "<").replace("&gt;", ">").replace("&nbsp;", " "))
    return re.sub(r"\s+", " ", txt).strip()


def fetch_news():
    items = []
    for name, url in FEEDS:
        try:
            raw = get(url)
            root = ET.fromstring(raw)
        except Exception as e:
            print("feed failed:", name, e, file=sys.stderr)
            continue
        nodes = root.findall(".//item") or root.findall(".//{http://www.w3.org/2005/Atom}entry")
        for node in nodes[:10]:
            title = node.findtext("title") or node.findtext("{http://www.w3.org/2005/Atom}title") or ""
            link = node.findtext("link") or ""
            if not link:
                le = node.find("{http://www.w3.org/2005/Atom}link")
                if le is not None:
                    link = le.get("href", "")
            pub = node.findtext("pubDate") or node.findtext("{http://www.w3.org/2005/Atom}updated") or ""
            try:
                dt = parsedate_to_datetime(pub)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                iso = dt.astimezone(timezone.utc).isoformat()
            except Exception:
                iso = datetime.now(timezone.utc).isoformat()
            title = clean(title)
            if not title or not link:
                continue
            items.append({"t": title, "u": link.strip(), "s": name, "d": iso})
    # شيل التكرار واحتفظ بالأحدث
    seen, uniq = set(), []
    for it in sorted(items, key=lambda x: x["d"], reverse=True):
        key = re.sub(r"\W+", "", it["t"])[:60]
        if key in seen:
            continue
        seen.add(key)
        uniq.append(it)
    return uniq[:30]


def main():
    flights, src = fetch_flights()
    news = fetch_news()
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "flights_source": src,
        "flights": flights,
        "news": news,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print("flights:", len(flights), "news:", len(news), "->", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
