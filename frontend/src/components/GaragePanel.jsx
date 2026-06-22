import { useState, useEffect } from 'react'
import { Plus, Trash2, Car, Bike, CheckCircle, ChevronRight } from 'lucide-react'
import { getVehicles, addVehicle, removeVehicle } from '../api/vehicleApi.js'

const BRANDS_MOTOR = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'TVS', 'Lainnya']
const BRANDS_MOBIL = ['Toyota', 'Honda', 'Suzuki', 'Daihatsu', 'Mitsubishi', 'Nissan', 'Hyundai', 'Wuling', 'Lainnya']

function VehicleIllustration({ type }) {
  return (
    <div className="flex items-center justify-center" style={{ height: 80 }}>
      {type === 'motor'
        ? <Bike size={56} style={{ color: '#4ade80', opacity: 0.18 }} />
        : <Car size={56} style={{ color: '#4ade80', opacity: 0.18 }} />}
    </div>
  )
}

export default function GaragePanel({ selectedVehicle, onSelectVehicle }) {
  const [vehicles, setVehicles] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nickname: '', type: 'motor', brand: '', model: '', year: new Date().getFullYear() })
  const [saving, setSaving] = useState(false)
  const [step, setStep] = useState(1)

  const load = async () => {
    const res = await getVehicles()
    setVehicles(res.data)
  }
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!form.nickname || !form.brand || !form.model) return
    setSaving(true)
    await addVehicle(form)
    setForm({ nickname: '', type: 'motor', brand: '', model: '', year: new Date().getFullYear() })
    setShowForm(false)
    setStep(1)
    setSaving(false)
    load()
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Hapus kendaraan ini dari garasi?')) return
    await removeVehicle(id)
    load()
  }

  const brandList = form.type === 'motor' ? BRANDS_MOTOR : BRANDS_MOBIL

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#111812' }}>
      <div className="max-w-4xl mx-auto p-8">

        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#4ade80' }}>Manajemen Kendaraan</p>
            <h1 className="text-2xl font-black text-white">Garasi Saya</h1>
            <p className="text-sm mt-1" style={{ color: '#4b6b50' }}>Pilih kendaraan untuk memulai diagnosa AI</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setStep(1) }}
            className="flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-xl transition-all"
            style={{ background: '#16a34a' }}
          >
            <Plus size={15} />
            Tambah Kendaraan
          </button>
        </div>

        {/* Form — step wizard */}
        {showForm && (
          <div className="rounded-2xl p-6 mb-8 border" style={{ background: '#0d1a0f', borderColor: '#2d4a35' }}>
            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: step >= s ? '#16a34a' : '#1e3324', color: step >= s ? '#fff' : '#4b6b50' }}>
                    {step > s ? <CheckCircle size={14} /> : s}
                  </div>
                  <span className="text-xs" style={{ color: step >= s ? '#4ade80' : '#4b6b50' }}>
                    {s === 1 ? 'Jenis & Brand' : 'Detail Kendaraan'}
                  </span>
                  {s < 2 && <ChevronRight size={12} style={{ color: '#2d4a35' }} />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold mb-2 block" style={{ color: '#6b8f72' }}>Jenis Kendaraan</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['motor', 'mobil'].map(t => (
                      <button key={t} onClick={() => setForm({ ...form, type: t, brand: '' })}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left"
                        style={{
                          background: form.type === t ? '#14532d' : '#111812',
                          borderColor: form.type === t ? '#16a34a' : '#1e3324',
                          color: form.type === t ? '#4ade80' : '#6b8f72',
                        }}>
                        {t === 'motor' ? <Bike size={20} /> : <Car size={20} />}
                        <span className="font-semibold capitalize">{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold mb-2 block" style={{ color: '#6b8f72' }}>Brand</label>
                  <div className="grid grid-cols-3 gap-2">
                    {brandList.map(b => (
                      <button key={b} onClick={() => setForm({ ...form, brand: b })}
                        className="px-3 py-2 rounded-lg border text-sm transition-all"
                        style={{
                          background: form.brand === b ? '#14532d' : '#111812',
                          borderColor: form.brand === b ? '#16a34a' : '#1e3324',
                          color: form.brand === b ? '#4ade80' : '#6b8f72',
                        }}>
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end">
                  <button onClick={() => setStep(2)} disabled={!form.brand}
                    className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-40"
                    style={{ background: '#16a34a' }}>
                    Lanjut →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: '#6b8f72' }}>Nama Panggilan</label>
                    <input className="w-full rounded-xl px-4 py-2.5 text-sm text-white border focus:outline-none"
                      style={{ background: '#111812', borderColor: '#2d4a35' }}
                      placeholder="cth: Motor Harian, Si Merah"
                      value={form.nickname} onChange={e => setForm({ ...form, nickname: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: '#6b8f72' }}>Model</label>
                    <input className="w-full rounded-xl px-4 py-2.5 text-sm text-white border focus:outline-none"
                      style={{ background: '#111812', borderColor: '#2d4a35' }}
                      placeholder="cth: Beat, Avanza, Vario 125"
                      value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1.5 block" style={{ color: '#6b8f72' }}>Tahun</label>
                    <input type="number" className="w-full rounded-xl px-4 py-2.5 text-sm text-white border focus:outline-none"
                      style={{ background: '#111812', borderColor: '#2d4a35' }}
                      value={form.year} onChange={e => setForm({ ...form, year: parseInt(e.target.value) })} />
                  </div>
                </div>
                <div className="flex justify-between">
                  <button onClick={() => setStep(1)} className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
                    style={{ background: '#1e3324', color: '#6b8f72' }}>← Kembali</button>
                  <div className="flex gap-3">
                    <button onClick={() => { setShowForm(false); setStep(1) }} className="px-5 py-2 rounded-lg text-sm"
                      style={{ color: '#4b6b50' }}>Batal</button>
                    <button onClick={handleSave} disabled={saving || !form.nickname || !form.model}
                      className="px-5 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-40"
                      style={{ background: '#16a34a' }}>
                      {saving ? 'Menyimpan...' : 'Simpan ke Garasi'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Vehicle Grid */}
        {vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed" style={{ borderColor: '#1e3324' }}>
            <Car size={40} style={{ color: '#2d4a35' }} className="mb-3" />
            <p className="text-sm" style={{ color: '#4b6b50' }}>Garasi masih kosong. Tambah kendaraan pertamamu!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vehicles.map(v => (
              <div key={v.id} onClick={() => onSelectVehicle(v)}
                className="relative rounded-2xl overflow-hidden cursor-pointer border transition-all group"
                style={{
                  background: '#0d1a0f',
                  borderColor: selectedVehicle?.id === v.id ? '#16a34a' : '#1e3324',
                }}>

                {/* Top illustration area */}
                <div className="relative px-5 pt-5 pb-2" style={{ background: '#0a130c' }}>
                  <VehicleIllustration type={v.type} />
                  {selectedVehicle?.id === v.id && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
                      style={{ background: '#14532d', color: '#4ade80' }}>
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      Aktif
                    </div>
                  )}
                  <button onClick={e => handleDelete(v.id, e)}
                    className="absolute top-3 left-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    style={{ background: '#1a0a0a', color: '#ef4444' }}>
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Info area */}
                <div className="px-5 py-4">
                  <p className="font-bold text-white">{v.nickname}</p>
                  <p className="text-sm mt-0.5" style={{ color: '#4b6b50' }}>{v.brand} {v.model}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                      style={{ background: '#1e3324', color: '#4ade80' }}>
                      {v.type} · {v.year}
                    </span>
                    <span className="text-xs" style={{ color: '#2d4a35' }}>Klik untuk diagnosa →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
