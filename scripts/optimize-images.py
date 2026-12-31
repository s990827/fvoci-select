from pathlib import Path
from PIL import Image, ImageOps
import json

root = Path(__file__).resolve().parents[1] / 'public/images'
before = after = 0
manifest = {}
for path in root.glob('*.jpg'):
    before += path.stat().st_size
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        for width, suffix in [(960, ''), (320, '-320')]:
            dest = path.with_name(path.stem + suffix + '.webp')
            if not dest.exists() or dest.stat().st_mtime < path.stat().st_mtime:
                variant = image.copy()
                variant.thumbnail((width, width), Image.Resampling.LANCZOS)
                variant.save(dest, 'WEBP', quality=82, method=6)
        after += path.with_suffix('.webp').stat().st_size
        with Image.open(path.with_suffix('.webp')) as main, Image.open(path.with_name(path.stem+'-320.webp')) as thumb:
            manifest[path.stem]={'width':main.width,'height':main.height,'thumbWidth':thumb.width}
(root/'optimized-manifest.json').write_text(json.dumps(manifest),encoding='utf8')
print(json.dumps({'original_bytes': before, 'webp_bytes': after}))
