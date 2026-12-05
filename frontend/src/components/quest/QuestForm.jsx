// QuestForm: the fields of a quest, shared by "Post a Quest" and "Edit quest".
// The parent owns the values; this draws them and shows the size's reward range and energy cost.
import TextField from '../account/TextField.jsx'
import { peso, titleCase } from '../../utils/format.js'

const BOX = 'rounded-xl border border-[#c8b48a] bg-white px-3 py-2 font-normal text-[#1f2a24] outline-none focus:border-[#1f3a30]'

function QuestForm({ form, onChange, categories, sizes, lockSize }) {
  function setField(name) {
    return (value) => onChange({ ...form, [name]: value })
  }

  const size = sizes.find((s) => s.size === form.size)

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

      <div className="grid gap-4 sm:grid-cols-2">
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

        <label className="flex flex-col gap-1 text-sm font-semibold text-[#1f3a30]">
          Size
          <select
            value={form.size}
            onChange={(e) => onChange({ ...form, size: e.target.value })}
            disabled={lockSize}
            required
            className={BOX + ' disabled:opacity-60'}
          >
            {sizes.map((option) => (
              <option key={option.size} value={option.size}>
                {titleCase(option.size)}: {option.typicalEffort}
              </option>
            ))}
          </select>
          {lockSize && <span className="text-xs font-normal text-[#7f8b6a]">The size can’t change after posting.</span>}
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Reward (₱)"
          type="number"
          step="1"
          min={size ? size.minReward : undefined}
          max={size ? size.maxReward : undefined}
          value={form.reward}
          onChange={setField('reward')}
          hint={size ? 'A ' + size.size.toLowerCase() + ' quest pays ' + peso(size.minReward) + ' to ' + peso(size.maxReward) : ''}
          required
        />
        <TextField label="Where" value={form.location} onChange={setField('location')} placeholder="Library, CCS Building, Online..." maxLength={100} />
      </div>

      <TextField label="Deadline" type="datetime-local" value={form.deadline} onChange={setField('deadline')} required />

      {size && (
        <p className="rounded-xl bg-[#efe6d6] p-3 text-sm text-[#1f3a30]">
          Posting a {size.size.toLowerCase()} quest costs <strong>{size.energyToPost} ⚡ energy</strong>. An admin
          checks it before it goes on the Quest Board; if they reject it, you get the energy back.
        </p>
      )}
    </div>
  )
}

export default QuestForm
