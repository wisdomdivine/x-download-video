import type { PlatformId, PlatformInfo } from '../types/video'

export const PLATFORMS: PlatformInfo[] = [
  {
    id: 'twitter',
    name: 'Twitter',
    domains: ['twitter.com', 'x.com', 't.co'],
    sampleUrl: 'https://x.com/NASA/status/1800000000000000000',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    domains: ['instagram.com', 'instagr.am'],
    sampleUrl: 'https://www.instagram.com/reel/C0000000000/',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    domains: ['reddit.com', 'redd.it', 'v.redd.it'],
    sampleUrl: 'https://www.reddit.com/r/videos/comments/example/',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    domains: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
    sampleUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    sampleUrl: 'https://www.tiktok.com/@user/video/7000000000000000000',
  },
]

export function detectPlatform(rawUrl: string): PlatformId | null {
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  try {
    const normalized = trimmed.startsWith('http')
      ? trimmed
      : `https://${trimmed}`
    const parsed = new URL(normalized)
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')

    for (const platform of PLATFORMS) {
      if (
        platform.domains.some(
          (domain) => host === domain || host.endsWith(`.${domain}`)
        )
      ) {
        return platform.id
      }
    }
    return null
  } catch {
    return null
  }
}

export function normalizeVideoUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  return trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`
}

export function getPlatformName(id: PlatformId): string {
  const found = PLATFORMS.find((p) => p.id === id)
  return found ? found.name : 'Video'
}
