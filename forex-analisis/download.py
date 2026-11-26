"""Descarga datos M1 (ASCII) de HistData.com: un formulario por periodo."""
import re, sys, time, urllib.request, urllib.parse, http.cookiejar
from pathlib import Path
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
UA = {"User-Agent": "Mozilla/5.0 (personal research)"}
def fetch(pair, period):
    dest = OUT / f"{pair}_{period}.zip"
    if dest.exists() and dest.stat().st_size > 10000:
        return "cached"
    url = f"https://www.histdata.com/download-free-forex-historical-data/?/ascii/1-minute-bar-quotes/{pair.lower()}/{period[:4]}" + (f"/{int(period[4:])}" if len(period) > 4 else "")
    html = opener.open(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8", "ignore")
    fields = dict(re.findall(r'<input type="hidden" name="(\w+)" id="\w+" value="([^"]*)"', html))
    if "tk" not in fields:
        return "sin formulario"
    req = urllib.request.Request("https://www.histdata.com/get.php", data=urllib.parse.urlencode(fields).encode(),
                                 headers={**UA, "Referer": url, "Content-Type": "application/x-www-form-urlencoded"})
    data = opener.open(req, timeout=120).read()
    if data[:2] != b"PK":
        return f"respuesta no zip ({len(data)} bytes)"
    dest.write_bytes(data)
    return f"{len(data)//1024} KB"
pairs = sys.argv[2].split(",")
periods = sys.argv[3].split(",")
for pair in pairs:
    for per in periods:
        try:
            print(pair, per, fetch(pair, per), flush=True)
        except Exception as e:
            print(pair, per, "ERROR", e, flush=True)
        time.sleep(2)
