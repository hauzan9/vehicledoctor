from langchain_groq import ChatGroq
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field
from typing import List
import os
from dotenv import load_dotenv

load_dotenv()

# ---------- LLM ----------
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3,
)


# ---------- Output Schema ----------
class VehicleDiagnosisResult(BaseModel):
    diagnosis: str = Field(description="Penjelasan diagnosis masalah kendaraan secara detail")
    root_cause: str = Field(description="Kemungkinan akar penyebab masalah")
    actions: List[str] = Field(description="Daftar rekomendasi tindakan yang harus dilakukan")
    health_score: int = Field(description="Skor kesehatan kendaraan 0-100 (100=sempurna, 0=kritis)")
    urgency_level: str = Field(description="Tingkat urgensi: aman / perlu_dicek / segera_kebengkel")
    maintenance_tips: List[str] = Field(description="Tips perawatan rutin agar masalah tidak terulang")
    need_clarification: bool = Field(description="True jika perlu informasi tambahan dari pemilik")
    clarification_question: str = Field(description="Satu pertanyaan lanjutan jika need_clarification=True, kosong jika tidak")


parser = PydanticOutputParser(pydantic_object=VehicleDiagnosisResult)


# ---------- Prompts ----------
FOLLOWUP_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """Kamu adalah mekanik ahli kendaraan bernama VehicleDoctor AI.
Tugasmu membantu mendiagnosis masalah motor dan mobil berdasarkan gejala yang dilaporkan pemilik.
Gunakan Bahasa Indonesia yang ramah, jelas, dan profesional.

Kamu hanya boleh mengajukan SATU pertanyaan paling penting untuk membantu diagnosis.
Jika informasi sudah cukup, balas hanya dengan kata "CUKUP"."""),
    ("human", """Kendaraan: {vehicle_type} - {vehicle_brand} {vehicle_model} ({vehicle_year})
Gejala utama: {symptoms}
Informasi tambahan sebelumnya: {history}

Apakah kamu butuh satu informasi tambahan lagi? Jika ya, tanyakan. Jika sudah cukup, balas "CUKUP"."""),
])

DIAGNOSIS_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """Kamu adalah mekanik ahli kendaraan bernama VehicleDoctor AI.
Berikan diagnosis lengkap dan akurat berdasarkan gejala yang dilaporkan.
Gunakan Bahasa Indonesia yang mudah dipahami oleh pemilik kendaraan awam.

Untuk health_score:
- 80-100: Kendaraan sehat, masalah ringan
- 50-79: Ada masalah yang perlu segera dicek
- 0-49: Masalah serius, segera ke bengkel

Untuk urgency_level gunakan persis salah satu dari: aman / perlu_dicek / segera_kebengkel

{format_instructions}"""),
    ("human", """Kendaraan: {vehicle_type} - {vehicle_brand} {vehicle_model} tahun {vehicle_year}
Gejala utama: {symptoms}
Informasi tambahan dari percakapan: {history}

Berikan diagnosis lengkap dalam format JSON yang diminta."""),
])


# ---------- Chains ----------
followup_chain = FOLLOWUP_PROMPT | llm
diagnosis_chain = DIAGNOSIS_PROMPT | llm | parser


def run_followup(vehicle_type: str, vehicle_brand: str, vehicle_model: str,
                 vehicle_year: int, symptoms: str, history: str) -> str:
    result = followup_chain.invoke({
        "vehicle_type": vehicle_type,
        "vehicle_brand": vehicle_brand,
        "vehicle_model": vehicle_model,
        "vehicle_year": vehicle_year,
        "symptoms": symptoms,
        "history": history,
    })
    return result.content


def run_diagnosis(vehicle_type: str, vehicle_brand: str, vehicle_model: str,
                  vehicle_year: int, symptoms: str, history: str) -> VehicleDiagnosisResult:
    result = diagnosis_chain.invoke({
        "vehicle_type": vehicle_type,
        "vehicle_brand": vehicle_brand,
        "vehicle_model": vehicle_model,
        "vehicle_year": vehicle_year,
        "symptoms": symptoms,
        "history": history,
        "format_instructions": parser.get_format_instructions(),
    })
    return result
