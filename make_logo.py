#!/usr/bin/env python3
"""يولّد لوجو «عين مصر» — عين جواها خريطة مصر والنيل — كـ SVG و PNG شفاف."""
import json
import math
import os

INK = "#0B8F8C"          # لون واحد قوي يبان على الغامق والفاتح
SRC = "/tmp/egypt/data/adm0.geojson"
OUT_DIR = "/workspace/egypt-live-map/site"

LON0, LON1 = 24.6, 37.0
LAT0, LAT1 = 21.9, 31.8
COS = math.cos(math.radians(26.8))

# شكل العين (مقفول): الجفن العلوي + السفلي
EYE_PATH = ("M34 258 C132 106, 380 106, 478 258 "
            "C380 410, 132 410, 34 258 Z")


def make_projector(box_w, cx, cy):
    w = (LON1 - LON0) * COS
    h = (LAT1 - LAT0)
    s = box_w / w
    if h * s > box_w:
        s = box_w / h
    tw, th = w * s, h * s

    def p(lon, lat):
        x = (lon - LON0) * COS * s - tw / 2 + cx
        y = (LAT1 - lat) * s - th / 2 + cy
        return (round(x, 2), round(y, 2))
    return p


def ring_to_path(ring, p):
    if not ring:
        return ""
    return "M" + " L".join("%s %s" % p(lon, lat) for lon, lat in ring) + " Z"


def geometry_to_path(geom, p):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    return " ".join(ring_to_path(ring, p) for poly in polys for ring in poly)


NILE = [
    (32.90, 23.98), (32.88, 24.60), (32.72, 25.20), (32.64, 25.70),
    (32.72, 26.16), (31.70, 26.56), (31.35, 26.90), (31.18, 27.18),
    (30.90, 27.70), (30.75, 28.10), (30.95, 28.60), (31.09, 29.07),
    (31.20, 29.60), (31.24, 30.05),
]
DELTA = [
    [(31.24, 30.05), (31.02, 30.50), (30.60, 30.95), (30.22, 31.12), (29.95, 31.22)],
    [(31.24, 30.05), (31.42, 30.58), (31.58, 31.10), (31.81, 31.44)],
]


def nile_path(p):
    main = "M" + " L".join("%s %s" % p(lon, lat) for lon, lat in NILE)
    arms = ["M" + " L".join("%s %s" % p(lon, lat) for lon, lat in arm) for arm in DELTA]
    return main + " " + " ".join(arms)


def bbox_of_path(d):
    xs, ys = [], []
    for tok in d.replace("M", " ").replace("L", " ").replace("Z", " ").split():
        pass
    import re
    nums = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]
    for i in range(0, len(nums) - 1, 2):
        xs.append(nums[i]); ys.append(nums[i + 1])
    return min(xs), min(ys), max(xs), max(ys)


def build_svg(size=512, box=152, iris_r=112):
    cx, cy = 256, 258
    p = make_projector(box, cx, cy)
    geo = json.load(open(SRC, encoding="utf-8"))
    d_egypt = geometry_to_path(geo["features"][0]["geometry"], p)
    d_nile = nile_path(p)
    x0, y0, x1, y1 = bbox_of_path(d_egypt)
    h = y1 - y0

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{size}" height="{size}" role="img" aria-label="عين مصر">
  <title>عين مصر — Eye of Egypt</title>
  <defs>
    <clipPath id="eyeClip"><path d="{EYE_PATH}"/></clipPath>
    <clipPath id="egClip"><path d="{d_egypt}" clip-rule="evenodd"/></clipPath>
    <mask id="nileMask">
      <rect x="0" y="0" width="512" height="512" fill="#fff"/>
      <path d="{d_nile}" fill="none" stroke="#000" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
    </mask>
  </defs>
  <g clip-path="url(#eyeClip)">
    <circle cx="{cx}" cy="{cy}" r="{iris_r}" fill="none" stroke="{INK}" stroke-width="10"/>
    <g clip-path="url(#egClip)">
      <g mask="url(#nileMask)">
        <rect x="{x0 - 2}" y="{y0 - 2}" width="{x1 - x0 + 4}" height="{h / 3 + 2}" fill="#CE1126"/>
        <rect x="{x0 - 2}" y="{y0 + h / 3}" width="{x1 - x0 + 4}" height="{h / 3}" fill="#FFFFFF"/>
        <rect x="{x0 - 2}" y="{y0 + 2 * h / 3}" width="{x1 - x0 + 4}" height="{h / 3 + 3}" fill="#000000"/>
      </g>
      <path d="{d_egypt}" fill="none" stroke="#0B8F8C" stroke-width="2.6"/>
    </g>
  </g>
  <path d="{EYE_PATH}" fill="none" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/>
</svg>
'''


def main():
    svg = build_svg(512)
    open(os.path.join(OUT_DIR, "logo.svg"), "w", encoding="utf-8").write(svg)
    print("logo.svg", len(svg), "bytes")


if __name__ == "__main__":
    main()
