"""قسم الفيديوهات: يجيب آخر فيديوهات قناة يوتيوب ويكتبها في data/videos.json

بيحاول الأول يقرأ صفحة القناة نفسها (ytInitialData)، ولو فشل بيجرب الـ RSS،
ولو الاتنين فشلوا بيسيب الملف القديم زي ما هو من غير ما يبوظ الموقع.
"""
from common import now_iso, read_json, write_json
import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCKYRQA4MzDP1hWmpPXTXzKg"
HANDLE = "mrkaram2179"
CHANNEL_URL = "https://www.youtube.com/@" + HANDLE
PAGE = CHANNEL_URL + "/videos"
FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def get(url, accept):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": accept,
            "Accept-Language": "ar,en;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", "replace")


def clean(text):
    if not text:
        return ""
    text = text.replace("\\u0026", "&").replace("\\/", "/")
    return re.sub(r"\s+", " ", text).strip()


def from_channel_page():
    html = get(PAGE, "text/html,application/xhtml+xml")
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
    if not m:
        raise RuntimeError("ytInitialData not found")
    data = json.loads(m.group(1))
    found = []

    def walk(node):
        if isinstance(node, dict):
            lv = node.get("lockupViewModel")
            if isinstance(lv, dict):
                vid = lv.get("contentId") or ""
                title = ""
                try:
                    title = lv["metadata"]["lockupMetadataViewModel"]["title"]["content"]
                except Exception:  # noqa: BLE001
                    pass
                if VIDEO_ID.match(vid) and title:
                    found.append({"id": vid, "title": clean(title), "published": ""})
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    walk(data)

    seen = set()
    videos = []
    for item in found:
        if item["id"] in seen:
            continue
        seen.add(item["id"])
        videos.append(item)
    if not videos:
        raise RuntimeError("no videos on the channel page")
    return videos


def from_rss():
    raw = get(FEED, "application/atom+xml,application/xml;q=0.9,*/*;q=0.8")
    root = ET.fromstring(raw)
    videos = []
    for entry in root.findall("a:entry", NS):
        vid = entry.findtext("yt:videoId", default="", namespaces=NS)
        title = entry.findtext("a:title", default="", namespaces=NS)
        published = entry.findtext("a:published", default="", namespaces=NS)
        if VIDEO_ID.match(vid or ""):
            videos.append({"id": vid, "title": clean(title), "published": published})
    if not videos:
        raise RuntimeError("feed had no entries")
    return videos


def main():
    data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
    existing_path = os.path.join(data_dir, "videos.json")

    videos = []
    for name, fn in (("channel page", from_channel_page), ("rss", from_rss)):
        try:
            videos = fn()
            print("videos from", name, len(videos))
            break
        except Exception as exc:  # noqa: BLE001
            print("could not read", name, ":", exc)

    if not videos:
        if os.path.exists(existing_path):
            print("keeping the existing data/videos.json")
            return
        videos = []

    # لو الـ RSS جاب تواريخ، نلزقها على الفيديوهات اللي من الصفحة
    try:
        by_id = {v["id"]: v.get("published", "") for v in from_rss()}
        for v in videos:
            if not v.get("published") and v["id"] in by_id:
                v["published"] = by_id[v["id"]]
    except Exception:  # noqa: BLE001
        pass

    write_json(
        "videos.json",
        {
            "updated": now_iso(),
            "channel": {"name": "مستر كرم صانع البهجة", "url": CHANNEL_URL, "id": CHANNEL_ID},
            "videos": videos[:12],
        },
    )


if __name__ == "__main__":
    main()
