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
      className={`flex items-center gap-3 rounded-2xl bg-[#FFFFFF] px-5 py-3 transition-colors duration-200 focus-within:bg-[#F5F5F3] ${containerClassName}`}
    >
      {leadingIcon ? (
        <span className="flex shrink-0 items-center text-[#6B6B6B]">
          {leadingIcon}
        </span>
      ) : null}
      <input
        className={`w-full bg-transparent text-base font-normal text-[#111111] placeholder:text-[#9A9A9A] focus:outline-none ${className}`}
        {...props}
      />
      {trailingSlot ? (
        <span className="flex shrink-0 items-center gap-2">{trailingSlot}</span>
      ) : null}
    </div>
  )
}
