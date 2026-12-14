import { useEffect, useState } from 'react'

// Draft form untuk halaman tambah/ubah. Saat `id` kosong, mulai dari salinan
// `empty`; saat ada `id`, gabungkan record dari store begitu data tersedia.
// `empty` harus berupa konstanta tingkat modul agar efek tidak berulang.
export function useRecordDraft(records, id, empty) {
  const [draft, setDraft] = useState(null)

  useEffect(() => {
    setDraft((prev) => {
      if (!id) return prev ?? { ...empty }
      if (prev && prev.id === id) return prev
      const found = records.find((item) => item.id === id)
      return found ? { ...empty, ...found } : { ...empty }
    })
  }, [id, records, empty])

  return [draft, setDraft]
}

export default useRecordDraft
