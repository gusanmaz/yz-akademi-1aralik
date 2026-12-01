# Dinamik web sayfaları: veriden yayına

Anadolu Üniversitesi Yapay Zekâ Akademisi 2026 · *Yapay Zekâ Destekli Yazılım Geliştirme* dersi için reveal.js sunumu.
Sunan: Güvenç Usanmaz. İçerik kaynağı: [kitabın 34. bölümü](https://gusanmaz.github.io/yz-destekli-kodlama/tr/34-5-yayina-almak-uygulamami-nereye-koyarim/) (34.1–34.10).

**Çevrimiçi:** https://gusanmaz.github.io/yz-akademi-1aralik/

Tema ve slayt davranışları Kısım 9 destesinden alındı.

## Açmak

Sunum internetsiz çalışır (reveal.js, görseller ve videolar klasörde). Yerel bir sunucuyla açın:

```bash
python3 -m http.server 8010
```

Sonra tarayıcıda `http://localhost:8010`. YouTube küçük resimleri tıklanınca internetten oynatılır.

## Akış

| Durak | Bölüm | Dosya |
|---|---|---|
| 1 · 2 | 🔄 Statikten dinamiğe · 🗄 Veri, SQL, SQL enjeksiyonu | `10-dinamik.html`, `20-veri.html` |
| 3 | ⚡ Arka uç, Supabase, RLS, giriş | `30-supabase.html` |
| 4 · 5 | 🧭 Kolay yollar · 🚀 Yayın: PaaS, Docker, Fly.io · VPS adım adım (SSH, dosya taşıma, systemd, alan adı, nginx + HTTPS, güvenlik) | `40-kolay.html`, `50-yayin.html`, `55-vps.html` |
| 6 | 📈 Canlıda · hafta sonu projesi · sorular | `60-canli.html`, `99-kapanis.html` |

Canlı tezgâhlar: SQL enjeksiyonu, RLS simülatörü, üç soruluk yol seçici. Sorulara tıklayınca cevap ve açıklama açılır; tartışma slaytındaki sayaç tıklayınca geri sayar.

## Kısayollar

| Tuş | İş |
|---|---|
| → / ← | sonraki / önceki slayt |
| S | konuşmacı notları penceresi |
| F | tam ekran |
| T | açık / koyu tema |
| + / − / 0 | yazıyı büyüt / küçült / sıfırla |
| Alt + tık | yakınlaştır |
| Esc | slayt genel görünümü |

## Düzenlemek

Slaytlar `parts/` klasöründe; `index.html` bunlardan üretilir, elle düzenlemeyin.

```bash
python3 build.py
```

- `parts/_kabuk.html`: sayfa iskeleti
- `css/dw.css`: tema (Kısım 9 teması + ara slaytı)
- `js/deck.js`: araç çubuğu, quiz, sayaç, kod kutuları
- `js/dw.js`: rota çubuğu, tıklanınca açılan kartlar, SQL enjeksiyonu, RLS ve yol seçici demoları

## Tarihli bilgiler

Fiyat ve ücretsiz katman bilgileri kitabın notlarından: çoğu Ekim 2026, Fly.io ve Render 1 Aralık 2026. Sunumdan önce resmî sayfalara bir kez daha bakın.
