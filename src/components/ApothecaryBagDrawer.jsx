import { ArrowRight, Check, Minus, Plus, X } from 'lucide-react'
import { useBag } from '../context/BagContext'
import { scrollToId } from '../lib/smoothScroll'
import SlideOver from './SlideOver'

function CustomBottleThumb({ color = '#C87A42' }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-moss">
      <div
        className="relative h-[72%] w-[42%] border border-[#2A1005]"
        style={{
          background: `linear-gradient(90deg, #3A1A08 0%, ${color} 36%, #E6B175 52%, #8A4A1C 78%, #2C1206 100%)`,
          borderRadius: '38% 38% 4px 4px / 12% 12% 3px 3px',
          boxShadow: 'inset 0 2px 2px rgba(255,240,210,0.25), 0 8px 16px -8px rgba(0,0,0,0.6)',
        }}
      >
        <div className="absolute left-[18%] top-[38%] h-[34%] w-[64%] bg-[#F7F3EA]">
          <div className="mx-auto mt-[18%] h-px w-[70%] bg-ink/30" />
          <div className="mx-auto mt-[12%] h-px w-[52%] bg-ink/20" />
          <div className="mx-auto mt-[10%] h-px w-[60%] bg-ink/15" />
        </div>
        <div className="absolute -top-[10%] left-1/2 h-[12%] w-[72%] -translate-x-1/2 border border-[#0B0B0A] bg-[linear-gradient(90deg,#151513,#3E3D39,#252522,#4A4843,#211F1D)]" />
      </div>
    </div>
  )
}

function BagItem({ item, setQuantity, removeItem }) {
  return (
    <div className="grid grid-cols-[74px_1fr] gap-4 border-b border-ink/10 py-5">
      <div className="aspect-[3/4] overflow-hidden bg-linen">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover image-tone"
            loading="lazy"
          />
        ) : (
          <CustomBottleThumb color={item.color} />
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="label-mono text-[6.5px] text-ink/30">
                {item.custom ? 'BESPOKE COMPOUND / 048' : 'SIGNATURE EDITION'}
              </div>
              <h3 className="mt-1 font-serif text-[20px] font-light leading-[1.05] tracking-[-0.01em] text-ink">
                {item.name}
              </h3>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-ink/65">
              ${item.price * item.qty}
            </span>
          </div>

          <div className="mt-1.5 font-mono text-[7.5px] uppercase leading-relaxed tracking-[0.06em] text-ink/40">
            {item.meta}
            {item.profile ? (
              <>
                <br />
                {item.profile}
              </>
            ) : null}
            {item.formula ? (
              <>
                <br />
                {item.formula}
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center border border-ink/20">
            <button
              type="button"
              onClick={() => setQuantity(item.id, item.qty - 1)}
              className="grid h-7 w-7 place-items-center text-ink/55 transition-colors hover:bg-linen hover:text-ink"
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <Minus size={11} strokeWidth={1.2} />
            </button>
            <span className="w-7 text-center font-mono text-[9px] tabular-nums text-ink">
              {String(item.qty).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(item.id, item.qty + 1)}
              className="grid h-7 w-7 place-items-center text-ink/55 transition-colors hover:bg-linen hover:text-ink"
              aria-label={`Increase quantity of ${item.name}`}
            >
              <Plus size={11} strokeWidth={1.2} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => removeItem(item.id)}
            className="font-mono text-[7px] uppercase tracking-[0.12em] text-ink/30 underline decoration-ink/15 underline-offset-2 transition-colors hover:text-ink"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ApothecaryBagDrawer() {
  const {
    items,
    open,
    count,
    subtotal,
    closeBag,
    setQuantity,
    removeItem,
    checkoutState,
    orderReference,
    simulateCheckout,
    clearBag,
  } = useBag()

  const leaveToEditions = () => {
    closeBag()
    window.setTimeout(() => scrollToId('editions'), 80)
  }

  return (
    <SlideOver
      open={open}
      onClose={closeBag}
      labelledBy="bag-title"
      widthClass="w-full max-w-[520px]"
      zIndex={170}
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-20 border-b border-ink/12 bg-vellum/95 px-5 py-4 backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="label-mono text-[7px] text-ink/35">
                Apothecary Bag / {String(count).padStart(2, '0')}
              </div>
              <h2
                id="bag-title"
                className="mt-1 font-serif text-[30px] font-light leading-[0.92] tracking-[-0.025em] text-ink"
              >
                Your <em className="italic">selection</em>.
              </h2>
            </div>
            <button
              type="button"
              onClick={closeBag}
              className="mt-1 flex items-center gap-2 label-mono text-[8px] text-ink/55 transition-colors hover:text-ink"
              aria-label="Close apothecary bag"
            >
              CLOSE
              <X size={15} strokeWidth={1.2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {checkoutState === 'complete' ? (
          <div className="flex flex-1 flex-col px-5 py-8">
            <div className="flex h-12 w-12 items-center justify-center border border-ink bg-ink text-vellum">
              <Check size={24} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-serif text-[34px] font-light leading-[0.92] tracking-[-0.03em] text-ink">
              Order <em className="italic">recorded</em>.
            </h3>
            <p className="mt-3 max-w-sm text-[12.5px] leading-[1.8] text-ink/55">
              Your selection has been reserved and sent to the compounding bench. A
              studio invoice will follow by email. Nothing has been charged in this
              preview.
            </p>

            <div className="mt-6 border border-ink/15 bg-linen/40 p-4">
              <div className="flex items-center justify-between border-b border-ink/12 pb-2">
                <span className="label-mono text-[7px] text-ink/35">Order reference</span>
                <span className="label-mono text-[8px] text-amber">{orderReference}</span>
              </div>
              <div className="mt-2 space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4">
                    <span className="font-serif text-[15px] font-light text-ink/75">
                      {item.name} <span className="font-mono text-[8px] text-ink/30">×{item.qty}</span>
                    </span>
                    <span className="font-mono text-[8px] text-ink/55">${item.price * item.qty}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-ink/12 pt-2">
                <span className="label-mono text-[7px] text-ink/35">Total</span>
                <span className="font-mono text-[11px] text-ink">${subtotal}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 label-mono text-[6.5px] text-ink/30">
              <span>COMPOUNDED IN 3–5 DAYS</span>
              <span>BATCH 048 / KYOTO — GRASSE</span>
            </div>

            <div className="mt-auto border-t border-ink/10 pb-1 pt-4">
              <div className="label-mono text-[6.5px] text-ink/30">PACKING NOTE</div>
              <p className="mt-1.5 max-w-sm font-serif text-[17px] font-light italic leading-[1.35] text-ink/50">
                Bottles are wrapped in unbleached cotton and sealed with the batch card.
                Nothing is dispatched before it has rested.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                clearBag()
                closeBag()
              }}
              className="mt-3 flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3.5 text-vellum transition-colors hover:bg-moss"
            >
              <span className="label-mono text-[9px]">Start a new selection</span>
              <ArrowRight size={14} strokeWidth={1.2} aria-hidden="true" />
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col px-5 py-10">
            <div className="label-mono text-[7px] text-ink/30">Empty bag / 00</div>
            <p className="mt-4 max-w-sm font-serif text-[26px] font-light leading-[1.05] tracking-[-0.02em] text-ink/70">
              Nothing chosen yet. The archive is arranged by weight, not by urgency.
            </p>
            <p className="mt-3 max-w-sm text-[11.5px] leading-[1.8] text-ink/45">
              Editions are compounded only after they are ordered. You can also compose a
              fifty-millilitre formula at the lab bench and add it here with your own label.
            </p>
            <button
              type="button"
              onClick={leaveToEditions}
              className="mt-7 flex w-full items-center justify-between gap-4 border border-ink px-4 py-3 text-ink transition-colors hover:bg-ink hover:text-vellum"
            >
              <span className="label-mono text-[9px]">Return to the editions</span>
              <ArrowRight size={14} strokeWidth={1.2} aria-hidden="true" />
            </button>
            <div className="mt-auto pt-8 label-mono text-[6.5px] leading-relaxed text-ink/25">
              Complimentary shipping / refillable bottles / taxes included
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col px-5">
              {items.map((item) => (
                <BagItem
                  key={item.id}
                  item={item}
                  setQuantity={setQuantity}
                  removeItem={removeItem}
                />
              ))}
              <div className="mt-auto border-t border-ink/10 pb-5 pt-5">
                <div className="flex items-center justify-between label-mono text-[6.5px] text-ink/30">
                  <span>A NOTE FROM THE BENCH</span>
                  <span>048</span>
                </div>
                <p className="mt-2 max-w-sm font-serif text-[18px] font-light italic leading-[1.35] text-ink/55">
                  The bottle is filled after the order, not before. Allow the liquid a week
                  to settle.
                </p>
              </div>
            </div>

            <div className="sticky bottom-0 border-t border-ink/12 bg-vellum/95 px-5 py-4 backdrop-blur-md">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="label-mono text-[7px] text-ink/35">Subtotal</div>
                  <div className="mt-1 font-mono text-[16px] tabular-nums text-ink">
                    ${subtotal}
                  </div>
                </div>
                <div className="text-right label-mono text-[6.5px] leading-relaxed text-ink/30">
                  SHIPPING INCLUDED
                  <br />
                  TAXES INCLUDED
                </div>
              </div>

              <p className="mt-2 text-[9.5px] italic leading-relaxed text-ink/40">
                Each bottle is compounded after checkout and labelled by hand. Allow
                three to five working days before dispatch.
              </p>

              <button
                type="button"
                onClick={simulateCheckout}
                className="group mt-3 flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3.5 text-vellum transition-colors hover:bg-moss"
              >
                <span className="label-mono text-[9px]">Proceed to checkout</span>
                <span className="flex items-center gap-4 font-mono text-[10px]">
                  ${subtotal}
                  <ArrowRight
                    size={14}
                    strokeWidth={1.2}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>

              <div className="mt-2 flex items-center justify-between gap-2 label-mono text-[6px] text-ink/25">
                <span>SECURE STUDIO CHECKOUT</span>
                <span>REFILLS AT COST / FOR LIFE</span>
              </div>
            </div>
          </>
        )}
      </div>
    </SlideOver>
  )
}
