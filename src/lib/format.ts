const litreFmt = new Intl.NumberFormat('en-UG', { maximumFractionDigits: 0 })
const numFmt = new Intl.NumberFormat('en-UG', { maximumFractionDigits: 2 })

export const litres = (n: number) => `${litreFmt.format(Math.round(n))} L`
export const num = (n: number) => numFmt.format(n)
export const signedLitres = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + litres(Math.abs(n))

export function dateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function dateOnly(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Value for <input type="datetime-local"> in local time */
export function toLocalInput(iso: string) {
  const d = new Date(iso)
  const pad = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function generateDispatchNumber(date = new Date()) {
  const pad = (x: number) => String(x).padStart(2, '0')
  const ymd = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
  const suffix = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `DSP-${ymd}-${suffix}`
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
