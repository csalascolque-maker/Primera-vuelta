import React, { useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { exportGerenteToExcel } from '../utils/excelExport'

function read(key){
  try{ return JSON.parse(localStorage.getItem(key) || '[]') }catch(e){ return [] }
}

function formatPct(value){ return `${value.toFixed(0)}%` }

export default function AgenteGerente(){
  const cilindros = read('biogas_cilindros')
  const clientes = read('biogas_clientes')
  const rutas = read('biogas_rutas')

  const totalCilindros = cilindros.length
  const trazables = cilindros.filter(c=> c.fecha_ultimo_movimiento && new Date(c.fecha_ultimo_movimiento) >= new Date(Date.now() - 30*24*60*60*1000)).length
  const devolucionesOk = clientes.filter(c=> c.estado_devoluciones==='Al día').length
  const rutasActivas = rutas.filter(r=> r.estado==='En curso').length
  const disponibles = cilindros.filter(c=> c.estado==='Disponible').length

  const topDistritos = useMemo(()=>{
    const counts = {}
    clientes.forEach(c=>{
      counts[c.distrito] = (counts[c.distrito]||0)+ Number(c.consumo_mensual_estimado||0)
    })
    return Object.entries(counts).map(([d,v])=>({d,v})).sort((a,b)=>b.v-a.v).slice(0,3)
  },[clientes])

  const alertas = []
  const lostCount = cilindros.filter(c=> c.estado==='Perdido').length
  if(lostCount) alertas.push({accent:'#EF4444', color:'#EF4444', icon:'🔴', text:`${lostCount} cilindros marcados como perdidos requieren investigación`})
  const delayedClients = clientes.filter(c=> c.dias_retraso > 7).length
  if(delayedClients) alertas.push({accent:'#F59E0B', color:'#F59E0B', icon:'🟡', text:`${delayedClients} clientes con más de 7 días de retraso en devoluciones`})
  const mantenimientoCount = cilindros.filter(c=> c.estado==='En mantenimiento').length
  if(mantenimientoCount) alertas.push({accent:'#60A5FA', color:'#60A5FA', icon:'🔵', text:`${mantenimientoCount} cilindros en mantenimiento fuera de operación`})
  if(!alertas.length) alertas.push({accent:'#02C39A', color:'#02C39A', icon:'🟢', text:'Operación dentro de parámetros'})

  const recommendations = []
  topDistritos.forEach((item)=> recommendations.push({text:`Refuerzo de inventario en ${item.d} (${item.v} m3 estimados)`, accent:'#028090', color:'#028090'}))
  if(totalCilindros) {
    const pct = (devolucionesOk/Math.max(clientes.length,1))*100
    if(pct < 80) recommendations.push({text:'Campaña de cobranza recomendada: devoluciones a tiempo < 80%', accent:'#EF4444', color:'#EF4444'})
  }
  const pendingToday = rutas.filter(r=> r.estado==='Pendiente' && r.fecha === new Date().toISOString().slice(0,10)).length
  if(pendingToday) recommendations.push({text:`${pendingToday} rutas pendientes con fecha de hoy requieren iniciar`, accent:'#F59E0B', color:'#F59E0B'})

  const kpis = [
    { label: '% trazabilidad activa', value: formatPct(totalCilindros ? (trazables/totalCilindros)*100 : 0), accent: '#028090' },
    { label: '% devoluciones a tiempo', value: formatPct(clientes.length ? (devolucionesOk/clientes.length)*100 : 0), accent: '#02C39A' },
    { label: 'Cilindros disponibles', value: disponibles, accent: '#F59E0B' },
    { label: 'Rutas activas', value: rutasActivas, accent: '#EF4444' },
  ]

  function handleExport(){
    const trazPct = formatPct(totalCilindros ? (trazables/totalCilindros)*100 : 0)
    const devPct  = formatPct(clientes.length ? (devolucionesOk/clientes.length)*100 : 0)
    const topZona = topDistritos[0]?.d || 'N/A'
    const topM3   = topDistritos[0]?.v || 0
    const alertCount = alertas.filter(a=>a.color!=='#02C39A').length

    const resumen = `La operación de BIOGAS S.A.C. registra ${totalCilindros} cilindros en parque, de los cuales ${disponibles} están disponibles para despacho y ${rutasActivas} rutas se encuentran actualmente en curso. La trazabilidad activa alcanza ${trazPct} y las devoluciones a tiempo se sitúan en ${devPct}. ${alertCount > 0 ? `Se detectaron ${alertCount} alertas que requieren atención. ` : 'No hay alertas críticas activas. '}La zona de mayor demanda estimada es ${topZona} con ${topM3} m3/mes. Se recomienda priorizar el refuerzo de inventario en los distritos de mayor consumo.`

    exportGerenteToExcel({
      resumen,
      kpis: kpis.map(k => ({ nombre: k.label, valor: k.value, color: k.accent })),
      alertas,
      recommendations,
    }).catch(err => alert('Error al exportar: ' + err.message))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Gerente Virtual</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">KPIs, alertas automáticas y recomendaciones basadas en datos reales.</p>
        </div>
        <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar reporte completo</button>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4" style={{borderColor: kpi.accent}}>
            <div className="text-sm text-[#8FA8AA]">{kpi.label}</div>
            <div className="text-3xl font-bold text-[#E2E8F0] mt-2">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-[#E2E8F0] mb-4">Alertas automáticas</h3>
          <div className="space-y-3">
            {alertas.map((alert,i)=>(
              <div key={i} className="p-4 rounded-xl border-l-4 bg-[#0F2024]" style={{borderColor: alert.accent}}>
                <span className="mr-2">{alert.icon}</span>
                <span className="text-sm text-[#E2E8F0]">{alert.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-[#E2E8F0] mb-4">Recomendaciones del día</h3>
          <div className="space-y-3">
            {recommendations.length === 0 && (
              <div className="p-4 rounded-xl bg-[#0F2024] text-sm text-[#8FA8AA]">Sin recomendaciones activas</div>
            )}
            {recommendations.map((rec,i)=>(
              <div key={i} className="p-4 rounded-xl border-l-4 bg-[#0F2024]" style={{borderColor: rec.accent}}>
                <div className="text-sm text-[#E2E8F0]">{rec.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}