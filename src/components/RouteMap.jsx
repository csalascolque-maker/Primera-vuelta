import 'leaflet/dist/leaflet.css'
import React, { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, useMap } from 'react-leaflet'
import { ALMACEN_CENTRAL, DISTRITOS } from '../data/distritos'

function FitRouteBounds({positions}){
  const map = useMap()
  useEffect(()=>{
    if(!positions?.length) return
    const bounds = positions.map(p=>[p.lat,p.lng])
    map.fitBounds(bounds, {padding:[40,40]})
  },[map,positions])
  return null
}

function getLocation(name){
  if(name === ALMACEN_CENTRAL.nombre) return ALMACEN_CENTRAL
  return DISTRITOS.find(d=> d.nombre === name)
}

const districtStyles = {
  urbano_central: { radius: 8, color: '#028090' },
  urbano_periferico: { radius: 7, color: '#00A896' },
  rural_cercano: { radius: 6, color: '#02C39A' },
  rural_lejano: { radius: 5, color: '#64748B' },
}

export default function RouteMap({routes, selectedRouteId, onSelectRoute, clientCounts}){
  const selectedRoute = routes.find(r=> r.id === selectedRouteId)
  const highlightedPositions = selectedRoute ? selectedRoute.waypoints.map(getLocation).filter(Boolean) : []

  return (
    <MapContainer center={[-16.40,-71.54]} zoom={11} style={{height:'550px', width:'100%'}}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <CircleMarker center={[ALMACEN_CENTRAL.lat, ALMACEN_CENTRAL.lng]} radius={12} pathOptions={{color:'#02C39A', fillColor:'#1E2A2E', fillOpacity:1, weight:2}}>
        <Popup><div className="text-sm font-semibold">{ALMACEN_CENTRAL.nombre}</div></Popup>
      </CircleMarker>

      {DISTRITOS.map(d=> (
        <CircleMarker key={d.id} center={[d.lat,d.lng]} radius={districtStyles[d.tipo].radius} pathOptions={{color:districtStyles[d.tipo].color, fillColor:districtStyles[d.tipo].color, fillOpacity:0.7}}>
          <Popup>
            <div className="text-sm font-semibold">{d.nombre}</div>
            <div className="text-xs text-slate-700">{d.tipo.replace('_',' ')}</div>
            <div className="text-xs">Clientes: {clientCounts[d.nombre] || 0}</div>
          </Popup>
        </CircleMarker>
      ))}

      {routes.map(route=>{
        const positions = (route.waypoints || []).map(getLocation).filter(Boolean)
        if(positions.length < 2) return null
        const polyline = positions.map(p => [p.lat, p.lng])
        const isSelected = route.id === selectedRouteId
        const opacity = route.estado === 'Completada' ? 0.4 : 1
        const dashArray = route.estado === 'Pendiente' ? '8 4' : null
        return (
          <Polyline key={route.id} pathOptions={{color:route.color, weight:isSelected ? 5 : 3, opacity, dashArray}} positions={polyline} eventHandlers={{click:()=> onSelectRoute(route.id)}}>
            <Popup>
              <div className="text-sm font-semibold">{route.nombre}</div>
              <div className="text-xs">{route.conductor} - {route.vehiculo}</div>
              <div className="text-xs">Entregas: {route.entregas}</div>
              <div className="text-xs">Estado: {route.estado}</div>
            </Popup>
          </Polyline>
        )
      })}

      {selectedRoute && <FitRouteBounds positions={highlightedPositions} />}
    </MapContainer>
  )
}