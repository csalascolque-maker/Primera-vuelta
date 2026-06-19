import React, {useMemo, useState, useEffect} from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

function read(key){
  try{ return JSON.parse(localStorage.getItem(key) || '[]') }catch(e){ return [] }
}

function useCountUp(target){
  const [value, setValue] = useState(0)
  useEffect(()=>{
    let animation
    const duration = 1500
    const start = performance.now()
    function tick(now){
      const progress = Math.min((now - start)/duration,1)
      setValue(Math.floor(progress * target))
      if(progress < 1) animation = requestAnimationFrame(tick)
    }
    animation = requestAnimationFrame(tick)
    return ()=> cancelAnimationFrame(animation)
  },[target])
  return value
}

const TOOLTIP_STYLE = {
  backgroundColor: '#16282B',
  border: '1px solid #1E3A40',
  borderRadius: '10px',
  color: '#E2E8F0',
}

export default function Dashboard(){
  const cilindros = read('biogas_cilindros')
  const clientes = read('biogas_clientes')
  const actions = JSON.parse(localStorage.getItem('biogas_actions') || '[]')

  const summary = useMemo(()=>{
    const byTipo = [{name:'OX', value:0},{name:'N2', value:0},{name:'CO2', value:0},{name:'AR', value:0}]
    const byEstado = [{name:'Disponible', value:0},{name:'Entregado', value:0},{name:'Vacío', value:0},{name:'En tránsito', value:0},{name:'En mantenimiento', value:0},{name:'Perdido', value:0}]
    const estadoIndex = Object.fromEntries(byEstado.map((item,i)=>[item.name,i]))
    cilindros.forEach(c=>{
      const tipoItem = byTipo.find(item=> item.name === c.tipo_gas)
      if(tipoItem) tipoItem.value += 1
      const idx = estadoIndex[c.estado]
      if(idx !== undefined) byEstado[idx].value += 1
    })
    return {byTipo, byEstado}
  },[cilindros])

  const totalEnTransito = summary.byEstado.find(item=> item.name==='En tránsito')?.value || 0
  const totalRetraso = clientes.filter(c=> c.estado_devoluciones==='Con retraso').length

  const totalCilindros = useCountUp(cilindros.length)
  const totalClientes = useCountUp(clientes.length)
  const transitoCount = useCountUp(totalEnTransito)
  const retrasoCount = useCountUp(totalRetraso)

  const stateColors = ['#028090','#00A896','#02C39A','#F59E0B','#A855F7','#EF4444']

  const kpis = [
    { label: 'Total cilindros', value: totalCilindros, accent: '#028090' },
    { label: 'Cilindros disponibles', value: summary.byEstado.find(item=>item.name==='Disponible')?.value || 0, accent: '#02C39A' },
    { label: 'Cilindros en tránsito', value: transitoCount, accent: '#F59E0B' },
    { label: 'Clientes con retraso', value: retrasoCount, accent: '#EF4444' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-[#E2E8F0]">Panel de Control</h2>
        <p className="text-sm text-[#8FA8AA] mt-1">Resumen operativo en tiempo real</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4" style={{borderColor: kpi.accent}}>
            <div className="text-sm text-[#8FA8AA]">{kpi.label}</div>
            <div className="text-4xl font-bold mt-2 text-[#E2E8F0]">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
          <div className="mb-4 font-semibold text-[#E2E8F0]">Cilindros por tipo de gas</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={summary.byTipo} margin={{top:20,right:20,left:0,bottom:0}}>
              <XAxis dataKey="name" stroke="#8FA8AA" tick={{fill:'#8FA8AA'}} />
              <YAxis stroke="#8FA8AA" tick={{fill:'#8FA8AA'}} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill:'rgba(255,255,255,0.04)'}} />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {summary.byTipo.map((entry, index)=><Cell key={entry.name} fill={['#028090','#00A896','#02C39A','#F59E0B'][index]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
          <div className="mb-4 font-semibold text-[#E2E8F0]">Distribución de estados</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={summary.byEstado} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45} paddingAngle={3}>
                {summary.byEstado.map((entry,index)=><Cell key={entry.name} fill={stateColors[index]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend verticalAlign="bottom" height={36} formatter={(value)=><span style={{color:'#8FA8AA',fontSize:'12px'}}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <section>
        <h3 className="text-xl font-semibold text-[#E2E8F0] mb-4">Últimas acciones</h3>
        <div className="space-y-3">
          {actions.length === 0 && (
            <div className="p-4 bg-[#16282B] rounded-xl text-sm text-[#8FA8AA] text-center border border-[#1E3A40]">Sin acciones registradas</div>
          )}
          {actions.slice(-5).reverse().map((a,i)=>(
            <div key={i} className="p-4 bg-[#16282B] rounded-xl shadow text-sm text-[#8FA8AA] border border-[#1E3A40]">{a}</div>
          ))}
        </div>
      </section>
    </div>
  )
}
