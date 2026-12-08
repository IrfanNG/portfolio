# OG Image Plan — irfanariff.com (1200×630)

Prinsip: satu halaman = satu idea. Teks oleh kod (`opengraph-image.tsx` + `ImageResponse`), AI hanya latar silk.
Ujian lulus: dikecilkan ke 300px lebar, tajuk masih terbaca dalam 1 saat.

## Identiti (diambil dari kod)
- Latar ikut tint silk per halaman (`src/lib/silk-bus.ts`): `/` lavender `#d9d0f4` · `/work` mint `#c9ecd9` · `/about` peach `#f7d6c4` · `/contact` sky `#cbe1f6`
- Teks: zinc-900 `#18181b` (tajuk) · zinc-600 `#52525b` (label/URL) · aksen oren `#EE4A1A` (blob wipe, `blob-wipe.ts`) — titik kecil sahaja
- Font: Geist (sans) via `next/font/google` dalam `layout.tsx` (tiada `src/lib/fonts.ts`). Tajuk `font-bold tracking-tight`; label UPPERCASE `tracking-widest` medium
- Gaya: pastel lembut + silk cecair, tipografi hitam padat, pill hitam bulat (MagneticButton), monogram "IA" atas-kiri

## Setiap halaman
| Route | Label kecil | Mesej (tajuk) | Elemen visual (kod) |
|---|---|---|---|
| `/` | SOFTWARE DEVELOPER | Irfan Ariff | Tiada — silk lavender sahaja |
| `/work` | WORK | Nine motion studies, live. | Grid 3×3 jubin bulat (9 studi), 1 jubin oren |
| `/about` | ABOUT | The Developer Behind the Code | Watermark "ABOUT" zinc-900/5 (sama seperti site) |
| `/contact` | CONTACT | Let's Build Something Together | Pill hitam "Start a Project →" |

Semua mesej diambil dari hero/metadata sebenar (`profile.name`, `SectionHeading`, description `/work`). Tagline "fitness enthusiast" sengaja tak dipakai — bukan satu idea.

## Prompt ChatGPT (4 — latar sahaja)
Asas (ulang dalam setiap prompt):
> Abstract liquid silk fabric, soft matte folds, gentle studio light, very subtle grain. Wide landscape 1.91:1 (target 1200×630). All folds and movement in the RIGHT 40% of the frame; the LEFT 60% must be smooth, near-flat, calm colour for text overlay. No text, no letters, no logos, no people, no objects, no hard edges, no vignette.

- `/`: + "Palette: lavender #d9d0f4 with lighter #e8e3f6 highlights and faint lilac shadow."
- `/work`: + "Palette: mint #c9ecd9 with pale #e6f6ee highlights and soft sage shadow."
- `/about`: + "Palette: peach #f7d6c4 with cream #fbeadf highlights and soft apricot shadow."
- `/contact`: + "Palette: sky blue #cbe1f6 with pale #e6f0fb highlights and soft periwinkle shadow."

ChatGPT biasanya keluar 1536×1024 → crop tengah ke 1536×804, resize 1200×630, eksport JPG ~85% (<300KB).
Fallback tanpa AI: `background: linear-gradient(...)` dengan tint yang sama — layout tetap sama.

## Layout (sama untuk 4 halaman)
- Margin selamat: 80px kiri/kanan, 64px atas/bawah. Zon teks x 80–720 (60%), zon visual x 720–1120
- Atas-kiri (80,64): monogram **IA** — Geist Bold 32px `#18181b`
- Tengah-kiri, rata kiri, dipusat menegak:
  - Label: titik oren 12px + teks Geist Medium 24px, UPPERCASE, letter-spacing 0.2em, `#52525b`
  - Jarak 20px
  - Tajuk: Geist Bold 88px (`/` guna 128px — 2 perkataan), line-height 1.0, letter-spacing -0.03em, `#18181b`, maks 2 baris, lebar maks 620px
- Bawah-kiri (80, 566 baseline): `irfanariff.com` Geist Medium 24px `#52525b`
- Zon visual kanan: elemen kod di atas silk; tiada teks penting di sini
- Semak 300px: 88px → 22px (lulus); label 24px → 6px = hiasan sahaja, jangan bawa maklumat penting

## Fail font (Satori: TTF/OTF/WOFF sahaja, bukan WOFF2)
- `assets/fonts/Geist-Bold.ttf` (tajuk, IA)
- `assets/fonts/Geist-Medium.ttf` (label, URL)
- Sumber: release `vercel/geist-font` (static TTF) atau Google Fonts download. Baca dengan `readFile(join(process.cwd(), ...))`
- (`next/dist/compiled/@vercel/og/Geist-Regular.ttf` wujud tapi Regular sahaja — tak cukup)

## Struktur fail cadangan
- `src/app/{,work/,about/,contact/}opengraph-image.tsx` — setiap satu panggil `renderOg({ label, title, tint, bg, visual })`
- `src/lib/og.tsx` — layout kongsi + muat font; latar di `assets/og/bg-{home,work,about,contact}.jpg` (data URI)
- Eksport `alt`, `size = { width: 1200, height: 630 }`, `contentType = 'image/png'` (rujuk docs Next 16.2.9)

## Yang tinggal / perlu diputuskan
1. `layout.tsx` hardcode `openGraph.images` + `twitter.images` = `/og-image.png` → buang, dan tambah `twitter-image.tsx` (re-export) per route
2. `/work`, `/about`, `/contact` tiada `openGraph.title/description` → og:title masih "Irfan Ariff — Software Developer"
3. Jana 4 latar di ChatGPT, muat turun 2 TTF, kemudian implement + uji di 300px
