# 🔧 VehicleDoctor AI

> Asisten diagnosa kendaraan berbasis AI menggunakan LangChain, LangGraph, dan LangSmith.

---

## 📌 Deskripsi Proyek

**VehicleDoctor AI** adalah sistem berbasis NLP/LLM yang membantu pemilik kendaraan mendiagnosis masalah pada **Motor** dan **Mobil**. Sistem menggunakan alur percakapan cerdas untuk memahami gejala secara mendalam, kemudian menghasilkan diagnosis lengkap beserta rekomendasi tindakan, vehicle health score, dan tips perawatan.

### Fitur Utama
- **Garasi** — Tambah dan kelola data kendaraan (motor/mobil)
- **Konsultasi AI** — Chat diagnosis multi-turn dengan follow-up questions
- **Vehicle Health Score** — Skor kesehatan kendaraan 0–100
- **Urgency Level** — 3 level: Aman / Perlu Dicek / Segera ke Bengkel
- **Rekomendasi Tindakan** — Langkah penanganan yang jelas dan terurut
- **Tips Perawatan** — Saran pencegahan agar masalah tidak terulang
- **Riwayat Diagnosis** — Semua hasil tersimpan dan bisa diakses kembali

---

## 🛠️ Teknologi yang Digunakan

| Layer | Teknologi |
|---|---|
| Frontend | React + Vite + TailwindCSS |
| Backend | FastAPI (Python) |
| LLM Orchestration | **LangChain** |
| Multi-Step Workflow | **LangGraph** |
| Monitoring & Tracing | **LangSmith** |
| LLM Provider | Groq (llama-3.3-70b-versatile) |
| Database | SQLite via SQLAlchemy |

---

## 🔗 Penggunaan 3 Library Wajib

### 1. LangChain (`backend/llm_chains.py`)
- `ChatGroq` sebagai LLM provider
- `ChatPromptTemplate` untuk prompt follow-up dan diagnosis
- `PydanticOutputParser` untuk parsing output LLM menjadi JSON terstruktur
- Chain: `prompt | llm | parser`

### 2. LangGraph (`backend/diagnosis_workflow.py`)
- `StateGraph` dengan 3 node: `receive_input → followup_check → run_diagnosis`
- Conditional edge: maksimal 2x follow-up, lalu otomatis diagnosis
- State: `WorkflowState` menyimpan seluruh konteks percakapan

### 3. LangSmith (`backend/.env`)
- Aktif otomatis via `LANGCHAIN_TRACING_V2=true`
- Merekam semua LLM call: input, output, token usage, latensi
- Dashboard: https://smith.langchain.com

---

## 🚀 Cara Menjalankan

### Prasyarat
- Python 3.11+
- Node.js 18+
- Akun [Groq](https://console.groq.com) (gratis)
- Akun [LangSmith](https://smith.langchain.com) (gratis)

### 1. Clone Repository
```bash
git clone https://github.com/USERNAME/vehicledoctor-ai.git
cd vehicledoctor-ai
```

### 2. Setup Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Linux/Mac
venv\Scripts\activate         # Windows

pip install -r requirements.txt

# Isi file .env dengan API key kamu
# GROQ_API_KEY=...
# LANGCHAIN_API_KEY=...

uvicorn server:app --reload
```
Backend: `http://localhost:8000`

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

---

## 📁 Struktur Proyek

```
vehicledoctor-ai/
├── backend/
│   ├── server.py               # FastAPI endpoints
│   ├── diagnosis_workflow.py   # LangGraph StateGraph
│   ├── llm_chains.py           # LangChain prompts & chains
│   ├── models.py               # SQLAlchemy models
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── GaragePanel.jsx
│       │   ├── ConsultPanel.jsx
│       │   ├── DiagnosisCard.jsx
│       │   └── HistoryPanel.jsx
│       ├── api/vehicleApi.js
│       └── App.jsx
└── README.md
```

---

## 📸 Screenshot

### Halaman Garasi
Kelola data kendaraan (motor/mobil) yang terdaftar.

![Garasi](docs/screenshots/garasi.png)

### Hasil Diagnosis AI
Health score, urgency level, rekomendasi tindakan, dan tips perawatan.

![Konsultasi](docs/screenshots/konsultasi.png)

### Riwayat Diagnosis
Semua hasil diagnosis tersimpan dan dapat diakses kembali.

![Riwayat](docs/screenshots/riwayat.png)

### LangSmith — Tracing & Monitoring
Setiap pemanggilan LLM (follow-up & diagnosis) tercatat otomatis di LangSmith.

![LangSmith](docs/screenshots/langsmith.png)

### Backend Berjalan
Server FastAPI aktif dan siap menerima request.

![Terminal](docs/screenshots/terminal.png)

---

## 👤 Dibuat oleh

Nama: Hauzan Ismat Muzaki
NIM: 233510711
Mata Kuliah: Natural Language Processing — UAS 2025/2026