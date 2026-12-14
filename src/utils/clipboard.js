// Salin teks dengan fallback untuk browser tanpa Clipboard API atau iframe terbatas.
export async function copyText(text) {
  const value = String(text ?? '')
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // Lanjut ke fallback execCommand di bawah jika Clipboard API diblokir.
    }
  }

  const helper = document.createElement('textarea')
  helper.value = value
  helper.setAttribute('readonly', '')
  helper.style.position = 'fixed'
  helper.style.top = '0'
  helper.style.left = '0'
  helper.style.opacity = '0'
  document.body.appendChild(helper)
  helper.focus()
  helper.select()
  let ok
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  helper.remove()
  return ok
}
