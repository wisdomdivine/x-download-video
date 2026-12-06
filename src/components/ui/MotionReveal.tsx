import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

export interface MotionRevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

export function MotionReveal({
  children,
  delay = 0,
  className = '',
}: MotionRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.32, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
