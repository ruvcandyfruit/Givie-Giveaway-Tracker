
type PlaceholderPageProps = {
  title: string
  description: string
}

function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <section>
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-pink-400">
          Welcome to Givie ♡
        </p>

        <h2 className="text-3xl font-bold text-[#51485f]">
          {title}
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          {description}
        </p>
      </div>

      <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-pink-200 bg-white p-8 text-center">
        <span className="mb-4 text-5xl">🎀</span>

        <h3 className="text-lg font-semibold text-pink-500">
          Coming together, little by little!
        </h3>

        <p className="mt-2 max-w-sm text-sm text-gray-400">
          This space is waiting for your lovely giveaways.
        </p>
      </div>
    </section>
  )
}

export default PlaceholderPage
