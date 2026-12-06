import type { InputHTMLAttributes, ReactNode } from 'react'

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode
  trailingSlot?: ReactNode
  containerClassName?: string
}

export function TextInput({
  leadingIcon,
  trailingSlot,
  containerClassName = '',
  className = '',
  ...props
}: TextInputProps) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl bg-[#FFFFFF] px-4 py-2.5 transition-colors duration-200 focus-within:bg-[#F5F5F3] sm:gap-3 sm:px-5 sm:py-3 ${containerClassName}`}
    >
      {leadingIcon ? (
        <span className="flex shrink-0 items-center text-[#6B6B6B]">
          {leadingIcon}
        </span>
      ) : null}
      <input
        className={`min-w-0 w-full bg-transparent text-sm font-normal text-[#111111] placeholder:text-[#9A9A9A] focus:outline-none sm:text-base ${className}`}
        {...props}
      />
      {trailingSlot ? (
        <span className="flex shrink-0 items-center gap-2">{trailingSlot}</span>
      ) : null}
    </div>
  )
}
