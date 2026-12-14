import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { EMPTY_EXPENSE, EXPENSE_CATEGORIES } from '../../utils/financeUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Halaman penuh tambah/ubah pengeluaran (menggantikan modal).
export default function ExpenseFormPage() {
  const { id } = useParams()
  const { expenses, saveExpense } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useRecordDraft(expenses, id, EMPTY_EXPENSE)
  const [saveError, setSaveError] = useState('')

  usePageTitle(editing ? 'Ubah pengeluaran' : 'Tambah pengeluaran')

  const backTo = dashboardPath(D.finance)

  async function handleSubmit(event) {
    event.preventDefault()
    const label = draft.label.trim()
    if (!label) return
    try {
      await saveExpense({
        ...draft,
        id: editing ? id : `exp-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        label,
        amount: Number(draft.amount) || 0,
        note: draft.note.trim(),
      })
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Pengeluaran gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Pemasukan & pengeluaran"
      title={editing ? 'Ubah pengeluaran' : 'Tambah pengeluaran'}
      subtitle="Catat biaya operasional, gaji, atau perlengkapan agar laba terlihat."
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan pengeluaran'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field id="exp-label" label="Nama pengeluaran" full>
          <input
            id="exp-label"
            name="label"
            value={draft.label ?? ''}
            onChange={(event) => update({ label: event.target.value })}
            placeholder="Contoh: beli kertas foto"
            required
          />
        </Field>
        <Field id="exp-category" label="Kategori">
          <select
            id="exp-category"
            name="category"
            value={draft.category ?? ''}
            onChange={(event) => update({ category: event.target.value })}
          >
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <Field id="exp-amount" label="Jumlah (Rp)">
          <input
            id="exp-amount"
            name="amount"
            type="number"
            min="0"
            value={draft.amount ?? ''}
            onChange={(event) => update({ amount: event.target.value })}
            required
          />
        </Field>
        <Field id="exp-date" label="Tanggal">
          <input
            id="exp-date"
            name="date"
            type="date"
            value={draft.date ?? ''}
            onChange={(event) => update({ date: event.target.value })}
            required
          />
        </Field>
        <Field id="exp-note" label="Catatan" full>
          <textarea
            id="exp-note"
            name="note"
            rows="3"
            value={draft.note ?? ''}
            onChange={(event) => update({ note: event.target.value })}
          />
        </Field>
      </FieldGrid>
    </FormPage>
  )
}
