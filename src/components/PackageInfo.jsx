import {
  ADD_ONS,
  CONCEPT_TERMS,
  PAYMENT_TERMS,
  PRODUCTION_TERMS,
  SOP_STEPS,
} from '../data/products.js'

// SOP dan syarat dipakai bersama oleh /paket dan /katalog-paket.
export function PackageSop() {
  return (
    <section className="pkg-sop panel pf-reveal" aria-label="Alur pemesanan">
      <h2 className="panel__title">Alur pemesanan</h2>
      <ol className="pkg-sop__list">
        {SOP_STEPS.map((step, index) => (
          <li key={step.title} className="pkg-sop__step">
            <span className="pkg-sop__num" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function PackageTerms() {
  return (
    <section className="pkg-notes" aria-label="Syarat dan ketentuan">
      <div className="panel pf-reveal">
        <h2 className="panel__title">Payment Flow</h2>
        <ul className="pkg-notes__list">
          {PAYMENT_TERMS.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </div>
      <div className="panel pf-reveal">
        <h2 className="panel__title">Concept &amp; Meeting</h2>
        <p className="pkg-notes__text">{CONCEPT_TERMS}</p>
      </div>
      <div className="panel pf-reveal">
        <h2 className="panel__title">Proses Editing &amp; Produksi</h2>
        <p className="pkg-notes__text">{PRODUCTION_TERMS}</p>
      </div>
      <div className="panel pf-reveal">
        <h2 className="panel__title">Add Ons</h2>
        <ul className="pkg-notes__list">
          {ADD_ONS.map((addOn) => (
            <li key={addOn.id}>
              {addOn.label}: {addOn.detail}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
