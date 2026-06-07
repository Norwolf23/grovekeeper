export default function Home() {
  return (
    <main className="bg-forest-bg flex min-h-screen flex-col items-center justify-center px-6 py-24">
      <div className="flex w-full max-w-xl flex-col items-center gap-16 text-center">
        <header className="flex flex-col gap-4">
          <h1 className="font-display text-forest-text text-5xl tracking-tight md:text-6xl">
            [Your Name]
          </h1>
          <p className="font-body text-forest-muted text-lg md:text-xl">
            [One-line bio placeholder]
          </p>
        </header>

        <nav className="flex flex-col items-center gap-3">
          <p className="font-body text-forest-muted text-sm uppercase tracking-widest">
            Links:
          </p>
          <ul className="flex flex-col items-center gap-2">
            <li>
              <a
                href="#"
                className="font-body text-forest-green text-lg hover:underline"
              >
                → GitHub
              </a>
            </li>
            <li>
              <a
                href="#"
                className="font-body text-forest-green text-lg hover:underline"
              >
                → Grovekeeper
              </a>
            </li>
            <li>
              <a
                href="mailto:you@example.com"
                className="font-body text-forest-green text-lg hover:underline"
              >
                → Email
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <footer className="mt-24">
        <p className="font-body text-forest-muted text-xs">
          Built with a personal framework.
        </p>
      </footer>
    </main>
  )
}
