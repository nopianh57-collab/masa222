import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import DetailPage from '../../components/DetailPage.jsx'
import { normalizeWaNumber } from '../../data/leads.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardFormPath, dashboardPath } from '../../routes/paths.js'
import { supabase } from '../../lib/supabaseClient.js'

// Halaman penuh detail lead (menggantikan modal detail).
export default function LeadDetailPage() {
  const { id } = useParams()
  const [lead, setLead] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    setLoaded(false)
    setLoadError('')
    supabase.from('leads').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (!active) return
      setLead(data ?? null)
      if (error) setLoadError(error.message || 'Lead gagal dimuat.')
      setLoaded(true)
    })
    return () => { active = false }
  }, [id])

  usePageTitle(lead ? `Lead ${lead.name}` : 'Detail lead')

  const backTo = dashboardPath(D.leads)
  const backLabel = 'Kembali ke leads'

  if (!lead) {
    return (
      <DetailPage
        eyebrow="Detail lead"
        title={!loaded ? 'Memuat lead...' : loadError ? 'Lead gagal dimuat' : 'Lead tidak ditemukan'}
        subtitle={loadError || undefined}
        backTo={backTo}
        backLabel={backLabel}
      />
    )
  }

  const phone = normalizeWaNumber(lead.whatsapp)

  const sections = [
    {
      title: 'Kontak',
      items: [
        { label: 'Nama', value: lead.name },
        { label: 'WhatsApp', value: lead.whatsapp },
        {
          label: 'Tanggal masuk',
          value: lead.created_at ? lead.created_at.slice(0, 10) : '—',
        },
      ],
    },
    {
      title: 'Acara',
      items: [
        { label: 'Kategori', value: lead.event_category },
        { label: 'Lokasi', value: lead.event_location },
        { label: 'Tanggal acara', value: lead.event_date },
        { label: 'Sumber', value: lead.source },
      ],
    },
    {
      title: 'Tindak lanjut',
      items: [
        { label: 'Status', value: lead.status },
        { label: 'Catatan', value: lead.notes },
        { label: 'Catatan admin', value: lead.admin_notes },
      ],
    },
  ]

  return (
    <DetailPage
      eyebrow="Detail lead"
      title={lead.name}
      subtitle={lead.event_category}
      backTo={backTo}
      backLabel={backLabel}
      sections={sections}
      links={[{ label: 'Ubah lead', to: dashboardFormPath(D.leads, lead.id) }]}
      actions={
        phone
          ? [
              {
                label: 'Chat WhatsApp',
                onClick: () =>
                  window.open(
                    `https://wa.me/${phone}?text=${encodeURIComponent(`Halo ${lead.name}, terima kasih sudah menghubungi Masa Poto.`)}`,
                    '_blank',
                    'noreferrer',
                  ),
              },
            ]
          : []
      }
    />
  )
}
