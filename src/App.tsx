import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import defects from './assets/screens/defects.jpg'
import field from './assets/screens/field.jpg'
import inspectionHome from './assets/screens/inspection-home.jpg'
import inspection from './assets/screens/inspection.jpg'
import { apps, jobs, links, skills } from './content'

type SignalProps = { online: boolean; setOnline: (v: boolean) => void }

function SignalSwitch({ online, setOnline }: SignalProps) {
  return (
    <button className="signal" role="switch" aria-checked={online} onClick={() => setOnline(!online)}>
      <span className="bars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span>Signal {online ? 'on' : 'off'}</span>
      <span className="track" aria-hidden="true">
        <motion.span className="knob" layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} />
      </span>
    </button>
  )
}

function Phone3D({ online }: { online: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{ setOnline(v: boolean): void; dispose(): void } | null>(null)
  const latest = useRef(online)
  const [ready, setReady] = useState(false)
  const still = !!useReducedMotion()

  useEffect(() => {
    latest.current = online
    scene.current?.setOnline(online)
  }, [online])

  useEffect(() => {
    let gone = false
    // Loaded after the text, so the page is readable before the 3D arrives.
    import('./phoneScene')
      .then((m) => (gone ? null : m.createPhoneScene(canvas.current!, { front: field, back: inspectionHome }, still, latest.current)))
      .then((s) => {
        if (!s) return
        if (gone) return s.dispose()
        scene.current = s
        s.setOnline(latest.current)
        setReady(true)
      })
      .catch(() => {}) // No WebGL: the flat screenshot stays.
    return () => {
      gone = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [still])

  return (
    <div className="stage">
      {!ready && <img className="flat-phone" src={field} alt="" width={627} height={1300} />}
      <canvas
        ref={canvas}
        role="img"
        aria-label="A 3D phone showing PrimeLedge, the field sales app. Records leave it when there is a signal and stack up on it when there is not."
        style={{ opacity: ready ? 1 : 0 }}
      />
    </div>
  )
}

/* An app box or phone in 3D, with the flat picture until it is ready. */
function Model({ kind, src, tilt, label }: { kind: 'box' | 'phone'; src: string; tilt: number; label?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const still = !!useReducedMotion()

  useEffect(() => {
    let gone = false
    let model: { dispose(): void } | null = null
    import('./phoneScene')
      .then((m) => (gone ? null : m.createModel(canvas.current!, kind, src, tilt, still)))
      .then((p) => {
        if (!p) return
        if (gone) return p.dispose()
        model = p
        setReady(true)
      })
      .catch(() => {}) // No WebGL: the flat screenshot stays.
    return () => {
      gone = true
      model?.dispose()
    }
  }, [kind, src, tilt, still])

  return (
    <div className={`stage app-${kind}`} aria-hidden={!label}>
      {!ready && <img className="flat-phone" src={src} alt="" />}
      <canvas ref={canvas} role="img" aria-label={label} style={{ opacity: ready ? 1 : 0 }} />
    </div>
  )
}

function Arrow({ next, ...props }: { next?: boolean; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button className="arrow" aria-label={props.label} disabled={props.disabled} onClick={props.onClick}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={next ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6'} />
      </svg>
    </button>
  )
}

/* Previous and next buttons for a row of cards that scrolls sideways. */
function Arrows({ row, count, noun }: { row: RefObject<HTMLElement | null>; count: number; noun: string }) {
  const [at, setAt] = useState(0)
  const [end, setEnd] = useState(false)
  const still = useReducedMotion()
  const left = (i: number) => {
    const cards = row.current!.children as HTMLCollectionOf<HTMLElement>
    return cards[i].offsetLeft - cards[0].offsetLeft
  }

  useEffect(() => {
    const el = row.current!
    const track = () => {
      setAt(Math.round(el.scrollLeft / left(1)) || 0)
      setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2)
    }
    el.addEventListener('scroll', track, { passive: true })
    return () => el.removeEventListener('scroll', track)
  })

  const go = (i: number) => row.current!.scrollTo({ left: left(i), behavior: still ? 'auto' : 'smooth' })

  return (
    <div className="arrows">
      <Arrow label={`Previous ${noun}`} disabled={at === 0} onClick={() => go(at - 1)} />
      <span role="status">
        {at + 1} of {count}
      </span>
      <Arrow next label={`Next ${noun}`} disabled={end} onClick={() => go(at + 1)} />
    </div>
  )
}

/* Four floating boxes. Tapping one opens that app, and the arrows move between them. */
function Apps() {
  const [open, setOpen] = useState<number | null>(null)
  const [last, setLast] = useState<number | null>(null)
  const app = open === null ? null : apps[open]
  const show = (i: number | null) => {
    setLast(open)
    setOpen(i)
  }

  return (
    <section className="apps" id="apps" onKeyDown={(e) => e.key === 'Escape' && open !== null && show(null)}>
      <div>
        <h2>Four more apps</h2>
        {!app && <p className="hint">Tap a box to open the app.</p>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={open ?? 'all'}
          className="app-view"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: app ? 0.96 : 1.08 }}
          transition={{ duration: 0.22 }}
        >
          {app ? (
            <article>
              <Model kind="phone" src={app.login} tilt={0.38} label={`A 3D phone showing the ${app.name} login screen`} />
              <div className="app-text">
                <div className="app-name">
                  <img src={app.logo} alt="" height={56} />
                  <h3>{app.name}</h3>
                </div>
                <p className="what">{app.what}</p>
                <p>{app.text}</p>
                <p className="tech">{app.tech}</p>
                {app.status && <p className="status">{app.status}</p>}
              </div>
            </article>
          ) : (
            <ul className="boxes">
              {apps.map((a, i) => (
                <li key={a.name}>
                  <button autoFocus={i === last} onClick={() => show(i)}>
                    <Model kind="box" src={a.logo} tilt={i % 2 ? -0.5 : 0.5 + i * 0.03} />
                    <strong>{a.name}</strong>
                    <span className="what">{a.what}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
      {open !== null && (
        <div className="arrows">
          <Arrow label="Previous app" disabled={open === 0} onClick={() => show(open - 1)} />
          <span role="status">
            {open + 1} of {apps.length}
          </span>
          <button className="button quiet" autoFocus onClick={() => show(null)}>
            All apps
          </button>
          <Arrow next label="Next app" disabled={open === apps.length - 1} onClick={() => show(open + 1)} />
        </div>
      )}
    </section>
  )
}

const actions = ['Order', 'Payment', 'Check-in'] as const
type Entry = { id: number; kind: string; synced: boolean }

function OfflineDemo({ online, setOnline }: SignalProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const nextId = useRef(1)
  const waiting = entries.filter((e) => !e.synced).length

  // While there is a signal, send the oldest waiting record, one at a time.
  useEffect(() => {
    if (!online || !waiting) return
    const t = setTimeout(() => {
      setEntries((all) => {
        const oldest = all.findLast((e) => !e.synced)
        return all.map((e) => (e === oldest ? { ...e, synced: true } : e))
      })
    }, 650)
    return () => clearTimeout(t)
  }, [online, waiting])

  const add = (kind: string) => {
    const id = nextId.current++
    setEntries((all) => [{ id, kind, synced: false }, ...all].slice(0, 6))
  }

  let message = 'Nothing recorded yet. Turn the signal off, then add an order.'
  if (waiting) message = online ? `Sending ${waiting} to the server` : `${waiting} saved on the phone, waiting for a signal`
  else if (entries.length) message = 'Everything has reached the server'

  return (
    <section className="demo" id="demo">
      <div>
        <h2>Lose the signal. Keep the order.</h2>
        <p>
          PrimeLedge’s sales reps work in places with poor coverage. I designed its offline storage and sync so they can
          keep taking orders, logging payments and checking in. The app saves each record on the phone, then sends the
          queue in the background once they reconnect.
        </p>
        <p>Try it here. This is a small simulation of the idea, not the app’s own code.</p>
        <SignalSwitch online={online} setOnline={setOnline} />
      </div>
      <div className="queue">
        <div className="queue-actions">
          {actions.map((a) => (
            <button key={a} onClick={() => add(a)}>
              Add {a.toLowerCase()}
            </button>
          ))}
        </div>
        <p className="queue-status" role="status">
          {message}
        </p>
        <ul>
          <AnimatePresence initial={false} mode="popLayout">
            {entries.map((e) => (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className={e.synced ? 'synced' : 'waiting'}
              >
                <span>
                  {e.kind} {e.id}
                </span>
                <span className="state">{e.synced ? 'Synced' : online ? 'Sending' : 'Saved on phone'}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}

const sections = [
  ['work', 'Work'],
  ['demo', 'Demo'],
  ['apps', 'Apps'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
]

function Header() {
  const [current, setCurrent] = useState('')
  const [open, setOpen] = useState(false)

  // The section crossing the middle of the screen is the current one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('section, footer').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <header onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <a className="name" href="#main" onClick={() => setOpen(false)}>
        Rehan Sarwar
      </a>
      <button className="menu" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      <nav id="nav" aria-label="Main" className={open ? 'open' : undefined}>
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}

export default function App() {
  const factRow = useRef<HTMLUListElement>(null)
  const shotRow = useRef<HTMLDivElement>(null)
  const skillRow = useRef<HTMLDListElement>(null)
  const jobRow = useRef<HTMLOListElement>(null)
  const [online, setOnline] = useState(true)
  useEffect(() => {
    document.documentElement.dataset.signal = online ? 'on' : 'off'
  }, [online])
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] as const },
  })

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />

      <main id="main">
        <section className="hero">
          <div className="hero-text">
            <motion.h1 {...rise(0)}>Flutter apps that work without a signal</motion.h1>
            <motion.p className="lead" {...rise(0.1)}>
              I’m Rehan, a mobile developer in Faisalabad, Pakistan. I’ve been shipping Flutter apps to Android and iOS
              since 2023, including one that 50+ field staff use every day.
            </motion.p>
            <motion.div className="cta" {...rise(0.2)}>
              <a className="button" href={`mailto:${links.email}`}>
                Email me
              </a>
              <a className="button quiet" href={links.cv} download>
                Download CV
              </a>
            </motion.div>
            <motion.div className="try" {...rise(0.3)}>
              <SignalSwitch online={online} setOnline={setOnline} />
              <p>{online ? 'Switch it off and watch the phone.' : 'No signal. The records wait on the phone.'}</p>
            </motion.div>
          </div>
          <Phone3D online={online} />
        </section>

        <section className="case" id="work">
          <div className="case-text">
            <h2>PrimeLedge</h2>
            <p className="lead">
              Field sales and inspections in one app, live on Google Play. I was its only mobile engineer
              through three phases, until the client moved development in-house in November 2026.
            </p>
            <ul className="facts" ref={factRow}>
              <li>
                <strong>Phase 1: InAppWebView.</strong> The company’s web dashboards open inside the app, already signed
                in, with a back button that behaves as expected.
              </li>
              <li>
                <strong>Phase 2: Inspection.</strong> Several stages with photo evidence, automatic pass or fail scoring
                and PDF reports.
              </li>
              <li>
                <strong>Phase 3: Distribution.</strong> Orders, payment recovery and GPS check-in at customer sites, all
                usable offline.
              </li>
              <li>
                <strong>Access.</strong> The server decides what each role can see and do.
              </li>
            </ul>
            <a className="button" href={links.play} target="_blank" rel="noreferrer">
              See it on Google Play
            </a>
            <Arrows row={factRow} count={4} noun="phase" />
          </div>
          <figure>
            <div className="shots-wrap">
            <div className="shots" ref={shotRow}>
              <img src={field} alt="PrimeLedge field sales screen with check-in, orders, recovery and visits" loading="lazy" width={627} height={1300} />
              <img src={inspectionHome} alt="PrimeLedge inspection home screen with completion progress and pass and fail counts" loading="lazy" width={698} height={1450} />
              <img src={defects} alt="PrimeLedge defect review screen with recorded samples and an automatic pass result" loading="lazy" width={698} height={1450} />
              <img src={inspection} alt="PrimeLedge inspection screen comparing the required size with the actual size of three samples" loading="lazy" width={697} height={1448} />
            </div>
            <Arrows row={shotRow} count={4} noun="screen" />
            </div>
            <figcaption>I built all four screens. The inspection home and defect review show demo data.</figcaption>
          </figure>
        </section>

        <OfflineDemo online={online} setOnline={setOnline} />

        <Apps />

        <section className="experience" id="experience">
          <h2>Experience</h2>
          <ol ref={jobRow}>
            {jobs.map((j) => (
              <li key={j.when}>
                <p className="when">{j.when}</p>
                <div>
                  <h3>{j.role}</h3>
                  <p className="where">{j.where}</p>
                  <p>{j.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Arrows row={jobRow} count={jobs.length} noun="job" />
          <dl className="skills" ref={skillRow}>
            {skills.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Arrows row={skillRow} count={skills.length} noun="skill group" />
        </section>
      </main>

      <footer id="contact">
        <h2>Need a Flutter developer?</h2>
        <p className="lead">I’m open to remote roles worldwide and work from Pakistan (UTC+5).</p>
        <a className="mail" href={`mailto:${links.email}`}>
          {links.email}
        </a>
        <div className="foot-links">
          <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={links.cv} download>Download CV</a>
        </div>
      </footer>
    </MotionConfig>
  )
}
