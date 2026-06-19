import * as XLSX from 'xlsx'

export function exportToExcel(data, filename = 'export.xlsx'){
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  const wbout = XLSX.write(wb, {bookType:'xlsx', type:'array'})
  const blob = new Blob([wbout], {type: 'application/octet-stream'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function exportAnalysisToExcel(dataMap, filename = 'analisis.xlsx'){
  const wb = XLSX.utils.book_new()
  Object.entries(dataMap).forEach(([sheetName, rows])=>{
    const ws = XLSX.utils.json_to_sheet(rows)
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
  })
  const wbout = XLSX.write(wb, {bookType:'xlsx', type:'array'})
  const blob = new Blob([wbout], {type: 'application/octet-stream'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function importFromExcel(file){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader()
    reader.onload = (e)=>{
      try{
        const wb = XLSX.read(e.target.result, {type:'array'})
        const sheetName = wb.SheetNames[0]
        const ws = wb.Sheets[sheetName]
        const data = XLSX.utils.sheet_to_json(ws, {defval: ''})
        resolve(data)
      }catch(err){ reject(err) }
    }
    reader.onerror = (err)=> reject(err)
    reader.readAsArrayBuffer(file)
  })
}
