import type { ReactNode } from 'react'

type SurfaceTone = 'white' | 'subtle' | 'canvas'

export interface SurfaceProps {
  tone?: SurfaceTone
  className?: string
  children: ReactNode
}

const TONE_CLASSES: Record<SurfaceTone, string> = {
  white: 'bg-[#FFFFFF]',
  subtle: 'bg-[#F3F3F1]',
  canvas: 'bg-[#FAFAFA]',
}

export function Surface({
  tone = 'white',
  className = '',
  children,
}: SurfaceProps) {
  return (
    <div className={`rounded-2xl ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </div>
  )
}
