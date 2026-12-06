export function Header() {
  return (
    <header className="w-full py-8">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6">
        <a
          href="/"
          className="text-2xl font-medium tracking-tight text-[#111111] cursor-pointer"
        >
          saveclip
        </a>

        <nav className="flex items-center gap-8 text-sm font-normal text-[#6B6B6B]">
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
