import { useEffect, useState, type FormEvent } from 'react'
import { EXTRAS, findFlavor, flavors, scoopSizes } from '../data'
import { formatPrice, type NewBagItem } from '../lib/bag'
import { useDialog } from '../lib/useDialog'
import { CloseIcon } from './Icons'

type Props = {
  open: boolean
  initialSizeId?: string
  initialFlavourId?: string
  onClose: () => void
  onAdd: (item: NewBagItem) => void
}

// Pop-up where customers pick a cup size, its flavours and extras.
// Opens from a flavour card (flavour pre-picked) or a size row (size pre-picked).
export default function CupBuilder({ open, initialSizeId, initialFlavourId, onClose, onAdd }: Props) {
  const dialogRef = useDialog(open, onClose)
  const [sizeId, setSizeId] = useState('small')
  const [flavourIds, setFlavourIds] = useState<string[]>([])
  const [waffleCone, setWaffleCone] = useState(false)
  const [error, setError] = useState('')

  // Start fresh every time the builder opens
  useEffect(() => {
    if (!open) return
    setSizeId(initialSizeId ?? 'small')
    setFlavourIds(initialFlavourId ? [initialFlavourId] : [])
    setWaffleCone(false)
    setError('')
  }, [open, initialSizeId, initialFlavourId])

  const size = scoopSizes.find((s) => s.id === sizeId) ?? scoopSizes[0]
  const maxFlavours = size.maxFlavours
  const premiumCount = flavourIds.filter((id) => findFlavor(id)?.premium).length
  const total = size.price + premiumCount * EXTRAS.premiumFlavour + (waffleCone ? EXTRAS.waffleCone : 0)

  function chooseSize(id: string) {
    const newSize = scoopSizes.find((s) => s.id === id)
    if (!newSize) return
    setSizeId(id)
    // A smaller cup can't hold as many flavours, so drop the extras
    setFlavourIds((current) => current.slice(0, newSize.maxFlavours))
  }

  function toggleFlavour(id: string) {
    setError('')
    setFlavourIds((current) => {
      if (current.includes(id)) return current.filter((f) => f !== id)
      if (maxFlavours === 1) return [id] // one-flavour cups just swap the choice
      if (current.length >= maxFlavours) return current
      return [...current, id]
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (flavourIds.length === 0) {
      setError('Pick at least one flavour.')
      return
    }
    const names = flavourIds.map((id) => findFlavor(id)?.name).filter(Boolean)
    onAdd({
      name: `${size.name} gelato cup`,
      detail: [names.join(', '), waffleCone ? 'waffle cone' : ''].filter(Boolean).join(' · '),
      unitPrice: total,
    })
    onClose()
  }

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby="builder-title">
      <div className="modal-inner">
        <div className="modal-head">
          <div>
            <span className="kicker">Build your cup</span>
            <h2 id="builder-title">Choose your scoop mood.</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <fieldset className="builder-step">
            <legend>1. Size</legend>
            <div className="size-choices">
              {scoopSizes.map((s) => (
                <label className="choice-card" key={s.id}>
                  <input
                    type="radio"
                    name="cup-size"
                    value={s.id}
                    checked={s.id === sizeId}
                    onChange={() => chooseSize(s.id)}
                  />
                  <strong>{s.name}</strong>
                  <small>{s.detail} · {s.calories} cal</small>
                  <span className="choice-price">{formatPrice(s.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="builder-step" aria-describedby={error ? 'builder-error' : undefined}>
            <legend>
              2. Flavours{' '}
              <span className="step-hint">
                {flavourIds.length} of {maxFlavours} chosen
              </span>
            </legend>
            <div className="flavour-choices">
              {flavors.map((flavor) => {
                const checked = flavourIds.includes(flavor.id)
                const disabled = !checked && maxFlavours > 1 && flavourIds.length >= maxFlavours
                return (
                  <label className={`check-row${disabled ? ' is-disabled' : ''}`} key={flavor.id}>
                    <input
                      type="checkbox"
                      name="cup-flavour"
                      value={flavor.id}
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleFlavour(flavor.id)}
                    />
                    <span className="dot" style={{ background: flavor.color }} aria-hidden="true" />
                    {flavor.name}
                    {flavor.premium && <span className="premium-note">+{formatPrice(EXTRAS.premiumFlavour)}</span>}
                  </label>
                )
              })}
            </div>
            {error && (
              <p className="form-error" id="builder-error" role="alert">
                {error}
              </p>
            )}
          </fieldset>

          <fieldset className="builder-step">
            <legend>3. Extras</legend>
            <label className="check-row">
              <input type="checkbox" checked={waffleCone} onChange={(e) => setWaffleCone(e.target.checked)} />
              Crunchy waffle cone
              <span className="premium-note">+{formatPrice(EXTRAS.waffleCone)}</span>
            </label>
          </fieldset>

          <div className="modal-foot">
            <p className="modal-total" aria-live="polite">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </p>
            <button type="submit" className="button button-dark">
              Add to bag
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
