import React, {useState, useEffect} from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { importFromExcel } from '../utils/excel'
import { exportInventarioToExcel } from '../utils/excelExport'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import { DISTRICTS, GAS_TYPES, ESTADOS_CILINDRO } from '../data/constants'
import { genId, generateCodigoQR, logAction } from '../utils/helpers'
import { showToast } from '../utils/toast'

const ACCENT_COLORS = ['#028090', '#02C39A', '#00A896']
function accentColor(name) {
  let s = 0; for (const c of (name||'')) s += c.charCodeAt(0)
  return ACCENT_COLORS[s % 3]
}

export default function Inventario(){
  const [cilindros, setCilindros] = useLocalStorage('biogas_cilindros', [])
  const [clientes] = useLocalStorage('biogas_clientes', [])
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({tipo_gas:'OX',estado:'Disponible',cliente_actual:'Almacén',distrito:'',fecha_ultimo_movimiento:'',notas:''})
  const [errors, setErrors] = useState({})
  const [sortConfig, setSortConfig] = useState({key: null, direction: 'asc'})

  useEffect(()=>{},[cilindros])

  function handleExport(){
    exportInventarioToExcel(cilindros).catch(err => alert('Error al exportar: '+err.message))
  }

  function handleImport(e){
    const f = e.target.files[0]
    if(!f) return
    importFromExcel(f).then(rows=>{
      let working = [...cilindros]
      const mapped = rows.map(r=>{
        const tipo_gas = r.tipo_gas || 'OX'
        const codigo_qr = generateCodigoQR(working, tipo_gas)
        const item = {
          id: Date.now()+Math.random(),
          codigo_qr,
          tipo_gas,
          estado: r.estado || 'Disponible',
          cliente_actual: r.cliente_actual || '',
          distrito: r.distrito || '',
          fecha_ultimo_movimiento: r.fecha_ultimo_movimiento || '',
          notas: r.notas || '',
        }
        working = [...working, item]
        return item
      })
      setCilindros([...cilindros, ...mapped])
      showToast(`${mapped.length} registros importados.`)
    }).catch(err=> alert('Error al importar: '+err.message))
  }

  function openNew(){
    setEditing(null)
    setForm({tipo_gas:'OX',estado:'Disponible',cliente_actual:'Almacén',distrito:'',fecha_ultimo_movimiento:'',notas:''})
    setErrors({})
    setOpen(true)
  }

  function openEdit(c){
    setEditing(c)
    setForm({...c})
    setErrors({})
    setOpen(true)
  }

  function validate(f){
    const e = {}
    if(!f.tipo_gas) e.tipo_gas = 'Requerido'
    if(!f.estado) e.estado = 'Requerido'
    return e
  }

  function save(){
    const e = validate(form)
    if(Object.keys(e).length){ setErrors(e); return }
    if(editing){
      const updated = cilindros.map(c=> c.id===editing.id ? {...editing, ...form} : c)
      setCilindros(updated)
      logAction(`Cilindro editado ${editing.codigo_qr}`)
      alert('Actualizado')
    }else{
      const id = genId()
      const codigo_qr = generateCodigoQR(cilindros, form.tipo_gas)
      const newItem = {id, codigo_qr, ...form}
      setCilindros([...(cilindros||[]), newItem])
      logAction(`Cilindro creado ${codigo_qr}`)
      alert('Creado')
    }
    setOpen(false)
  }

  function remove(it){
    if(!confirm('Eliminar cilindro?')) return
    setCilindros(cilindros.filter(c=>c.id!==it.id))
    logAction(`Cilindro eliminado ${it.codigo_qr}`)
    showToast('Cilindro eliminado')
  }

  function handleSort(key){
    setSortConfig(prev=>{
      if(prev.key === key){
        return {key, direction: prev.direction === 'asc' ? 'desc' : 'asc'}
      }
      return {key, direction: 'asc'}
    })
  }

  function sortIcon(key){
    if(sortConfig.key !== key) return ''
    return sortConfig.direction === 'asc' ? ' ▲' : ' ▼'
  }

  const filtered = cilindros.filter(c=>((c.codigo_qr||'').toLowerCase().includes(filter.toLowerCase()) || (c.cliente_actual||'').toLowerCase().includes(filter.toLowerCase())))

  const sorted = [...filtered].sort((a,b)=>{
    if(!sortConfig.key) return 0
    let valA = a[sortConfig.key]
    let valB = b[sortConfig.key]
    valA = (valA===undefined || valA===null) ? '' : String(valA).toLowerCase()
    valB = (valB===undefined || valB===null) ? '' : String(valB).toLowerCase()
    if(valA === '' && valB !== '') return 1
    if(valB === '' && valA !== '') return -1
    if(valA < valB) return sortConfig.direction === 'asc' ? -1 : 1
    if(valA > valB) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Inventario</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">Control de cilindros de gas</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar a Excel</button>
          <label className="px-4 py-2 border border-[#028090] text-[#028090] rounded-full cursor-pointer hover:bg-[#028090]/10 transition-colors">
            Importar
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
        <div className="flex gap-3 mb-4">
          <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Buscar por código o cliente" className="flex-1 p-2 border rounded-lg" />
          <button onClick={openNew} className="px-4 py-2 bg-[#02C39A] text-[#0D1D20] font-semibold rounded-full hover:bg-[#00A896] transition-colors">Agregar cilindro</button>
        </div>
        <table className="w-full mt-2 table-auto">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('codigo_qr')}>Código{sortIcon('codigo_qr')}</th>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('tipo_gas')}>Tipo{sortIcon('tipo_gas')}</th>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('estado')}>Estado{sortIcon('estado')}</th>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('cliente_actual')}>Cliente{sortIcon('cliente_actual')}</th>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('distrito')}>Distrito{sortIcon('distrito')}</th>
              <th className="px-4 py-3 text-left cursor-pointer select-none" onClick={()=>handleSort('fecha_ultimo_movimiento')}>Fecha{sortIcon('fecha_ultimo_movimiento')}</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c)=> (
              <tr key={c.id} className="border-t border-[#1E3A40] table-row-hover">
                <td className="px-4 py-3 font-mono text-sm text-[#8FA8AA]">{c.codigo_qr}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full bg-[#028090]/20 text-[#38BDF8] text-xs font-semibold">{c.tipo_gas}</span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={c.estado} /></td>
                <td className="px-4 py-3">
                  {c.cliente_actual ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#0F2024] flex-shrink-0"
                           style={{backgroundColor: accentColor(c.cliente_actual)}}>
                        {c.cliente_actual[0].toUpperCase()}
                      </div>
                      <span className="text-sm">{c.cliente_actual}</span>
                    </div>
                  ) : <span className="text-[#8FA8AA]">-</span>}
                </td>
                <td className="px-4 py-3 text-[#8FA8AA] text-sm">{c.distrito}</td>
                <td className="px-4 py-3 text-[#8FA8AA] text-sm">{c.fecha_ultimo_movimiento || '-'}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={()=>openEdit(c)} className="px-3 py-1 bg-[#028090]/20 text-[#38BDF8] border border-[#028090]/30 rounded-lg text-sm hover:bg-[#028090]/30 transition-colors">Editar</button>
                  <button onClick={()=>remove(c)} className="px-3 py-1 bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 rounded-lg text-sm hover:bg-[#EF4444]/25 transition-colors">Eliminar</button>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#8FA8AA]">Sin registros</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} title={editing? 'Editar cilindro':'Agregar cilindro'} onClose={()=>setOpen(false)}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Tipo de gas</label>
            <select value={form.tipo_gas} onChange={e=>setForm({...form,tipo_gas:e.target.value})} className="w-full p-2 border rounded-lg">
              {GAS_TYPES.map(g=> <option key={g} value={g}>{g}</option>)}
            </select>
            {errors.tipo_gas && <div className="text-red-400 text-sm mt-1">{errors.tipo_gas}</div>}
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Estado</label>
            <select value={form.estado} onChange={e=>setForm({...form,estado:e.target.value})} className="w-full p-2 border rounded-lg">
              {ESTADOS_CILINDRO.map(s=> <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.estado && <div className="text-red-400 text-sm mt-1">{errors.estado}</div>}
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Cliente actual</label>
            <select value={form.cliente_actual} onChange={e=>setForm({...form,cliente_actual:e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="">-- Sin asignar --</option>
              <optgroup label="Ubicación interna">
                <option value="Almacén">Almacén</option>
                <option value="Taller">Taller</option>
                <option value="Centro de Servicio">Centro de Servicio</option>
              </optgroup>
              <optgroup label="Clientes registrados">
                {clientes.map(cl=> <option key={cl.id} value={cl.nombre}>{cl.nombre}</option>)}
              </optgroup>
              {form.cliente_actual && !['Almacén','Taller','Centro de Servicio',''].includes(form.cliente_actual) && !clientes.some(cl=>cl.nombre===form.cliente_actual) && (
                <option value={form.cliente_actual}>{form.cliente_actual} (valor anterior, no estándar)</option>
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Distrito</label>
            <select value={form.distrito} onChange={e=>setForm({...form,distrito:e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="">--</option>
              {DISTRICTS.map(d=> <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Fecha último movimiento</label>
            <input type="date" value={form.fecha_ultimo_movimiento} onChange={e=>setForm({...form,fecha_ultimo_movimiento:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Notas</label>
            <input value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={()=>setOpen(false)} className="px-4 py-2 border border-[#1E3A40] text-[#8FA8AA] rounded-lg hover:border-[#028090] hover:text-[#E2E8F0] transition-colors">Cancelar</button>
          <button onClick={save} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Guardar</button>
        </div>
      </Modal>
    </div>
  )
}
