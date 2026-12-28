# Run after changing anything in prince/: gives every file address a new version,
# so a browser never mixes an old page with new scripts (or the reverse).
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent / 'prince'
page = root / 'index.html'
files = sorted(p for p in root.rglob('*') if p.suffix in ('.js', '.css'))
v = hashlib.sha1(b''.join(p.read_bytes() for p in files)).hexdigest()[:8]
html = re.sub(r'((?:src|href)="(?!https)[^"?]+\.(?:js|css))(?:\?v=\w+)?"', rf'\1?v={v}"', page.read_text())
page.write_text(html)
print(v)
