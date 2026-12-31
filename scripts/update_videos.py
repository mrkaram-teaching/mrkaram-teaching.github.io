"""قسم الفيديوهات: يجيب آخر فيديوهات قناة يوتيوب من الـ RSS ويكتبها في data/videos.json"""
from common import now_iso, read_json, write_json
import json
import os
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCKYRQA4MzDP1hWmpPXTXzKg"
CHANNEL_URL = "https://www.youtube.com/@mrkaram2179"
FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def fetch_feed():
    req = urllib.request.Request(
        FEED,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; MrKaramSiteBot/1.0)",
            "Accept": "application/atom+xml,application/xml;q=0.9,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def parse(raw):
    root = ET.fromstring(raw)
    out = []
    for entry in root.findall("a:entry", NS):
        vid = entry.findtext("yt:videoId", default="", namespaces=NS)
        title = entry.findtext("a:title", default="", namespaces=NS)
        published = entry.findtext("a:published", default="", namespaces=NS)
        if vid:
            out.append({"id": vid, "title": title.strip(), "published": published})
    return out


def main():
    existing_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "videos.json")
    try:
        videos = parse(fetch_feed())
        if not videos:
            raise RuntimeError("feed had no entries")
    except Exception as exc:  # noqa: BLE001
        print("feed fetch failed:", exc)
        if os.path.exists(existing_path):
            print("keeping the existing data/videos.json")
            return
        videos = []

    write_json("videos.json", {
        "updated": now_iso(),
        "channel": {"name": "مستر كرم صانع البهجة", "url": CHANNEL_URL, "id": CHANNEL_ID},
        "videos": videos[:12],
    })
    print("videos:", len(videos))


if __name__ == "__main__":
    main()
