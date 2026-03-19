import requests
import re

urls = [
    "https://www.flaticon.com/free-icons/camera-drone",
    "https://www.flaticon.com/free-icons/tank",
    "https://www.flaticon.com/free-icons/jet",
    "https://www.flaticon.com/free-icons/radar",
    "https://www.flaticon.com/free-icons/warship",
    "https://www.flaticon.com/free-icons/submarine",
    "https://www.flaticon.com/free-icons/missile"
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

for u in urls:
    try:
        r = requests.get(u, headers=headers)
        matches = re.findall(r'https://cdn-icons-png\.flaticon\.com/512/\d+/\d+\.png', r.text)
        if matches:
            print(f"{u.split('/')[-1]}: {matches[0]}")
        else:
            # try to fallback to any cdn image
            matches2 = re.findall(r'https://cdn-icons-png\S+\.png', r.text)
            print(f"{u.split('/')[-1]}: {matches2[0] if matches2 else 'None'}")
    except Exception as e:
        print(f"Failed {u}: {e}")
