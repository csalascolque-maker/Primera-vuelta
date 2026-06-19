import React, { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { exportPronosticoToExcel } from '../utils/excelExport'
import { ArrowUp, ArrowRight, ArrowDown } from 'lucide-react'

function read(key){
  try{ return JSON.parse(localStorage.getItem(key) || '[]') }catch(e){ return [] }
}

function tendenciaInfo(consumo){
  const n = Number(consumo) || 0
  if (n > 50) return { label: 'Alta', classes: 'bg-[#02C39A]/20 text-[#02C39A]', Icon: ArrowUp }
  if (n >= 20) return { label: 'Media', classes: 'bg-[#F59E0B]/20 text-[#F59E0B]', Icon: ArrowRight }
  return { label: 'Baja', classes: 'bg-[#EF4444]/20 text-[#EF4444]', Icon: ArrowDown }
}

const ACCENT_COLORS = ['#028090', '#02C39A', '#00A896']
function accentColor(name) {
  let s = 0; for (const c of (name||'')) s += c.charCodeAt(0)
  return ACCENT_COLORS[s % 3]
}

const TOOLTIP_STYLE = {
  backgroundColor: '#16282B',
  border: '1px solid #1E3A40',
  borderRadius: '10px',
  color: '#E2E8F0',
}

export default function AgenteDemanda(){
  const clientes = read('biogas_clientes')
  const cilindros = read('biogas_cilindros')

  const sortedClients = [...clientes].sort((a,b)=> b.consumo_mensual_estimado - a.consumo_mensual_estimado)
  const districtConsumption = useMemo(()=>{
    const grouped = {}
    clientes.forEach(c=>{
      if(!c.distrito) return
      grouped[c.distrito] = (grouped[c.distrito]||0)+ Number(c.consumo_mensual_estimado||0)
    })
    return Object.entries(grouped).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value)
  },[clientes])

  const topDistrict = districtConsumption[0]
  const deliveredType = useMemo(()=>{
    const counts = {}
    cilindros.filter(c=> c.estado==='Entregado').forEach(c=> counts[c.tipo_gas] = (counts[c.tipo_gas]||0)+1)
    return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A'
  },[cilindros])
  const delayCount = clientes.filter(c=> c.estado_devoluciones==='Con retraso').length

  const recommendations = [
    {text: `El distrito con mayor demanda estimada es ${topDistrict?.name || 'N/A'} con ${topDistrict?.value || 0} m3/mes`, accent: '#02C39A'},
    {text: `Se recomienda reforzar inventario de ${deliveredType}`, accent: '#F59E0B'},
    {text: delayCount ? `Atención: ${delayCount} clientes con devoluciones atrasadas requieren seguimiento` : 'No hay clientes con devoluciones atrasadas', accent: delayCount ? '#EF4444' : '#02C39A'}
  ]

  function handleExport(){
    exportPronosticoToExcel({ sortedClients, districtConsumption, recommendations }).catch(err => alert('Error al exportar: '+err.message))
  }

  const maxConsumo = Math.max(...sortedClients.map(c => Number(c.consumo_mensual_estimado||0)), 1)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Pronóstico de Demanda</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">Análisis del consumo registrado para proyectar demanda por zona.</p>
        </div>
        <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar análisis</button>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#02C39A]">
          <div className="text-sm text-[#8FA8AA]">Distrito líder en demanda</div>
          <div className="text-2xl font-bold text-[#E2E8F0] mt-1">{topDistrict?.name || 'N/A'}</div>
          <div className="text-sm text-[#8FA8AA] mt-1">{topDistrict?.value || 0} m3/mes estimados</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#F59E0B]">
          <div className="text-sm text-[#8FA8AA]">Gas más entregado</div>
          <div className="text-2xl font-bold text-[#E2E8F0] mt-1">{deliveredType}</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#EF4444]">
          <div className="text-sm text-[#8FA8AA]">Clientes con retraso</div>
          <div className="text-2xl font-bold text-[#E2E8F0] mt-1">{delayCount}</div>
        </div>
      </div>

      <div className="grid gap-6 mb-8">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-[#E2E8F0] mb-4">Top clientes por consumo</h3>
          <table className="w-full table-auto">
            <thead className="table-header">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Distrito</th>
                <th className="px-4 py-3 text-left">Consumo</th>
                <th className="px-4 py-3 text-left">Tendencia</th>
              </tr>
            </thead>
            <tbody>
              {sortedClients.map((cliente)=>{
                const t = tendenciaInfo(cliente.consumo_mensual_estimado)
                const Icon = t.Icon
                return (
                  <tr key={cliente.id} className="border-t border-[#1E3A40] table-row-hover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#0F2024] flex-shrink-0"
                             style={{backgroundColor: accentColor(cliente.nombre)}}>
                          {(cliente.nombre||'?')[0].toUpperCase()}
                        </div>
                        <span className="text-sm">{cliente.nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#8FA8AA]">{cliente.tipo}</td>
                    <td className="px-4 py-3 text-sm text-[#8FA8AA]">{cliente.distrito}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm">{cliente.consumo_mensual_estimado}</div>
                      <div className="w-20 bg-[#0F2024] rounded-full h-1 mt-1">
                        <div className="h-1 rounded-full bg-[#02C39A]"
                             style={{width: `${Math.min(100,(Number(cliente.consumo_mensual_estimado||0)/maxConsumo)*100)}%`}} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${t.classes}`}>
                        <Icon size={12} /> {t.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {sortedClients.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#8FA8AA]">Sin datos</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-[#E2E8F0] mb-4">Consumo por distrito</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={districtConsumption} layout="vertical" margin={{top:10,right:20,left:20,bottom:10}}>
                <XAxis type="number" stroke="#8FA8AA" tick={{fill:'#8FA8AA'}} />
                <YAxis type="category" dataKey="name" width={150} stroke="#8FA8AA" tick={{fill:'#8FA8AA'}} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill:'rgba(255,255,255,0.04)'}} />
                <Bar dataKey="value" radius={[0,4,4,0]}>
                  {districtConsumption.map((entry,index)=>(
                    <Cell key={entry.name} fill={index % 2 === 0 ? '#028090' : '#02C39A'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-[#E2E8F0] mb-4">Recomendaciones automáticas</h3>
            <div className="space-y-3">
              {recommendations.map((rec,index)=>(
                <div key={index} className="p-4 rounded-xl border-l-4 bg-[#0F2024]" style={{borderColor: rec.accent}}>
                  <div className="text-sm text-[#E2E8F0]">{rec.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
