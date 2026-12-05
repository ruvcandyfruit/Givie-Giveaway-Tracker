type PlaceholderPageProps = {
  title: string
  description: string
}

function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      <header>
        <p className="text-xs font-medium text-givie-blue sm:text-sm">
          Welcome to Givie ♡
        </p>

        <h1 className="mt-1 text-2xl font-bold text-givie-navy sm:text-3xl">
          {title}
        </h1>

        <p className="mt-1 text-sm text-givie-muted">{description}</p>
      </header>

      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
        <span className="mb-4 text-5xl">🎀</span>

        <h2 className="text-lg font-semibold text-givie-navy">
          Coming together, little by little!
        </h2>

        <p className="mt-2 max-w-sm text-sm text-givie-muted">
          This space is waiting for your lovely giveaways.
        </p>
      </div>
    </div>
  )
}

export default PlaceholderPage