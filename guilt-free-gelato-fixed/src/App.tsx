import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import BagDrawer from './components/BagDrawer'
import ContactForm from './components/ContactForm'
import CupBuilder from './components/CupBuilder'
import { ArrowIcon, BagIcon, LeafIcon } from './components/Icons'
import {
  EXTRAS,
  HOURS,
  SHOP,
  affogato,
  coffees,
  combos,
  desserts,
  findFlavor,
  flavorFilters,
  flavors,
  scoopSizes,
  sodaFloat,
  type MenuItem,
  type Special,
} from './data'
import { formatPrice, useBag, type NewBagItem } from './lib/bag'
import { DAY_NAMES, formatTime, hoursSummary, useOpenStatus, type OpenStatus } from './lib/hours'

function MenuRow({ item, onAdd }: { item: MenuItem; onAdd: () => void }) {
  return (
    <div className="menu-row">
      <div>
        <h4>
          {item.name} {item.favorite && <span className="must-try">must try</span>}
        </h4>
        {item.description && <p>{item.description}</p>}
      </div>
      <span className="menu-dots" />
      <strong>{formatPrice(item.price)}</strong>
      <button onClick={onAdd} aria-label={`Add ${item.name} to bag`}>
        +
      </button>
    </div>
  )
}

function OpenStatusBadge({ status }: { status: OpenStatus }) {
  return (
    <p className={`open-status${status.isOpen ? ' is-open' : ''}`}>
      {status.label} <small>{status.detail}</small>
    </p>
  )
}

// Affogato and soda float: pick one flavour, then add to bag
function SpecialFlavourPicker({
  special,
  selected,
  onSelect,
}: {
  special: Special
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <fieldset className="flavor-pills">
      <legend className="sr-only">Choose a gelato flavour for the {special.name}</legend>
      {special.flavourIds.map((id) => {
        const flavor = findFlavor(id)
        if (!flavor) return null
        return (
          <label className="pill" key={id}>
            <input
              type="radio"
              name={`${special.id}-flavour`}
              value={id}
              checked={selected === id}
              onChange={() => onSelect(id)}
            />
            <span>
              {flavor.name}
              {flavor.premium && ` +${formatPrice(EXTRAS.premiumFlavour)}`}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

export default function App() {
  const bag = useBag()
  const status = useOpenStatus()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [builder, setBuilder] = useState<{ open: boolean; sizeId?: string; flavourId?: string }>({ open: false })
  const [filterId, setFilterId] = useState('all')
  const [specialChoice, setSpecialChoice] = useState<Record<string, string>>({
    [affogato.id]: affogato.flavourIds[0],
    [sodaFloat.id]: sodaFloat.flavourIds[0],
  })
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  // Give the header a solid background once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Escape closes the mobile menu (dialogs handle Escape themselves)
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const addToBag = useCallback(
    (item: NewBagItem) => {
      bag.add(item)
      setToast({ id: Date.now(), text: `${item.name} added to your bag.` })
      window.clearTimeout(toastTimer.current)
      toastTimer.current = window.setTimeout(() => setToast(null), 4000)
    },
    [bag.add],
  )

  const addMenuItem = (item: MenuItem) => addToBag({ name: item.name, unitPrice: item.price })

  const addSpecial = (special: Special) => {
    const flavor = findFlavor(specialChoice[special.id])
    const extra = flavor?.premium ? EXTRAS.premiumFlavour : 0
    addToBag({ name: special.name, detail: flavor?.name, unitPrice: special.price + extra })
  }

  const closeBuilder = useCallback(() => setBuilder((b) => ({ ...b, open: false })), [])
  const closeBag = useCallback(() => setBagOpen(false), [])

  const openBag = () => {
    setToast(null)
    setBagOpen(true)
  }

  const browseFlavours = () => {
    setBagOpen(false)
    document.getElementById('flavors')?.scrollIntoView()
  }

  const activeFilter = flavorFilters.find((f) => f.id === filterId) ?? flavorFilters[0]
  const visibleFlavors = flavors.filter(activeFilter.test)
  const today = new Date().getDay()
  const year = new Date().getFullYear()
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(SHOP.mapQuery)}&output=embed`
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.mapQuery)}`
  const lowestPrice = Math.min(...scoopSizes.map((s) => s.price))

  return (
    <main>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <a className="brand" href="#top" aria-label="Guilt Free Gelato home">
          <span className="brand-mark">G</span>
          <span>
            Guilt Free
            <small>gelato</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
        >
          <span />
          <span />
        </button>

        <nav id="main-nav" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">
          <a href="#flavors" onClick={() => setMenuOpen(false)}>Flavors</a>
          <a href="#menu" onClick={() => setMenuOpen(false)}>Menu</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
          <a href="#visit" onClick={() => setMenuOpen(false)}>Visit us</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <button className="bag-button" onClick={openBag} aria-label={`Open bag, ${bag.count} ${bag.count === 1 ? 'item' : 'items'}`}>
          <BagIcon />
          <span>Bag</span>
          <b key={bag.count}>{bag.count}</b>
        </button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> Made with joy, not compromise</div>
          <h1>A little joy<br />in <em>every</em> scoop.</h1>
          <p>
            Lush, slow-churned gelato made with honest ingredients and a lighter
            touch. All the pleasure, none of the guilt.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#flavors">
              Explore our flavors <ArrowIcon />
            </a>
            <a className="text-link" href="#story">What makes us different</a>
          </div>
          {/* TODO: The original "100% natural" and "50% less sugar" stats were made up by Figma Make.
              Add them back only if the shop confirms they're true. */}
          <div className="hero-proof">
            <div><strong>{flavors.length}</strong><span>signature<br />flavours</span></div>
            <i />
            <div><strong>{formatPrice(lowestPrice)}</strong><span>starting<br />price</span></div>
            <i />
            <OpenStatusBadge status={status} />
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-wrap">
            {/* TODO: Swap in a real photo of the shop's gelato */}
            <img
              src={`${import.meta.env.BASE_URL}gelato-hero.png`}
              alt="Three artisan gelato scoops in a glass coupe at a sunlit gelateria"
            />
            <div className="image-stamp" aria-hidden="true">
              <span>Small batch</span>
              <LeafIcon />
              <span>Big delight</span>
            </div>
          </div>
          <span className="sun-dot dot-one" />
          <span className="sun-dot dot-two" />
          <span className="scribble" aria-hidden="true">good mood food</span>
        </div>
      </section>

      <div className="ticker" aria-label="Real ingredients, lower sugar, made fresh daily, happiness churned">
        <div className="ticker-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="ticker-group" key={copy}>
              <span>Real ingredients</span><b>✦</b>
              <span>Lower sugar</span><b>✦</b>
              <span>Made fresh daily</span><b>✦</b>
              <span>Happiness, churned</span><b>✦</b>
            </div>
          ))}
        </div>
      </div>

      <section className="flavors-section" id="flavors">
        <div className="section-heading">
          <div>
            <span className="kicker">Today’s scoop list</span>
            <h2>Meet your new<br /><em>favorite</em> flavor.</h2>
          </div>
          <p>
            From the bright and fruity to the deep and decadent — there’s a
            guilt-free scoop for every kind of craving.
          </p>
        </div>

        <div className="flavor-filters" role="group" aria-label="Filter flavours">
          {flavorFilters.map((filter) => (
            <button
              key={filter.id}
              className="chip"
              aria-pressed={filter.id === filterId}
              onClick={() => setFilterId(filter.id)}
            >
              {filter.label}
            </button>
          ))}
          <p className="filter-count" aria-live="polite">
            Showing {visibleFlavors.length} of {flavors.length}
          </p>
        </div>

        <div className="flavor-grid">
          <div className="flavor-grid-inner">
            {visibleFlavors.map((flavor) => (
              <article className="flavor-card" key={flavor.id}>
                <div
                  className="flavor-art flavor-photo"
                  role="img"
                  aria-label={`A creamy scoop of ${flavor.name} gelato`}
                  style={{
                    '--scoop': flavor.color,
                    '--accent': flavor.accent,
                    '--photo-position': `${flavor.photoIndex * 25}%`,
                  } as CSSProperties}
                >
                  <span className="card-number">0{flavor.photoIndex + 1}</span>
                  <span className="flavor-tag">{flavor.tag}</span>
                  <span className="photo-flourish">freshly churned</span>
                </div>
                <div className="flavor-info">
                  <div>
                    <h3>{flavor.name}</h3>
                    <p>{flavor.note}</p>
                    <p className="allergens">Contains: {flavor.contains.join(', ')}</p>
                  </div>
                  <button
                    onClick={() => setBuilder({ open: true, flavourId: flavor.id })}
                    aria-label={`Add ${flavor.name} to bag, then choose a size`}
                  >
                    <span>+</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <a className="button button-outline" href="#menu">
          See the full menu <ArrowIcon />
        </a>
      </section>

      <section className="menu-section" id="menu">
        <div className="menu-intro">
          <span className="kicker">The good mood menu</span>
          <h2>Pick your pleasure.<br /><em>We’ll add the magic.</em></h2>
          <p>
            Build a scoop, crown a brownie, or let espresso tumble over gelato.
            There are no wrong answers here.
          </p>
          <span className="menu-doodle doodle-one" aria-hidden="true">yum!</span>
          <span className="menu-spark spark-one" aria-hidden="true">✦</span>
          <span className="menu-spark spark-two" aria-hidden="true">✧</span>
        </div>

        <div className="scoop-menu">
          <div className="scoop-menu-heading">
            <div>
              <span className="menu-number">01</span>
              <h3>First, choose<br />your scoop mood.</h3>
            </div>
            <p>Wholesome enough for lunch.<br />Dreamy enough for dessert.</p>
          </div>
          <div className="size-table">
            <div className="size-table-head">
              <span>Size</span><span>Gelato</span><span>Protein</span><span>Calories</span><span>Price</span><span />
            </div>
            {scoopSizes.map((size) => (
              <div className="size-row" key={size.id}>
                <div><strong>{size.name}</strong><small>{size.detail}</small></div>
                <span>{size.qty}</span>
                <span>{size.protein}</span>
                <span>{size.calories}</span>
                <strong>{formatPrice(size.price)}</strong>
                <button
                  onClick={() => setBuilder({ open: true, sizeId: size.id })}
                  aria-label={`Build a ${size.name} cup`}
                >
                  +
                </button>
              </div>
            ))}
          </div>
          <div className="scoop-actions">
            <p className="scoop-note"><LeafIcon /> Each cup comes with a tiny spoon and a very big possibility of joy.</p>
            <button className="button button-dark" onClick={() => setBuilder({ open: true })}>
              Build your cup <ArrowIcon />
            </button>
          </div>
        </div>

        <div className="craving-feature">
          <div className="craving-photo">
            <img
              src={`${import.meta.env.BASE_URL}affogato-brownie.png`}
              alt="Vanilla affogato and pistachio gelato on a fudgy brownie"
            />
            <span className="photo-note" aria-hidden="true">the dream team</span>
          </div>
          <div className="craving-callouts">
            <article>
              <span className="menu-number">02</span>
              <div className="callout-title">
                <h3>Affogato</h3>
                <strong>{formatPrice(affogato.price)}</strong>
              </div>
              <p>Pick any scoop. We’ll pour a bold, hot espresso over it and let the beautiful melting begin.</p>
              <SpecialFlavourPicker
                special={affogato}
                selected={specialChoice[affogato.id]}
                onSelect={(id) => setSpecialChoice((c) => ({ ...c, [affogato.id]: id }))}
              />
              <button className="menu-add-large" onClick={() => addSpecial(affogato)}>
                Add an affogato <span>+</span>
              </button>
            </article>
            <article className="float-callout">
              <span className="menu-number">03</span>
              <div className="callout-title">
                <h3>Pre-biotic<br />Soda Float</h3>
                <strong>{formatPrice(sodaFloat.price)}</strong>
              </div>
              <p>Light, fizzy and gut-friendly, with a creamy scoop bobbing on top. Sunshine in a glass.</p>
              <SpecialFlavourPicker
                special={sodaFloat}
                selected={specialChoice[sodaFloat.id]}
                onSelect={(id) => setSpecialChoice((c) => ({ ...c, [sodaFloat.id]: id }))}
              />
              <button className="menu-add-large" onClick={() => addSpecial(sodaFloat)}>
                Make mine fizzy <span>+</span>
              </button>
            </article>
          </div>
        </div>

        <div className="menu-columns">
          <div className="menu-list menu-desserts">
            <div className="menu-list-title">
              <span className="menu-number">04</span>
              <div><span className="kicker">Something sweet</span><h3>Desserts</h3></div>
              <span className="tiny-cookie" aria-hidden="true" />
            </div>
            {desserts.map((item) => (
              <MenuRow key={item.id} item={item} onAdd={() => addMenuItem(item)} />
            ))}
          </div>

          <div className="menu-list menu-combos">
            <div className="menu-list-title">
              <span className="menu-number">05</span>
              <div><span className="kicker">Better together</span><h3>Gelato Combos</h3></div>
            </div>
            {combos.map((item) => (
              <MenuRow key={item.id} item={item} onAdd={() => addMenuItem(item)} />
            ))}
            <div className="add-ons">
              <span>Add a little extra</span>
              <p>Premium flavour <strong>+ {formatPrice(EXTRAS.premiumFlavour)}</strong></p>
              <p>Crunchy waffle cone <strong>+ {formatPrice(EXTRAS.waffleCone)}</strong></p>
            </div>
          </div>

          <div className="menu-list menu-coffee">
            <div className="menu-list-title">
              <span className="menu-number">06</span>
              <div><span className="kicker">A warm little sip</span><h3>Coffee</h3></div>
              <span className="coffee-steam" aria-hidden="true">〰</span>
            </div>
            {coffees.map((item) => (
              <MenuRow key={item.id} item={item} onAdd={() => addMenuItem(item)} />
            ))}
            <p className="coffee-note">Best enjoyed slowly, preferably with gelato.</p>
          </div>
        </div>
      </section>

      <section className="story-section" id="story">
        <div className="story-quote">
          <span className="kicker">Our little philosophy</span>
          <blockquote>
            “Dessert should feel like a <em>celebration</em>, not a calculation.”
          </blockquote>
          {/* TODO: Ask the owners for a real quote and use their real names */}
          <p>— The Guilt Free Gelato team</p>
        </div>
        {/* TODO: Check these three points with the shop */}
        <div className="story-details">
          <div className="story-stat">
            <span>01</span>
            <h3>Less sugar.<br />More flavor.</h3>
            <p>We let ripe fruit, roasted nuts and real cacao do the talking.</p>
          </div>
          <div className="story-stat">
            <span>02</span>
            <h3>Local by<br />nature.</h3>
            <p>Fresh milk and seasonal ingredients, sourced close to home.</p>
          </div>
          <div className="story-stat">
            <span>03</span>
            <h3>Made with<br />patience.</h3>
            <p>Slow-churned in tiny batches every morning, just for today.</p>
          </div>
        </div>
      </section>

      <section className="visit-section" id="visit">
        <div className="visit-hero">
          <span className="visit-arc" aria-hidden="true">come say ciao · stay for a scoop ·</span>
          <div className="visit-inner">
            <span className="kicker">Our happy place</span>
            <h2>Find your way to<br /><em>something delicious.</em></h2>
            <OpenStatusBadge status={status} />
            <p className="visit-hours">{hoursSummary()}</p>
            <a className="button button-light" href={directionsUrl} target="_blank" rel="noreferrer">
              Get directions <ArrowIcon />
            </a>
          </div>
          <div className="visit-sun" aria-hidden="true" />
        </div>

        <div className="visit-details">
          <div className="visit-card">
            <span className="kicker">When</span>
            <h3>Opening hours</h3>
            <table className="hours-table">
              <caption className="sr-only">Opening hours for each day of the week</caption>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                  const hours = HOURS[day]
                  return (
                    <tr key={day} className={day === today ? 'is-today' : undefined}>
                      <th scope="row">
                        {DAY_NAMES[day]}
                        {day === today && <span className="today-tag">Today</span>}
                      </th>
                      <td>{hours ? `${formatTime(hours.open)} – ${formatTime(hours.close)}` : 'Closed'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="visit-card">
            <span className="kicker">Where</span>
            <h3>Find us</h3>
            <address>
              {SHOP.addressLines.map((line) => (
                <span key={line}>{line}<br /></span>
              ))}
            </address>
            <ul className="visit-links">
              <li><a href={SHOP.phoneHref}>{SHOP.phone}</a></li>
              <li><a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></li>
              <li><a href={SHOP.instagramUrl} target="_blank" rel="noreferrer">{SHOP.instagramHandle} on Instagram</a></li>
            </ul>
          </div>

          <div className="visit-card map-card">
            <iframe
              title={`Map showing the location of ${SHOP.name}`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-inner">
          <div className="contact-intro">
            <span className="kicker">Say hello</span>
            <h2>Questions, parties<br /><em>or a little feedback?</em></h2>
            <p>
              Planning a birthday, an office treat or a wedding dessert table? Tell us about it
              and we’ll put together something delicious.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top" aria-label="Back to top">
          <span className="brand-mark">G</span>
          <span>Guilt Free<small>gelato</small></span>
        </a>
        <p>Gelato that loves you back.</p>
        <div className="footer-links">
          <a href={SHOP.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
          <a href="#menu">Menu</a>
          <a href="#story">Our story</a>
          <a href="#contact">Say hello</a>
        </div>
        <small>© {year} Guilt Free Gelato</small>
      </footer>

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <span>{toast.text}</span>
            <button onClick={openBag}>View bag</button>
          </div>
        )}
      </div>

      <CupBuilder
        open={builder.open}
        initialSizeId={builder.sizeId}
        initialFlavourId={builder.flavourId}
        onClose={closeBuilder}
        onAdd={addToBag}
      />
      <BagDrawer open={bagOpen} bag={bag} onClose={closeBag} onBrowse={browseFlavours} />
    </main>
  )
}
