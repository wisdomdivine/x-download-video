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
    <div className="flex flex-col gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5 transition-colors duration-200 hover:bg-[#F3F3F1] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#555555]">
          {format.hasVideo ? (
            <IconVideo size={18} stroke={1.5} />
          ) : (
            <IconMusic size={18} stroke={1.5} />
          )}
        </span>
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-base font-normal text-[#111111]">
            {format.label}
          </p>
          <p className="truncate text-sm font-normal text-[#6B6B6B]">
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
        className="w-full sm:w-auto sm:shrink-0"
      >
        <IconDownload size={16} stroke={1.5} />
        <span>Download</span>
      </Button>
    </div>
  )
}
