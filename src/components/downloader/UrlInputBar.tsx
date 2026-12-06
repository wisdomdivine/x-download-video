import type { FormEvent } from 'react'
import {
  IconArrowRight,
  IconClipboard,
  IconLoader2,
  IconX,
} from '@tabler/icons-react'
import type { PlatformId } from '../../types/video'
import { Button } from '../ui/Button'
import { TextInput } from '../ui/TextInput'
import { PlatformIcon } from './PlatformIcon'

export interface UrlInputBarProps {
  url: string
  detectedPlatform: PlatformId | null
  isLoading: boolean
  onChange: (value: string) => void
  onPaste: () => void
  onClear: () => void
  onSubmit: () => void
}

export function UrlInputBar({
  url,
  detectedPlatform,
  isLoading,
  onChange,
  onPaste,
  onClear,
  onSubmit,
}: UrlInputBarProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <TextInput
          type="url"
          value={url}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Paste your video link here"
          aria-label="Video link"
          containerClassName="flex-1 py-3.5"
          leadingIcon={
            <PlatformIcon
              platform={detectedPlatform}
              size={20}
              stroke={1.5}
              className={
                detectedPlatform ? 'text-[#111111]' : 'text-[#9A9A9A]'
              }
            />
          }
          trailingSlot={
            url.length > 0 ? (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear link"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] transition-colors hover:bg-[#F3F3F1] hover:text-[#111111] cursor-pointer focus:outline-none"
              >
                <IconX size={16} stroke={1.5} />
              </button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onPaste}
              >
                <IconClipboard size={15} stroke={1.5} />
                <span>Paste</span>
              </Button>
            )
          }
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isLoading || !url.trim()}
          className="w-full sm:w-auto sm:shrink-0"
        >
          {isLoading ? (
            <>
              <IconLoader2 size={18} stroke={1.5} className="animate-spin" />
              <span>Finding video</span>
            </>
          ) : (
            <>
              <span>Get video</span>
              <IconArrowRight size={18} stroke={1.5} />
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
