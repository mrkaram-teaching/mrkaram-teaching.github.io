"""قسم تعلم الإنجليزي: كلمة اليوم + نصيحة البيت، بيتغيروا كل يوم."""
from common import BANKS, now_iso, read_json, write_json
import os
from datetime import datetime
from zoneinfo import ZoneInfo

bank = read_json(os.path.join(BANKS, "learn_bank.json"))
words = bank["words"]
tips = bank["home_tips"]
day = datetime.now(ZoneInfo("Africa/Cairo")).toordinal()

write_json("learn.json", {
    "updated": now_iso(),
    "word": words[day % len(words)],
    "home_tip": tips[day % len(tips)],
})
print("word of the day:", words[day % len(words)]["en"])
