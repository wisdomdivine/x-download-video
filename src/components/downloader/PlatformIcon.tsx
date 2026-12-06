import {
  IconBrandInstagram,
  IconBrandReddit,
  IconBrandTiktok,
  IconBrandX,
  IconBrandYoutube,
  IconLink,
} from '@tabler/icons-react'
import type { PlatformId } from '../../types/video'

export interface PlatformIconProps {
  platform: PlatformId | null
  size?: number
  stroke?: number
  className?: string
}

export function PlatformIcon({
  platform,
  size = 20,
  stroke = 1.5,
  className = '',
}: PlatformIconProps) {
  switch (platform) {
    case 'twitter':
      return <IconBrandX size={size} stroke={stroke} className={className} />
    case 'instagram':
      return (
        <IconBrandInstagram size={size} stroke={stroke} className={className} />
      )
    case 'reddit':
      return (
        <IconBrandReddit size={size} stroke={stroke} className={className} />
      )
    case 'youtube':
      return (
        <IconBrandYoutube size={size} stroke={stroke} className={className} />
      )
    case 'tiktok':
      return (
        <IconBrandTiktok size={size} stroke={stroke} className={className} />
      )
    default:
      return <IconLink size={size} stroke={stroke} className={className} />
  }
}
