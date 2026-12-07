import re
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from fastapi import FastAPI, Query
from fastapi.responses import JSONResponse, StreamingResponse
import yt_dlp

app = FastAPI()

PLATFORM_DOMAINS = {
    "twitter": ("twitter.com", "x.com", "t.co"),
    "instagram": ("instagram.com", "instagr.am"),
    "reddit": ("reddit.com", "redd.it", "v.redd.it"),
    "youtube": ("youtube.com", "youtu.be", "youtube-nocookie.com"),
    "tiktok": ("tiktok.com", "vm.tiktok.com", "vt.tiktok.com"),
}


def detect_platform(raw_url: str):
    try:
        parsed = urlparse(raw_url)
        if parsed.scheme not in ("http", "https"):
            return None
        host = parsed.hostname.lower().removeprefix("www.") if parsed.hostname else ""
        for platform, domains in PLATFORM_DOMAINS.items():
            if any(host == d or host.endswith(f".{d}") for d in domains):
                return platform
        return None
    except Exception:
        return None


def format_duration(seconds) -> str:
    if not seconds or seconds <= 0:
        return ""
    total = int(seconds)
    hrs = total // 3600
    mins = (total % 3600) // 60
    secs = total % 60
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins}:{secs:02d}"


def format_bytes(size):
    if not size or size <= 0:
        return None
    mb = size / (1024 * 1024)
    if mb >= 1024:
        return f"{mb / 1024:.1f} GB"
    return f"{mb:.1f} MB"


def sanitize_filename(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9\s._]", "", name or "video").strip()
    cleaned = re.sub(r"\s+", "_", cleaned)[:80]
    return cleaned or "video"


def build_formats(info: dict):
    raw_formats = info.get("formats") or []
    result = []

    progressive = [
        f
        for f in raw_formats
        if f.get("url")
        and f.get("vcodec") not in (None, "none")
        and f.get("acodec") not in (None, "none")
    ]
    progressive.sort(key=lambda f: f.get("height") or 0, reverse=True)

    seen_heights = set()
    for f in progressive:
        height = f.get("height")
        if height and height in seen_heights:
            continue
        if height:
            seen_heights.add(height)
        label = (
            f"{height}p HD"
            if height and height >= 720
            else (f"{height}p" if height else "Best available quality")
        )
        ext = f.get("ext") or "mp4"
        item = {
            "id": str(f.get("format_id") or "best"),
            "label": label,
            "detail": f"{ext.upper()} video with audio",
            "ext": ext,
            "hasAudio": True,
            "hasVideo": True,
        }
        size = format_bytes(f.get("filesize") or f.get("filesize_approx"))
        if size:
            item["size"] = size
        result.append(item)
        if len(result) >= 3:
            break

    if not result and info.get("url"):
        ext = info.get("ext") or "mp4"
        result.append(
            {
                "id": str(info.get("format_id") or "best"),
                "label": "Best available quality",
                "detail": f"{ext.upper()} video",
                "ext": ext,
                "hasAudio": True,
                "hasVideo": True,
            }
        )

    audio_only = [
        f
        for f in raw_formats
        if f.get("url")
        and f.get("vcodec") in (None, "none")
        and f.get("acodec") not in (None, "none")
    ]
    audio_only.sort(key=lambda f: f.get("abr") or 0, reverse=True)
    if audio_only:
        a = audio_only[0]
        ext = a.get("ext") or "m4a"
        item = {
            "id": str(a.get("format_id") or "bestaudio"),
            "label": "Audio only",
            "detail": f"{ext.upper()} audio track",
            "ext": ext,
            "hasAudio": True,
            "hasVideo": False,
        }
        size = format_bytes(a.get("filesize") or a.get("filesize_approx"))
        if size:
            item["size"] = size
        result.append(item)

    return result


@app.get("/api/health")
def health():
    return {"ok": True, "extractor": "yt-dlp"}


@app.get("/api/info")
def info(url: str = Query(default="")):
    target = url.strip()
    platform = detect_platform(target)
    if not platform:
        return JSONResponse(
            status_code=400,
            content={
                "error": "Please enter a valid link from Twitter, Instagram, Reddit, YouTube, or TikTok."
            },
        )

    try:
        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
            "noplaylist": True,
            "skip_download": True,
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            data = ydl.extract_info(target, download=False)

        formats = build_formats(data)
        if not formats:
            return JSONResponse(
                status_code=422,
                content={"error": "No downloadable formats were found for this link."},
            )

        return {
            "id": str(data.get("id") or "video"),
            "title": data.get("title") or "Untitled video",
            "author": data.get("uploader") or data.get("channel") or "",
            "duration": format_duration(data.get("duration")),
            "thumbnail": data.get("thumbnail") or "",
            "platform": platform,
            "sourceUrl": target,
            "formats": formats,
        }
    except Exception:
        return JSONResponse(
            status_code=422,
            content={
                "error": "Could not fetch details for this link. The post may be private or unavailable."
            },
        )


@app.get("/api/download")
def download(
    url: str = Query(default=""),
    format: str = Query(default=""),
    title: str = Query(default="video"),
):
    target = url.strip()
    if not target:
        return JSONResponse(status_code=400, content={"error": "Missing video URL."})

    safe_title = sanitize_filename(title)

    try:
        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
            "noplaylist": True,
            "skip_download": True,
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            data = ydl.extract_info(target, download=False)

        raw_formats = data.get("formats") or []
        chosen = next(
            (
                f
                for f in raw_formats
                if str(f.get("format_id")) == format and f.get("url")
            ),
            None,
        )
        if not chosen:
            progressive = [
                f
                for f in raw_formats
                if f.get("url")
                and f.get("vcodec") not in (None, "none")
                and f.get("acodec") not in (None, "none")
            ]
            progressive.sort(key=lambda f: f.get("height") or 0, reverse=True)
            chosen = progressive[0] if progressive else None

        media_url = (chosen or data).get("url")
        ext = (chosen or data).get("ext") or "mp4"
        if not media_url:
            return JSONResponse(
                status_code=422, content={"error": "Could not resolve media stream."}
            )

        req = Request(
            media_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        upstream = urlopen(req, timeout=25)
        content_type = upstream.headers.get("Content-Type") or "video/mp4"

        def stream():
            try:
                while True:
                    chunk = upstream.read(65536)
                    if not chunk:
                        break
                    yield chunk
            finally:
                upstream.close()

        return StreamingResponse(
            stream(),
            media_type=content_type,
            headers={
                "Content-Disposition": f'attachment; filename="{safe_title}.{ext}"'
            },
        )
    except Exception:
        return JSONResponse(status_code=500, content={"error": "Download failed."})
