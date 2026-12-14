import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { toProjectTile } from '../data/projects.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import PageHead from '../components/PageHead.jsx'
import { PUBLIC_PATHS } from '../routes/paths.js'

function ProjectGridCard({ project, index, priority = false }) {
  return (
    <article className="cat-card pf-reveal" style={{ '--pf-i': index % 6 }}>
      <Link to={`${PUBLIC_PATHS.projects}/${project.id}`}>
        <img
          src={project.image}
          alt={`${project.name} — ${project.tagline}`}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : undefined}
        />
        <div className="cat-card__body">
          <p className="pd-eyebrow">{project.eyebrow}</p>
          <h3>{project.name}</h3>
          <p className="home-card__desc">{project.tagline}</p>
          <span className="link-inline">Lihat Acara</span>
        </div>
      </Link>
    </article>
  )
}

// Halaman proyek hanya dokumentasi; tidak ada keranjang maupun tombol checkout.
// Isi proyek dikelola terpisah di dashboard → Kelola proyek.
export default function Projects() {
  const { projects } = useStore()
  const tiles = projects.map(toProjectTile)
  const hero = tiles.slice(0, 3)
  const rest = tiles.slice(3)

  useReveal()
  usePageTitle('Acara')

  return (
    <div className="pf-page pf-page--proyek">
      <div className="page page--wide">
        <PageHead
          className="pf-reveal"
          eyebrow="Dokumentasi Masa Poto"
          title="Acara photography"
          subtitle="Dokumentasi acara yang sudah kami kerjakan. Untuk memesan, buka halaman paket."
          actions={
            <Link className="btn" to={PUBLIC_PATHS.packages}>
              Lihat paket
            </Link>
          }
        />
      </div>

      {tiles.length === 0 ? (
        <div className="page">
          <EmptyState
            title="Belum ada Acara."
            description="Dokumentasi acara akan muncul di sini setelah ditambahkan."
          />
        </div>
      ) : (
        <>
          <section className="section section--hero project-grid" aria-label="Acara pilihan">
            {hero.map((project, index) => (
              <ProjectGridCard
                key={project.id}
                project={project}
                index={index}
                priority={index === 0}
              />
            ))}
          </section>

          {rest.length > 0 && (
            <section
              className="page page--wide project-list"
              aria-labelledby="project-list-title"
            >
              <PageHead
                className="pf-reveal"
                eyebrow="Dokumentasi acara"
                title="Acara lainnya."
                titleAs="h2"
                titleClassName="section-heading"
                titleId="project-list-title"
                subtitle="Foto dari booth dan acara lain yang sudah kami kerjakan."
                actions={<span className="project-list__count">{rest.length} Acara</span>}
              />

              <ul className="cat-grid project-grid">
                {rest.map((project, index) => (
                  <li key={project.id}>
                    <ProjectGridCard project={project} index={index} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
