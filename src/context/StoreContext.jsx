import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { prepareAssets, withAssetUrls } from '../lib/assets.js'
import { DEFAULT_PRODUCTS, formatPrice } from '../data/products.js'
import { DEFAULT_PROJECTS } from '../data/projects.js'
import { DEFAULT_LINKTREE_LINKS } from '../data/linktree.js'
import {
  CATALOG_PAGE_ID,
  DEFAULT_CATALOG_PAGE,
  DEFAULT_CATALOG_PACKAGES,
} from '../data/catalogPage.js'
import { DEFAULT_TEMPLATES } from '../data/templates.js'
import {
  DEFAULT_CLIENTS,
  DEFAULT_ORDERS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
} from '../data/defaults.js'
import { calculateTotals, computeOrderTotals } from '../data/orderTotals.js'
import { DEFAULT_PROMOS, normalizePromoCode } from '../data/promos.js'

const CART_KEY = 'photobot-cart-v1'

const StoreContext = createContext(null)

function phoneKey(value) {
  return String(value ?? '').replace(/\D/g, '')
}

function clientFromOrder(order) {
  const customer = order?.customer
  if (!customer?.phone || !phoneKey(customer.phone)) return null
  return {
    id: customer.clientId ?? `klien-${phoneKey(customer.phone)}`,
    name: customer.name || 'Pelanggan',
    phone: customer.phone,
    email: customer.email ?? '',
    address: customer.address ?? '',
    city: customer.city ?? '',
    instagram: customer.instagram ?? '',
    jenisPengantin: customer.jenisPengantin ?? '',
    namaAcara: customer.namaAcara ?? '',
    jenisAcara: customer.jenisAcara ?? '',
    tanggalAcara: customer.tanggalAcara ?? '',
    alamatRumah: customer.alamatRumah ?? '',
    notes: customer.notes ?? '',
  }
}

function mapUser(user) {
  if (!user) return null
  const email = String(user.email ?? '').toLowerCase()
  const derived =
    email
      .split('@')[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ') || 'Member'
  return {
    name: user.user_metadata?.name || (email === DEFAULT_PROFILE.email.toLowerCase() ? DEFAULT_PROFILE.name : derived),
    email,
  }
}

function readCart() {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function asList(rows, fallback) {
  return Array.isArray(rows) && rows.length ? rows.map((row) => withAssetUrls(row.data)) : fallback
}

function productPayload(product, index = 0) {
  return {
    id: product.id,
    name: product.name ?? '',
    category: product.category ?? null,
    price: Number(product.price) || 0,
    image: product.image ?? null,
    data: product,
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function projectPayload(project, index = 0) {
  return {
    id: project.id,
    name: project.name ?? '',
    category: project.category ?? null,
    year: project.year ?? null,
    image: project.image ?? null,
    data: project,
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function orderPayload(order) {
  const c = order.customer ?? {}
  return {
    id: order.id,
    order_date: order.date ?? new Date().toISOString().slice(0, 10),
    status: order.status ?? 'Menunggu',
    total: Number(order.total) || 0,
    subtotal: Number(order.subtotal ?? order.total) || 0,
    promo_code: order.promo?.code ?? '',
    discount: Number(order.promo?.discount) || 0,
    settlement_amount: Number(order.settlement?.amount) || 0,
    settlement_date: order.settlement?.date || null,
    customer_phone: c.phone ?? null,
    customer_name: c.name ?? '',
    bride_type: c.jenisPengantin ?? '',
    customer_email: c.email ?? '',
    customer_instagram: c.instagram ?? '',
    event_name: c.namaAcara ?? '',
    event_type: c.jenisAcara ?? '',
    event_date: c.tanggalAcara ?? '',
    event_city: c.city ?? '',
    event_address: c.address ?? '',
    home_address: c.alamatRumah ?? '',
    data: order,
  }
}

function clientPayload(client) {
  return {
    id: client.id,
    name: client.name ?? 'Pelanggan',
    phone: client.phone ?? null,
    phone_key: phoneKey(client.phone),
    email: client.email ?? null,
    instagram: client.instagram ?? '',
    bride_type: client.jenisPengantin ?? '',
    event_name: client.namaAcara ?? '',
    event_type: client.jenisAcara ?? '',
    event_date: client.tanggalAcara ?? '',
    event_city: client.city ?? '',
    event_address: client.address ?? '',
    home_address: client.alamatRumah ?? '',
    data: client,
    updated_at: new Date().toISOString(),
  }
}

function expensePayload(expense) {
  return {
    id: expense.id,
    expense_date: expense.date ?? null,
    title: expense.title ?? '',
    amount: Number(expense.amount) || 0,
    category: expense.category ?? null,
    data: expense,
    updated_at: new Date().toISOString(),
  }
}

function templatePayload(template) {
  return {
    id: template.id,
    type: template.type,
    title: template.title ?? null,
    is_default: Boolean(template.isDefault),
    data: template,
    updated_at: new Date().toISOString(),
  }
}

function catalogPackagePayload(pack, index = 0) {
  return {
    id: pack.id,
    category: pack.category ?? '',
    name: pack.name ?? '',
    tagline: pack.tagline ?? '',
    duration: pack.duration ?? '',
    description: pack.description ?? '',
    features: Array.isArray(pack.features) ? pack.features : [],
    sop: Array.isArray(pack.sop) ? pack.sop : [],
    price: Number(pack.price) || 0,
    image: pack.image ?? null,
    images: Array.isArray(pack.images) ? pack.images : [],
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function mapCatalogPackage(row) {
  return withAssetUrls({
    id: row.id,
    category: row.category ?? '',
    name: row.name ?? '',
    tagline: row.tagline ?? '',
    duration: row.duration ?? '',
    description: row.description ?? '',
    features: Array.isArray(row.features) ? row.features : [],
    sop: Array.isArray(row.sop) ? row.sop : [],
    price: Number(row.price) || 0,
    image: row.image ?? '',
    images: Array.isArray(row.images) ? row.images : [],
    sortOrder: row.sort_order ?? 0,
  })
}

function promoPayload(promo, index = 0) {
  return {
    id: promo.id,
    code: normalizePromoCode(promo.code),
    name: promo.name ?? '',
    discount: Number(promo.discount) || 0,
    start_date: promo.startDate || null,
    end_date: promo.endDate || null,
    quota: Number(promo.quota) || 0,
    active: promo.active !== false,
    note: promo.note ?? '',
    sort_order: Number.isFinite(promo.sortOrder) ? promo.sortOrder : index,
    updated_at: new Date().toISOString(),
  }
}

function mapPromo(row) {
  return {
    id: row.id,
    code: row.code ?? '',
    name: row.name ?? '',
    discount: Number(row.discount) || 0,
    startDate: row.start_date ?? '',
    endDate: row.end_date ?? '',
    quota: Number(row.quota) || 0,
    active: row.active !== false,
    note: row.note ?? '',
    sortOrder: row.sort_order ?? 0,
  }
}

function logError(table, error) {
  if (error) console.error(`Supabase: gagal menyimpan ${table}`, error)
}

// Aksi tulis memakai jalur gagal yang sama: catat ke konsol lalu lempar agar
// pemanggil bisa menampilkan umpan balik, bukan gagal senyap.
function assertOk(table, error) {
  if (!error) return
  logError(table, error)
  throw error
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [projects, setProjects] = useState([])
  const [linktreeLinks, setLinktreeLinks] = useState(DEFAULT_LINKTREE_LINKS)
  const [catalogPage, setCatalogPage] = useState(DEFAULT_CATALOG_PAGE)
  const [catalogPackages, setCatalogPackages] = useState([])
  const [promos, setPromos] = useState(DEFAULT_PROMOS)
  const [cart, setCart] = useState(readCart)
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [settings, setSettingsState] = useState(withAssetUrls(DEFAULT_SETTINGS))
  const [orders, setOrders] = useState([])
  const [templates, setTemplates] = useState([])
  const [auth, setAuth] = useState({ user: null })
  const [clients, setClients] = useState([])
  const [expenses, setExpenses] = useState([])
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)

  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // Public catalog is readable without a session; admin data is loaded on auth.
  const applySession = useCallback(async (session) => {
    setAuth({ user: mapUser(session?.user) })

    if (!session) {
      setOrders([])
      setClients([])
      setExpenses([])
      setLeads([])
      setTemplates([])
      setSettingsState(withAssetUrls(DEFAULT_SETTINGS))
      setProfile(DEFAULT_PROFILE)
      return
    }

    const userId = session.user.id
    setLeads([])
    const [orderRes, clientRes, expenseRes, templateRes, settingsRes, profileRes, linktreeRes] =
      await Promise.all([
        supabase.from('orders').select('data').order('created_at', { ascending: false }),
        supabase.from('clients').select('data').order('name'),
        supabase.from('expenses').select('data').order('expense_date', { ascending: false }),
        supabase.from('templates').select('data').order('type'),
        supabase.from('app_settings').select('data').eq('id', 1).maybeSingle(),
        supabase.from('profiles').select('data').eq('id', userId).maybeSingle(),
        supabase.from('linktree_links').select('*').order('sort_order').order('id'),
      ])

    const privateTables = [
      ['orders', orderRes, setOrders, []],
      ['clients', clientRes, setClients, []],
      ['expenses', expenseRes, setExpenses, []],
      ['templates', templateRes, setTemplates, DEFAULT_TEMPLATES],
    ]
    privateTables.forEach(([table, result, setter, fallback]) => {
      if (result.error) logError(table, result.error)
      else setter(asList(result.data, fallback))
    })

    if (settingsRes.error) logError('app_settings', settingsRes.error)
    else if (settingsRes.data) {
      setSettingsState(withAssetUrls(settingsRes.data.data ?? DEFAULT_SETTINGS))
    }

    if (linktreeRes.error) logError('linktree_links', linktreeRes.error)
    else setLinktreeLinks(linktreeRes.data ?? [])

    if (profileRes.error) logError('profiles', profileRes.error)
    else if (profileRes.data?.data) setProfile(profileRes.data.data)
    else {
      const user = mapUser(session.user)
      setProfile({
        name: user?.name ?? DEFAULT_PROFILE.name,
        email: user?.email ?? DEFAULT_PROFILE.email,
        joinedAt: new Date().toISOString().slice(0, 10),
      })
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadAll() {
      const [productRes, projectRes, linktreeRes, catalogRes, catalogPackagesRes, promosRes] =
        await Promise.all([
          supabase.from('products').select('data').order('sort_order'),
          supabase.from('projects').select('data').order('sort_order'),
          supabase.from('linktree_links').select('*').order('sort_order').order('id'),
          supabase.from('catalog_pages').select('*').eq('id', CATALOG_PAGE_ID).maybeSingle(),
          supabase.from('catalog_packages').select('*').order('sort_order').order('id'),
          supabase.from('promos').select('*').order('sort_order').order('id'),
        ])

      if (active) {
        if (productRes.error) logError('products', productRes.error)
        if (projectRes.error) logError('projects', projectRes.error)
        if (catalogRes.error) logError('catalog_pages', catalogRes.error)
        if (catalogPackagesRes.error) logError('catalog_packages', catalogPackagesRes.error)
        if (promosRes.error) logError('promos', promosRes.error)
        if (!promosRes.error) {
          setPromos((promosRes.data ?? []).map(mapPromo))
        }
        setCatalogPage({
          id: CATALOG_PAGE_ID,
          eyebrow: catalogRes.data?.eyebrow ?? DEFAULT_CATALOG_PAGE.eyebrow,
          title: catalogRes.data?.title ?? DEFAULT_CATALOG_PAGE.title,
          description: catalogRes.data?.description ?? DEFAULT_CATALOG_PAGE.description,
        })
        setCatalogPackages(
          catalogPackagesRes.error || !catalogPackagesRes.data?.length
            ? DEFAULT_CATALOG_PACKAGES
            : catalogPackagesRes.data.map(mapCatalogPackage),
        )
        if (linktreeRes.error) {
          logError('linktree_links', linktreeRes.error)
          setLinktreeLinks(DEFAULT_LINKTREE_LINKS)
        } else {
          setLinktreeLinks(linktreeRes.data ?? [])
        }
        setProducts(asList(productRes.data, DEFAULT_PRODUCTS))
        setProjects(asList(projectRes.data, DEFAULT_PROJECTS))
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (active) {
        await applySession(session)
        setLoading(false)
      }
    }

    loadAll().catch((error) => {
      console.error('Supabase: gagal memuat data awal', error)
      if (active) setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Token refresh tidak mengubah data bisnis; cukup segarkan identitas
      // pengguna agar token baru tidak memicu muat ulang seluruh tabel.
      if (event === 'TOKEN_REFRESHED') {
        setAuth({ user: mapUser(session?.user) })
        return
      }
      applySession(session).catch((error) => console.error('Supabase: auth change', error))
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [applySession])

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* penyimpanan penuh/di-nonaktifkan — abaikan */
    }
  }, [cart])

  // Cart stays in the browser: it is an ephemeral draft, not business data.
  const addToCart = useCallback((productId, options = {}) => {
    const { color, capacity, qty = 1 } = options
    setCart((prev) => {
      const key = (item) => `${item.productId}|${item.color ?? ''}|${item.capacity ?? ''}`
      const next = [...prev]
      const index = next.findIndex((item) => key(item) === `${productId}|${color ?? ''}|${capacity ?? ''}`)
      if (index >= 0) next[index] = { ...next[index], qty: next[index].qty + qty }
      else next.push({ productId, color, capacity, qty })
      return next
    })
  }, [])

  const updateQty = useCallback((productId, options, qty) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId &&
          (item.color ?? '') === (options.color ?? '') &&
          (item.capacity ?? '') === (options.capacity ?? '')
            ? { ...item, qty: Math.max(0, qty) }
            : item,
        )
        .filter((item) => item.qty > 0),
    )
  }, [])

  const removeFromCart = useCallback((productId, options = {}) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            (item.color ?? '') === (options.color ?? '') &&
            (item.capacity ?? '') === (options.capacity ?? '')
          ),
      ),
    )
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const saveProduct = useCallback(
    async (product) => {
      const next = await prepareAssets(product, 'products')
      const index = products.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('products')
        .upsert(productPayload(next, index >= 0 ? index : products.length))
      assertOk('products', error)
      setProducts((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [...prev, next],
      )
    },
    [products],
  )

  const deleteProduct = useCallback(
    async (id) => {
      const { error } = await supabase.from('products').delete().eq('id', id)
      assertOk('products', error)
      setProducts((prev) => prev.filter((item) => item.id !== id))
      setCart((prev) => prev.filter((item) => item.productId !== id))
    },
    [],
  )

  const saveProject = useCallback(
    async (project) => {
      const next = await prepareAssets(project, 'projects')
      const index = projects.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('projects')
        .upsert(projectPayload(next, index >= 0 ? index : projects.length))
      assertOk('projects', error)
      setProjects((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [projects],
  )

  const deleteProject = useCallback(async (id) => {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    assertOk('projects', error)
    setProjects((prev) => prev.filter((item) => item.id !== id))
  }, [])

  // Klien hasil turunan pesanan disimpan dengan satu jalur agar aturan
  // deduplikasi (id atau nomor telepon) konsisten di semua aksi pesanan.
  const upsertOrderClient = useCallback(async (client, { mergeExisting = false } = {}) => {
    if (!client) return
    const sameClient = (item) =>
      item.id === client.id ||
      (phoneKey(item.phone) && phoneKey(item.phone) === phoneKey(client.phone))
    const preparedClient = await prepareAssets(client, 'clients')
    const { error } = await supabase
      .from('clients')
      .upsert(clientPayload(preparedClient), { onConflict: 'id' })
    // Klien turunan bukan sumber kebenaran: kegagalannya dicatat saja agar
    // penyimpanan pesanan yang sudah berhasil tidak ikut dilaporkan gagal.
    logError('clients', error)
    if (error) return
    setClients((prev) => {
      if (!prev.some(sameClient)) return [preparedClient, ...prev]
      if (!mergeExisting) return prev
      return prev.map((item) => (sameClient(item) ? { ...item, ...preparedClient } : item))
    })
  }, [])

  const saveOrder = useCallback(
    async (order) => {
      const next = await prepareAssets(order, 'orders')
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      assertOk('orders', error)

      await upsertOrderClient(clientFromOrder(next))

      setOrders((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [upsertOrderClient],
  )

  const deleteOrder = useCallback(async (id) => {
    const { error } = await supabase.from('orders').delete().eq('id', id)
    assertOk('orders', error)
    setOrders((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const setOrderStatus = useCallback(
    async (id, status, by, reason) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return
      const entry = {
        status,
        at: new Date().toISOString(),
        by: by || 'Admin',
        ...(reason ? { reason } : {}),
      }
      const next = {
        ...current,
        status,
        statusLog: [...(current.statusLog ?? []), entry],
      }
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      assertOk('orders', error)
      setOrders((prev) => prev.map((order) => (order.id === id ? next : order)))
    },
    [orders],
  )

  const settleOrder = useCallback(
    async (id, settlement, by) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return false

      const nextSettlement = {
        amount: Math.max(0, Number(settlement.amount) || 0),
        date: settlement.date || new Date().toISOString().slice(0, 10),
        proof: settlement.proof || null,
      }
      const totals = computeOrderTotals({
        subtotal: current.subtotal ?? current.total,
        discount: current.promo?.discount ?? 0,
        settlement: nextSettlement,
      })
      const nextStatus = totals.remaining === 0 ? 'Selesai' : 'Disetujui'

      const prepared = await prepareAssets(
        {
          ...current,
          subtotal: totals.subtotal,
          total: totals.total,
          totals,
          settlement: nextSettlement,
          status: nextStatus,
          statusLog: [
            ...(current.statusLog ?? []),
            {
              status: nextStatus,
              at: new Date().toISOString(),
              by: by || 'Admin',
              reason: 'Pelunasan dan bukti transfer dicatat',
            },
          ],
        },
        'orders',
      )

      const { error } = await supabase.from('orders').upsert(orderPayload(prepared))
      assertOk('orders', error)

      setOrders((prev) => prev.map((order) => (order.id === id ? prepared : order)))
      return true
    },
    [orders],
  )

  // Setujui pesanan: ubah status lalu buat/perbarui klien dari data pengantin.
  const approveOrder = useCallback(
    async (id, by) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return false

      const next = {
        ...current,
        status: 'Disetujui',
        statusLog: [
          ...(current.statusLog ?? []),
          { status: 'Disetujui', at: new Date().toISOString(), by: by || 'Admin' },
        ],
      }
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      assertOk('orders', error)
      setOrders((prev) => prev.map((order) => (order.id === id ? next : order)))

      await upsertOrderClient(clientFromOrder(next), { mergeExisting: true })

      return true
    },
    [orders, upsertOrderClient],
  )

  // Riwayat chat pelunasan: catat setiap pengiriman pesan penagihan.
  const logSettlementChat = useCallback(
    async (id, entry) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return false
      const next = {
        ...current,
        settlementChat: [
          ...(current.settlementChat ?? []),
          {
            at: new Date().toISOString(),
            by: entry.by || 'Admin',
            channel: entry.channel || 'WhatsApp',
            amount: Number(entry.amount) || 0,
            text: entry.text ?? '',
          },
        ],
      }
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      assertOk('orders', error)
      setOrders((prev) => prev.map((order) => (order.id === id ? next : order)))
      return true
    },
    [orders],
  )

  const saveTemplate = useCallback(
    async (template) => {
      const next = await prepareAssets(template, 'templates')
      const cleared = next.isDefault
        ? templates.map((item) => (item.type === next.type ? { ...item, isDefault: false } : item))
        : templates
      const list = cleared.some((item) => item.id === next.id)
        ? cleared.map((item) => (item.id === next.id ? { ...item, ...next } : item))
        : [next, ...cleared]
      const changed = list.filter(
        (item) => item.id === next.id || (cleared.some((old) => old.id === item.id && old.isDefault) && !item.isDefault),
      )
      const { error } = await supabase.from('templates').upsert(changed.map(templatePayload))
      assertOk('templates', error)
      setTemplates(list)
    },
    [templates],
  )

  const deleteTemplate = useCallback(async (id) => {
    const { error } = await supabase.from('templates').delete().eq('id', id)
    assertOk('templates', error)
    setTemplates((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveClient = useCallback(
    async (client) => {
      const next = await prepareAssets(client, 'clients')
      const { error } = await supabase.from('clients').upsert(clientPayload(next))
      assertOk('clients', error)
      setClients((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [],
  )

  const deleteClient = useCallback(async (id) => {
    const { error } = await supabase.from('clients').delete().eq('id', id)
    assertOk('clients', error)
    setClients((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveExpense = useCallback(
    async (expense) => {
      const next = await prepareAssets(expense, 'expenses')
      const { error } = await supabase.from('expenses').upsert(expensePayload(next))
      assertOk('expenses', error)
      setExpenses((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [],
  )

  const deleteExpense = useCallback(async (id) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    assertOk('expenses', error)
    setExpenses((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveProfile = useCallback(
    async (draft) => {
      const next = await prepareAssets(draft, 'profiles')
      setProfile(next)
      const user = supabase.auth.getUser ? (await supabase.auth.getUser()).data.user : null
      setAuth((prev) =>
        prev.user ? { ...prev, user: { ...prev.user, name: next.name, email: next.email } } : prev,
      )

      if (!user) return
      const { error } = await supabase
        .from('profiles')
        .update({
          name: next.name ?? null,
          email: next.email ?? user.email,
          data: next,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
      assertOk('profiles', error)
      if (next.name) {
        const { error: authError } = await supabase.auth.updateUser({
          data: { name: next.name },
        })
        if (authError) console.error('Supabase: gagal memperbarui nama pengguna', authError)
      }
    },
    [],
  )

  const setSettings = useCallback((updater) => {
    const next =
      typeof updater === 'function' ? updater(settingsRef.current) : { ...settingsRef.current, ...updater }
    settingsRef.current = next
    setSettingsState(next)
    return supabase
      .from('app_settings')
      .upsert({ id: 1, data: next, updated_at: new Date().toISOString() })
      .then(({ error }) => assertOk('app_settings', error))
  }, [])

  // Hero beranda disimpan terpisah agar gambar berbasis data URL diunggah
  // dulu ke Storage sebelum baris app_settings diperbarui.
  const saveHeroSlides = useCallback(async (slides) => {
    const prepared = await prepareAssets(slides ?? [], 'hero')
    const next = { ...settingsRef.current, heroSlides: prepared }
    settingsRef.current = next
    setSettingsState(next)
    const { error } = await supabase
      .from('app_settings')
      .upsert({ id: 1, data: next, updated_at: new Date().toISOString() })
    assertOk('app_settings', error)
    return true
  }, [])

  const saveLinktreeLink = useCallback(async (link) => {
    const payload = {
      title: String(link.title ?? '').trim(),
      url: String(link.url ?? '').trim(),
      description: String(link.description ?? '').trim(),
      is_active: Boolean(link.is_active),
      sort_order: Math.max(0, Number(link.sort_order) || 0),
      updated_at: new Date().toISOString(),
    }
    const request = link.id
      ? supabase.from('linktree_links').update(payload).eq('id', link.id)
      : supabase.from('linktree_links').insert(payload)
    const { data, error } = await request.select('*').single()
    if (error) {
      logError('linktree_links', error)
      throw error
    }
    setLinktreeLinks((prev) =>
      [...prev.filter((item) => item.id !== data.id), data].sort(
        (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
      ),
    )
    return data
  }, [])

  const deleteLinktreeLink = useCallback(async (id) => {
    const { error } = await supabase.from('linktree_links').delete().eq('id', id)
    if (error) {
      logError('linktree_links', error)
      throw error
    }
    setLinktreeLinks((prev) => prev.filter((link) => link.id !== id))
  }, [])

  const submitPublicLead = useCallback(async (lead) => {
    const payload = {
      name: String(lead.name ?? '').trim(),
      whatsapp: String(lead.whatsapp ?? '').trim(),
      event_category: String(lead.event_category ?? 'Wedding').trim(),
      source: String(lead.source ?? 'Website').trim(),
      event_location: String(lead.event_location ?? '').trim(),
      event_date: String(lead.event_date ?? '').trim(),
      notes: String(lead.notes ?? '').trim(),
      attachment_path: String(lead.attachment_path ?? '').trim() || null,
      status: 'Baru',
    }
    const { error } = await supabase.from('leads').insert(payload)
    if (error) {
      logError('leads', error)
      throw error
    }
    return payload
  }, [])

  const saveLead = useCallback(async (lead) => {
    const payload = {
      name: String(lead.name ?? '').trim(),
      whatsapp: String(lead.whatsapp ?? '').trim(),
      event_category: String(lead.event_category ?? 'Wedding').trim(),
      source: String(lead.source ?? 'Website').trim(),
      event_location: String(lead.event_location ?? '').trim(),
      event_date: String(lead.event_date ?? '').trim(),
      notes: String(lead.notes ?? '').trim(),
      status: String(lead.status ?? 'Baru').trim() || 'Baru',
      admin_notes: String(lead.admin_notes ?? '').trim(),
      updated_at: new Date().toISOString(),
    }
    const request = lead.id
      ? supabase.from('leads').update(payload).eq('id', lead.id)
      : supabase.from('leads').insert(payload)
    const { data, error } = await request.select('*').single()
    if (error) {
      logError('leads', error)
      throw error
    }
    setLeads((prev) => [data, ...prev.filter((item) => item.id !== data.id)])
    return data
  }, [])

  const deleteLead = useCallback(async (id) => {
    const { error } = await supabase.from('leads').delete().eq('id', id)
    if (error) {
      logError('leads', error)
      throw error
    }
    setLeads((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveCatalogPage = useCallback(async (page) => {
    const next = {
      id: CATALOG_PAGE_ID,
      eyebrow: String(page.eyebrow ?? '').trim(),
      title: String(page.title ?? '').trim(),
      description: String(page.description ?? '').trim(),
      updated_at: new Date().toISOString(),
    }
    const { error: pageError } = await supabase.from('catalog_pages').upsert(next)
    if (pageError) {
      logError('catalog_pages', pageError)
      throw pageError
    }
    setCatalogPage(next)
    return next
  }, [])

  const saveCatalogPackage = useCallback(
    async (pack) => {
      const next = await prepareAssets(pack, 'catalog-packages')
      const index = catalogPackages.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('catalog_packages')
        .upsert(catalogPackagePayload(next, index >= 0 ? index : catalogPackages.length))
      logError('catalog_packages', error)
      if (error) throw error
      setCatalogPackages((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [...prev, next],
      )
      return next
    },
    [catalogPackages],
  )

  const deleteCatalogPackage = useCallback(async (id) => {
    const { error } = await supabase.from('catalog_packages').delete().eq('id', id)
    logError('catalog_packages', error)
    if (error) throw error
    setCatalogPackages((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const savePromo = useCallback(
    async (promo) => {
      const index = promos.findIndex((item) => item.id === promo.id)
      const next = { ...promo, sortOrder: index >= 0 ? index : promos.length }
      const { error } = await supabase
        .from('promos')
        .upsert(promoPayload(next, next.sortOrder), { onConflict: 'id' })
      logError('promos', error)
      if (error) throw error
      setPromos((prev) =>
        index >= 0 ? prev.map((item) => (item.id === next.id ? next : item)) : [...prev, next],
      )
      return next
    },
    [promos],
  )

  const deletePromo = useCallback(async (id) => {
    const { error } = await supabase.from('promos').delete().eq('id', id)
    logError('promos', error)
    if (error) throw error
    setPromos((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const resetAll = useCallback(async () => {
    const clearTables = [
      'products',
      'projects',
      'orders',
      'clients',
      'expenses',
      'templates',
      'catalog_packages',
      'promos',
      'app_settings',
    ]
    const clears = await Promise.all([
      supabase.from('products').delete().neq('id', ''),
      supabase.from('projects').delete().neq('id', ''),
      supabase.from('orders').delete().neq('id', ''),
      supabase.from('clients').delete().neq('id', ''),
      supabase.from('expenses').delete().neq('id', ''),
      supabase.from('templates').delete().neq('id', ''),
      supabase.from('catalog_packages').delete().neq('id', ''),
      supabase.from('promos').delete().neq('id', ''),
      supabase.from('app_settings').delete().eq('id', 1),
    ])
    clears.forEach(({ error }, index) => assertOk(clearTables[index], error))

    const seedTables = [
      'products',
      'projects',
      'orders',
      'clients',
      'templates',
      'catalog_packages',
      'app_settings',
    ]
    const seeds = await Promise.all([
      supabase.from('products').insert(DEFAULT_PRODUCTS.map((item, index) => productPayload(item, index))),
      supabase.from('projects').insert(DEFAULT_PROJECTS.map((item, index) => projectPayload(item, index))),
      supabase.from('orders').insert(DEFAULT_ORDERS.map(orderPayload)),
      supabase.from('clients').insert(DEFAULT_CLIENTS.map(clientPayload)),
      supabase.from('templates').insert(DEFAULT_TEMPLATES.map(templatePayload)),
      supabase.from('catalog_packages').insert(DEFAULT_CATALOG_PACKAGES.map((item, index) => catalogPackagePayload(item, index))),
      supabase.from('app_settings').insert({ id: 1, data: DEFAULT_SETTINGS }),
    ])
    seeds.forEach(({ error }, index) => assertOk(seedTables[index], error))

    setProducts(DEFAULT_PRODUCTS)
    setProjects(DEFAULT_PROJECTS)
    setOrders(DEFAULT_ORDERS)
    setClients(DEFAULT_CLIENTS)
    setTemplates(DEFAULT_TEMPLATES)
    setCatalogPackages(DEFAULT_CATALOG_PACKAGES)
    setPromos(DEFAULT_PROMOS)
    setExpenses([])
    setCart([])
    setProfile(DEFAULT_PROFILE)
    settingsRef.current = withAssetUrls(DEFAULT_SETTINGS)
    setSettingsState(withAssetUrls(DEFAULT_SETTINGS))
    setAuth((prev) =>
      prev.user ? { ...prev, user: { name: DEFAULT_PROFILE.name, email: prev.user.email } } : prev,
    )
  }, [])

  const placeOrder = useCallback(
    ({ lines, addOns = [], total, promo = null, proof, customer }) => {
      let id = 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
      while (orders.some((order) => order.id === id)) {
        id = 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
      }
      const baseTotals = calculateTotals(lines, addOns ?? [])
      const saleTotals = computeOrderTotals({
        subtotal: baseTotals.subtotal,
        discount: promo?.discount ?? 0,
      })
      const order = {
        id,
        date: new Date().toISOString().slice(0, 10),
        status: 'Menunggu',
        subtotal: saleTotals.subtotal,
        total: total ?? saleTotals.total,
        promo: promo ?? null,
        items: [
          ...lines.map(
            (line) =>
              `${line.name}${line.color ? ` · ${line.color}` : ''}${line.capacity ? ` · ${line.capacity}` : ''}`,
          ),
          ...addOns.map(
            (addOn) =>
              `${addOn.label} × ${addOn.qty} (${formatPrice(addOn.lineTotal ?? addOn.price * addOn.qty)})`,
          ),
        ],
        addOns,
        totals: {
          ...baseTotals,
          subtotal: saleTotals.subtotal,
          discount: saleTotals.discount,
          dp: saleTotals.dp,
          remaining: saleTotals.remaining,
          total: saleTotals.total,
        },
        note: '',
        proof: proof ?? null,
        customer: customer ?? null,
      }
      const client = clientFromOrder(order)

      ;(async () => {
        const preparedOrder = await prepareAssets(order, 'orders')
        const { error } = await supabase
          .from('orders')
          .insert(orderPayload(preparedOrder), { onConflict: 'id', ignoreDuplicates: true })
        logError('orders', error)
        if (client) {
          const preparedClient = await prepareAssets(client, 'clients')
          const { error: clientError } = await supabase
            .from('clients')
            .insert(clientPayload(preparedClient), { onConflict: 'id', ignoreDuplicates: true })
          logError('clients', clientError)
        }
      })().catch((error) => console.error('Supabase: gagal mengirim pesanan', error))

      setOrders((prev) => [order, ...prev])
      if (client) {
        setClients((prev) =>
          prev.some(
            (item) =>
              item.id === client.id ||
              (phoneKey(item.phone) && phoneKey(item.phone) === phoneKey(client.phone)),
          )
            ? prev
            : [client, ...prev],
        )
      }
      return order
    },
    [orders],
  )

  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    const user = mapUser(data.user)
    setAuth({ user })
    return user
  }, [])

  const signUp = useCallback(async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    if (error) throw error
    if (data.session) setAuth({ user: mapUser(data.session.user) })
    return data
  }, [])

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Supabase: gagal keluar', error)
    setAuth({ user: null })
  }, [])

  const cartLines = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId)
          if (!product) return null
          return {
            ...item,
            name: product.name,
            price: product.price,
            currency: product.currency,
            image: product.image,
            // Detail paket ikut dibawa agar bisa ditampilkan di keranjang & checkout.
            tagline: product.tagline,
            eyebrow: product.eyebrow,
            duration: product.duration,
            description: product.description,
            features: product.features ?? [],
            lineTotal: product.price * item.qty,
          }
        })
        .filter(Boolean),
    [cart, products],
  )

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])
  const cartSubtotal = useMemo(() => cartLines.reduce((sum, line) => sum + line.lineTotal, 0), [cartLines])

  // Identitas nilai konteks dijaga stabil lewat useMemo: provider yang
  // dirender ulang tanpa perubahan state/aksi tidak lagi memaksa seluruh
  // konsumen useStore() ikut render ulang.
  const value = useMemo(
    () => ({
      products,
      projects,
      linktreeLinks,
      catalogPage,
      catalogPackages,
      promos,
      cart,
      cartLines,
      cartCount,
      cartSubtotal,
      profile,
      settings,
      orders,
      templates,
      auth,
      clients,
      expenses,
      leads,
      loading,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      saveProduct,
      deleteProduct,
      saveProject,
      deleteProject,
      saveOrder,
      deleteOrder,
      setOrderStatus,
      approveOrder,
      settleOrder,
      logSettlementChat,
      saveTemplate,
      deleteTemplate,
      saveClient,
      deleteClient,
      saveExpense,
      deleteExpense,
      resetAll,
      placeOrder,
      login,
      signUp,
      logout,
      setProfile: saveProfile,
      setSettings,
      saveHeroSlides,
      saveLinktreeLink,
      deleteLinktreeLink,
      submitPublicLead,
      saveLead,
      deleteLead,
      saveCatalogPage,
      saveCatalogPackage,
      deleteCatalogPackage,
      savePromo,
      deletePromo,
    }),
    [
      products,
      projects,
      linktreeLinks,
      catalogPage,
      catalogPackages,
      promos,
      cart,
      cartLines,
      cartCount,
      cartSubtotal,
      profile,
      settings,
      orders,
      templates,
      auth,
      clients,
      expenses,
      leads,
      loading,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      saveProduct,
      deleteProduct,
      saveProject,
      deleteProject,
      saveOrder,
      deleteOrder,
      setOrderStatus,
      approveOrder,
      settleOrder,
      logSettlementChat,
      saveTemplate,
      deleteTemplate,
      saveClient,
      deleteClient,
      saveExpense,
      deleteExpense,
      resetAll,
      placeOrder,
      login,
      signUp,
      logout,
      saveProfile,
      setSettings,
      saveHeroSlides,
      saveLinktreeLink,
      deleteLinktreeLink,
      submitPublicLead,
      saveLead,
      deleteLead,
      saveCatalogPage,
      saveCatalogPackage,
      deleteCatalogPackage,
      savePromo,
      deletePromo,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return context
}
