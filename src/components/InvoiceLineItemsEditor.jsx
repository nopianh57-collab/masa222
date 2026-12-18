import { useState } from 'react'
import Icon from './Icon.jsx'
import RupiahInput from './RupiahInput.jsx'
import { formatPrice } from '../data/products.js'
import { createLineItem } from '../data/invoiceForm.js'

// Editor baris item invoice. Port dari InvoiceLineItemsEditor (ven3456)
// dengan gaya CSS proyek ini: tabel di layar lebar, kartu di layar kecil.
export default function InvoiceLineItemsEditor({
  items = [],
  products = [],
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}) {
  const [packageId, setPackageId] = useState('')

  function handlePackageSelect(event) {
    const id = event.target.value
    setPackageId('')
    if (!id) return
    const product = products.find((item) => item.id === id)
    if (!product) return
    onAddItem(
      createLineItem({
        description: product.name,
        quantity: 1,
        unitPrice: product.price || 0,
        packageDetails: product.features ?? [],
        sourceType: 'package',
      }),
    )
  }

  const subtotal = items.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0)

  return (
    <div className="li-editor">
      <div className="li-editor__head">
        <div>
          <h4 className="li-editor__title">Rincian Item / Layanan</h4>
          <p className="li-editor__hint">
            Tentukan deskripsi item, kuantitas, dan harga satuan secara fleksibel
          </p>
        </div>
        {products.length > 0 && (
          <div className="li-editor__add-select">
            <Icon name="box" size={16} />
            <select
              value={packageId}
              onChange={handlePackageSelect}
              aria-label="Tambah item dari paket"
            >
              <option value="">+ Tambah dari paket…</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} · {formatPrice(product.price)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="li-table-wrap">
        <table className="li-table">
          <thead>
            <tr>
              <th className="li-col-no">No</th>
              <th>Deskripsi produk / layanan</th>
              <th className="li-col-qty">Qty</th>
              <th className="li-col-price">Harga satuan</th>
              <th className="li-col-price">Total</th>
              <th className="li-col-act">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id}>
                <td className="li-col-no">{index + 1}</td>
                <td>
                  <input
                    type="text"
                    className="li-input"
                    value={item.description}
                    onChange={(event) => onUpdateItem(item.id, 'description', event.target.value)}
                    placeholder="Nama paket atau rincian layanan…"
                  />
                  {item.packageDetails?.length > 0 && (
                    <ul className="li-details">
                      {item.packageDetails.map((detail, detailIndex) => (
                        <li key={`${item.id}-d-${detailIndex}`}>{detail}</li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="li-col-qty">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="li-input li-input--qty"
                    value={item.quantity}
                    onChange={(event) =>
                      onUpdateItem(item.id, 'quantity', Math.max(1, parseInt(event.target.value, 10) || 1))
                    }
                  />
                </td>
                <td className="li-col-price">
                  <RupiahInput
                    className="li-input li-input--price"
                    value={item.unitPrice}
                    onChange={(value) => onUpdateItem(item.id, 'unitPrice', value)}
                  />
                </td>
                <td className="li-col-price li-total">{formatPrice(item.totalPrice)}</td>
                <td className="li-col-act">
                  <button
                    type="button"
                    className="icon-btn li-remove"
                    onClick={() => onRemoveItem(item.id)}
                    disabled={items.length === 1}
                    aria-label={`Hapus baris ${index + 1}`}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Tampilan kartu untuk layar kecil. */}
        <div className="li-cards">
          {items.map((item, index) => (
            <div key={item.id} className="li-card">
              <div className="li-card__head">
                <span className="li-card__badge">Item #{index + 1}</span>
                <button
                  type="button"
                  className="icon-btn li-remove"
                  onClick={() => onRemoveItem(item.id)}
                  disabled={items.length === 1}
                  aria-label={`Hapus item ${index + 1}`}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
              <label className="li-card__label">
                Deskripsi produk / layanan
                <input
                  type="text"
                  className="li-input"
                  value={item.description}
                  onChange={(event) => onUpdateItem(item.id, 'description', event.target.value)}
                  placeholder="Nama paket atau rincian layanan…"
                />
              </label>
              {item.packageDetails?.length > 0 && (
                <ul className="li-details">
                  {item.packageDetails.map((detail, detailIndex) => (
                    <li key={`${item.id}-m-${detailIndex}`}>{detail}</li>
                  ))}
                </ul>
              )}
              <div className="li-card__grid">
                <label className="li-card__label">
                  Jumlah (qty)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="li-input li-input--qty"
                    value={item.quantity}
                    onChange={(event) =>
                      onUpdateItem(item.id, 'quantity', Math.max(1, parseInt(event.target.value, 10) || 1))
                    }
                  />
                </label>
                <label className="li-card__label">
                  Harga satuan
                  <RupiahInput
                    className="li-input li-input--price"
                    value={item.unitPrice}
                    onChange={(value) => onUpdateItem(item.id, 'unitPrice', value)}
                  />
                </label>
              </div>
              <div className="li-card__foot">
                <span>Subtotal item</span>
                <strong>{formatPrice(item.totalPrice)}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="li-editor__foot">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onAddItem(createLineItem())}>
          <Icon name="plus" size={16} />
          Tambah item baru
        </button>
        <p className="li-editor__subtotal">
          Subtotal {items.length} item: <strong>{formatPrice(subtotal)}</strong>
        </p>
      </div>
    </div>
  )
}
