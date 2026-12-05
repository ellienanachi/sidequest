// Guild Pass page (Objective 4): ₱49 a month for no ads and a bigger energy meter.
// POST /api/guild-pass through the simulated payment gateway.
import { useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { postJson } from '../utils/api.js'
import { shortDate } from '../utils/format.js'
import PayForm from '../components/transactions/PayForm.jsx'

const PRICE = 49

function GuildPass({ me, onMeChange }) {
  const [notice, setNotice] = useState('')

  async function handlePay(method) {
    const updated = await postJson('/guild-pass', { userId: CURRENT_USER_ID, method })
    onMeChange(updated)
    setNotice('Welcome to the Guild Pass! It’s active until ' + shortDate(updated.tierExpiresAt || new Date()) + '.')
  }

  const hasPass = me && me.guildPassActive

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-5 p-4 md:p-10">
      <div>
        <h1 className="font-display text-4xl font-black text-[#1f3a30]">GUILD PASS</h1>
        <p className="mt-1 text-[#6d7660]">Support SideQuest/s and quest more.</p>
      </div>

      <section className="rounded-2xl bg-[#1f3a30] p-6 text-[#f4efe6]">
        <p className="font-display text-5xl font-black">
          ₱{PRICE}
          <span className="text-lg opacity-70"> / month</span>
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          <li>⚡ Energy cap 20 instead of 10</li>
          <li>🚫 No ads on the Quest Board</li>
          <li>🤝 Same 10% guild fee as everyone: rewards stay fair</li>
        </ul>
      </section>

      {hasPass && !notice && (
        <p className="rounded-2xl bg-[#efe6d6] p-4">You already have the Guild Pass. Paying again adds 30 more days.</p>
      )}
      {notice && <p className="rounded-2xl bg-[#c8b48a] p-4 font-semibold text-[#1f3a30]">{notice}</p>}

      {me && me.status === 'ACTIVE' && (
        <PayForm key={notice} amount={PRICE} buttonLabel={hasPass ? 'Add 30 days' : 'Get Guild Pass'} onPay={handlePay} />
      )}
      {me && me.status !== 'ACTIVE' && (
        <p className="text-sm text-[#b83f45]">Only verified, active accounts can buy the Guild Pass.</p>
      )}
    </main>
  )
}

export default GuildPass
