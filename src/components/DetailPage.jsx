import { Link } from 'react-router-dom'
import PageHead from './PageHead.jsx'
import Icon from './Icon.jsx'

// Halaman penuh untuk pratinjau detail (menggantikan modal detail).
// Semua seksi ditampilkan berurutan dari atas ke bawah (tanpa tab) supaya
// pembaca tidak perlu berpindah tab untuk melihat isi detail lengkap.
export default function DetailPage({
  eyebrow,
  title,
  subtitle,
  backTo,
  backLabel = 'Kembali',
  sections = [],
  links = [],
  actions = [],
}) {
  return (
    <div className="page detail-page">
      <PageHead
        className="detail-page__head"
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        actions={
          backTo ? (
            <Link className="btn btn--ghost btn--sm" to={backTo}>
              <Icon name="arrow-left" size={16} />
              {backLabel}
            </Link>
          ) : undefined
        }
      />

      <section className="panel detail-page__card">
        {sections.length > 0 && (
          <div className="detail-page__body">
            {sections.map((section, index) => (
              <section
                key={section.title ?? index}
                className="detail-section"
                aria-labelledby={`detail-section-${index}`}
              >
                <h3 id={`detail-section-${index}`}>
                  {section.title ?? `Bagian ${index + 1}`}
                </h3>
                {section.items?.length ? (
                  <table className="detail-table">
                    <tbody>
                      {section.items.map((item) => (
                        <tr key={item.label}>
                          <th scope="row">{item.label}</th>
                          <td>{item.value ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="detail-empty">{section.empty ?? 'Tidak ada data.'}</p>
                )}
              </section>
            ))}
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
