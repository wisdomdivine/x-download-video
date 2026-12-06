import { IconDownload, IconMusic, IconVideo } from '@tabler/icons-react'
import type { VideoFormat } from '../../types/video'
import { Button } from '../ui/Button'

export interface FormatOptionRowProps {
  format: VideoFormat
  isDownloading: boolean
  onDownload: (format: VideoFormat) => void
}

export function FormatOptionRow({
  format,
  isDownloading,
  onDownload,
}: FormatOptionRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#FAFAFA] px-5 py-4 transition-colors duration-200 hover:bg-[#F3F3F1]">
      <div className="flex items-center gap-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#555555]">
          {format.hasVideo ? (
            <IconVideo size={18} stroke={1.5} />
          ) : (
            <IconMusic size={18} stroke={1.5} />
          )}
        </span>
        <div className="space-y-0.5">
          <p className="text-base font-normal text-[#111111]">
            {format.label}
          </p>
          <p className="text-sm font-normal text-[#6B6B6B]">
            {format.detail}
            {format.size ? `  ${format.size}` : ''}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={isDownloading}
        onClick={() => onDownload(format)}
      >
        <IconDownload size={16} stroke={1.5} />
        <span>Download</span>
      </Button>
    </div>
  )
}
