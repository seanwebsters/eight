"""Generate the EIGHT artwork library with the OpenAI Images API.
Usage: OPENAI_API_KEY=... python3 scripts/generate-assets.py [outdir]
Writes raw JPEGs; run scripts/optimise-assets.py afterwards."""
import json, base64, os, sys, urllib.request, concurrent.futures as cf
here = os.path.dirname(__file__)
cfg = json.load(open(os.path.join(here, "assets.json")))
out = sys.argv[1] if len(sys.argv) > 1 else "raw-assets"
os.makedirs(out, exist_ok=True)
key = os.environ.get("OPENAI_API_KEY", "sk-proxy")
def gen(a):
    name, prompt, size = a
    path = os.path.join(out, name + ".jpg")
    if os.path.exists(path): return name, "skip"
    body = json.dumps({"model": "gpt-image-1.5", "prompt": prompt + ". " + cfg["style"], "size": size,
                       "quality": "medium", "output_format": "jpeg", "output_compression": 88}).encode()
    import time
    for attempt in range(6):
        try:
            req = urllib.request.Request("https://api.openai.com/v1/images/generations", data=body,
                headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=240))
            open(path, "wb").write(base64.b64decode(d["data"][0]["b64_json"]))
            return name, "ok"
        except Exception as e:
            err = str(e); time.sleep(20 * (attempt + 1))
    return name, "FAIL " + err
with cf.ThreadPoolExecutor(int(os.environ.get("CONC","3"))) as ex:
    for n, s in ex.map(gen, cfg["assets"]):
        print(n, s, flush=True)
