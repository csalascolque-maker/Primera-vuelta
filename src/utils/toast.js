let toastTimeout
export function showToast(message){
  const existing = document.getElementById('biogas-toast')
  if(existing) existing.remove()
  const container = document.createElement('div')
  container.id = 'biogas-toast'
  container.className = 'fixed top-4 right-4 z-50 max-w-sm shadow-xl'
  container.innerHTML = `<div class="flex items-center gap-3 px-4 py-3 bg-[#065F46] text-white rounded-xl shadow-lg animate-slide-in"><div class="text-xl">✓</div><div>${message}</div></div>`
  document.body.appendChild(container)
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(()=>{ container.classList.add('animate-slide-out'); setTimeout(()=> container.remove(), 300)}, 3000)
}
