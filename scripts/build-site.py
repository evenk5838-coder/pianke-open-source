"""Build the public project page and its browser demo, using only public files."""
from pathlib import Path
import base64
import hashlib
import json
import shutil
import sys

root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / '_site'
if target.exists():
    raise SystemExit('Output directory already exists; choose a new empty path.')
target.mkdir(parents=True)
shutil.copytree(root / 'site', target, dirs_exist_ok=True)
shutil.copytree(root / 'docs/media', target / 'media')
shutil.copytree(root / 'outputs/pianke', target / 'app', ignore=shutil.ignore_patterns('.DS_Store', 'preview', 'start.command'))
# Share the site's tab icon with the web demo without modifying the Mac bundle.
demo = target / 'app/index.html'
demo.write_text(demo.read_text(encoding='utf-8').replace(
    '</head>', '  <link rel="icon" href="../mark.svg" type="image/svg+xml">\n</head>', 1
), encoding='utf-8')
# The two-second hold is shorter than a cold GitHub Pages request on some
# networks. Make all six spoken cues available before app.js starts, without
# changing the audio files, playback clock or the offline Mac build.
voice_map = target / 'app/voice-recordings.js'
voices = target / 'app/assets/voice/marin'
clips = json.loads((voices / 'manifest.json').read_text(encoding='utf-8'))['clips']
lines = [clip for clip in clips if clip['group'] == 'breath']
if len(lines) != 6:
    raise SystemExit('Expected six spoken cues in the two introductory rounds.')
script = voice_map.read_text(encoding='utf-8')
for clip in lines:
    wav = voices / clip['file']
    token = json.dumps('assets/voice/marin/' + wav.name)
    data = wav.read_bytes()
    if script.count(token) != 1 or hashlib.sha256(data).hexdigest() != clip['sha256']:
        raise SystemExit(f'Check the recording and manifest for {wav.name}.')
    uri = 'data:audio/wav;base64,' + base64.b64encode(data).decode('ascii')
    script = script.replace(token, json.dumps(uri))
voice_map.write_text(script, encoding='utf-8')
(target / '.nojekyll').touch()
print('Built public project page and browser demo.')
