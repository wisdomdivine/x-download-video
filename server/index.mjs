import http from 'node:http'
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const PORT = Number(process.env.PORT || 3001)

const PLATFORM_DOMAINS = {
  twitter: ['twitter.com', 'x.com', 't.co'],
  instagram: ['instagram.com', 'instagr.am'],
  reddit: ['reddit.com', 'redd.it', 'v.redd.it'],
  youtube: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
  tiktok: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
}

function detectPlatform(rawUrl) {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    for (const [platform, domains] of Object.entries(PLATFORM_DOMAINS)) {
      if (domains.some((d) => host === d || host.endsWith(`.${d}`))) {
        return platform
      }
    }
    return null
  } catch {
    return null
  }
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return ''
  const total = Math.floor(seconds)
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const pad = (n) => String(n).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return undefined
  const mb = bytes / (1024 * 1024)
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb.toFixed(1)} MB`
}

function sanitizeFilename(name) {
  return (name || 'video')
    .replace(/[^a-zA-Z0-9\s._]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 80) || 'video'
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(payload))
}

async function hasYtDlp() {
  try {
    await execFileAsync('which', ['yt-dlp'])
    return true
  } catch {
    return false
  }
}

function buildFormats(info) {
  const formats = Array.isArray(info.formats) ? info.formats : []
  const heights = [1080, 720, 480]
  const result = []

  for (const height of heights) {
    const match = formats.find(
      (f) => f.vcodec && f.vcodec !== 'none' && f.height === height
    )
    if (match) {
      result.push({
        id: `bv[height<=${height}]+ba/b[height<=${height}]`,
        label: `${height}p HD`,
        detail: 'MP4 video with audio',
        ext: 'mp4',
        size: formatBytes(match.filesize || match.filesize_approx),
        hasAudio: true,
        hasVideo: true,
      })
    }
  }

  if (result.length === 0) {
    result.push({
      id: 'b',
      label: 'Best available quality',
      detail: 'MP4 video with audio',
      ext: 'mp4',
      hasAudio: true,
      hasVideo: true,
    })
  }

  result.push({
    id: 'ba/b',
    label: 'Audio only',
    detail: 'M4A audio track',
    ext: 'm4a',
    hasAudio: true,
    hasVideo: false,
  })

  return result
}

async function handleInfo(reqUrl, res) {
  const target = reqUrl.searchParams.get('url')?.trim() || ''
  const platform = detectPlatform(target)

  if (!platform) {
    return sendJson(res, 400, {
      error:
        'Please enter a valid link from Twitter, Instagram, Reddit, YouTube, or TikTok.',
    })
  }

  if (!(await hasYtDlp())) {
    return sendJson(res, 503, {
      error:
        'Video extraction requires yt dlp on this machine. Install it with Homebrew and restart the server.',
    })
  }

  try {
    const { stdout } = await execFileAsync(
      'yt-dlp',
      ['--dump-json', '--no-playlist', '--no-warnings', target],
      { maxBuffer: 10 * 1024 * 1024, timeout: 30000 }
    )
    const info = JSON.parse(stdout)

    return sendJson(res, 200, {
      id: info.id || String(Date.now()),
      title: info.title || 'Untitled video',
      author: info.uploader || info.channel || '',
      duration: formatDuration(info.duration),
      thumbnail: info.thumbnail || '',
      platform,
      sourceUrl: target,
      formats: buildFormats(info),
    })
  } catch {
    return sendJson(res, 422, {
      error:
        'Could not fetch details for this link. The post may be private or unavailable.',
    })
  }
}

async function handleDownload(reqUrl, res) {
  const target = reqUrl.searchParams.get('url')?.trim() || ''
  const format = reqUrl.searchParams.get('format')?.trim() || 'b'
  const title = sanitizeFilename(reqUrl.searchParams.get('title') || 'video')
  const platform = detectPlatform(target)

  if (!platform) {
    return sendJson(res, 400, {
      error: 'Please enter a valid supported video link.',
    })
  }

  if (!(await hasYtDlp())) {
    return sendJson(res, 503, {
      error: 'Video extraction requires yt dlp on this machine.',
    })
  }

  const isAudioOnly = format === 'ba/b'
  const ext = isAudioOnly ? 'm4a' : 'mp4'
  const contentType = isAudioOnly ? 'audio/mp4' : 'video/mp4'

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Disposition': `attachment; filename="${title}.${ext}"`,
  })

  const child = spawn('yt-dlp', [
    '-f',
    format,
    '--no-playlist',
    '--no-warnings',
    '-o',
    '-',
    target,
  ])

  child.stdout.pipe(res)

  child.on('error', () => {
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Download failed to start.' })
    } else {
      res.end()
    }
  })

  res.on('close', () => {
    if (!child.killed) {
      child.kill('SIGTERM')
    }
  })
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`)

  if (req.method === 'GET' && reqUrl.pathname === '/api/info') {
    await handleInfo(reqUrl, res)
    return
  }

  if (req.method === 'GET' && reqUrl.pathname === '/api/download') {
    await handleDownload(reqUrl, res)
    return
  }

  if (req.method === 'GET' && reqUrl.pathname === '/api/health') {
    sendJson(res, 200, { ok: true })
    return
  }

  sendJson(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
  console.log(`Video API server listening on http://localhost:${PORT}`)
})
