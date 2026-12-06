import type { VideoMetadata } from '../types/video'

export async function fetchVideoInfo(url: string): Promise<VideoMetadata> {
  const response = await fetch(
    `/api/info?url=${encodeURIComponent(url.trim())}`
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : 'Could not load this video right now. Please check the link and try again.'
    throw new Error(message)
  }

  return data as VideoMetadata
}

export function buildDownloadUrl(
  sourceUrl: string,
  formatId: string,
  title: string
): string {
  const params = new URLSearchParams({
    url: sourceUrl,
    format: formatId,
    title,
  })
  return `/api/download?${params.toString()}`
}
