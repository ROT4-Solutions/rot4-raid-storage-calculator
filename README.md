# ROT4 RAID & Storage Calculator

A free, English-language, client-side storage planning tool from **ROT4 Advanced Technology Solutions**. No server, trackers, external dependencies or network requests are required.

## Features
- RAID 0, 1, 5, 6, 10, 50 and 60
- Capacity in TB and TiB, redundancy, hot spares and efficiency
- Drive-group diagram and supported RAID comparison
- Simplified theoretical random mixed IOPS model with editable drive IOPS
- JSON export, responsive layout and input validation

## Run locally
From the repository root:
```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```
Open http://127.0.0.1:8000. Node.js 20+ is needed only to run tests: `node --test`.

## Deploy
Enable GitHub Pages, select **Deploy from a branch**, then **main /docs**.

## Model and limits
All drives are assumed to be identical. RAID 1 is a two-way mirror, RAID 10 uses mirror pairs, and RAID 50/60 use equal-size parity groups. Spares consume raw capacity without adding immediate fault tolerance. TB is decimal; TiB is binary. Theoretical capacity excludes filesystem and metadata overhead. IOPS estimates are simplified random I/O models and are not benchmarks. RAID is not a backup.

## License
MIT. See LICENSE. ROT4: https://rot4.com.eg
