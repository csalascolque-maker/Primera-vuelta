export function ensureSeed(){
  if(!localStorage.getItem('biogas_cilindros')){
    const sample = [
      {id:Date.now()+1,codigo_qr:'BIO-OX-000001',tipo_gas:'OX',estado:'Disponible',cliente_actual:'',distrito:'Arequipa (Cercado)',fecha_ultimo_movimiento:'',notas:''},
      {id:Date.now()+2,codigo_qr:'BIO-N2-000002',tipo_gas:'N2',estado:'Entregado',cliente_actual:'Clínica ABC',distrito:'Yanahuara',fecha_ultimo_movimiento:'2026-06-01',notas:''}
    ]
    localStorage.setItem('biogas_cilindros', JSON.stringify(sample))
  }
  if(!localStorage.getItem('biogas_clientes')){
    const clients = [
      {id:Date.now()+3,nombre:'Clínica ABC',tipo:'Hospital/Clínica',distrito:'Yanahuara',telefono:'',email:'',consumo_mensual_estimado:10,estado_devoluciones:'Al día',dias_retraso:0,notas:'',fecha_registro:'2026-06-01'}
    ]
    localStorage.setItem('biogas_clientes', JSON.stringify(clients))
  }
}
