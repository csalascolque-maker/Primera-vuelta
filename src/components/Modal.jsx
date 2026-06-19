import React from 'react'

export default function Modal({open, title, onClose, children}){
  if(!open) return null
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#16282B] border border-[#1E3A40] w-[720px] max-w-[95vw] rounded-2xl shadow-2xl p-6 animate-modal-open">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-[#E2E8F0]">{title}</h3>
          <button onClick={onClose} className="text-sm text-[#8FA8AA] hover:text-[#E2E8F0] transition-colors px-2 py-1 rounded hover:bg-[#1C3237]">Cerrar</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}
