import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function ProjectDetail() {
  const { id } = useParams()
  const { projects } = useStore()
  const project = projects.find((item) => item.id === id)

  useReveal(id)
  usePageTitle(project ? `Acara: ${project.name}` : 'Acara tidak ditemukan')

  if (!project) {
    return (
      <div className="page page--narrow pf-page pf-page--detail">
        <h1>Acara tidak ditemukan</h1>
        <p>Kami tidak menemukan Acara yang Anda cari.</p>
        <Link className="btn" to="/proyek">
          Kembali ke daftar Acara
        </Link>
      </div>
    )
  }

  const details = project.details ?? []
  const gallery = project.gallery ?? []

  return (
    <div className="pf-page pf-page--detail">
      <section className="pd-hero">
        <p className="pd-eyebrow pf-reveal">
          {project.category} · {project.location} · {project.year}
        </p>
        <h1 className="pd-title pf-reveal">{project.name}</h1>
        <p className="pd-tagline pf-reveal">{project.summary}</p>
        <img
          className="pd-hero__img pf-reveal"
          src={project.image}
          alt={`${project.name}, ${project.summary}`}
          fetchpriority="high"
        />
      </section>

      <div className="page page--wide">
        <section className="panel pf-reveal" aria-label="Tentang Acara">
          <h2 className="panel__title">Tentang Acara</h2>
          <p>{project.story}</p>
          {details.length > 0 ? (
            <ul className="info-points">
              {details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          ) : (
            <p className="panel__note">Belum ada detail tambahan untuk Acara ini.</p>
          )}
          <div className="panel__actions">
            <Link className="btn" to="/paket">
              Lihat paket &amp; checkout
            </Link>
            <Link className="btn btn--ghost" to="/proyek">
              Acara lain
            </Link>
          </div>
        </section>

        {gallery.length > 0 && (
          <section className="gallery" aria-label="Galeri Acara">
            <h2 className="section-heading pf-reveal">Dokumentasi Acara.</h2>
            <div className="gallery__grid">
              {gallery.map((image, index) => (
                <figure
                  key={image}
                  className="gallery__item pf-reveal"
                  style={{ '--pf-i': index % 3 }}
                >
                  <img src={image} alt={`${project.name}, foto ${index + 1}`} loading="lazy" />
                  <figcaption>
                    {project.name} · {project.category}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
