import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildFinanceDetailSections } from '../../utils/financeUtils.jsx'
import { orderFinance } from '../../data/dashboard.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardFormPath, dashboardPath } from '../../routes/paths.js'

// Halaman penuh detail keuangan. `kind` menentukan pemasukan atau pengeluaran.
export default function FinanceDetailPage({ kind = 'income' }) {
  const { id } = useParams()
  const { orders, expenses } = useStore()
  const isIncome = kind === 'income'

  const record = isIncome
    ? orders.find((order) => order.id === id)
    : expenses.find((item) => item.id === id)
  const detail = record
    ? {
        type: isIncome ? 'income' : 'expense',
        data: isIncome ? { ...record, ...orderFinance(record) } : record,
      }
    : null

  usePageTitle(isIncome ? 'Detail pemasukan' : 'Detail pengeluaran')

  const eyebrow = isIncome ? 'Detail pemasukan' : 'Detail pengeluaran'
  const backTo = dashboardPath(D.finance)
  const backLabel = 'Kembali ke keuangan'

  if (!detail) {
    return (
      <DetailPage eyebrow={eyebrow} title="Data tidak ditemukan" backTo={backTo} backLabel={backLabel} />
    )
  }

  return (
    <DetailPage
      eyebrow={eyebrow}
      title={isIncome ? detail.data.id : detail.data.label}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildFinanceDetailSections(detail)}
      links={
        isIncome
          ? []
          : [
              {
                label: 'Ubah pengeluaran',
                to: dashboardFormPath('keuangan/pengeluaran', detail.data.id),
              },
            ]
      }
    />
  )
}
