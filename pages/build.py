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
.start53{{margin:0 0 24px;font:15px/1.5 system-ui;color:#edf6f2}}
.start53 h2{{font-size:20px;margin:22px 0 10px}}
.routes53,.start53 ol{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
.routes53 a{{display:block;background:#21494b;color:#def7ed;border-radius:14px;padding:14px 18px;text-decoration:none;font:500 14px/1.45 system-ui;white-space:normal}}
.routes53 a:first-child{{background:#ffce70;color:#13292b}}
.routes53 span{{display:block;font-size:18px;font-weight:800}}
.routes53 a:hover,.start53 summary:hover{{filter:brightness(1.14)}}
.start53 ol{{list-style:none;counter-reset:step;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 14px;padding:0}}
.start53 li{{counter-increment:step;border:1px solid #355157;padding:14px;border-radius:13px;color:#c3d9d6;font-size:14px}}
.start53 li b{{display:block;color:#fff;margin-bottom:6px;font-size:16px}}
.start53 li b:before{{content:counter(step,decimal-leading-zero);color:#84ddc6;font-size:13px;margin-right:9px}}
.start53 strong{{color:#edf6f2;font-size:inherit}}
.start53 details{{border-bottom:1px solid #395458}}
.start53 summary{{color:#92e4cf;cursor:pointer;font-weight:700;padding:13px 0}}
.start53 details p{{font:15px/1.55 system-ui;color:#d0e4df;margin:0 0 12px;max-width:72ch}}
@media(max-width:640px){{.start53 ol,.routes53{{grid-template-columns:1fr}}.start53 li{{padding:10px 13px}}.start53 li b{{margin-bottom:2px}}}}
</style></head><body><main>
<section class="hero"><p>SIMULASI KOTA · JAWA BARAT</p><h1>Tasik Kurir</h1><p>Jelajahi Tasikmalaya sebagai Mang Dadang, kurir motor yang berkeliling kota dan bertemu warga.</p><a class="play" href="game.html">Buka peta</a></section>
<div class="start53">
 <div class="routes53">
  <a href="./game.html#antar"><span>Langsung antar ↗</span>Stasiun → Alun-Alun</a>
  <a href="./game.html#warung"><span>Mulai di warung ↗</span>Ngopi dulu di Warkop Stasiun</a>
 </div>
 <h2>Tiga langkah untuk mulai</h2>
 <ol>
  <li><b>Siapkan motor</b>Di warung, pilih <strong>Naik motor</strong>. Mesin menyala otomatis. Jika mati, tekan <strong>Starter</strong>.</li>
  <li><b>Tahan GAS</b>Biarkan gigi di <strong>AUTO</strong>. Belok dengan ← atau →. Tekan <strong>REM</strong> untuk berhenti.</li>
  <li><b>Ikuti GPS</b>Berhenti kurang dari 4 meter dari tujuan. Pilih <strong>Serahkan</strong> dan ikuti dialog penerima.</li>
 </ol>
 <details name="guide53"><summary>Kontrol HP</summary>
  <p>Putar HP ke samping. Tahan ← atau → di kiri untuk belok dan ↓ untuk mundur. Di kanan ada <strong>GAS</strong> dan <strong>REM</strong>.</p>
  <p>Saat berhenti, pilih <strong>Turun</strong> untuk berjalan. Di dekat motor, pilih <strong>Naik motor</strong>. Jika standar terpasang, tekan <strong>Standar</strong> sebelum <strong>Starter</strong>.</p>
  <p>Untuk mengatur belokan, buka <strong>Garasi → Sensitivitas belok</strong> saat berhenti. Pilih Pelan, Normal, atau Cepat.</p>
 </details>
 <details name="guide53"><summary>Keyboard &amp; gamepad</summary>
  <p><b>W / S</b> gas dan rem · <b>A / D</b> belok · <b>↓</b> mundur · <b>X</b> naik atau turun motor · <b>R</b> starter · <b>K</b> standar.</p>
  <p><b>F</b> Sapa atau Serahkan sesuai tombol yang muncul · <b>B</b> Kurir · <b>C</b> kamera · <b>H</b> klakson · <b>Q / E</b> sein · <b>L</b> lampu · <b>T</b> cuaca.</p>
  <p>Gamepad standar mendukung stik kiri untuk belok. Gunakan keyboard atau tombol layar untuk aksi lain.</p>
 </details>
 <details name="guide53"><summary>Warga, warung &amp; pesanan</summary>
  <p><b>Hubungi warga</b> di layar peta untuk menelepon. Saat berkendara, berhenti dekat pejalan kaki lalu pilih <b>Sapa</b> diikuti namanya.</p>
  <p><b>Duduk di warung</b> lalu pilih <b>Ngobrol</b> untuk memilih topik sambil menunggu order. Tekan <b>Berdiri</b> untuk kembali ke motor.</p>
  <p><b>Kurir</b> membuka order tambahan saat berhenti. Gunakan <b>Serahkan</b> untuk pengantaran utama maupun order tambahan.</p>
 </details>
</div>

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
