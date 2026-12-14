import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from './PageHead.jsx'

// Halaman penuh untuk pratinjau detail (menggantikan modal detail).
// Struktur DOM sengaja dibuat sama dengan FormPage: kepala halaman, kartu isi,
// lalu footer aksi melekat di dasar kartu supaya konsisten antar halaman.
export default function DetailPage({
  eyebrow,
  title,
  subtitle,
  sections = [],
  links = [],
  actions = [],
}) {
  const [activeSectionIndex, setActiveSectionIndex] = useState(0)
  const tabRefs = useRef([])
  const selectedIndex = Math.min(activeSectionIndex, Math.max(sections.length - 1, 0))
  const activeSection = sections[selectedIndex]

  function handleTabKeyDown(event, index) {
    let nextIndex
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % sections.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + sections.length) % sections.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = sections.length - 1
    else return

    event.preventDefault()
    setActiveSectionIndex(nextIndex)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="page detail-page">
      <PageHead
        className="detail-page__head"
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
      />

      <section className="panel detail-page__card">
        {sections.length > 0 && (
          <div className="detail-page__tabs" role="tablist" aria-label="Bagian detail">
            {sections.map((section, index) => (
              <button
                key={section.title ?? index}
                ref={(element) => { tabRefs.current[index] = element }}
                id={`detail-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={selectedIndex === index}
                aria-controls="detail-panel"
                tabIndex={selectedIndex === index ? 0 : -1}
                onClick={() => setActiveSectionIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {section.title ?? `Bagian ${index + 1}`}
              </button>
            ))}
          </div>
        )}

        {activeSection && (
          <div
            className="detail-page__body"
            id="detail-panel"
            role="tabpanel"
            aria-labelledby={`detail-tab-${selectedIndex}`}
            tabIndex={0}
          >
            {activeSection.items?.length ? (
              <table className="detail-table">
                <tbody>
                  {activeSection.items.map((item) => (
                    <tr key={item.label}>
                      <th scope="row">{item.label}</th>
                      <td>{item.value ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="detail-empty">{activeSection.empty ?? 'Tidak ada data.'}</p>
            )}
          </div>
        )}

        <div className="detail-page__footer">
          {links.map((link) => (
            <Link key={link.label} className="btn btn--ghost" to={link.to}>
              {link.label}
            </Link>
          ))}
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className={`btn ${action.variant ? `btn--${action.variant}` : ''}`}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
