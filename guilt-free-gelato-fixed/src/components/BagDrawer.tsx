import { useEffect, useState } from 'react'
import { formatPrice, type Bag } from '../lib/bag'
import { useDialog } from '../lib/useDialog'
import { ArrowIcon, CloseIcon } from './Icons'

type Props = {
  open: boolean
  bag: Bag
  onClose: () => void
  onBrowse: () => void
}

// Slide-out bag: shows items, lets people change quantities and check out for pickup.
export default function BagDrawer({ open, bag, onClose, onBrowse }: Props) {
  const dialogRef = useDialog(open, onClose)
  const [orderNumber, setOrderNumber] = useState<string | null>(null)
  const [orderTotal, setOrderTotal] = useState(0)
  const [orderItems, setOrderItems] = useState(bag.items)

  // Always reopen on the bag view, not an old order summary
  useEffect(() => {
    if (open) setOrderNumber(null)
  }, [open])

  // NOTE: There's no online ordering system yet, so checkout creates a pickup summary
  // the customer shows at the counter. Nothing is sent to the shop.
  function checkout() {
    setOrderItems(bag.items)
    setOrderTotal(bag.total)
    setOrderNumber(`GF-${Math.floor(1000 + Math.random() * 9000)}`)
    bag.clear()
  }

  const itemWord = bag.count === 1 ? 'item' : 'items'

  return (
    <dialog ref={dialogRef} className="bag-drawer" aria-labelledby="bag-title">
      <div className="drawer-inner">
        <div className="drawer-head">
          <div>
            <span className="kicker">{orderNumber ? 'Pickup summary' : 'Your bag'}</span>
            <h2 id="bag-title">{orderNumber ? `Order ${orderNumber}` : `${bag.count} ${itemWord}`}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close bag">
            <CloseIcon />
          </button>
        </div>

        {orderNumber ? (
          <>
            <div className="drawer-body">
              <p className="order-intro">Show this screen at the counter. We'll scoop it fresh and you pay when you pick up.</p>
              <ul className="bag-list">
                {orderItems.map((item) => (
                  <li className="summary-item" key={item.key}>
                    <div>
                      <h3>
                        {item.qty} × {item.name}
                      </h3>
                      {item.detail && <p>{item.detail}</p>}
                    </div>
                    <strong>{formatPrice(item.qty * item.unitPrice)}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <div className="drawer-foot">
              <p className="drawer-total">
                <span>To pay at the counter</span>
                <strong>{formatPrice(orderTotal)}</strong>
              </p>
              <button type="button" className="button button-dark" onClick={onClose}>
                Done
              </button>
            </div>
          </>
        ) : bag.items.length === 0 ? (
          <div className="drawer-body bag-empty">
            <p>Your bag is empty, but it doesn't have to be.</p>
            <button type="button" className="button button-dark" onClick={onBrowse}>
              Explore our flavors <ArrowIcon />
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <ul className="bag-list">
                {bag.items.map((item) => (
                  <li className="bag-item" key={item.key}>
                    <div>
                      <h3>{item.name}</h3>
                      {item.detail && <p>{item.detail}</p>}
                      <span className="bag-item-unit">{formatPrice(item.unitPrice)} each</span>
                    </div>
                    <strong className="bag-item-total">{formatPrice(item.qty * item.unitPrice)}</strong>
                    <div className="bag-item-controls">
                      <div className="qty">
                        <button
                          type="button"
                          onClick={() => bag.setQty(item.key, item.qty - 1)}
                          aria-label={`One fewer ${item.name}`}
                        >
                          −
                        </button>
                        <output aria-label={`Quantity of ${item.name}`}>{item.qty}</output>
                        <button
                          type="button"
                          onClick={() => bag.setQty(item.key, item.qty + 1)}
                          aria-label={`One more ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => bag.remove(item.key)}
                        aria-label={`Remove ${item.name} from bag`}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="drawer-foot">
              <p className="drawer-total" aria-live="polite">
                <span>Total</span>
                <strong>{formatPrice(bag.total)}</strong>
              </p>
              <p className="drawer-note">Order ahead, then pay when you pick up.</p>
              <button type="button" className="button button-dark" onClick={checkout}>
                Checkout for pickup <ArrowIcon />
              </button>
              <button type="button" className="link-button" onClick={bag.clear}>
                Empty bag
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
