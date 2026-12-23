#!/usr/bin/env python3
"""Prepare Egypt boundary data for the live map: simplify, round, add Arabic names + label points."""
import json, math, os

SRC = "/tmp/egypt/data"
OUT = "/workspace/egypt-live-map/site/data"

AR = {
 "EG-C": "القاهرة", "EG-GZ": "الجيزة", "EG-ALX": "الإسكندرية", "EG-DK": "الدقهلية",
 "EG-BA": "البحر الأحمر", "EG-BH": "البحيرة", "EG-FYM": "الفيوم", "EG-GH": "الغربية",
 "EG-IS": "الإسماعيلية", "EG-MNF": "المنوفية", "EG-MN": "المنيا", "EG-KB": "القليوبية",
 "EG-WAD": "الوادي الجديد", "EG-SUZ": "السويس", "EG-ASN": "أسوان", "EG-AST": "أسيوط",
 "EG-BNS": "بني سويف", "EG-PTS": "بورسعيد", "EG-DT": "دمياط", "EG-SHR": "الشرقية",
 "EG-JS": "جنوب سيناء", "EG-KFS": "كفر الشيخ", "EG-MT": "مطروح", "EG-LX": "الأقصر",
 "EG-KN": "قنا", "EG-SIN": "شمال سيناء", "EG-SHG": "سوهاج",
}


def dist_pt_seg(p, a, b):
    px, py = p
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def dp(points, tol):
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        dmax, idx = 0.0, -1
        for k in range(i + 1, j):
            d = dist_pt_seg(points[k], points[i], points[j])
            if d > dmax:
                dmax, idx = d, k
        if dmax > tol and idx > 0:
            keep[idx] = True
            stack.append((i, idx))
            stack.append((idx, j))
    return [p for p, k in zip(points, keep) if k]


def simplify_ring(ring, tol):
    if len(ring) < 4:
        return ring
    closed = ring[0] == ring[-1]
    pts = ring[:-1] if closed else ring[:]
    if len(pts) < 4:
        return ring
    out = dp(pts, tol)
    if len(out) < 4:
        return ring
    out.append(out[0])
    return out


def ring_area(ring):
    s = 0.0
    for i in range(len(ring) - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2.0


def process_geom(geom, tol):
    t = geom["type"]
    if t == "Polygon":
        rings = [simplify_ring(r, tol) for r in geom["coordinates"]]
        rings = [r for r in rings if len(r) >= 4]
        return {"type": "Polygon", "coordinates": rings}
    if t == "MultiPolygon":
        polys = []
        for poly in geom["coordinates"]:
            rings = [simplify_ring(r, tol) for r in poly]
            rings = [r for r in rings if len(r) >= 4]
            if rings:
                polys.append(rings)
        return {"type": "MultiPolygon", "coordinates": polys}
    return geom


def label_point(geom):
    polys = []
    if geom["type"] == "Polygon":
        polys = [geom["coordinates"]]
    elif geom["type"] == "MultiPolygon":
        polys = geom["coordinates"]
    best, best_area = None, -1
    for poly in polys:
        outer = poly[0]
        a = ring_area(outer)
        if a > best_area:
            best, best_area = outer, a
    if not best:
        return None
    # centroid of the largest ring
    xs = [p[0] for p in best]
    ys = [p[1] for p in best]
    return [round(sum(xs) / len(xs), 4), round(sum(ys) / len(ys), 4)]


def round_coords(geom, nd=4):
    def rnd(c):
        if isinstance(c[0], (int, float)):
            return [round(c[0], nd), round(c[1], nd)]
        return [rnd(x) for x in c]
    geom["coordinates"] = rnd(geom["coordinates"])
    return geom


def main():
    os.makedirs(OUT, exist_ok=True)

    adm1 = json.load(open(os.path.join(SRC, "adm1.geojson"), encoding="utf-8"))
    feats = []
    for f in adm1["features"]:
        p = f["properties"]
        iso = p.get("shapeISO") or ""
        geom = process_geom(f["geometry"], 0.004)
        geom = round_coords(geom)
        name_ar = AR.get(iso)
        if not name_ar:
            raise SystemExit("missing arabic name for " + str(iso))
        feats.append({
            "type": "Feature",
            "properties": {
                "name_ar": name_ar,
                "name_en": p.get("shapeName"),
                "iso": iso,
                "label": label_point(geom),
            },
            "geometry": geom,
        })
    out1 = {"type": "FeatureCollection", "features": feats}
    p1 = os.path.join(OUT, "governorates.geojson")
    json.dump(out1, open(p1, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("governorates:", len(feats), os.path.getsize(p1) // 1024, "KB")

    adm0 = json.load(open(os.path.join(SRC, "adm0.geojson"), encoding="utf-8"))
    f0 = adm0["features"][0]
    geom0 = round_coords(process_geom(f0["geometry"], 0.004))
    out0 = {"type": "FeatureCollection", "features": [{
        "type": "Feature",
        "properties": {"name_ar": "مصر", "name_en": "Egypt", "iso": "EGY"},
        "geometry": geom0,
    }]}
    p0 = os.path.join(OUT, "egypt-border.geojson")
    json.dump(out0, open(p0, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("border:", os.path.getsize(p0) // 1024, "KB")


if __name__ == "__main__":
    main()
