import React from 'react'
import { STATUS_BADGES } from '../data/constants'

export default function StatusBadge({status}){
  const config = STATUS_BADGES[status] || {bg:'bg-gray-100', text:'text-gray-700'}
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>{status}</span>
}
