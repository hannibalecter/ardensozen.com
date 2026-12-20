# ardensozen.com

Arden Sözen kişisel tek sayfa sitesi (GitHub Pages, statik).

## Klasör yapısı

```
.
├── index.html            Sayfa
├── CNAME                 Özel alan adı (GitHub tarafından oluşturulur)
├── .nojekyll             GitHub Pages'in Jekyll kullanmasını kapatır
└── assets/
    ├── css/style.css     Stiller
    ├── js/main.js        Dil seçimi, animasyonlar
    └── img/photo.jpg     Fotoğraf
```

## Düzenleme

- Doğum tarihi, saat ve çeviriler: `assets/js/main.js` içindeki `I18N` bölümü.
- Kilo ve boy: `index.html` içindeki `data-count` değerleri.
- Dil: `.com.tr` adresinde Türkçe, diğerlerinde İngilizce; sağ üstteki TR/EN düğmesiyle değişir.
