import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Layers, Truck, Users, Cpu, Headphones, RefreshCcw, User } from 'lucide-react'

const NavItem = ({to, icon: Icon, children}) => (
  <NavLink to={to} className={({isActive})=>`block rounded-xl ${isActive ? 'bg-[#0b3940] border-l-4 border-[#02C39A] text-white' : 'text-[#8FA8AA] hover:bg-[#0f2327] hover:text-[#E2E8F0]'}`}>
    {({isActive}) => (
      <div className="flex items-center gap-3 px-4 py-3">
        <Icon size={18} className={isActive ? 'text-[#02C39A]' : 'text-[#00A896]'} />
        <span className="text-sm font-medium">{children}</span>
      </div>
    )}
  </NavLink>
)

export default function Sidebar(){
  return (
    <aside className="w-[260px] min-h-screen p-6 bg-gradient-to-b from-[#1E2A2E] to-[#0D1F1F] text-white flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#02C39A] flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-6 h-6 text-[#0D1F1F]" fill="currentColor"><rect x="10" y="10" width="12" height="12" rx="3"/><rect x="14" y="6" width="4" height="4" rx="2"/></svg>
          </div>
          <div>
            <div className="text-lg font-bold leading-none text-[#E2E8F0]">BIOGAS S.A.C.</div>
            <div className="text-xs text-[#8FA8AA]">Sistema de Gestión</div>
          </div>
        </div>
        <nav className="space-y-2">
          <div className="text-xs uppercase text-[#8FA8AA] mb-1 tracking-widest font-semibold">Módulos Operativos</div>
          <NavItem to="/" icon={Home}>Panel de Control</NavItem>
          <NavItem to="/inventario" icon={Layers}>Inventario</NavItem>
          <NavItem to="/distribucion" icon={Truck}>Distribución y Rutas</NavItem>
          <NavItem to="/clientes" icon={Users}>Clientes</NavItem>

          <div className="mt-6 text-xs uppercase text-[#8FA8AA] mb-1 tracking-widest font-semibold">Agentes IA</div>
          <NavItem to="/agente-demanda" icon={Cpu}>Pronóstico</NavItem>
          <NavItem to="/agente-atencion" icon={Headphones}>Atención Cliente</NavItem>
          <NavItem to="/agente-devoluciones" icon={RefreshCcw}>Devoluciones</NavItem>
          <NavItem to="/agente-gerente" icon={User}>Gerente Virtual</NavItem>
        </nav>
      </div>

      <div className="text-xs text-[#8FA8AA]">
        <div className="mb-2 uppercase tracking-widest font-semibold">Config</div>
        <button className="w-full text-left px-3 py-2 rounded-xl bg-[#0D1D20] hover:bg-[#0f2327] text-[#8FA8AA] hover:text-[#E2E8F0] transition-colors" onClick={()=>{
          if(confirm('Limpiar todos los datos locales? Esta acción no se puede deshacer.')){
            localStorage.clear();
            alert('LocalStorage limpio. Recarga la página.');
          }
        }}>Limpiar datos</button>
      </div>
    </aside>
  )
}
