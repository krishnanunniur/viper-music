import json
import re

with open('raw.json', 'r', encoding='utf-8') as f:
    raw_text = f.read()

# Add brackets if missing
raw_text = raw_text.strip()
if not raw_text.startswith('['):
    raw_text = '[' + raw_text
if not raw_text.endswith(']'):
    # if it ends with '}' it's fine, just add ']'
    if raw_text.endswith('}'):
        raw_text += ']'
    elif raw_text.endswith(','):
        raw_text = raw_text[:-1] + ']'

try:
    data = json.loads(raw_text)
except json.JSONDecodeError as e:
    print(f"JSON Decode Error: {e}")
    # let's try to fix trailing commas
    raw_text = re.sub(r',\s*]', ']', raw_text)
    data = json.loads(raw_text)

songs = []
for i, item in enumerate(data):
    url = item['url']
    filename = url.split('/')[-1]
    name_no_ext = re.sub(r'\.[^/.]+$', '', filename)
    name_no_id = re.sub(r'_[a-z0-9]{6}$', '', name_no_ext)
    title = name_no_id.replace('_', ' ').replace('-', ' ').strip()
    title = re.sub(r'\s+', ' ', title)
    
    songs.append({
        'id': i + 1,
        'title': title,
        'url': url
    })

with open('data.js', 'w', encoding='utf-8') as f:
    f.write('const songs = ')
    json.dump(songs, f, indent=4)
    f.write(';\n')

print(f"Successfully generated data.js with {len(songs)} songs.")
