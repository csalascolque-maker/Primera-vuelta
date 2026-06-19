import React, { useState, useMemo, Suspense, useCallback } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { exportRutasToExcel } from '../utils/excelExport'
import { importFromExcel } from '../utils/excel'
import { DISTRICTS, ROUTE_STATES } from '../data/constants'
import { genId, logAction } from '../utils/helpers'
import { showToast } from '../utils/toast'
import Modal from '../components/Modal'
const RouteMap = React.lazy(()=> import('../components/RouteMap'))

const ALMACEN_NAME = 'Almacén BIOGAS - Parque Industrial Río Seco'

function ensureStoreFirst(waypoints){
  const filtered = waypoints.filter(w => w !== ALMACEN_NAME)
  return [ALMACEN_NAME, ...filtered]
}

export default function Distribucion(){
  const [rutas, setRutas] = useLocalStorage('biogas_rutas', [])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selectedRouteId, setSelectedRouteId] = useState(null)
  const [form, setForm] = useState({nombre:'',color:'#028090',vehiculo:'',conductor:'',fecha:'',estado:'Pendiente',entregas:0,waypoints:[ALMACEN_NAME],puntos_acopio:[]})

  const clientCounts = useMemo(()=>{
    const counts = {}
    const clientes = JSON.parse(localStorage.getItem('biogas_clientes') || '[]')
    clientes.forEach(c=>{
      counts[c.distrito] = (counts[c.distrito]||0)+1
    })
    return counts
  },[])

  const routeSummary = useMemo(()=>{
    const active = rutas.filter(r=> r.estado==='En curso').length
    const entregas = rutas.reduce((sum,r)=>sum + Number(r.entregas||0),0)
    const covered = new Set(rutas.flatMap(r=> r.waypoints || [])).size
    return {active,entregas,covered}
  },[rutas])

  const current = useMemo(()=> rutas.find(r=> r.id===selectedRouteId) || null, [selectedRouteId, rutas])

  const waypointsOptions = DISTRICTS

  const handleToggle = (name)=>{
    const currentWaypoints = form.waypoints || [ALMACEN_NAME]
    if(currentWaypoints.includes(name)){
      setForm({...form, waypoints: currentWaypoints.filter(w=> w !== name)})
    } else {
      setForm({...form, waypoints: [...currentWaypoints, name]})
    }
  }

  const moveWaypoint = (index, direction)=>{
    const waypoints = [...form.waypoints]
    const from = index
    const to = direction === 'up' ? index-1 : index+1
    if(to < 1 || to >= waypoints.length) return
    const temp = waypoints[from]
    waypoints[from] = waypoints[to]
    waypoints[to] = temp
    setForm({...form, waypoints})
  }

  const updateAcopio = useCallback((distrito, field, value)=>{
    const puntos = [...(form.puntos_acopio || [])]
    const index = puntos.findIndex(p=> p.distrito === distrito)
    if(index === -1){
      puntos.push({distrito, descripcion:'', cilindros_programados:0})
    }
    const updated = puntos.map(p=> p.distrito === distrito ? {...p, [field]: value} : p)
    setForm({...form, puntos_acopio: updated})
  },[form])

  const openNew = ()=>{
    setEditing(null)
    setForm({nombre:'',color:'#028090',vehiculo:'',conductor:'',fecha:'',estado:'Pendiente',entregas:0,waypoints:[ALMACEN_NAME],puntos_acopio:[]})
    setOpen(true)
  }

  const openEdit = (route)=>{
    setEditing(route)
    setForm({
      nombre:route.nombre,
      color:route.color || '#028090',
      vehiculo:route.vehiculo,
      conductor:route.conductor,
      fecha:route.fecha,
      estado:route.estado,
      entregas:route.entregas,
      waypoints: ensureStoreFirst(route.waypoints || [ALMACEN_NAME]),
      puntos_acopio: route.puntos_acopio || []
    })
    setOpen(true)
  }

  const save = ()=>{
    if(!form.nombre){ showToast('Nombre es obligatorio'); return }
    if(editing){
      const updated = rutas.map(r=> r.id===editing.id ? {...r, ...form} : r)
      setRutas(updated)
      logAction(`Ruta editada ${form.nombre}`)
      showToast('Ruta actualizada')
    } else {
      const id = genId()
      setRutas([...(rutas||[]), {...form,id}])
      logAction(`Ruta creada ${form.nombre}`)
      showToast('Ruta creada')
    }
    setOpen(false)
  }

  const remove = (route)=>{
    if(!confirm('Eliminar ruta?')) return
    setRutas(rutas.filter(r=> r.id !== route.id))
    logAction(`Ruta eliminada ${route.nombre}`)
    showToast('Ruta eliminada')
  }

  const handleExport = ()=> exportRutasToExcel(rutas).catch(err => showToast('Error al exportar: '+err.message))

  const handleImport = (e)=>{
    const f = e.target.files[0]
    if(!f) return
    importFromExcel(f).then(rows=>{
      const mapped = rows.map(r=>{
        const waypointsList = (r.waypoints||'').split('>').map(s=>s.trim()).filter(Boolean)
        return {
          id: genId(),
          nombre: r.nombre || '',
          color: r.color || '#028090',
          vehiculo: r.vehiculo || '',
          conductor: r.conductor || '',
          fecha: r.fecha || '',
          estado: r.estado || 'Pendiente',
          entregas: Number(r.entregas || 0),
          waypoints: ensureStoreFirst(waypointsList),
          puntos_acopio: [],
        }
      })
      setRutas([...(rutas||[]), ...mapped])
      showToast(`${mapped.length} rutas importadas.`)
    }).catch(err=> alert('Error al importar: '+err.message))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Distribución y Rutas</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">Visualiza rutas sobre el mapa y administra tu plan de entregas.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar</button>
          <label className="px-4 py-2 border border-[#028090] text-[#028090] rounded-full cursor-pointer hover:bg-[#028090]/10 transition-colors">
            Importar
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
          </label>
          <button onClick={openNew} className="px-4 py-2 bg-[#02C39A] text-[#0D1D20] font-semibold rounded-full hover:bg-[#00A896] transition-colors">Nueva ruta</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-6">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#16282B] rounded-2xl shadow-lg p-4 border-l-4 border-[#028090]">
              <div className="text-sm text-[#8FA8AA]">Rutas activas</div>
              <div className="text-3xl font-bold text-[#E2E8F0]">{routeSummary.active}</div>
            </div>
            <div className="bg-[#16282B] rounded-2xl shadow-lg p-4 border-l-4 border-[#02C39A]">
              <div className="text-sm text-[#8FA8AA]">Total entregas</div>
              <div className="text-3xl font-bold text-[#E2E8F0]">{routeSummary.entregas}</div>
            </div>
            <div className="bg-[#16282B] rounded-2xl shadow-lg p-4 border-l-4 border-[#F59E0B]">
              <div className="text-sm text-[#8FA8AA]">Distritos</div>
              <div className="text-3xl font-bold text-[#E2E8F0]">{routeSummary.covered}</div>
            </div>
          </div>

          <div className="bg-[#16282B] rounded-2xl shadow-lg p-5">
            <h3 className="text-lg font-semibold text-[#E2E8F0] mb-4">Lista de rutas</h3>
            <div className="space-y-3">
              {rutas.length === 0 && <div className="text-sm text-[#8FA8AA] text-center py-4">Sin rutas registradas</div>}
              {rutas.map(route=> (
                <div key={route.id} className="p-4 border border-[#1E3A40] rounded-xl bg-[#0F2024] flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-12 rounded-full" style={{backgroundColor: route.color}} />
                      <div>
                        <div className="font-semibold text-[#E2E8F0]">{route.nombre}</div>
                        <div className="text-sm text-[#8FA8AA]">{route.conductor} · {route.vehiculo}</div>
                      </div>
                    </div>
                    <span className="px-2 py-1 text-xs rounded-full bg-[#02C39A]/15 text-[#02C39A]">{route.estado}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm text-[#8FA8AA]">
                    <div>Paradas: {(route.waypoints||[]).length}</div>
                    <div>Entregas: {route.entregas}</div>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <button onClick={()=>setSelectedRouteId(route.id)} className="px-3 py-1.5 bg-[#028090]/20 text-[#38BDF8] border border-[#028090]/30 rounded-lg hover:bg-[#028090]/30 transition-colors">Ver mapa</button>
                    <button onClick={()=>openEdit(route)} className="px-3 py-1.5 bg-[#00A896]/15 text-[#02C39A] border border-[#00A896]/30 rounded-lg hover:bg-[#00A896]/25 transition-colors">Editar</button>
                    <button onClick={()=>remove(route)} className="px-3 py-1.5 bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 rounded-lg hover:bg-[#EF4444]/25 transition-colors">Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#16282B] rounded-2xl shadow-lg p-4">
            {!open && (
              <Suspense fallback={<div className="p-6 text-center text-[#8FA8AA]">Cargando mapa...</div>}>
                <RouteMap routes={rutas} selectedRouteId={selectedRouteId} onSelectRoute={setSelectedRouteId} clientCounts={clientCounts} />
              </Suspense>
            )}
            {open && (
              <div className="p-6 text-center text-[#8FA8AA]">El mapa se oculta mientras editas una ruta, para que el formulario quede libre.</div>
            )}
          </div>
        </div>
      </div>

      <Modal open={open} title={editing? 'Editar ruta':'Nueva ruta'} onClose={()=>setOpen(false)}>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Nombre</label>
              <input value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Color</label>
              <input type="color" value={form.color} onChange={e=>setForm({...form,color:e.target.value})} className="w-full h-10 p-1 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Vehículo</label>
              <input value={form.vehiculo} onChange={e=>setForm({...form,vehiculo:e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Conductor</label>
              <input value={form.conductor} onChange={e=>setForm({...form,conductor:e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Fecha</label>
              <input type="date" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Estado</label>
              <select value={form.estado} onChange={e=>setForm({...form,estado:e.target.value})} className="w-full p-2 border rounded-lg">{ROUTE_STATES.map(s=> <option key={s} value={s}>{s}</option>)}</select>
            </div>
            <div>
              <label className="block text-sm text-[#8FA8AA] mb-1">Entregas</label>
              <input type="number" value={form.entregas} onChange={e=>setForm({...form,entregas: Number(e.target.value)})} className="w-full p-2 border rounded-lg" />
            </div>
          </div>

          <div className="bg-[#0D1D20] rounded-xl p-4">
            <div className="font-semibold text-[#E2E8F0] mb-3">Waypoints</div>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-auto">
              {waypointsOptions.map(name=> (
                <label key={name} className="text-sm flex items-center gap-2 text-[#8FA8AA] cursor-pointer hover:text-[#E2E8F0]">
                  <input type="checkbox" checked={(form.waypoints||[]).includes(name)} onChange={()=>handleToggle(name)} />
                  {name}
                </label>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {(form.waypoints||[]).slice(1).map((name,index)=>(
                <div key={name} className="p-3 border border-[#1E3A40] rounded-xl bg-[#16282B]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="font-medium text-[#E2E8F0]">{name}</div>
                    <div className="flex gap-1">
                      <button type="button" onClick={()=>moveWaypoint(index+1,'up')} className="px-2 py-1 bg-[#028090]/20 text-[#38BDF8] rounded text-xs hover:bg-[#028090]/30">↑</button>
                      <button type="button" onClick={()=>moveWaypoint(index+1,'down')} className="px-2 py-1 bg-[#028090]/20 text-[#38BDF8] rounded text-xs hover:bg-[#028090]/30">↓</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm text-[#8FA8AA] mb-1">Punto de acopio</label>
                      <input type="text" value={(form.puntos_acopio?.find(p=>p.distrito===name)?.descripcion)||''} onChange={e=>updateAcopio(name,'descripcion',e.target.value)} className="w-full p-2 border rounded-lg" placeholder="Descripción" />
                    </div>
                    <div>
                      <label className="block text-sm text-[#8FA8AA] mb-1">Cilindros programados</label>
                      <input type="number" value={(form.puntos_acopio?.find(p=>p.distrito===name)?.cilindros_programados)||0} onChange={e=>updateAcopio(name,'cilindros_programados',Number(e.target.value))} className="w-full p-2 border rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={()=>setOpen(false)} className="px-4 py-2 border border-[#1E3A40] text-[#8FA8AA] rounded-lg hover:border-[#028090] hover:text-[#E2E8F0] transition-colors">Cancelar</button>
            <button onClick={save} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Guardar ruta</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
