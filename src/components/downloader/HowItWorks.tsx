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
    <section className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-medium text-[#111111]">How it works</h2>
        <p className="text-base font-normal text-[#6B6B6B]">
          Three simple steps to keep any video offline
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map(({ title, description, Icon }) => (
          <Surface key={title} tone="white" className="p-8 space-y-4">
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
