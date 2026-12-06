import {
  IconAdjustmentsHorizontal,
  IconDownload,
  IconLink,
} from '@tabler/icons-react'
import { Surface } from '../ui/Surface'

const STEPS = [
  {
    title: 'Copy any link',
    description:
      'Grab the video address from Twitter, Instagram, Reddit, YouTube, or TikTok.',
    Icon: IconLink,
  },
  {
    title: 'Pick your quality',
    description:
      'Choose high definition video or save just the audio track in seconds.',
    Icon: IconAdjustmentsHorizontal,
  },
  {
    title: 'Save to your device',
    description:
      'Download the file straight to your phone or computer with no extra steps.',
    Icon: IconDownload,
  },
]

export function HowItWorks() {
  return (
    <section className="space-y-6 sm:space-y-8">
      <div className="space-y-2 text-center">
        <h2 className="text-xl font-medium text-[#111111] sm:text-2xl">
          How it works
        </h2>
        <p className="text-sm font-normal text-[#6B6B6B] sm:text-base">
          Three simple steps to keep any video offline
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
        {STEPS.map(({ title, description, Icon }) => (
          <Surface key={title} tone="white" className="space-y-4 p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F3F1] text-[#111111]">
              <Icon size={20} stroke={1.5} />
            </span>
            <h3 className="text-lg font-normal text-[#111111]">{title}</h3>
            <p className="text-sm font-normal leading-relaxed text-[#6B6B6B]">
              {description}
            </p>
          </Surface>
        ))}
      </div>
    </section>
  )
}
