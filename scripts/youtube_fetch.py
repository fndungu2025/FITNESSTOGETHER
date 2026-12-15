#!/usr/bin/env python3
"""Fetch YouTube candidates for the catalogue through the YouTube Data API v3.

Usage:
  YT_API_KEY=... python3 scripts/youtube_fetch.py queries.json out.json

queries.json: [{"slot": "S01", "q": "seated core workout seniors", "max": 5}, ...]
out.json:     one record per unique video with the facts the team's acceptance rules need
              (title, channel, duration, embeddable, madeForKids, description, tags) and the
              slots that found it. The key is read from the environment and never written out.

Quota: search.list costs 100 units per call, videos.list 1 unit per call (up to 50 ids).
"""
import json, os, re, sys, urllib.parse, urllib.request

API = "https://www.googleapis.com/youtube/v3/"


def call(endpoint, **params):
    url = API + endpoint + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"X-goog-api-key": os.environ["YT_API_KEY"]})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def iso_minutes(d):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not m:
        return None
    days, h, mi, s = (int(x or 0) for x in m.groups())
    return round(days * 1440 + h * 60 + mi + s / 60, 1)


def main(qpath, opath):
    queries = json.load(open(qpath))
    found = {}
    for q in queries:
        res = call("search", part="snippet", type="video", q=q["q"], maxResults=q.get("max", 5),
                   videoEmbeddable="true", safeSearch="strict", relevanceLanguage="en",
                   videoDuration=q.get("duration", "any"))
        for it in res.get("items", []):
            found.setdefault(it["id"]["videoId"], set()).add(q["slot"])
    ids = list(found)
    out = []
    for i in range(0, len(ids), 50):
        res = call("videos", part="snippet,contentDetails,status", id=",".join(ids[i:i + 50]))
        for v in res.get("items", []):
            sn, st = v["snippet"], v["status"]
            out.append({
                "video_id": v["id"],
                "url": f"https://www.youtube.com/watch?v={v['id']}",
                "embed_url": f"https://www.youtube-nocookie.com/embed/{v['id']}",
                "title": sn["title"],
                "channel": sn["channelTitle"],
                "channel_id": sn["channelId"],
                "published_date": sn["publishedAt"][:10],
                "duration_min": iso_minutes(v["contentDetails"].get("duration")),
                "embeddable": st.get("embeddable"),
                "made_for_kids": st.get("madeForKids"),
                "privacy": st.get("privacyStatus"),
                "upload_status": st.get("uploadStatus"),
                "age_restricted": v["contentDetails"].get("contentRating", {}).get("ytRating") == "ytAgeRestricted",
                "region_blocked_us": ("US" in v["contentDetails"].get("regionRestriction", {}).get("blocked", []))
                    or ("allowed" in v["contentDetails"].get("regionRestriction", {})
                        and "US" not in v["contentDetails"]["regionRestriction"]["allowed"]),
                "live": sn.get("liveBroadcastContent", "none") != "none",
                "language": sn.get("defaultAudioLanguage") or sn.get("defaultLanguage"),
                "tags": sn.get("tags", []),
                "description": sn.get("description", "")[:1500],
                "slots": sorted(found[v["id"]]),
            })
    json.dump(out, open(opath, "w"), indent=2, ensure_ascii=False)
    print(f"{len(queries)} searches, {len(out)} unique videos -> {opath}")


if __name__ == "__main__":
    main(*sys.argv[1:3])
