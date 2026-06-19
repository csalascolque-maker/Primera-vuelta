import { ALMACEN_CENTRAL } from '../data/distritos'

const routeSeed = [
  {
    id: 'ruta-1',
    nombre: 'Ruta Norte',
    color: '#028090',
    waypoints: ['Almacén BIOGAS - Parque Industrial Río Seco','Cerro Colorado','Cayma','Yanahuara','Arequipa (Cercado)','Miraflores','Alto Selva Alegre','Yura'],
    vehiculo: 'Camión BIO-01',
    conductor: 'Carlos Quispe',
    fecha: new Date().toISOString().slice(0,10),
    estado: 'En curso',
    entregas: 8,
    puntos_acopio: []
  },
  {
    id: 'ruta-2',
    nombre: 'Ruta Sur',
    color: '#02C39A',
    waypoints: ['Almacén BIOGAS - Parque Industrial Río Seco','Sachaca','Tiabaya','Jacobo Hunter','Socabaya','José Luis Bustamante y Rivero','Paucarpata','Characato','Sabandía'],
    vehiculo: 'Camión BIO-02',
    conductor: 'Rosa Mamani',
    fecha: new Date().toISOString().slice(0,10),
    estado: 'Pendiente',
    entregas: 9,
    puntos_acopio: []
  },
  {
    id: 'ruta-3',
    nombre: 'Ruta Este',
    color: '#F59E0B',
    waypoints: ['Almacén BIOGAS - Parque Industrial Río Seco','Mariano Melgar','Alto Selva Alegre','Chiguata','Polobaya','Pocsi'],
    vehiculo: 'Camión BIO-03',
    conductor: 'Juan Flores',
    fecha: new Date().toISOString().slice(0,10),
    estado: 'Completada',
    entregas: 5,
    puntos_acopio: []
  },
  {
    id: 'ruta-4',
    nombre: 'Ruta Oeste / Valle',
    color: '#8B5CF6',
    waypoints: ['Almacén BIOGAS - Parque Industrial Río Seco','Uchumayo','Vítor','La Joya'],
    vehiculo: 'Camión BIO-04',
    conductor: 'Ana Torres',
    fecha: new Date().toISOString().slice(0,10),
    estado: 'Pendiente',
    entregas: 3,
    puntos_acopio: []
  },
  {
    id: 'ruta-5',
    nombre: 'Ruta Siguas',
    color: '#EF4444',
    waypoints: ['Almacén BIOGAS - Parque Industrial Río Seco','Santa Rita de Siguas','San Juan de Siguas','Santa Isabel de Siguas'],
    vehiculo: 'Camión BIO-05',
    conductor: 'Miguel Paredes',
    fecha: new Date().toISOString().slice(0,10),
    estado: 'Pendiente',
    entregas: 3,
    puntos_acopio: []
  }
]

export function ensureRouteSeed(){
  if(!localStorage.getItem('biogas_rutas')){
    localStorage.setItem('biogas_rutas', JSON.stringify(routeSeed))
  }
}
