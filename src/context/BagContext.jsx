import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const BagContext = createContext(null)

export function BagProvider({ children }) {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const [checkoutState, setCheckoutState] = useState('idle')
  const [orderReference, setOrderReference] = useState('')

  const openBag = useCallback(() => {
    setOpen(true)
    setCheckoutState('idle')
  }, [])

  const closeBag = useCallback(() => {
    setOpen(false)
  }, [])

  const addItem = useCallback((item) => {
    setCheckoutState('idle')
    setItems((previous) => {
      const existing = previous.find((entry) => entry.id === item.id)
      if (existing && item.merge !== false) {
        return previous.map((entry) =>
          entry.id === item.id
            ? { ...entry, qty: entry.qty + (item.qty ?? 1) }
            : entry,
        )
      }
      return [...previous, { qty: 1, ...item }]
    })
  }, [])

  const removeItem = useCallback((id) => {
    setItems((previous) => previous.filter((entry) => entry.id !== id))
  }, [])

  const setQuantity = useCallback((id, qty) => {
    setItems((previous) =>
      previous
        .map((entry) =>
          entry.id === id ? { ...entry, qty: Math.max(0, qty) } : entry,
        )
        .filter((entry) => entry.qty > 0),
    )
  }, [])

  const clearBag = useCallback(() => {
    setItems([])
    setCheckoutState('idle')
    setOrderReference('')
  }, [])

  const simulateCheckout = useCallback(() => {
    if (items.length === 0) return
    setOrderReference(`OB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`)
    setCheckoutState('complete')
  }, [items.length])

  const count = items.reduce((total, item) => total + item.qty, 0)
  const subtotal = items.reduce((total, item) => total + item.price * item.qty, 0)

  const value = useMemo(
    () => ({
      items,
      open,
      count,
      subtotal,
      checkoutState,
      orderReference,
      addItem,
      removeItem,
      setQuantity,
      clearBag,
      openBag,
      closeBag,
      simulateCheckout,
    }),
    [
      items,
      open,
      count,
      subtotal,
      checkoutState,
      orderReference,
      addItem,
      removeItem,
      setQuantity,
      clearBag,
      openBag,
      closeBag,
      simulateCheckout,
    ],
  )

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const context = useContext(BagContext)
  if (!context) throw new Error('useBag must be used inside BagProvider')
  return context
}
