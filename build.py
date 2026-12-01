#!/usr/bin/env python3
"""parts/ klasöründeki slayt parçalarını sırayla birleştirip index.html üretir.

Kullanım:  python3 build.py
Sıra: dosya adına göre (00-giris, 10-dinamik, 20-veri, ...). _kabuk.html şablondur.
"""
from pathlib import Path

kok = Path(__file__).parent
parcalar = sorted(p for p in (kok / "parts").glob("*.html") if not p.name.startswith("_"))
slaytlar = "\n".join(p.read_text(encoding="utf-8") for p in parcalar)
kabuk = (kok / "parts" / "_kabuk.html").read_text(encoding="utf-8")
# Önbellek kırıcı: kendi CSS ve JS dosyalarımıza değişiklik zamanına göre ?v= eki
for yol in ("css/dw.css", "js/deck.js", "js/dw.js"):
    surum = int((kok / yol).stat().st_mtime)
    kabuk = kabuk.replace(f'"{yol}"', f'"{yol}?v={surum}"')
(kok / "index.html").write_text(kabuk.replace("{{SLAYTLAR}}", slaytlar), encoding="utf-8")
print(f"index.html: {len(parcalar)} parça, {slaytlar.count('<section')} slayt")
