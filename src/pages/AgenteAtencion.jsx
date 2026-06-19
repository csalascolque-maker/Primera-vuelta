import React, {useState, useMemo} from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import Modal from '../components/Modal'
import { ATTENTION_TYPES } from '../data/constants'
import { genId, logAction } from '../utils/helpers'
import { importFromExcel } from '../utils/excel'
import { exportAtencionToExcel } from '../utils/excelExport'

export default function AgenteAtencion(){
  const [atenciones, setAtenciones] = useLocalStorage('biogas_atenciones', [])
  const [clientes] = useLocalStorage('biogas_clientes', [])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({cliente:'',tipo_consulta:ATTENTION_TYPES[0],descripcion:'',respuesta:'',fecha:'',tiempo_respuesta_minutos:0})
  const [editing, setEditing] = useState(null)

  function openNew(){ setEditing(null); setForm({cliente:'',tipo_consulta:ATTENTION_TYPES[0],descripcion:'',respuesta:'',fecha:new Date().toISOString().slice(0,10),tiempo_respuesta_minutos:0}); setOpen(true) }
  function openEdit(a){ setEditing(a); setForm({...a}); setOpen(true) }

  function save(){
    if(!form.cliente){ alert('Seleccione un cliente'); return }
    if(editing){ setAtenciones(atenciones.map(x=> x.id===editing.id? {...x,...form}:x)); logAction(`Atención editada para ${form.cliente}`); alert('Actualizado') }
    else { const id=genId(); setAtenciones([...(atenciones||[]), {...form,id}]); logAction(`Atención registrada para ${form.cliente}`); alert('Creado') }
    setOpen(false)
  }

  function remove(a){ if(!confirm('Eliminar atención?')) return; setAtenciones(atenciones.filter(x=>x.id!==a.id)); logAction(`Atención eliminada ${a.id}`) }

  const avgTime = useMemo(()=>{
    if(!atenciones.length) return 0
    return Math.round(atenciones.reduce((s,a)=> s + Number(a.tiempo_respuesta_minutos||0),0)/atenciones.length)
  },[atenciones])

  function handleExport(){
    exportAtencionToExcel({ atenciones, totalClientes: (clientes||[]).length, avgTime }).catch(err => alert('Error al exportar: '+err.message))
  }

  function handleImport(e){
    const f = e.target.files[0]
    if(!f) return
    importFromExcel(f).then(rows=>{
      const mapped = rows.map(r=>({
        id: genId(),
        cliente: r.cliente || '',
        tipo_consulta: r.tipo_consulta || ATTENTION_TYPES[0],
        descripcion: r.descripcion || '',
        respuesta: r.respuesta || '',
        fecha: r.fecha || new Date().toISOString().slice(0,10),
        tiempo_respuesta_minutos: Number(r.tiempo_respuesta_minutos || 0),
      }))
      setAtenciones([...(atenciones||[]), ...mapped])
      alert(`${mapped.length} atenciones importadas`)
    }).catch(err=> alert('Error al importar: '+err.message))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#E2E8F0]">Atención al Cliente</h2>
          <p className="text-sm text-[#8FA8AA] mt-1">Registro y seguimiento de consultas</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExport} className="px-4 py-2 bg-[#028090] text-white rounded-full font-medium hover:bg-[#02C39A] transition-colors">Exportar</button>
          <label className="px-4 py-2 border border-[#028090] text-[#028090] rounded-full cursor-pointer hover:bg-[#028090]/10 transition-colors">
            Importar
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden"/>
          </label>
          <button onClick={openNew} className="px-4 py-2 bg-[#02C39A] text-[#0D1D20] font-semibold rounded-full hover:bg-[#00A896] transition-colors">Registrar atención</button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#028090]">
          <div className="text-sm text-[#8FA8AA]">Total atenciones</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{atenciones.length}</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#02C39A]">
          <div className="text-sm text-[#8FA8AA]">Clientes registrados</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{(clientes||[]).length}</div>
        </div>
        <div className="bg-[#16282B] rounded-2xl shadow-lg p-5 border-l-4 border-[#F59E0B]">
          <div className="text-sm text-[#8FA8AA]">Tiempo promedio (min)</div>
          <div className="text-3xl font-bold text-[#E2E8F0] mt-1">{avgTime}</div>
        </div>
      </div>

      <div className="bg-[#16282B] rounded-2xl shadow-lg p-6">
        <table className="w-full table-auto">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-left">Respuesta</th>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(atenciones||[]).length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#8FA8AA]">Sin registros</td></tr>
            )}
            {(atenciones||[]).slice().reverse().map(a=> (
              <tr key={a.id} className="border-t border-[#1E3A40] table-row-hover">
                <td className="px-4 py-3 text-sm font-medium">{a.cliente}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full bg-[#028090]/15 text-[#38BDF8] text-xs font-semibold">{a.tipo_consulta}</span>
                </td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA] max-w-[180px] truncate">{a.descripcion}</td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA] max-w-[180px] truncate">{a.respuesta}</td>
                <td className="px-4 py-3 text-sm text-[#8FA8AA]">{a.fecha}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={()=>openEdit(a)} className="px-3 py-1 bg-[#028090]/20 text-[#38BDF8] border border-[#028090]/30 rounded-lg text-sm hover:bg-[#028090]/30 transition-colors">Editar</button>
                  <button onClick={()=>remove(a)} className="px-3 py-1 bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 rounded-lg text-sm hover:bg-[#EF4444]/25 transition-colors">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} title={editing? 'Editar atención':'Registrar atención'} onClose={()=>setOpen(false)}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Cliente</label>
            <select value={form.cliente} onChange={e=>setForm({...form,cliente:e.target.value})} className="w-full p-2 border rounded-lg">
              <option value="">--</option>
              {(clientes||[]).map(c=> <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Tipo de consulta</label>
            <select value={form.tipo_consulta} onChange={e=>setForm({...form,tipo_consulta:e.target.value})} className="w-full p-2 border rounded-lg">{ATTENTION_TYPES.map(t=> <option key={t} value={t}>{t}</option>)}</select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-[#8FA8AA] mb-1">Descripción</label>
            <textarea value={form.descripcion} onChange={e=>setForm({...form,descripcion:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-[#8FA8AA] mb-1">Respuesta</label>
            <textarea value={form.respuesta} onChange={e=>setForm({...form,respuesta:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Fecha</label>
            <input type="date" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-[#8FA8AA] mb-1">Tiempo respuesta (min)</label>
            <input type="number" value={form.tiempo_respuesta_minutos} onChange={e=>setForm({...form,tiempo_respuesta_minutos: Number(e.target.value)})} className="w-full p-2 border rounded-lg" />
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
