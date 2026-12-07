import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Footer } from './components/downloader/Footer'
import { FeedbackBanner } from './components/downloader/FeedbackBanner'
import { Header } from './components/downloader/Header'
import { HowItWorks } from './components/downloader/HowItWorks'
import { PlatformSelector } from './components/downloader/PlatformSelector'
import { UrlInputBar } from './components/downloader/UrlInputBar'
import { VideoPreviewCard } from './components/downloader/VideoPreviewCard'
import { MotionReveal } from './components/ui/MotionReveal'
import { buildDownloadUrl, fetchVideoInfo } from './services/videoApi'
import type { PlatformId, VideoFormat, VideoMetadata } from './types/video'
import {
  PLATFORMS,
  detectPlatform,
  normalizeVideoUrl,
} from './utils/platform'

export function App() {
  const [url, setUrl] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | null>(
    null
  )
  const [video, setVideo] = useState<VideoMetadata | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [downloadingFormatId, setDownloadingFormatId] = useState<string | null>(
    null
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const platformParam = params.get('platform') as PlatformId | null
    const urlParam = params.get('url')

    if (urlParam) {
      setUrl(urlParam)
      const detected = detectPlatform(urlParam)
      if (detected) {
        setSelectedPlatform(detected)
      }
      return
    }

    if (
      platformParam &&
      PLATFORMS.some((platform) => platform.id === platformParam)
    ) {
      setSelectedPlatform(platformParam)
    }
  }, [])

  const detectedPlatform = useMemo(
    () => detectPlatform(url) ?? selectedPlatform,
    [url, selectedPlatform]
  )

  function handleUrlChange(nextUrl: string) {
    setUrl(nextUrl)
    setErrorMessage(null)
    setNoticeMessage(null)
    const detected = detectPlatform(nextUrl)
    if (detected) {
      setSelectedPlatform(detected)
    }
  }

  function handleSelectPlatform(platformId: PlatformId) {
    setSelectedPlatform(platformId)
    setErrorMessage(null)
    setNoticeMessage(null)
    if (!url.trim()) {
      const match = PLATFORMS.find((item) => item.id === platformId)
      if (match) {
        setUrl(match.sampleUrl)
      }
    }
  }

  async function handlePaste() {
    setErrorMessage(null)
    setNoticeMessage(null)
    try {
      const text = await navigator.clipboard.readText()
      if (!text.trim()) {
        setNoticeMessage('Your clipboard is empty.')
        return
      }
      handleUrlChange(text.trim())
    } catch {
      setNoticeMessage(
        'Clipboard access was blocked. Please paste your link directly into the box.'
      )
    }
  }

  function handleClear() {
    setUrl('')
    setVideo(null)
    setErrorMessage(null)
    setNoticeMessage(null)
    setSelectedPlatform(null)
  }

  async function handleSubmit() {
    const cleanUrl = normalizeVideoUrl(url)
    if (!cleanUrl) {
      setErrorMessage('Please paste a video link first.')
      return
    }

    const platform = detectPlatform(cleanUrl)
    if (!platform) {
      setErrorMessage(
        'Please enter a valid link from Twitter, Instagram, Reddit, YouTube, or TikTok.'
      )
      return
    }

    setIsLoading(true)
    setErrorMessage(null)
    setNoticeMessage(null)
    setVideo(null)

    try {
      const result = await fetchVideoInfo(cleanUrl)
      setVideo(result)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not load this video right now. Please try again.'
      setErrorMessage(message)
    } finally {
      setIsLoading(false)
    }
  }

  function handleDownload(format: VideoFormat) {
    if (!video) return
    setDownloadingFormatId(format.id)
    setNoticeMessage(`Starting download for ${format.label}`)

    const downloadUrl = buildDownloadUrl(video.sourceUrl, format.id, video.title)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = ''
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => {
      setDownloadingFormatId(null)
    }, 1200)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#111111]">
      <Header />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-14 px-4 py-8 sm:gap-20 sm:px-6 sm:py-16 md:py-20">
        <section id="supported" className="space-y-7 sm:space-y-10">
          <MotionReveal className="space-y-4 text-center sm:space-y-5">
            <h1 className="text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl md:text-5xl">
              Save videos from anywhere
            </h1>
            <p className="mx-auto max-w-xl text-sm font-normal leading-relaxed text-[#6B6B6B] sm:text-base md:text-lg">
              Paste a link from Twitter, Instagram, Reddit, YouTube, or TikTok
              to download it in seconds.
            </p>
          </MotionReveal>

          <MotionReveal delay={0.06}>
            <PlatformSelector
              activePlatform={detectedPlatform}
              onSelectPlatform={handleSelectPlatform}
            />
          </MotionReveal>

          <MotionReveal delay={0.12}>
            <UrlInputBar
              url={url}
              detectedPlatform={detectedPlatform}
              isLoading={isLoading}
              onChange={handleUrlChange}
              onPaste={handlePaste}
              onClear={handleClear}
              onSubmit={handleSubmit}
            />
          </MotionReveal>

          <AnimatePresence mode="wait">
            {errorMessage ? (
              <FeedbackBanner
                key="error"
                tone="error"
                message={errorMessage}
              />
            ) : null}

            {!errorMessage && noticeMessage ? (
              <FeedbackBanner
                key="notice"
                tone="info"
                message={noticeMessage}
              />
            ) : null}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {video ? (
              <VideoPreviewCard
                key={video.id}
                video={video}
                downloadingFormatId={downloadingFormatId}
                onDownload={handleDownload}
              />
            ) : null}
          </AnimatePresence>
        </section>

        <div id="how">
          <HowItWorks />
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App
