import { GAS_TYPES, STATUS_BADGES } from '../data/constants'

export function genId(){
  return Date.now() + Math.floor(Math.random()*10000)
}

export function generateCodigoQR(existingList, tipo){
  const same = (existingList||[]).filter(c=>c.tipo_gas===tipo)
  const next = same.length + 1
  const num = String(next).padStart(6,'0')
  return `BIO-${tipo}-${num}`
}

export function badgeForStatus(status){
  const config = STATUS_BADGES[status] || {bg:'bg-gray-100',text:'text-gray-700'}
  return config
}

export function formatStatusBadge(status){
  const { bg, text } = badgeForStatus(status)
  return `<span class="px-2 py-1 text-xs font-semibold rounded-full ${bg} ${text}">${status}</span>`
}

export function logAction(text){
  try{
    const key = 'biogas_actions'
    const raw = localStorage.getItem(key) || '[]'
    const arr = JSON.parse(raw)
    arr.push(`${new Date().toISOString()} - ${text}`)
    localStorage.setItem(key, JSON.stringify(arr))
  }catch(e){console.error(e)}
}
