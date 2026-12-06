export function Header() {
  return (
    <header className="w-full py-5 sm:py-8">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="flex items-center gap-2.5 text-xl sm:text-2xl font-medium tracking-tight text-[#111111] cursor-pointer"
        >
          <img
            src="/brand/logo-black.svg"
            alt="saveclip logo"
            className="h-7 w-7"
          />
          <span>saveclip</span>
        </a>

        <nav className="flex items-center gap-5 text-sm font-normal text-[#6B6B6B] sm:gap-8">
          <a
            href="#supported"
            className="transition-colors hover:text-[#111111] cursor-pointer"
          >
            Platforms
          </a>
          <a
            href="#how"
            className="transition-colors hover:text-[#111111] cursor-pointer"
          >
            How it works
          </a>
        </nav>
      </div>
    </header>
  )
}
