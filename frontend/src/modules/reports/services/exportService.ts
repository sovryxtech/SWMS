function csvEscape(v: unknown): string {
  const s = String(v ?? '')
  return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
}

export function downloadCSV(filename: string, headers: string[], rows: Record<string, unknown>[]) {
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export function downloadExcel(headers: string[], rows: Record<string, unknown>[], filename: string) {
  let table = `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>`
  table += rows.map((r) => `<tr>${headers.map((h) => `<td>${csvEscape(r[h])}</td>`).join('')}</tr>`).join('')
  table += '</tbody></table>'
  const blob = new Blob([table], { type: 'application/vnd.ms-excel' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `${filename}.xls`; a.click()
  URL.revokeObjectURL(url)
}

export function printReport(title: string, headers: string[], rows: Record<string, unknown>[]) {
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`
    <html><head><title>${title}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
      h1 { font-size: 20px; margin-bottom: 4px; }
      p { color: #64748b; font-size: 13px; margin-bottom: 24px; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th { background: #f1f5f9; text-align: left; padding: 10px 12px; border-bottom: 2px solid #e2e8f0; font-weight: 600; }
      td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
      tr:hover td { background: #f8fafc; }
      @media print { body { padding: 20px; } }
    </style></head><body>
    <h1>${title}</h1>
    <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
    <table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
    ${rows.map((r) => `<tr>${headers.map((h) => `<td>${r[h] ?? ''}</td>`).join('')}</tr>`).join('')}
    </tbody></table></body></html>
  `)
  w.document.close()
  setTimeout(() => w.print(), 500)
}

export function shareReport(title: string, headers: string[], rows: Record<string, unknown>[]) {
  const text = `${title}\n${new Date().toLocaleDateString()}\n\n${headers.join(' | ')}\n${rows.map((r) => headers.map((h) => r[h] ?? '').join(' | ')).join('\n')}`
  navigator.clipboard.writeText(text).then(() => {
    alert('Report data copied to clipboard. You can paste it into an email or document.')
  })
}
