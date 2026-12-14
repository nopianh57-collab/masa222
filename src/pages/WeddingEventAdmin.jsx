import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import WeddingEventList from '../components/wedding-events/WeddingEventList.jsx'
import { supabase } from '../lib/supabaseClient.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { dashboardFormPath, eventPath } from '../routes/paths.js'
import { copyText } from '../utils/clipboard.js'

export default function WeddingEventAdmin() {
  const navigate = useNavigate()
  const { confirm } = useFeedback()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  usePageTitle('Link Acara Pengantin')

  useEffect(() => {
    let active = true

    async function loadEvents() {
      const { data, error: loadError } = await supabase
        .from('wedding_event_pages')
        .select('*')
        .order('created_at', { ascending: false })

      if (!active) return
      if (loadError) setError('Data acara belum tersedia. Pastikan migration Link Acara sudah diterapkan.')
      else setEvents(data ?? [])
      setLoading(false)
    }

    loadEvents()
    return () => {
      active = false
    }
  }, [])

  async function handleCopyLink(eventPage) {
    const publicUrl = `${window.location.origin}${eventPath(eventPage.slug)}`
    try {
      const copied = await copyText(publicUrl)
      if (!copied) throw new Error('Link gagal disalin.')
      setCopiedId(eventPage.id)
      setFeedback('Link publik berhasil disalin.')
      setError('')
    } catch (copyError) {
      setError(copyError.message || 'Link gagal disalin.')
    }
  }

  async function handleDelete(eventPage) {
    const ok = await confirm({
      title: 'Hapus halaman acara?',
      description: `Halaman acara ${eventPage.groom_name} & ${eventPage.bride_name} akan dihapus permanen.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    setError('')
    setFeedback('')
    const { data, error: deleteError } = await supabase
      .from('wedding_event_pages')
      .delete()
      .eq('id', eventPage.id)
      .select('id')
      .maybeSingle()

    if (deleteError || !data) {
      setError(deleteError?.message || 'Halaman acara tidak ditemukan atau tidak dapat dihapus.')
      return
    }

    setEvents((current) => current.filter((item) => item.id !== eventPage.id))
    setFeedback('Halaman acara berhasil dihapus.')
  }

  return (
    <div className="page wedding-event-admin">
      <PageHead
        eyebrow="Kelola konten"
        title="Link Acara Pengantin"
        subtitle="Buat halaman publik berisi nama pasangan dan tautan foto atau video dari Google Drive."
        actions={
          <Link className="btn" to={dashboardFormPath('link-acara')}>
            Tambah link acara
          </Link>
        }
      />

      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      {feedback && (
        <p className="saved-flag" role="status">
          {feedback}
        </p>
      )}

      <WeddingEventList
        events={events}
        loading={loading}
        copiedId={copiedId}
        onCopyLink={handleCopyLink}
        onEdit={(eventPage) => navigate(dashboardFormPath('link-acara', eventPage.id))}
        onDelete={handleDelete}
      />
    </div>
  )
}
