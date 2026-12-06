export interface Env {
  ASSETS: Fetcher
  APP_ENV?: string
  EXTRACTOR_API_URL?: string
}

type PlatformId = 'twitter' | 'instagram' | 'reddit' | 'youtube' | 'tiktok'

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

async function fetchRedditInfo(targetUrl: string) {
  const parsed = new URL(targetUrl)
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

  const secs = post.secure_media?.reddit_video?.duration || 0
  const mins = Math.floor(secs / 60)
  const rem = String(Math.floor(secs % 60)).padStart(2, '0')

  return {
    id: post.id || String(Date.now()),
    title: post.title || 'Reddit video',
    author: post.author ? `u/${post.author}` : '',
    duration: secs > 0 ? `${mins}:${rem}` : '',
    thumbnail:
      post.thumbnail && post.thumbnail.startsWith('http') ? post.thumbnail : '',
    platform: 'reddit' as const,
    sourceUrl: targetUrl,
    directUrl: videoUrl,
    formats: [
      {
        id: 'direct',
        label: 'Best available quality',
        detail: 'MP4 video',
        ext: 'mp4',
        hasAudio: true,
        hasVideo: true,
      },
    ],
  }
}

async function handleInfo(reqUrl: URL, env: Env): Promise<Response> {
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

  if (platform === 'reddit') {
    const info = await fetchRedditInfo(target).catch(() => null)
    if (info) {
      return jsonResponse(info)
    }
  }

  return jsonResponse(
    {
      error:
        'Connect EXTRACTOR_API_URL in Wrangler to extract video streams from this platform.',
    },
    503
  )
}

async function handleDownload(reqUrl: URL, env: Env): Promise<Response> {
  const target = reqUrl.searchParams.get('url')?.trim() || ''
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

  if (platform === 'reddit') {
    const info = await fetchRedditInfo(target).catch(() => null)
    if (info?.directUrl) {
      const upstream = await fetch(info.directUrl)
      if (upstream.ok && upstream.body) {
        return new Response(upstream.body, {
          status: 200,
          headers: {
            'Content-Type': 'video/mp4',
            'Content-Disposition': 'attachment; filename="reddit_video.mp4"',
          },
        })
      }
    }
  }

  return jsonResponse(
    {
      error:
        'Connect EXTRACTOR_API_URL in Wrangler to download video streams from this platform.',
    },
    503
  )
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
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

    return env.ASSETS.fetch(request)
  },
}
