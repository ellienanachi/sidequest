// QuestForm: the fields of a quest, shared by "Post a Quest" and "Edit quest".
// The parent owns the values; this draws them and shows the size the reward gives and its energy cost.
import TextField from '../account/TextField.jsx'
import { peso } from '../../utils/format.js'
import { SIZES, sizeForReward } from '../../utils/lookups.js'

const BOX = 'rounded-xl border border-[#c8b48a] bg-white px-3 py-2 font-normal text-[#1f2a24] outline-none focus:border-[#1f3a30]'

function QuestForm({ form, onChange, categories, isEdit }) {
  function setField(name) {
    return (value) => onChange({ ...form, [name]: value })
  }

  const size = sizeForReward(form.reward)

  return (
    <div className="flex flex-col gap-4">
      <TextField label="Title" value={form.title} onChange={setField('title')} placeholder="Printing help needed!" maxLength={150} required />

      <label className="flex flex-col gap-1 text-sm font-semibold text-[#1f3a30]">
        What do you need?
        <textarea
          value={form.description}
          onChange={(e) => onChange({ ...form, description: e.target.value })}
          rows={4}
          maxLength={2000}
          required
          placeholder="Say what to do, where, and anything the adventurer should bring."
          className={BOX}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold text-[#1f3a30]">
        Category
        <select value={form.categoryId} onChange={(e) => onChange({ ...form, categoryId: e.target.value })} required className={BOX}>
          <option value="">Pick one</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Reward (₱)"
          type="number"
          step="1"
          min={30}
          value={form.reward}
          onChange={setField('reward')}
          hint={SIZES.map((s) => s.size.charAt(0) + s.size.slice(1).toLowerCase() + ' ' + peso(s.minReward) + (s.maxReward ? '–' + peso(s.maxReward) : '+')).join(' · ')}
          required
        />
        <TextField label="Where" value={form.location} onChange={setField('location')} placeholder="Library, CCS Building, Online..." maxLength={100} />
      </div>

      <TextField label="Deadline" type="datetime-local" value={form.deadline} onChange={setField('deadline')} required />

      {size && !isEdit && (
        <p className="rounded-xl bg-[#efe6d6] p-3 text-sm text-[#1f3a30]">
          That makes it a <strong>{size.size.toLowerCase()}</strong> quest, which costs{' '}
          <strong>{size.energy} ⚡ energy</strong> to post. An admin checks it before it goes on the Quest Board; if
          they reject it, you get the energy back.
        </p>
      )}
      {size && isEdit && (
        <p className="rounded-xl bg-[#efe6d6] p-3 text-sm text-[#1f3a30]">
          With this reward it’s a <strong>{size.size.toLowerCase()}</strong> quest.
        </p>
      )}
    </div>
  )
}

export default QuestForm
