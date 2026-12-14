// Ringkasan pembayaran memakai ketentuan Masa Poto:
// down payment 50% dikunci saat booking, sisanya dilunasi 3 hari sebelum sesi.
// Add Ons ikut masuk subtotal sehingga DP dan pelunasan ikut menyesuaikan.
export function calculateTotals(lines, addOns = []) {
  const packageSubtotal = lines.reduce(
    (sum, line) => sum + (line.lineTotal ?? line.price * line.qty),
    0,
  )
  const addOnSubtotal = addOns.reduce(
    (sum, addOn) => sum + (addOn.lineTotal ?? addOn.price * (addOn.qty ?? 1)),
    0,
  )
  const subtotal = packageSubtotal + addOnSubtotal
  const dp = Math.round(subtotal * 0.5 * 100) / 100
  const remaining = Math.round((subtotal - dp) * 100) / 100
  return {
    subtotal,
    packageSubtotal,
    addOnSubtotal,
    shipping: 0,
    dp,
    remaining,
    total: subtotal,
  }
}

export function orderLineKey(line) {
  return `${line.productId}-${line.color ?? ''}-${line.capacity ?? ''}`
}

// Ringkasan pembayaran final satu pesanan: subtotal dikurangi potongan promo,
// lalu DP 50% dan sisa pelunasan setelah pelunasan yang sudah dicatat.
export function computeOrderTotals({ subtotal = 0, discount = 0, settlement = null } = {}) {
  const base = Math.max(0, Number(subtotal) || 0)
  const cut = Math.min(base, Math.max(0, Number(discount) || 0))
  const total = Math.max(0, base - cut)
  const dp = Math.round(total * 0.5 * 100) / 100
  const settled = Math.max(0, Number(settlement?.amount) || 0)
  const remaining = Math.max(0, Math.round((total - dp - settled) * 100) / 100)
  return {
    subtotal: base,
    discount: cut,
    dp,
    remaining,
    total,
  }
}
