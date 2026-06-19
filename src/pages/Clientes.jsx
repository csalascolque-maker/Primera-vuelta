import React, {useState} from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import Modal from '../components/Modal'
import { DISTRICTS, CLIENT_TYPES } from '../data/constants'
import { genId, logAction } from '../utils/helpers'
import { importFromExcel } from '../utils/excel'
import { exportClientesToExcel } from '../utils/excelExport'

const ACCENT_COLORS = ['#028090', '#02C39A', '#00A896']
function accentColor(name) {
  let s = 0; for (const c of (name||'')) s += c.charCodeAt(0)
  return ACCENT_COLORS[s % 3]
}

export default function Clientes(){
  const [clientes, setClientes] = useLocalStorage('biogas_clientes', [])
  const [cilindros] = useLocalStorage('biogas_cilindros', [])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({nombre:'',tipo:CLIENT_TYPES[0],distrito:'',telefono:'',email:'',consumo_mensual_estimado:0,estado_devoluciones:'Al día',dias_retraso:0,notas:''})
  const [filter, setFilter] = useState('')

  function openNew(){ setEditing(null); setForm({nombre:'',tipo:CLIENT_TYPES[0],distrito:'',telefono:'',email:'',consumo_mensual_estimado:0,estado_devoluciones:'Al día',dias_retraso:0,notas:''}); setOpen(true) }
  function openEdit(c){ setEditing(c); setForm({...c}); setOpen(true) }

  function save(){
    if(!form.nombre || !form.distrito){ alert('Nombre y distrito son obligatorios'); return }
    if(editing){
      setClientes(clientes.map(x=> x.id===editing.id ? {...x,...form} : x))
      logAction(`Cliente editado ${form.nombre}`)
      alert('Actualizado')
    }else{
      const id = genId()
      const fecha_registro = new Date().toISOString().slice(0,10)
      setClientes([...(clientes||[]), {...form,id,fecha_registro}])
      logAction(`Cliente creado ${form.nombre}`)
      alert('Creado')
    }
    setOpen(false)
  }

  function remove(c){ if(!confirm('Eliminar cliente?')) return; setClientes(clientes.filter(x=>x.id!==c.id)); logAction(`Cliente eliminado ${c.nombre}`) }

  function handleExport(){ exportClientesToExcel(clientes).catch(err => alert('Error al exportar: '+err.message)) }
  function handleImport(e){ const f = e.target.files[0]; if(!f) return; importFromExcel(f).then(rows=>{
    const mapped = rows.map(r=> ({ id: genId(), nombre: r.nombre||'', tipo: r.tipo||CLIENT_TYPES[0], distrito: r.distrito||'', telefono: r.telefono||'', email: r.email||'', consumo_mensual_estimado: Number(r.consumo_mensual_estimado||0), estado_devoluciones: r.estado_devoluciones||'Al día', dias_retraso: Number(r.dias_retraso||0), notas: r.notas||'', fecha_registro: new Date().toISOString().slice(0,10) }))
    setClientes([...(clientes||[]), ...mapped])
    alert(`${mapped.length} clientes importados`)
  }).catch(err=> alert('Error: '+err.message)) }

  const filtered = (clientes||[]).filter(c=> c.nombre.toLowerCase().includes(filter.toLowerCase()) || c.distrito.toLowerCase().includes(filter.toLowerCase()))
  const maxConsumo = Math.max(...filtered.map(c => Number(c.consumo_mensual_estimado||0)), 1)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Clientes</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">Gestión de clientes registrados</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar</button>
          <label className="px-4 py-2 border border-[#028090] text-[#028090] rounded-full cursor-pointer hover:bg-[#028090]/10 transition-colors">
            Importar
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden"/>
          </label>
          <button onClick={openNew} className="px-4 py-2 bg-[#02C39A] text-[#0D1D20] font-semibold rounded-full hover:bg-[#00A896] transition-colors">Agregar cliente</button>
        </div>
      </div>

      <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Buscar por nombre o distrito" className="w-full p-2 border rounded-lg mb-4" />
        <table className="w-full table-auto">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Distrito</th>
              <th className="px-4 py-3 text-left">Consumo</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-center">Cilindros</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c=> (
              <tr key={c.id} className="border-t border-[#1E3A40] table-row-hover">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-[#0F2024] flex-shrink-0"
                         style={{backgroundColor: accentColor(c.nombre)}}>
                      {(c.nombre||'?')[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-medium">{c.nombre}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.tipo}</td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{c.distrito}</td>
                <td className="px-4 py-3">
                  <div className="text-sm">{c.consumo_mensual_estimado}</div>
                  <div className="w-20 bg-[#0F2024] rounded-full h-1 mt-1">
                    <div className="h-1 rounded-full bg-[#02C39A]"
                         style={{width: `${Math.min(100,(Number(c.consumo_mensual_estimado||0)/maxConsumo)*100)}%`}} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.estado_devoluciones==='Al día' ? 'bg-[#02C39A]/20 text-[#02C39A]' : 'bg-[#EF4444]/20 text-[#EF4444]'}`}>
                    {c.estado_devoluciones}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-sm">{cilindros.filter(cyl=>cyl.cliente_actual===c.nombre).length}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={()=>openEdit(c)} className="px-3 py-1 bg-[#028090]/20 text-[#38BDF8] border border-[#028090]/30 rounded-lg text-sm hover:bg-[#028090]/30 transition-colors">Editar</button>
                  <button onClick={()=>remove(c)} className="px-3 py-1 bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 rounded-lg text-sm hover:bg-[#EF4444]/25 transition-colors">Eliminar</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[#8FA8AA]">Sin registros</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} title={editing? 'Editar cliente':'Agregar cliente'} onClose={()=>setOpen(false)}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Nombre</label>
            <input value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Tipo</label>
            <select value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})} className="w-full p-2 border rounded-lg">{CLIENT_TYPES.map(t=> <option key={t} value={t}>{t}</option>)}</select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Distrito</label>
            <select value={form.distrito} onChange={e=>setForm({...form,distrito:e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="">--</option>
              {DISTRICTS.map(d=> <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Teléfono</label>
            <input value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Email</label>
            <input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Consumo estimado</label>
            <input type="number" value={form.consumo_mensual_estimado} onChange={e=>setForm({...form,consumo_mensual_estimado: Number(e.target.value)})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Estado devoluciones</label>
            <select value={form.estado_devoluciones} onChange={e=>setForm({...form,estado_devoluciones:e.target.value})} className="w-full p-2 border rounded-lg"><option>Al día</option><option>Con retraso</option></select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Días retraso</label>
            <input type="number" value={form.dias_retraso} onChange={e=>setForm({...form,dias_retraso: Number(e.target.value)})} className="w-full p-2 border rounded-lg" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-[#8FA8AA] mb-1">Notas</label>
            <textarea value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} className="w-full p-2 border rounded-lg" />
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
