import { motion } from 'framer-motion'
import { PLATFORMS } from '../../utils/platform'
import type { PlatformId } from '../../types/video'
import { PlatformIcon } from './PlatformIcon'

export interface PlatformSelectorProps {
  activePlatform: PlatformId | null
  onSelectPlatform: (platformId: PlatformId) => void
}

export function PlatformSelector({
  activePlatform,
  onSelectPlatform,
}: PlatformSelectorProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {PLATFORMS.map((platform) => {
        const isActive = activePlatform === platform.id

        return (
          <motion.button
            key={platform.id}
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectPlatform(platform.id)}
            className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-normal transition-colors duration-200 cursor-pointer focus:outline-none ${
              isActive
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#555555] hover:bg-[#F3F3F1] hover:text-[#111111]'
            }`}
          >
            <PlatformIcon platform={platform.id} size={18} stroke={1.5} />
            <span>{platform.name}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
