import { ShieldCheck, AlertTriangle, Siren, Wrench, Lightbulb, Activity, Target } from 'lucide-react'

const URGENCY_CONFIG = {
  aman: {
    label: 'AMAN', desc: 'Kendaraan dalam kondisi baik',
    icon: ShieldCheck, color: '#4ade80', bg: '#052e16', border: '#16a34a', bar: '#16a34a',
  },
  perlu_dicek: {
    label: 'PERLU DICEK', desc: 'Ada komponen yang perlu diperiksa',
    icon: AlertTriangle, color: '#fbbf24', bg: '#1c1002', border: '#d97706', bar: '#d97706',
  },
  segera_kebengkel: {
    label: 'SEGERA KE BENGKEL', desc: 'Kondisi serius, jangan tunda!',
    icon: Siren, color: '#f87171', bg: '#1c0202', border: '#dc2626', bar: '#dc2626',
  },
}

function ScoreRing({ score, color }) {
  const r = 30
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="#1e3324" strokeWidth="6" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute text-center">
        <p className="text-xl font-black text-white leading-none">{score}</p>
        <p className="text-xs" style={{ color: '#4b6b50' }}>/ 100</p>
      </div>
    </div>
  )
}

export default function DiagnosisCard({ diagnosis, vehicle }) {
  const urgency = URGENCY_CONFIG[diagnosis.urgency_level] ?? URGENCY_CONFIG['perlu_dicek']
  const UrgencyIcon = urgency.icon
  const score = diagnosis.health_score ?? 50

  return (
    <div className="p-5 space-y-5">
      {/* Vehicle info */}
      <div className="text-xs" style={{ color: '#4b6b50' }}>
        {vehicle?.nickname} · {vehicle?.brand} {vehicle?.model} {vehicle?.year}
      </div>

      {/* Health Score + Urgency */}
      <div className="rounded-2xl p-5 border" style={{ background: urgency.bg, borderColor: urgency.border }}>
        <div className="flex items-center gap-5">
          <ScoreRing score={score} color={urgency.color} />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <UrgencyIcon size={14} style={{ color: urgency.color }} />
              <span className="text-xs font-black tracking-widest uppercase" style={{ color: urgency.color }}>
                {urgency.label}
              </span>
            </div>
            <p className="text-xs" style={{ color: urgency.color, opacity: 0.7 }}>{urgency.desc}</p>
            <p className="text-xs mt-2" style={{ color: urgency.color, opacity: 0.5 }}>Vehicle Health Score</p>
          </div>
        </div>
      </div>

      {/* Diagnosis */}
      <div className="rounded-xl p-4 border" style={{ background: '#0a130c', borderColor: '#1e3324' }}>
        <div className="flex items-center gap-2 mb-2">
          <Target size={13} style={{ color: '#4ade80' }} />
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#4ade80' }}>Diagnosis</p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>{diagnosis.diagnosis}</p>
        {diagnosis.root_cause && (
          <div className="mt-3 pt-3 border-t" style={{ borderColor: '#1e3324' }}>
            <p className="text-xs font-semibold mb-1" style={{ color: '#4b6b50' }}>Akar Penyebab</p>
            <p className="text-sm leading-relaxed" style={{ color: '#94a3b8' }}>{diagnosis.root_cause}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      {diagnosis.actions?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Wrench size={13} style={{ color: '#4ade80' }} />
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#4ade80' }}>Rekomendasi Tindakan</p>
          </div>
          <div className="space-y-2">
            {diagnosis.actions.map((a, i) => (
              <div key={i} className="flex gap-3 items-start px-4 py-3 rounded-xl border"
                style={{ background: '#0a130c', borderColor: '#1e3324' }}>
                <span className="w-5 h-5 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5"
                  style={{ background: '#14532d', color: '#4ade80' }}>{i + 1}</span>
                <span className="text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>{a}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Maintenance Tips */}
      {diagnosis.maintenance_tips?.length > 0 && (
        <div className="rounded-xl p-4 border" style={{ background: '#0f100a', borderColor: '#2d3a1e' }}>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={13} style={{ color: '#fbbf24' }} />
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#fbbf24' }}>Tips Perawatan</p>
          </div>
          <ul className="space-y-2">
            {diagnosis.maintenance_tips.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm" style={{ color: '#94a3b8' }}>
                <span style={{ color: '#fbbf24' }}>→</span>
                <span className="leading-relaxed">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
