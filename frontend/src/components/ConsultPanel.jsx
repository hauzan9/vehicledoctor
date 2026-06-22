import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Car, Wrench, AlertCircle } from 'lucide-react'
import { diagnoseVehicle } from '../api/vehicleApi.js'
import DiagnosisCard from './DiagnosisCard.jsx'

const QUICK_COMPLAINTS = [
  'Mesin berbunyi kasar saat digas',
  'Kendaraan sulit dinyalakan',
  'Rem terasa kurang pakem',
  'AC tidak dingin',
  'Oli cepat habis',
  'Lampu indikator menyala',
]

export default function ConsultPanel({ vehicle, onDiagnosisComplete, onGoToGarage }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [symptoms, setSymptoms] = useState('')
  const [conversationHistory, setConversationHistory] = useState([])
  const [followupCount, setFollowupCount] = useState(0)
  const [diagnosisResult, setDiagnosisResult] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    setMessages([])
    setSymptoms('')
    setConversationHistory([])
    setFollowupCount(0)
    setDiagnosisResult(null)
    setShowModal(false)
    if (vehicle) {
      setMessages([{
        role: 'bot',
        text: `Halo! Saya VehicleDoctor AI 👨‍🔧\n\nSaya siap mendiagnosa **${vehicle.nickname}** (${vehicle.brand} ${vehicle.model} ${vehicle.year}).\n\nCeritakan gejala yang kamu alami, atau pilih keluhan di bawah.`,
      }])
    }
  }, [vehicle?.id])

  const send = async (text) => {
    const userText = (text || input).trim()
    if (!userText || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setLoading(true)

    try {
      const isFirst = symptoms === ''
      const currentSymptoms = isFirst ? userText : symptoms
      const currentHistory = isFirst ? [] : [...conversationHistory, userText]
      if (isFirst) setSymptoms(userText)

      const res = await diagnoseVehicle({
        vehicle_id: vehicle.id,
        symptoms: currentSymptoms,
        conversation_history: currentHistory,
        followup_count: followupCount,
      })

      const data = res.data

      if (data.status === 'need_clarification') {
        setConversationHistory(currentHistory)
        setFollowupCount(prev => prev + 1)
        setMessages(prev => [...prev, { role: 'bot', text: data.clarification_question, type: 'clarify' }])
      } else {
        setDiagnosisResult(data.diagnosis)
        onDiagnosisComplete()
        setShowModal(true)
        setMessages(prev => [...prev, {
          role: 'bot',
          text: '✅ Diagnosa selesai! Klik tombol di bawah untuk melihat laporan lengkap.',
          type: 'done',
        }])
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: '⚠️ Terjadi kesalahan. Pastikan backend berjalan dan API key sudah benar.',
        type: 'error',
      }])
    }
    setLoading(false)
  }

  const handleReset = () => {
    setMessages([{ role: 'bot', text: `Sesi baru dimulai. Ceritakan gejala **${vehicle.nickname}**.` }])
    setSymptoms('')
    setConversationHistory([])
    setFollowupCount(0)
    setDiagnosisResult(null)
    setShowModal(false)
  }

  if (!vehicle) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8" style={{ background: '#111812' }}>
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5 border" style={{ background: '#0d1a0f', borderColor: '#1e3324' }}>
          <Wrench size={32} style={{ color: '#2d4a35' }} />
        </div>
        <h2 className="text-white font-black text-lg mb-2">Pilih Kendaraan Dulu</h2>
        <p className="text-sm mb-6" style={{ color: '#4b6b50' }}>Buka halaman Garasi dan pilih kendaraan yang ingin didiagnosa.</p>
        <button onClick={onGoToGarage}
          className="flex items-center gap-2 px-6 py-3 text-white font-semibold rounded-xl"
          style={{ background: '#16a34a' }}>
          <Car size={16} />
          Buka Garasi
        </button>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: '#111812' }}>

      {/* Vehicle info bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b flex-shrink-0" style={{ background: '#0a130c', borderColor: '#1e3324' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#14532d' }}>
            {vehicle.type === 'motor' ? <Car size={16} style={{ color: '#4ade80' }} /> : <Car size={16} style={{ color: '#4ade80' }} />}
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">{vehicle.nickname}</p>
            <p className="text-xs mt-0.5" style={{ color: '#4b6b50' }}>{vehicle.brand} {vehicle.model} · {vehicle.year} · {vehicle.type}</p>
          </div>
          <div className="flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-full text-xs"
            style={{ background: '#14532d', color: '#4ade80' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Sesi Aktif
          </div>
        </div>
        {diagnosisResult && (
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white"
              style={{ background: '#16a34a' }}>
              Lihat Laporan
            </button>
            <button onClick={handleReset} className="px-4 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: '#1e3324', color: '#6b8f72' }}>
              Sesi Baru
            </button>
          </div>
        )}
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'bot' && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#14532d' }}>
                <Bot size={14} style={{ color: '#4ade80' }} />
              </div>
            )}
            <div className="max-w-[70%] text-sm leading-relaxed whitespace-pre-line px-4 py-3"
              style={{
                background: msg.role === 'user' ? '#16a34a'
                  : msg.type === 'error' ? '#1c0a0a'
                  : msg.type === 'done' ? '#0a1f0d'
                  : '#0d1a0f',
                color: msg.type === 'error' ? '#f87171'
                  : msg.type === 'done' ? '#4ade80'
                  : msg.role === 'user' ? '#fff' : '#cbd5e1',
                borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                border: msg.type === 'clarify' ? '1px solid #2d4a35' : 'none',
              }}>
              {msg.text.replace(/\*\*(.*?)\*\*/g, '$1')}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: '#1e3324' }}>
                <User size={14} style={{ color: '#6b8f72' }} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: '#14532d' }}>
              <Bot size={14} style={{ color: '#4ade80' }} />
            </div>
            <div className="px-4 py-3 rounded-2xl" style={{ background: '#0d1a0f', borderRadius: '4px 16px 16px 16px' }}>
              <div className="flex gap-1.5">
                {[0, 150, 300].map(d => (
                  <span key={d} className="w-2 h-2 rounded-full animate-bounce"
                    style={{ background: '#16a34a', animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick complaints (tampil hanya di awal) */}
      {messages.length <= 1 && !loading && (
        <div className="px-6 pb-3 flex-shrink-0">
          <p className="text-xs mb-2" style={{ color: '#4b6b50' }}>Keluhan umum:</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_COMPLAINTS.map(c => (
              <button key={c} onClick={() => send(c)}
                className="text-xs px-3 py-1.5 rounded-lg border transition-all"
                style={{ background: '#0d1a0f', borderColor: '#2d4a35', color: '#6b8f72' }}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      {!diagnosisResult && (
        <div className="px-6 py-4 border-t flex-shrink-0" style={{ borderColor: '#1e3324' }}>
          <div className="flex gap-3">
            <input
              className="flex-1 rounded-xl px-4 py-3 text-sm text-white border focus:outline-none"
              style={{ background: '#0d1a0f', borderColor: '#2d4a35' }}
              placeholder="Ketik gejala kendaraan kamu..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              disabled={loading}
            />
            <button onClick={() => send()} disabled={loading || !input.trim()}
              className="px-4 rounded-xl text-white disabled:opacity-40 flex items-center gap-2 font-semibold text-sm"
              style={{ background: '#16a34a' }}>
              <Send size={15} />
              Kirim
            </button>
          </div>
        </div>
      )}

      {/* Modal laporan */}
      {showModal && diagnosisResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(0,0,0,0.75)' }}
          onClick={() => setShowModal(false)}>
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border"
            style={{ background: '#0d1a0f', borderColor: '#2d4a35' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#1e3324' }}>
              <p className="font-bold text-white text-sm">Laporan Diagnosa</p>
              <button onClick={() => setShowModal(false)} className="text-xs px-3 py-1 rounded-lg"
                style={{ background: '#1e3324', color: '#6b8f72' }}>✕ Tutup</button>
            </div>
            <DiagnosisCard diagnosis={diagnosisResult} vehicle={vehicle} />
          </div>
        </div>
      )}
    </div>
  )
}
