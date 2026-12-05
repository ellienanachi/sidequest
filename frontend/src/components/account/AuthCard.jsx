// AuthCard: the cream card the login and sign-up forms sit in, with the big title.
function AuthCard({ title, subtitle, children }) {
  return (
    <main className="mx-auto flex max-w-[480px] flex-col gap-6 px-4 py-10">
      <div>
        <h1 className="font-display text-5xl leading-none font-black text-[#1f3a30]">{title}</h1>
        <p className="mt-2 text-[#6d7660]">{subtitle}</p>
      </div>
      <div className="rounded-2xl bg-[#fbf8f2] p-6">{children}</div>
    </main>
  )
}

export default AuthCard
