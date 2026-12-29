"""Package the browser game for the GitHub Pages project address."""
from pathlib import Path
from html import escape
import hashlib
import json
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out" / "pages"
BASE = "https://seggy90.github.io/Tasik-Kurir/"
TITLE = "Tasik Kurir – Game Simulasi Kurir Motor 3D Tasikmalaya"
DESC = "Main Tasik Kurir gratis di browser HP atau PC. Jadi Mang Dadang, jelajahi kota Tasikmalaya, kendarai motor, antar pesanan dan ngobrol dengan warga."

def put(name, value):
    (OUT / name).write_text(value, encoding="utf-8")

def meta(path, title=TITLE):
    url = BASE + path
    return f'''<title>{escape(title)}</title>
<meta name="description" content="{escape(DESC)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="google-site-verification" content="MRq-hdcmv_ryZbEykzX3dXfWH5aFUUj1tIlkPNMzrQ4">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(DESC)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}agung01.jpg">
<meta name="twitter:card" content="summary_large_image">
'''

subprocess.run([sys.executable, "build.py"], cwd=ROOT, check=True)
subprocess.run([sys.executable, "verify_routes.py"], cwd=ROOT, check=True)
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir(parents=True)
for name in ("game.js", "three.js", "scooter.js", "garasi.html", "garasi.js",
             "agung01.jpg", "faces.jpg", "shops.jpg", "motor.jpg", "loading-sunda.mp3", "MIT"):
    shutil.copyfile(ROOT / name, OUT / name)
shutil.copytree(ROOT / "voice", OUT / "voice")
for name in ("jalan.json", "bangunan.json"):
    shutil.copyfile(ROOT / "Tasik" / "Data" / name, OUT / name)
shutil.copyfile(ROOT / "tris", OUT / "map.bin")
shutil.copyfile(ROOT / "Tasik" / "Data" / "License.txt", OUT / "map-license.txt")
shutil.copyfile(ROOT / "Tasik" / "Data" / "CDLA.txt", OUT / "CDLA.txt")

game = (ROOT / "game.html").read_text(encoding="utf-8")
# The source omits explicit head/body tags; make the SEO head explicit while
# preserving its scripts, CSS, controls, and asset paths.
if not re.search(r"<head(?:\s[^>]*)?>", game, re.I):
    game = re.sub(r"(<html[^>]*>)", r"\1<head>", game, count=1, flags=re.I)
    game = re.sub(r"(<body(?:\s[^>]*)?>)", r"</head>\1", game, count=1, flags=re.I)
    if "</head>" not in game:
        game = game.replace("</style>", "</style></head><body>", 1)
game, n = re.subn(r"<title>.*?</title>", lambda _: meta("game.html", "Main Tasik Kurir – Game Motor 3D"), game, count=1, flags=re.I | re.S)
assert n == 1
if not re.search(r"</body>", game, re.I):
    game = re.sub(r"</html>", "</body></html>", game, count=1, flags=re.I)
put("game.html", game)
schema = json.dumps({"@context":"https://schema.org","@type":"VideoGame","name":"Tasik Kurir","description":DESC,"url":BASE,"image":BASE+"agung01.jpg","gamePlatform":["Web browser","Android","PC"],"inLanguage":"id","isAccessibleForFree":True}, ensure_ascii=False)
put("index.html", f'''<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
{meta("")}<script type="application/ld+json">{schema}</script>
<style>
*{{box-sizing:border-box}} body{{margin:0;background:#101e21;color:#edf7f5;font:17px/1.6 system-ui,sans-serif}}
main{{max-width:1000px;margin:auto;padding:clamp(18px,5vw,52px)}} .hero{{padding:clamp(22px,5vw,48px);border-radius:20px;background:linear-gradient(95deg,#101e21f2,#101e2166),url('agung01.jpg') center/cover;min-height:320px;display:grid;align-content:center;border:1px solid #79a59b55}}
h1{{font-size:clamp(34px,6vw,60px);line-height:1.05;margin:0 0 12px}} h2{{font-size:25px;margin-top:32px}} p{{max-width:65ch}} a{{color:#b5efd9}} .play{{display:inline-block;width:fit-content;background:#ffd36c;color:#162322;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:12px;margin-top:8px}} footer{{font-size:14px;color:#b5c9c5;margin-top:36px}}
</style></head><body><main>
<section class="hero"><p>SIMULASI KOTA · JAWA BARAT</p><h1>Tasik Kurir</h1><p>Jelajahi Tasikmalaya sebagai Mang Dadang, kurir motor yang berkeliling kota dan bertemu warga.</p><a class="play" href="game.html">Main sekarang (gratis)</a></section>
<h2>Game kurir motor 3D di Tasikmalaya</h2><p>Antar pesanan, kunjungi pusat kota dan berkendara di jalan yang terinspirasi peta Tasikmalaya. Bisa dimainkan langsung di browser HP dan PC tanpa instalasi. Untuk HP, gunakan layar landscape; browser modern dengan WebGL 2 diperlukan.</p>
<h2>Jelajahi kota</h2><p>Kenali suasana jalan, landmark, kendaraan, dan warga dengan nuansa bahasa Sunda. Proyek ini masih dikembangkan.</p>
<p><a href="garasi.html">Lihat garasi motor</a> · <a href="https://github.com/Seggy90/Tasik-Kurir">Repositori GitHub</a></p>
<footer>© Tasik Kurir. Data peta © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. <a href="map-license.txt">Atribusi data peta</a>.</footer></main></body></html>''')
put("sitemap.xml", f'''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{BASE}</loc></url><url><loc>{BASE}game.html</loc></url></urlset>
''')
put(".nojekyll", "")
sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
put("version.json", json.dumps({"sourceCommit":sha,"gameSha256":hashlib.sha256((OUT/"game.js").read_bytes()).hexdigest()}))
assert (OUT / "map.bin").stat().st_size % 22 == 0
print("Built", OUT, "from", sha)
