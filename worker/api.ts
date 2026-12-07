export interface ApiEnv {
  APP_ENV?: string
  EXTRACTOR_API_URL?: string
}

type PlatformId = 'twitter' | 'instagram' | 'reddit' | 'youtube' | 'tiktok'

interface ExtractedFormat {
  id: string
  label: string
  detail: string
  ext: string
  size?: string
  hasAudio: boolean
  hasVideo: boolean
  directUrl?: string
}

interface ExtractedVideo {
  id: string
  title: string
  author: string
  duration: string
  thumbnail: string
  platform: PlatformId
  sourceUrl: string
  formats: ExtractedFormat[]
}

const PLATFORM_DOMAINS: Record<PlatformId, string[]> = {
  twitter: ['twitter.com', 'x.com', 't.co'],
  instagram: ['instagram.com', 'instagr.am'],
  reddit: ['reddit.com', 'redd.it', 'v.redd.it'],
  youtube: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
  tiktok: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
}

function detectPlatform(rawUrl: string): PlatformId | null {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    for (const [platform, domains] of Object.entries(PLATFORM_DOMAINS)) {
      if (domains.some((d) => host === d || host.endsWith(`.${d}`))) {
        return platform as PlatformId
      }
    }
    return null
  } catch {
    return null
  }
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return ''
  const total = Math.floor(seconds)
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`
}

function sanitizeFilename(name: string): string {
  return (
    (name || 'video')
      .replace(/[^a-zA-Z0-9\s._]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .slice(0, 80) || 'video'
  )
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

async function proxyToExtractor(
  baseUrl: string,
  reqUrl: URL
): Promise<Response> {
  const upstream = new URL(reqUrl.pathname + reqUrl.search, baseUrl)
  return fetch(upstream.toString())
}

async function fetchTwitterInfo(targetUrl: string): Promise<ExtractedVideo | null> {
  const parsed = new URL(targetUrl)
  const match = parsed.pathname.match(/\/([^/]+)\/status\/(\d+)/)
  if (!match) return null

  const [, user, statusId] = match
  const res = await fetch(`https://api.fxtwitter.com/${user}/status/${statusId}`, {
    headers: { 'User-Agent': 'saveclip/1.0' },
  })
  if (!res.ok) return null

  const data = (await res.json()) as {
    tweet?: {
      id?: string
      text?: string
      author?: { name?: string; screen_name?: string }
      media?: {
        videos?: Array<{
          url?: string
          thumbnail_url?: string
          duration?: number
          variants?: Array<{ url?: string; bitrate?: number; content_type?: string }>
        }>
      }
    }
  }

  const video = data.tweet?.media?.videos?.[0]
  if (!video?.url) return null

  const mp4Variants = (video.variants || [])
    .filter((v) => v.content_type === 'video/mp4' && v.url)
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))

  const formats: ExtractedFormat[] = mp4Variants.slice(0, 3).map((v, idx) => ({
    id: `tw_${idx}`,
    label: idx === 0 ? 'Best available quality' : `Option ${idx + 1}`,
    detail: 'MP4 video with audio',
    ext: 'mp4',
    hasAudio: true,
    hasVideo: true,
    directUrl: v.url,
  }))

  if (formats.length === 0) {
    formats.push({
      id: 'tw_0',
      label: 'Best available quality',
      detail: 'MP4 video with audio',
      ext: 'mp4',
      hasAudio: true,
      hasVideo: true,
      directUrl: video.url,
    })
  }

  return {
    id: data.tweet?.id || statusId,
    title: data.tweet?.text?.slice(0, 100) || 'Twitter video',
    author: data.tweet?.author?.screen_name
      ? `@${data.tweet.author.screen_name}`
      : data.tweet?.author?.name || '',
    duration: formatDuration(video.duration || 0),
    thumbnail: video.thumbnail_url || '',
    platform: 'twitter',
    sourceUrl: targetUrl,
    formats,
  }
}

async function fetchTikTokInfo(targetUrl: string): Promise<ExtractedVideo | null> {
  const res = await fetch(
    `https://www.tikwm.com/api/?url=${encodeURIComponent(targetUrl)}&hd=1`,
    { headers: { 'User-Agent': 'saveclip/1.0' } }
  )
  if (!res.ok) return null

  const json = (await res.json()) as {
    code?: number
    data?: {
      id?: string
      title?: string
      duration?: number
      cover?: string
      play?: string
      hdplay?: string
      music?: string
      author?: { nickname?: string; unique_id?: string }
    }
  }

  const item = json.data
  if (json.code !== 0 || !item || (!item.play && !item.hdplay)) return null

  const formats: ExtractedFormat[] = []
  if (item.hdplay) {
    formats.push({
      id: 'tt_hd',
      label: 'HD video',
      detail: 'MP4 video with audio',
      ext: 'mp4',
      hasAudio: true,
      hasVideo: true,
      directUrl: item.hdplay,
    })
  }
  if (item.play) {
    formats.push({
      id: 'tt_sd',
      label: item.hdplay ? 'Standard quality' : 'Best available quality',
      detail: 'MP4 video with audio',
      ext: 'mp4',
      hasAudio: true,
      hasVideo: true,
      directUrl: item.play,
    })
  }
  if (item.music) {
    formats.push({
      id: 'tt_audio',
      label: 'Audio only',
      detail: 'MP3 audio track',
      ext: 'mp3',
      hasAudio: true,
      hasVideo: false,
      directUrl: item.music,
    })
  }

  return {
    id: item.id || String(Date.now()),
    title: item.title || 'TikTok video',
    author: item.author?.unique_id
      ? `@${item.author.unique_id}`
      : item.author?.nickname || '',
    duration: formatDuration(item.duration || 0),
    thumbnail: item.cover || '',
    platform: 'tiktok',
    sourceUrl: targetUrl,
    formats,
  }
}

async function fetchRedditInfo(targetUrl: string): Promise<ExtractedVideo | null> {
  const resolved = await fetch(targetUrl, {
    redirect: 'follow',
    headers: { 'User-Agent': 'saveclip/1.0' },
  }).catch(() => null)
  const finalUrl = resolved?.url || targetUrl
  const parsed = new URL(finalUrl)
  const jsonUrl = `${parsed.origin}${parsed.pathname.replace(/\/$/, '')}.json`
  const res = await fetch(jsonUrl, {
    headers: { 'User-Agent': 'saveclip/1.0' },
  })
  if (!res.ok) return null

  const data = (await res.json()) as Array<{
    data?: {
      children?: Array<{
        data?: {
          id?: string
          title?: string
          author?: string
          thumbnail?: string
          secure_media?: {
            reddit_video?: { fallback_url?: string; duration?: number }
          }
        }
      }>
    }
  }>

  const post = data?.[0]?.data?.children?.[0]?.data
  const videoUrl = post?.secure_media?.reddit_video?.fallback_url
  if (!post || !videoUrl) return null

  return {
    id: post.id || String(Date.now()),
    title: post.title || 'Reddit video',
    author: post.author ? `u/${post.author}` : '',
    duration: formatDuration(post.secure_media?.reddit_video?.duration || 0),
    thumbnail:
      post.thumbnail && post.thumbnail.startsWith('http') ? post.thumbnail : '',
    platform: 'reddit',
    sourceUrl: targetUrl,
    formats: [
      {
        id: 'rd_0',
        label: 'Best available quality',
        detail: 'MP4 video',
        ext: 'mp4',
        hasAudio: true,
        hasVideo: true,
        directUrl: videoUrl,
      },
    ],
  }
}

async function extractNativeInfo(
  platform: PlatformId,
  targetUrl: string
): Promise<ExtractedVideo | null> {
  if (platform === 'twitter') return fetchTwitterInfo(targetUrl)
  if (platform === 'tiktok') return fetchTikTokInfo(targetUrl)
  if (platform === 'reddit') return fetchRedditInfo(targetUrl)
  return null
}

async function handleInfo(reqUrl: URL, env: ApiEnv): Promise<Response> {
  const target = reqUrl.searchParams.get('url')?.trim() || ''
  const platform = detectPlatform(target)

  if (!platform) {
    return jsonResponse(
      {
        error:
          'Please enter a valid link from Twitter, Instagram, Reddit, YouTube, or TikTok.',
      },
      400
    )
  }

  if (env.EXTRACTOR_API_URL) {
    return proxyToExtractor(env.EXTRACTOR_API_URL, reqUrl)
  }

  const nativeInfo = await extractNativeInfo(platform, target).catch(() => null)
  if (nativeInfo) {
    return jsonResponse({
      ...nativeInfo,
      formats: nativeInfo.formats.map(({ directUrl: _omit, ...rest }) => rest),
    })
  }

  if (platform === 'instagram' || platform === 'youtube') {
    return jsonResponse(
      {
        error: `${platform === 'instagram' ? 'Instagram' : 'YouTube'} requires the yt dlp backend server. Set EXTRACTOR_API_URL in Cloudflare Pages or run the app locally with npm run server.`,
      },
      503
    )
  }

  return jsonResponse(
    {
      error:
        'Could not fetch details for this link. The post may be private or unavailable.',
    },
    422
  )
}

async function handleDownload(reqUrl: URL, env: ApiEnv): Promise<Response> {
  const target = reqUrl.searchParams.get('url')?.trim() || ''
  const formatId = reqUrl.searchParams.get('format')?.trim() || ''
  const title = sanitizeFilename(reqUrl.searchParams.get('title') || 'video')
  const platform = detectPlatform(target)

  if (!platform) {
    return jsonResponse(
      { error: 'Please enter a valid supported video link.' },
      400
    )
  }

  if (env.EXTRACTOR_API_URL) {
    return proxyToExtractor(env.EXTRACTOR_API_URL, reqUrl)
  }

  const nativeInfo = await extractNativeInfo(platform, target).catch(() => null)
  const chosen =
    nativeInfo?.formats.find((f) => f.id === formatId) || nativeInfo?.formats[0]

  if (chosen?.directUrl) {
    const upstream = await fetch(chosen.directUrl)
    if (upstream.ok && upstream.body) {
      const contentType =
        chosen.ext === 'mp3' ? 'audio/mpeg' : 'video/mp4'
      return new Response(upstream.body, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${title}.${chosen.ext}"`,
        },
      })
    }
  }

  return jsonResponse(
    {
      error:
        'Could not download this video. Set EXTRACTOR_API_URL in Cloudflare Pages for Instagram and YouTube.',
    },
    503
  )
}

export async function handleApiRequest(
  request: Request,
  env: ApiEnv
): Promise<Response | null> {
  const reqUrl = new URL(request.url)

  if (request.method === 'GET' && reqUrl.pathname === '/api/health') {
    return jsonResponse({
      ok: true,
      env: env.APP_ENV || 'production',
      extractorConfigured: Boolean(env.EXTRACTOR_API_URL),
    })
  }

  if (request.method === 'GET' && reqUrl.pathname === '/api/info') {
    return handleInfo(reqUrl, env)
  }

  if (request.method === 'GET' && reqUrl.pathname === '/api/download') {
    return handleDownload(reqUrl, env)
  }

  return null
}
