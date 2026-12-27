"""Check connectivity against the same local OSM extract, not road access or direction."""
import json
import math
from pathlib import Path
data = Path(__file__).resolve().parent / "Tasik" / "Data"
paths = json.loads((data/"rute.json").read_text())
roads = json.loads((data/"jalan.json").read_text())
edges = {frozenset((tuple(a),tuple(b))) for _,_,line in roads for a,b in zip(line,line[1:])}
distance = 0
for i, path in enumerate(paths):
    if i:
        assert paths[i-1][-1][:2] == path[0][:2]
    for a,b in zip(path,path[1:]):
        assert frozenset((tuple(a[:2]),tuple(b[:2]))) in edges,(a,b)
        distance += math.dist(a[:2], b[:2])
    print(i+1, len(path)-1, "segmen")
print(round(distance,2), "m")
