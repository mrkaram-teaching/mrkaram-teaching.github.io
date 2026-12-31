import json, os
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
BANKS = os.path.join(ROOT, "scripts", "banks")
TZ = ZoneInfo("Africa/Cairo")


def now_iso():
    return datetime.now(TZ).replace(microsecond=0).isoformat()


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(name, payload):
    os.makedirs(DATA, exist_ok=True)
    path = os.path.join(DATA, name)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("wrote", path)
    return path
