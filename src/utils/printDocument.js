// Menyalin dokumen ke jendela baru lalu memanggil print(), supaya dialog
// pratinjau tidak ikut tercetak dan hasil cetak sama dengan dokumen asli.
export function printDocument(element, title) {
  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) {
    window.print()
    return
  }
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join('')
  win.document.write(
    `<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>${title}</title>${styles}` +
      '<style>body{margin:0;background:#fff;color:#16161a}' +
      '@page{size:A4 portrait;margin:10mm}' +
      '.invoice-sheet{box-shadow:none!important;border:0!important;width:190mm;min-height:0;margin:0 auto}' +
      '</style></head><body></body></html>',
  )
  win.document.close()
  // importNode menyalin node langsung ke dokumen baru tanpa menafsirkan string
  // HTML, sehingga tidak ada risiko injeksi dari markup yang dihasilkan.
  win.document.body.appendChild(win.document.importNode(element, true))
  win.focus()
  setTimeout(() => {
    win.print()
    win.close()
  }, 400)
}
