import React, { useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import StatusBadge from '../components/StatusBadge'
import { showToast } from '../utils/toast'

function daysBetween(value){
  const date = value ? new Date(value) : null
  if(!date) return 0
  const diff = Date.now() - date.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

export default function AgenteDevoluciones(){
  const [cilindros, setCilindros] = useLocalStorage('biogas_cilindros', [])
  const [clientes] = useLocalStorage('biogas_clientes', [])

  const entregados = useMemo(()=> cilindros.filter(c=> c.estado === 'Entregado' || c.estado === 'En tránsito'), [cilindros])
  const alerts = useMemo(()=> entregados.map(c=> ({ ...c, dias: daysBetween(c.fecha_ultimo_movimiento) })), [entregados])
  const alertCount = alerts.filter(c=> c.dias > 7).length
  const clientsRetraso = useMemo(()=> clientes.filter(c=> c.estado_devoluciones === 'Con retraso').sort((a,b)=> b.dias_retraso - a.dias_retraso), [clientes])

  function markReturned(entry){
    if(!confirm('Marcar como devuelto?')) return
    const updated = cilindros.map(c=> c.id===entry.id ? {...c, estado:'Vacío', fecha_ultimo_movimiento: new Date().toISOString().slice(0,10)} : c)
    setCilindros(updated)
    showToast('Cilindro marcado como devuelto')
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-[#E2E8F0]">Control de Devoluciones</h2>
        <p className="text-sm text-[#8FA8AA] mt-1">Seguimiento de cilindros en campo y alertas de retraso</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#028090]">
          <div className="text-sm text-[#8FA8AA]">Cilindros en campo</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{entregados.length}</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#F59E0B]">
          <div className="text-sm text-[#8FA8AA]">Cilindros con alerta</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{alertCount}</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#EF4444]">
          <div className="text-sm text-[#8FA8AA]">Clientes con retraso</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{clientsRetraso.length}</div>
        </div>
      </div>

      <div className="bg-[#16282B] rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-[#E2E8F0] mb-4">Cilindros entregados / en tránsito</h3>
        <table className="w-full table-auto">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 text-left">Código QR</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Distrito</th>
              <th className="px-4 py-3 text-left">Último mov.</th>
              <th className="px-4 py-3 text-left">Días en campo</th>
              <th className="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#8FA8AA]">Sin registros</td></tr>
            )}
            {alerts.map((c)=>{
              const urgente = c.dias > 14
              const advertencia = c.dias > 7
              return (
                <tr key={c.id} className={`border-t border-[#1E3A40] table-row-hover ${urgente ? 'bg-[#EF4444]/8' : advertencia ? 'bg-[#F59E0B]/8' : ''}`}>
                  <td className="px-4 py-3 font-mono text-sm text-[#8FA8AA]">{c.codigo_qr}</td>
                  <td className="px-4 py-3 text-sm">{c.tipo_gas}</td>
                  <td className="px-4 py-3 text-sm">{c.cliente_actual || '-'}</td>
                  <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.distrito}</td>
                  <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.fecha_ultimo_movimiento || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${urgente ? 'bg-[#EF4444]/20 text-[#EF4444]' : advertencia ? 'bg-[#F59E0B]/20 text-[#F59E0B]' : 'bg-[#8FA8AA]/15 text-[#8FA8AA]'}`}>
                      {c.dias}d
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={()=>markReturned(c)} className="px-3 py-1 bg-[#02C39A]/20 text-[#02C39A] border border-[#02C39A]/30 rounded-lg text-sm hover:bg-[#02C39A]/30 transition-colors">Marcar devuelto</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-[#E2E8F0] mb-4">Clientes con retraso</h3>
        <table className="w-full table-auto">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Distrito</th>
              <th className="px-4 py-3 text-left">Días retraso</th>
              <th className="px-4 py-3 text-left">Teléfono</th>
              <th className="px-4 py-3 text-left">Notas</th>
            </tr>
          </thead>
          <tbody>
            {clientsRetraso.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#8FA8AA]">Sin clientes con retraso</td></tr>
            )}
            {clientsRetraso.map((c)=>(
              <tr key={c.id} className="border-t border-[#1E3A40] table-row-hover">
                <td className="px-4 py-3 text-sm font-medium">{c.nombre}</td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.distrito}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-[#EF4444]/20 text-[#EF4444]">{c.dias_retraso}d</span>
                </td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.telefono}</td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.notas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
