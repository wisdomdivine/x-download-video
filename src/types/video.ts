export type PlatformId =
  | 'twitter'
  | 'instagram'
  | 'reddit'
  | 'youtube'
  | 'tiktok'

export interface PlatformInfo {
  id: PlatformId
  name: string
  domains: string[]
  sampleUrl: string
}

export interface VideoFormat {
  id: string
  label: string
  detail: string
  ext: string
  size?: string
  hasAudio: boolean
  hasVideo: boolean
}

export interface VideoMetadata {
  id: string
  title: string
  author: string
  duration: string
  thumbnail: string
  platform: PlatformId
  sourceUrl: string
  formats: VideoFormat[]
}
