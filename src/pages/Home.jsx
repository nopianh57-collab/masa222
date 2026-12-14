import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { toProjectTile } from '../data/projects.js'
import { ADMIN_WA_DISPLAY, waLink } from '../data/brand.js'
import { DEFAULT_SETTINGS } from '../data/defaults.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'

// Beranda bergaya editorial: hero lengket dengan slide bergulir, dokumentasi,
// alur pemesanan, dan CTA. Daftar paket tidak lagi ditampilkan di sini; link
// paket dibagikan admin lewat chat WhatsApp.

const STEPS = [
  {
    title: 'Pilih paket sesi.',
    text: 'Pilih paket pre-wedding, engagement, wedding, atau wedding intimate sesuai kebutuhan.',
  },
  {
    title: 'Atur detail acara.',
    text: 'Isi tanggal, lokasi, dan durasi sesi. Tambahkan layanan ekstra bila dibutuhkan.',
  },
  {
    title: 'Konfirmasi booking.',
    text: 'Tanggal dikunci setelah DP 50% diterima. Pelunasan dilakukan 3 hari sebelum sesi.',
  },
  {
    title: 'Jalani momennya.',
    text: 'Tim fotografer dan videografer mendokumentasikan sesi sesuai konsep yang disepakati.',
  },
]

// Grid dokumentasi beranda: 3 kolom × 2 baris (6 kartu). Sisa acara ada di
// halaman /proyek lewat tombol "Semua Acara".
const HOME_WORK_LIMIT = 6

function WorkCard({ project, number }) {
  if (!project) return null

  return (
    <article className="wf-card wf-reveal">
      <Link to={`/proyek/${project.id}`} aria-label={`Lihat Acara ${project.name}`}>
        <span className="wf-card__img">
          <img src={project.image} alt={`${project.name} — ${project.tagline}`} loading="lazy" />
        </span>
        <span className="wf-card__meta">
          <span className="wf-card__name">{project.name}</span>
          <em>({String(number).padStart(2, '0')})</em>
        </span>
        <span className="wf-card__sub">{project.tagline}</span>
        <span className="wf-card__tags">
          <i>{project.category}</i>
          <i>{project.year}</i>
        </span>
      </Link>
    </article>
  )
}

export default function Home() {
  const { projects, settings } = useStore()
  const heroRef = useRef(null)
  const barRef = useRef(null)
  const slidesRef = useRef([])
  const [activeSlide, setActiveSlide] = useState(0)

  useReveal()
  usePageTitle('Beranda')

  // Reel sepenuhnya diatur dari Pengaturan.
  const heroSlides = (
    Array.isArray(settings.heroSlides) ? settings.heroSlides : DEFAULT_SETTINGS.heroSlides
  ).filter((slide) => slide?.image || slide?.video)
  const heroKey = heroSlides
    .map((slide) => `${slide.id ?? ''}:${slide.image ?? ''}:${slide.video ?? ''}`)
    .join('|')

  const work = projects.map(toProjectTile)

  useEffect(() => {
    const section = heroRef.current
    if (!section) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || heroSlides.length === 0) return undefined

    let frame = 0
    let shown = 0
    let target = 0
    const metrics = { top: 0, scrollable: 1, targetScale: 1, shiftEnd: 0 }
    const clamp01 = (value) => Math.min(1, Math.max(0, value))
    const easeInOut = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const smooth = (t) => t * t * (3 - 2 * t)
    const readTarget = () => clamp01((window.scrollY - metrics.top) / metrics.scrollable)

    // Layout dibaca sekali saat mount/resize, bukan pada setiap frame scroll.
    const measure = () => {
      metrics.top = section.getBoundingClientRect().top + window.scrollY
      metrics.scrollable = Math.max(1, section.offsetHeight - window.innerHeight)

      const vw = window.innerWidth
      const vh = window.innerHeight
      const widthRatio = vw <= 560 ? 0.92 : vw <= 900 ? 0.88 : 0.62
      const topRatio = vw <= 560 ? 0.52 : vw <= 900 ? 0.57 : 0.69
      const startWidth = Math.min(vw * widthRatio, vh * 0.96)
      const startHeight = startWidth * (9 / 16)
      const startTop = vh * topRatio

      metrics.targetScale = Math.max(vw / startWidth, vh / startHeight) * 1.005
      metrics.shiftEnd = vh / 2 - (startTop + startHeight / 2)
      target = readTarget()
    }

    const render = (progress) => {
      // Ekspansi lebih awal dan lebih berasa, tapi masih mulus di awal/akhir.
      const expand = easeInOut(clamp01((progress - 0.06) / 0.24))
      const head = smooth(clamp01((progress - 0.04) / 0.18))
      const ui = clamp01((progress - 0.04) / 0.05)
      // Slide berganti sejak awal scroll supaya gambar terlihat berubah;
      // ekspansi penuh tetap selesai lebih dulu di ~30%.
      const position =
        clamp01((progress - 0.03) / 0.97) * Math.max(0, heroSlides.length - 1)
      const next = Math.min(heroSlides.length - 1, Math.round(position))
      setActiveSlide((value) => (value === next ? value : next))

      section.style.setProperty('--expand', expand.toFixed(3))
      section.style.setProperty('--head-progress', head.toFixed(3))
      section.style.setProperty('--ui-progress', ui.toFixed(3))
      section.style.setProperty(
        '--reel-scale',
        (1 + (metrics.targetScale - 1) * expand).toFixed(3),
      )
      section.style.setProperty('--reel-shift', `${(metrics.shiftEnd * expand).toFixed(1)}px`)
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(3)})`

      slidesRef.current.slice(0, heroSlides.length).forEach((node, index) => {
        if (!node) return
        const weight = 1 - smooth(Math.min(1, Math.abs(position - index)))
        node.style.opacity = weight.toFixed(3)
        node.style.transform = `scale(${(1 + weight * 0.08).toFixed(3)})`
      })
    }

    // Nilai yang ditampilkan mengejar posisi scroll, sehingga transisi tetap
    // halus walau pengguna menggulir cepat atau barrel mouse meloncat.
    const tick = () => {
      frame = 0
      target = readTarget()
      const delta = target - shown
      if (Math.abs(delta) < 0.0004) {
        if (shown !== target) {
          shown = target
          render(shown)
        }
        return
      }
      shown += delta * 0.22
      render(shown)
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }
    const onResize = () => {
      measure()
      onScroll()
    }

    measure()
    shown = target
    render(shown)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      section.style.removeProperty('--expand')
      section.style.removeProperty('--head-progress')
      section.style.removeProperty('--ui-progress')
      section.style.removeProperty('--reel-scale')
      section.style.removeProperty('--reel-shift')
    }
  }, [heroKey, heroSlides.length])

  useEffect(() => {
    slidesRef.current.slice(0, heroSlides.length).forEach((node, index) => {
      if (!node || node.tagName !== 'VIDEO') return
      if (index === activeSlide) node.play?.().catch(() => {})
      else node.pause?.()
    })
  }, [activeSlide, heroKey, heroSlides.length])

  return (
    <div className="wf-home">
      <section className="wf-hero" ref={heroRef} aria-labelledby="wf-hero-title">
        <div className="wf-hero__stick">
          <div className="wf-hero__head">
            <p className="wf-eyebrow">
              <span className="wf-dot" aria-hidden="true" />
              Wedding photography · Masa Poto
            </p>
            <h1 className="wf-hero__title" id="wf-hero-title">
              <span className="wf-line-mask">
                <span>Momen wedding.</span>
              </span>
              <span className="wf-line-mask">
                <span>Foto dan film dibuat.</span>
              </span>
              <span className="wf-line-mask">
                <span>Untuk setiap tamu.</span>
              </span>
            </h1>
            <div className="wf-hero__cta">
              <Link className="wf-btn wf-btn--ink" to="/paket#wedding-standard">
                Pilih paket Wedding <i aria-hidden="true">→</i>
              </Link>
              <span className="wf-hero__note">
                1 Photographer · 1 Assist · Concept consultation · Foto &amp; video terpilih
              </span>
            </div>
          </div>

          <Link
            className="wf-reel"
            to={heroSlides[activeSlide]?.to ?? '/paket'}
            aria-label={`Lihat keterangan ${heroSlides[activeSlide]?.label ?? 'sesi'}`}
          >
            <div className="wf-reel__frames">
              {heroSlides.map((slide, index) => {
                const shared = {
                  key: slide.id ?? `${slide.label}-${index}`,
                  ref: (node) => {
                    slidesRef.current[index] = node
                  },
                  style: { opacity: index === 0 ? 1 : 0 },
                }
                const { key, ...mediaProps } = shared
                return slide.video ? (
                  <video
                    key={key}
                    {...mediaProps}
                    src={slide.video}
                    poster={slide.image || undefined}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    aria-label={`${slide.label} saat acara`}
                  />
                ) : (
                  <img
                    key={key}
                    {...mediaProps}
                    src={slide.image}
                    alt={`${slide.label} saat acara`}
                    fetchpriority={index === 0 ? 'high' : 'auto'}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                )
              })}
            </div>
            <div className="wf-reel__ui">
              <span className="wf-reel__tag">{heroSlides[activeSlide]?.label ?? 'Sesi'}</span>
              <span className="wf-reel__count">
                {String(activeSlide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
              </span>
              <span className="wf-reel__bar" aria-hidden="true">
                <i ref={barRef} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="wf-about" aria-labelledby="wf-about-title">
        <p className="wf-lbl wf-reveal">Masa Poto — Photography &amp; Videography</p>
        <h2 className="wf-about__text" id="wf-about-title">
          <span className="wf-line-mask wf-reveal">
            <span>Setiap momen berjalan dengan caranya sendiri.</span>
          </span>
          <span className="wf-line-mask wf-reveal">
            <span>Kami tinggal lebih lama di dalamnya.</span>
          </span>
        </h2>
        <p className="wf-about__note wf-reveal">
          Kami bukan sekadar melihat · Kami memahami apa yang ingin diingat
        </p>
      </section>

      <section className="wf-work" aria-labelledby="wf-work-title">
        <div className="wf-sech wf-reveal">
          <h2 className="wf-h2" id="wf-work-title">
            Dokumentasi pilihan.
          </h2>
          <Link className="wf-btn wf-btn--line" to="/proyek">
            Semua Acara <i aria-hidden="true">→</i>
          </Link>
        </div>
        <div className="wf-cards">
          {work.slice(0, HOME_WORK_LIMIT).map((project, index) => (
            <WorkCard project={project} number={index + 1} key={project.id} />
          ))}
        </div>
      </section>

      <section className="wf-process" aria-labelledby="wf-process-title">
        <div className="wf-process__inner">
          <div className="wf-process__head wf-reveal">
            <p className="wf-lbl">Cara kami bekerja</p>
            <h2 className="wf-h2" id="wf-process-title">
              Booking sesi.
              <br />
              <span>Kami siapkan konsepnya.</span>
            </h2>
          </div>
          <ol className="wf-steps">
            {STEPS.map((step, index) => (
              <li className="wf-step wf-reveal" key={step.title}>
                <h3>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {step.title}
                </h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wf-cta" id="kontak">
        <p className="wf-lbl wf-reveal">Mulai pesan</p>
        <h2 className="wf-cta__title">
          <span className="wf-line-mask wf-reveal">
            <span>Acara Anda,</span>
          </span>
          <span className="wf-line-mask wf-reveal">
            <span>dalam bingkai.</span>
          </span>
        </h2>
        <p className="wf-cta__sub wf-reveal">
          Pilih paket, isi detail acara, dan checkout langsung. DP 50%, pelunasan 3 hari sebelum sesi, Add Ons
          tersedia di halaman paket.
        </p>
        <div className="wf-cta__btns wf-reveal">
          <Link className="wf-btn wf-btn--ink wf-btn--big" to="/paket">
            Pilih paket <i aria-hidden="true">→</i>
          </Link>
          <a
            className="wf-cta__mail"
            href={waLink('Halo Masa Poto, saya ingin bertanya soal paket photography & videography.')}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp {ADMIN_WA_DISPLAY}
          </a>
        </div>
      </section>
    </div>
  )
}
