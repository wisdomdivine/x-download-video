import { IconAlertCircle, IconCheck } from '@tabler/icons-react'
import { MotionReveal } from '../ui/MotionReveal'

export interface FeedbackBannerProps {
  tone: 'error' | 'info'
  message: string
}

export function FeedbackBanner({ tone, message }: FeedbackBannerProps) {
  const isError = tone === 'error'

  return (
    <MotionReveal>
      <div
        role={isError ? 'alert' : 'status'}
        className={`flex items-center gap-3 rounded-xl px-5 py-4 text-sm font-normal ${
          isError
            ? 'bg-[#FDECEC] text-[#9E2A2B]'
            : 'bg-[#F3F3F1] text-[#111111]'
        }`}
      >
        {isError ? (
          <IconAlertCircle size={18} stroke={1.5} className="shrink-0" />
        ) : (
          <IconCheck size={18} stroke={1.5} className="shrink-0" />
        )}
        <span>{message}</span>
      </div>
    </MotionReveal>
  )
}
