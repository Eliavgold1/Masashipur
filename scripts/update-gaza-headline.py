"""Publish one recent Arabic headline from the public Telegram channel."""
import html
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

CHANNELS = ("AJPalestine", "AjaNews")


def headlines(document, channel, now):
    posts = re.split(rf'data-post="{channel}/(\d+)"', document, flags=re.I)
    for post_id, body in zip(posts[1::2], posts[2::2]):
        timestamp = re.search(r'<time\b[^>]*\bdatetime="([^"]+)"', body)
        message = re.search(r'<div class="tgme_widget_message_text\b[^"]*"[^>]*>(.*?)</div>', body, re.S)
        if not timestamp or not message:
            continue
        try:
            published = datetime.fromisoformat(timestamp[1])
        except ValueError:
            continue
        if not published.tzinfo or not now - timedelta(days=7) <= published <= now + timedelta(hours=1):
            continue
        first_line = re.split(r"<br\s*/?>", message[1], maxsplit=1)[0]
        title = html.unescape(re.sub(r"<[^>]+>", "", first_line))
        title = re.sub(r"^(?:[#🔴 ]*عاجل\s*[|:｜]\s*)", "", title.strip())
        title = " ".join(title.split())
        if 12 <= len(title) <= 280 and re.search(r"غز[ةه]", title) and "https://" not in title:
            yield {"headline": title, "link": f"https://t.me/{channel}/{post_id}", "published": published.isoformat()}


def main(path):
    now = datetime.now(timezone.utc)
    query = urlencode({"q": "غزة"})
    for channel in CHANNELS:
        base = f"https://t.me/s/{channel}"
        for url in [f"{base}?{query}", base]:
            request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
            try:
                with urlopen(request, timeout=20) as response:
                    recent = list(headlines(response.read(2_000_000).decode(), channel, now))
            except URLError as error:
                print(f"Telegram fetch failed for {channel}: {error}", file=sys.stderr)
                continue
            if not recent:
                continue
            latest = max(recent, key=lambda entry: datetime.fromisoformat(entry["published"]))
            target = Path(path)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(json.dumps(latest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            return
    raise SystemExit("No recent Gaza headline in the public Telegram feed")


if __name__ == "__main__":
    main(sys.argv[1])
