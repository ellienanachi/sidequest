// DemoAccounts: one-click logins for the sample accounts, so a tester can try every role.
// Only in development (npm run dev): the sample accounts only exist with the dev sample data.
const DEMO_PASSWORD = 'sidequest123'

const ACCOUNTS = [
  { email: 'juan.delacruz@cit.edu', name: 'Juan Dela Cruz', role: 'Student: has quests, chats and reviews' },
  { email: 'mary.mendoza@cit.edu', name: 'Mary Mendoza', role: 'Student: quest giver' },
  { email: 'carlo.dizon@cit.edu', name: 'Carlo Dizon', role: 'Student: adventurer on Juan’s quest' },
  { email: 'bea.cruz@cit.edu', name: 'Bea Cruz', role: 'Student: has a quest waiting for approval' },
  { email: 'admin@cit.edu', name: 'SideQuest Admin', role: 'Admin: approvals, reports, users, IDs' },
]

function DemoAccounts({ onPick, busy }) {
  if (!import.meta.env.DEV) return null

  return (
    <section className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-5">
      <h2 className="font-display text-lg font-black text-[#1f3a30]">SAMPLE ACCOUNTS</h2>
      <p className="mb-3 text-sm text-[#6d7660]">
        Test data only. They all use the password <code className="font-semibold">{DEMO_PASSWORD}</code>.
        Nico Santos (nico.santos@cit.edu) can’t log in yet: his student ID is waiting in the admin’s Student IDs page.
      </p>
      <ul className="flex flex-col gap-2">
        {ACCOUNTS.map((account) => (
          <li key={account.email}>
            <button
              type="button"
              disabled={busy}
              onClick={() => onPick(account.email, DEMO_PASSWORD)}
              className="w-full rounded-xl bg-[#efe6d6] px-4 py-2 text-left hover:bg-[#e4d7bf] disabled:opacity-60"
            >
              <span className="block font-semibold text-[#1f3a30]">{account.name}</span>
              <span className="block text-xs text-[#6d7660]">{account.role}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default DemoAccounts
