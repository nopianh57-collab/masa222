import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon.jsx'
import ModalShell, { ModalCloseButton } from '../ModalShell.jsx'

// Penampil galeri kartu katalog: semua foto dapat digeser (swipe/scroll)
// atau dipindah dengan tombol sebelumnya/berikutnya dan tombol panah.
export default function CatalogGalleryLightbox({ open, images = [], title, onClose }) {
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)
  const count = images.length

  useEffect(() => {
    if (open) {
      setIndex(0)
      trackRef.current?.scrollTo({ left: 0 })
    }
  }, [open])

  function goTo(target) {
    if (!count) return
    const next = (target + count) % count
    setIndex(next)
    const track = trackRef.current
    if (track) track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
  }

  function handleScroll() {
    const track = trackRef.current
    if (!track || !track.clientWidth) return
    const next = Math.round(track.scrollLeft / track.clientWidth)
    setIndex((current) => (current === next ? current : next))
  }

  return (
    <ModalShell open={open} className="gallery-modal" labelledBy="gallery-modal-title" onClose={onClose}>
      <div
        className="gallery-modal__inner"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') goTo(index - 1)
          if (event.key === 'ArrowRight') goTo(index + 1)
        }}
      >
        <div className="gallery-modal__head">
          <h2 id="gallery-modal-title" className="modal__title">
            {title}
          </h2>
          <ModalCloseButton onClick={onClose} label="Tutup galeri" />
        </div>

        {count === 0 ? (
          <p className="gallery-modal__empty">Belum ada gambar.</p>
        ) : (
          <div className="gallery-modal__stage">
            {count > 1 && (
              <button
                type="button"
                className="gallery-modal__nav gallery-modal__nav--prev"
                onClick={() => goTo(index - 1)}
                aria-label="Gambar sebelumnya"
              >
                <Icon name="arrow-left" size={18} />
              </button>
            )}

            <div
              className="gallery-modal__track"
              ref={trackRef}
              onScroll={handleScroll}
              tabIndex={0}
              role="group"
              aria-label="Galeri gambar paket"
            >
              {images.map((src, position) => (
                <figure className="gallery-modal__slide" key={`${position}-${String(src).slice(-24)}`}>
                  <img src={src} alt={`${title ?? 'Gambar'} ${position + 1}`} />
                </figure>
              ))}
            </div>

            {count > 1 && (
              <button
                type="button"
                className="gallery-modal__nav gallery-modal__nav--next"
                onClick={() => goTo(index + 1)}
                aria-label="Gambar berikutnya"
              >
                <Icon name="arrow-right" size={18} />
              </button>
            )}
          </div>
        )}

        <div className="gallery-modal__foot">
          <span className="gallery-modal__counter">
            {count ? `${index + 1} / ${count}` : '—'}
          </span>
        </div>
      </div>
    </ModalShell>
  )
}
