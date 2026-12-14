// Ringkasan dan data keuangan dashboard dihitung dari sumber yang sama dengan
// Pesanan. Angka DP mengikuti totals yang tersimpan; pesanan lama tanpa totals
// memakai ketentuan 50% / 50% seperti di orderTotals.js.
import { computeOrderTotals } from './orderTotals.js'

export const ORDER_STATUSES = ['Menunggu', 'Disetujui', 'Selesai', 'Ditolak', 'Dibatalkan']

function amount(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

// Total, DP, dan sisa ikut memperhitungkan kode promo serta pelunasan yang
// sudah dicatat, sehingga angka di seluruh dashboard selalu konsisten.
export function orderFinance(order) {
  const money = computeOrderTotals({
    subtotal: order?.subtotal ?? order?.total,
    discount: order?.promo?.discount ?? 0,
    settlement: order?.settlement ?? null,
  })
  return {
    subtotal: money.subtotal,
    discount: money.discount,
    total: money.total,
    dp: money.dp,
    remaining: money.remaining,
    settlementAmount: amount(order?.settlement?.amount),
  }
}

export function financeSummary(orders = []) {
  const summary = {
    total: 0,
    dp: 0,
    remaining: 0,
    settled: 0,
    outstanding: 0,
    cancelled: 0,
    count: orders.length,
  }

  for (const order of orders) {
    const money = orderFinance(order)
    summary.total += money.total

    // Pesanan yang ditolak/dibatalkan tidak boleh ikut menambah DP diterima
    // atau sisa pelunasan: uangnya tidak masuk ke kas.
    if (order.status === 'Ditolak' || order.status === 'Dibatalkan') {
      summary.cancelled += money.total
      continue
    }

    summary.dp += money.dp
    summary.remaining += money.remaining

    if (order.status === 'Selesai') summary.settled += money.total
    else summary.outstanding += money.remaining
  }

  return summary
}

export function statusBreakdown(orders = []) {
  const gross = orders.reduce((sum, order) => sum + orderFinance(order).total, 0)

  return ORDER_STATUSES.map((status) => {
    const matching = orders.filter((order) => order.status === status)
    const money = matching.reduce(
      (acc, order) => {
        const next = orderFinance(order)
        acc.total += next.total
        acc.dp += next.dp
        acc.remaining += next.remaining
        return acc
      },
      { total: 0, dp: 0, remaining: 0 },
    )
    return {
      status,
      count: matching.length,
      ...money,
      share: gross > 0 ? Math.round((money.total / gross) * 100) : 0,
    }
  }).filter((row) => row.count > 0)
}

export function activityFeed(orders = [], limit = 6) {
  return orders
    .flatMap((order) =>
      (order.statusLog ?? []).map((entry, index) => ({
        id: `${order.id}-${entry.at}-${index}`,
        orderId: order.id,
        customer: order.customer?.name || 'Pelanggan',
        status: entry.status,
        by: entry.by || 'Admin',
        reason: entry.reason,
        at: entry.at,
      })),
    )
    .filter((item) => item.at)
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, limit)
}

export function formatActivityDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Paket dihitung dari teks item pesanan supaya tidak perlu mengubah struktur
// pesanan yang sudah tersimpan di localStorage.
export function packageBreakdown(orders = [], products = []) {
  return products
    .map((product) => {
      const matching = orders.filter((order) =>
        (order.items ?? []).some((item) => String(item).includes(product.name)),
      )
      return { name: product.name, count: matching.length, price: product.priceLabel }
    })
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
}
