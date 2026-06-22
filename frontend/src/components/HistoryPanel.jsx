import { useEffect, useState } from 'react'
import { Clock, ShieldCheck, AlertTriangle, Siren, ChevronDown, ChevronUp, Wrench, Lightbulb } from 'lucide-react'
import { getHistory } from '../api/vehicleApi.js'

const URGENCY_CONFIG = {
  aman: { label: 'Aman', icon: ShieldCheck, color: '#4ade80', border: '#16a34a', bg: '#052e16' },
  perlu_dicek: { label: 'Perlu Dicek', icon: AlertTriangle, color: '#fbbf24', border: '#d97706', bg: '#1c1002' },
  segera_kebengkel: { label: 'Segera ke Bengkel', icon: Siren, color: '#f87171', border: '#dc2626', bg: '#1c0202' },
}

function TimelineItem({ item, index }) {
  const [open, setOpen] = useState(false)
  const cfg = URGENCY_CONFIG[item.urgency_level] ?? URGENCY_CONFIG['perlu_dicek']
  const Icon = cfg.icon
  const date = new Date(item.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })

  return (
    <div className="flex gap-4">
      {/* Timeline line */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-9 h-9 rounded-full flex items-center justify-center border-2 z-10"
          style={{ background: cfg.bg, borderColor: cfg.border }}>
          <Icon size={14} style={{ color: cfg.color }} />
        </div>
        <div className="w-0.5 flex-1 mt-1" style={{ background: '#1e3324', minHeight: '24px' }} />
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="rounded-2xl border overflow-hidden" style={{ background: '#0d1a0f', borderColor: '#1e3324' }}>
          <button onClick={() => setOpen(!open)}
            className="w-full px-5 py-4 flex items-start justify-between text-left">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full border"
                  style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.color }}>
                  {cfg.label}
                </span>
                <span className="text-xs font-bold" style={{ color: '#4ade80' }}>
                  Health: {item.health_score}/100
                </span>
              </div>
              <p className="text-sm font-bold text-white">{item.vehicle_nickname}</p>
              <p className="text-xs mt-0.5 truncate" style={{ color: '#4b6b50' }}>{item.symptoms}</p>
              <div className="flex items-center gap-1.5 mt-2">
                <Clock size={10} style={{ color: '#2d4a35' }} />
                <span className="text-xs" style={{ color: '#2d4a35' }}>{date}</span>
              </div>
            </div>
            <div className="ml-4 mt-1 flex-shrink-0" style={{ color: '#2d4a35' }}>
              {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </button>

          {open && (
            <div className="px-5 pb-5 border-t space-y-4" style={{ borderColor: '#1e3324' }}>
              <div className="pt-4">
                <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#4ade80' }}>Diagnosis</p>
                <p className="text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>{item.diagnosis}</p>
              </div>
              {item.actions && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Wrench size={12} style={{ color: '#4ade80' }} />
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#4ade80' }}>Tindakan</p>
                  </div>
                  <ul className="space-y-1.5">
                    {item.actions.split('\n').filter(Boolean).map((a, i) => (
                      <li key={i} className="flex gap-2 text-sm" style={{ color: '#94a3b8' }}>
                        <span className="font-bold flex-shrink-0" style={{ color: '#16a34a' }}>{i + 1}.</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {item.maintenance_tips && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb size={12} style={{ color: '#fbbf24' }} />
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#fbbf24' }}>Tips Perawatan</p>
                  </div>
                  <ul className="space-y-1">
                    {item.maintenance_tips.split('\n').filter(Boolean).map((t, i) => (
                      <li key={i} className="flex gap-2 text-sm" style={{ color: '#94a3b8' }}>
                        <span style={{ color: '#fbbf24' }}>→</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function HistoryPanel() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('semua')

  useEffect(() => {
    getHistory().then(res => setHistory(res.data)).finally(() => setLoading(false))
  }, [])

  const filters = ['semua', 'aman', 'perlu_dicek', 'segera_kebengkel']
  const filtered = filter === 'semua' ? history : history.filter(h => h.urgency_level === filter)

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#111812' }}>
      <div className="max-w-2xl mx-auto p-8">

        {/* Header */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#4ade80' }}>Log Bengkel</p>
          <h1 className="text-2xl font-black text-white">Riwayat Diagnosa</h1>
          <p className="text-sm mt-1" style={{ color: '#4b6b50' }}>{history.length} diagnosa tersimpan</p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all capitalize"
              style={{
                background: filter === f ? '#14532d' : '#0d1a0f',
                borderColor: filter === f ? '#16a34a' : '#1e3324',
                color: filter === f ? '#4ade80' : '#4b6b50',
              }}>
              {f === 'semua' ? 'Semua' : f === 'aman' ? '✅ Aman' : f === 'perlu_dicek' ? '⚠️ Perlu Dicek' : '🚨 Segera ke Bengkel'}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm" style={{ color: '#4b6b50' }}>Memuat riwayat...</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed rounded-2xl" style={{ borderColor: '#1e3324' }}>
            <Clock size={36} style={{ color: '#1e3324' }} className="mb-3" />
            <p className="text-sm" style={{ color: '#4b6b50' }}>Belum ada riwayat diagnosa</p>
          </div>
        ) : (
          <div>
            {filtered.map((item, i) => <TimelineItem key={item.id} item={item} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
