"""قسم الحفلات: يختار باقة اليوم من بنك الباقات ويكتبها في data/parties.json"""
from common import BANKS, now_iso, read_json, write_json
import os
from datetime import datetime
from zoneinfo import ZoneInfo

bank = read_json(os.path.join(BANKS, "parties_bank.json"))
items = bank["featured"]
day = datetime.now(ZoneInfo("Africa/Cairo")).toordinal()
featured = items[day % len(items)]

# الباقة بتتغير كل يوم للتنويع، لكن مفيش "عرض اليوم" ولا سعر ولا تاريخ عرض.
# البادج ثابت ومحايد عشان الموقع مايوعدش بوعد مش من العميل.
featured = dict(featured)
featured["badge"] = "باقة من بنك الباقات"

write_json("parties.json", {
    "updated": now_iso(),
    "featured": featured,
    "gallery": [],
})
print("featured:", featured["title"])
