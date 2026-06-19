import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Inventario from './pages/Inventario'
import Distribucion from './pages/Distribucion'
import Clientes from './pages/Clientes'
import AgenteDemanda from './pages/AgenteDemanda'
import AgenteAtencion from './pages/AgenteAtencion'
import AgenteDevoluciones from './pages/AgenteDevoluciones'
import AgenteGerente from './pages/AgenteGerente'

export default function App(){
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 p-8 bg-[#0F2024] text-[#E2E8F0] min-h-screen">
        <Routes>
          <Route path="/" element={<Dashboard/>} />
          <Route path="/inventario" element={<Inventario/>} />
          <Route path="/distribucion" element={<Distribucion/>} />
          <Route path="/clientes" element={<Clientes/>} />
          <Route path="/agente-demanda" element={<AgenteDemanda/>} />
          <Route path="/agente-atencion" element={<AgenteAtencion/>} />
          <Route path="/agente-devoluciones" element={<AgenteDevoluciones/>} />
          <Route path="/agente-gerente" element={<AgenteGerente/>} />
        </Routes>
      </main>
    </div>
  )
}
