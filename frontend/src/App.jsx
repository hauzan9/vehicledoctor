import { useState } from 'react'
import { Wrench, Car, ClipboardList } from 'lucide-react'
import GaragePanel from './components/GaragePanel.jsx'
import ConsultPanel from './components/ConsultPanel.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'

export default function App() {
  const [activePage, setActivePage] = useState('garage')
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [historyKey, setHistoryKey] = useState(0)

  const nav = [
    { id: 'garage', label: 'Garasi', icon: Car },
    { id: 'consult', label: 'Diagnosa', icon: Wrench },
    { id: 'history', label: 'Riwayat', icon: ClipboardList },
  ]

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#111812' }}>

      {/* TOP NAV */}
      <header className="flex items-center justify-between px-8 py-0 flex-shrink-0 border-b" style={{ background: '#0a0f0b', borderColor: '#1e3324', height: '56px' }}>
        {/* Brand */}
        <button
          onClick={() => setActivePage('garage')}
          className="flex items-center gap-3 group"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105" style={{ background: '#16a34a' }}>
            <Wrench size={15} className="text-white" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-black text-white text-base tracking-tight">VehicleDoctor</span>
            <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{ background: '#14532d', color: '#4ade80' }}>AI</span>
          </div>
        </button>

        {/* Nav pills */}
        <nav className="flex items-center gap-1 p-1 rounded-xl" style={{ background: '#1a2e1e' }}>
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{
                background: activePage === id ? '#16a34a' : 'transparent',
                color: activePage === id ? '#fff' : '#6b8f72',
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>

        {/* Active vehicle badge */}
        <div className="w-48 flex justify-end">
          {selectedVehicle ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border" style={{ background: '#0f1f12', borderColor: '#2d4a35' }}>
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <div>
                <p className="text-xs font-semibold text-white leading-none">{selectedVehicle.nickname}</p>
                <p className="text-xs leading-none mt-0.5" style={{ color: '#6b8f72' }}>{selectedVehicle.brand} · {selectedVehicle.year}</p>
              </div>
              <button onClick={() => setSelectedVehicle(null)} className="text-xs ml-1" style={{ color: '#4b6b50' }}>✕</button>
            </div>
          ) : (
            <div className="text-xs px-3 py-1.5 rounded-lg border" style={{ borderColor: '#1e3324', color: '#4b6b50' }}>
              Belum ada kendaraan
            </div>
          )}
        </div>
      </header>

      {/* PAGE CONTENT */}
      <main className="flex-1 overflow-hidden">
        {activePage === 'garage' && (
          <GaragePanel
            selectedVehicle={selectedVehicle}
            onSelectVehicle={(v) => { setSelectedVehicle(v); setActivePage('consult') }}
          />
        )}
        {activePage === 'consult' && (
          <ConsultPanel
            vehicle={selectedVehicle}
            onDiagnosisComplete={() => setHistoryKey(k => k + 1)}
            onGoToGarage={() => setActivePage('garage')}
          />
        )}
        {activePage === 'history' && (
          <HistoryPanel key={historyKey} />
        )}
      </main>
    </div>
  )
}
