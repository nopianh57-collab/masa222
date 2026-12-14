import { useLayoutEffect, useRef, useState } from 'react'
import InvoiceDocument from './InvoiceDocument.jsx'

// Pratinjau invoice A4 di dalam modal. Dokumen berukuran 210mm (A4) selalu
// lebih lebar dari dialog, jadi diskalakan agar pas selebar wadah. Tinggi
// wadah mengikuti hasil skala supaya seluruh invoice terlihat utuh, bukan
// terpotong oleh kotak pratinjau yang terlalu pendek.
export default function InvoiceStage({ className = '', ...invoiceProps }) {
  const stageRef = useRef(null)
  const sheetRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [height, setHeight] = useState(0)

  useLayoutEffect(() => {
    const stage = stageRef.current
    const sheet = sheetRef.current
    if (!stage || !sheet) return

    const measure = () => {
      const styles = window.getComputedStyle(stage)
      const padding = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight)
      const available = Math.max(0, stage.clientWidth - padding)
      const sheetWidth = sheet.offsetWidth || 1
      const nextScale = Math.min(1, available / sheetWidth)
      setScale(nextScale)
      setHeight(sheet.offsetHeight * nextScale)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [invoiceProps.order?.id])

  return (
    <div ref={stageRef} className={className}>
      <div className="invoice-scale" style={height ? { height: `${height}px` } : undefined}>
        <div
          ref={sheetRef}
          className="invoice-scale__sheet"
          style={{ transform: `scale(${scale})` }}
        >
          <InvoiceDocument {...invoiceProps} />
        </div>
      </div>
    </div>
  )
}
