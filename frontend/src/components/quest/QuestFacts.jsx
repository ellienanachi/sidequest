// QuestFacts: the reward, payout and the small facts (size, category, place, deadline).
import { peso, titleCase, dateTime } from '../../utils/format.js'

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  )
}

function QuestFacts({ quest }) {
  return (
    <div className="rounded-2xl bg-[#1f3a30] p-6 text-[#f4efe6]">
      <p className="text-xs font-bold tracking-wide text-[#c8b48a] uppercase">Reward</p>
      <p className="font-display text-5xl font-black">{peso(quest.reward)}</p>
      <p className="mt-1 text-sm opacity-80">
        The adventurer gets {peso(quest.adventurerPayout)} after the 10% guild fee.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm [&_dt]:text-[#c8b48a]">
        <Fact label="Size">{titleCase(quest.size)}</Fact>
        <Fact label="Category">{quest.categoryName}</Fact>
        <Fact label="Where">{quest.location || 'Anywhere'}</Fact>
        <Fact label="Due">{dateTime(quest.deadline)}</Fact>
        <Fact label="Energy to accept">{quest.energyToAccept} ⚡</Fact>
        <Fact label="Pay with">{quest.paymentMethods.map((m) => m.replace('_', ' ')).join(', ')}</Fact>
      </dl>
    </div>
  )
}

export default QuestFacts
