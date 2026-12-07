# Store assets

Everything needed for the Chrome Web Store listing.

| File | Use |
|---|---|
| [LISTING.md](LISTING.md) | Texts for the dashboard (EN + DE), privacy answers, permission justification |
| `screenshots/en/1-5*.png`, `screenshots/de/1-5*.png` | Screenshots, 1280×800, per language |
| `promo/store-icon-128.png` | Store icon, 128×128 (96×96 artwork + 16 px transparent padding); source `promo/store-icon.html` |
| `promo/small-promo-tile-440x280.png` | Small promo tile (required) |
| `promo/marquee-1400x560.png` | Marquee image (optional, only used if the store features the extension) |
| `promo/promo-tile.html` | Source of both promo images |

## Build the upload ZIP
From the repo root in PowerShell:
```powershell
$v = (Get-Content extension\manifest.json | ConvertFrom-Json).version
New-Item -ItemType Directory -Force dist | Out-Null
tar -a -cf "dist\shorts-transcript-puller-$v.zip" -C extension manifest.json _locales src icons
```
Use `tar`, not `Compress-Archive`: Windows PowerShell 5.1 writes backslashes into ZIP paths (`_locales\de\…`),
which the Chrome Web Store may not read. `dist/` is ignored by git.

## How the screenshots were made
Real extension on real YouTube: a separate Edge test profile loaded the unpacked extension (`--load-extension`) and was
driven over the DevTools protocol. Only a headline was added in an empty area of the page; on the regular-video shot
the recommendation column was hidden so no other channels appear. Videos: official
[YouTube Creators](https://www.youtube.com/@YouTubeCreators) Shorts and video.

Promo images: open `promo/promo-tile.html?w=440&h=280` (or `?w=1400&h=560`) in a browser and take a screenshot at exactly that size.
