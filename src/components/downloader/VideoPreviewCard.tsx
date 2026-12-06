import { IconClock, IconUser } from '@tabler/icons-react'
import type { VideoFormat, VideoMetadata } from '../../types/video'
import { getPlatformName } from '../../utils/platform'
import { MotionReveal } from '../ui/MotionReveal'
import { Surface } from '../ui/Surface'
import { FormatOptionRow } from './FormatOptionRow'
import { PlatformIcon } from './PlatformIcon'

export interface VideoPreviewCardProps {
  video: VideoMetadata
  downloadingFormatId: string | null
  onDownload: (format: VideoFormat) => void
}

export function VideoPreviewCard({
  video,
  downloadingFormatId,
  onDownload,
}: VideoPreviewCardProps) {
  return (
    <MotionReveal>
      <Surface tone="white" className="p-5 sm:p-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          {video.thumbnail ? (
            <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-[#F3F3F1] sm:w-56 md:w-64">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full shrink-0 items-center justify-center rounded-xl bg-[#F3F3F1] text-[#6B6B6B] sm:w-56 md:w-64">
              <PlatformIcon platform={video.platform} size={32} stroke={1.3} />
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-normal text-[#6B6B6B]">
                <PlatformIcon platform={video.platform} size={16} stroke={1.5} />
                <span>{getPlatformName(video.platform)}</span>
              </div>

              <h2 className="break-words text-lg font-normal leading-snug text-[#111111] sm:text-xl">
                {video.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-normal text-[#6B6B6B] sm:gap-6">
              {video.author ? (
                <span className="flex items-center gap-2">
                  <IconUser size={16} stroke={1.5} />
                  <span>{video.author}</span>
                </span>
              ) : null}

              {video.duration ? (
                <span className="flex items-center gap-2">
                  <IconClock size={16} stroke={1.5} />
                  <span>{video.duration}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-normal text-[#6B6B6B]">
            Choose a format to save
          </p>
          <div className="space-y-2.5">
            {video.formats.map((format) => (
              <FormatOptionRow
                key={format.id}
                format={format}
                isDownloading={downloadingFormatId === format.id}
                onDownload={onDownload}
              />
            ))}
          </div>
        </div>
      </Surface>
    </MotionReveal>
  )
}
