from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional
from llm_chains import run_followup, run_diagnosis, VehicleDiagnosisResult


# ---------- State ----------
class WorkflowState(TypedDict):
    vehicle_type: str
    vehicle_brand: str
    vehicle_model: str
    vehicle_year: int
    symptoms: str
    conversation_history: List[str]
    followup_count: int         # jumlah follow-up yang sudah dilakukan
    need_clarification: bool
    clarification_question: str
    diagnosis_result: Optional[dict]
    is_complete: bool


# ---------- Nodes ----------
def node_receive_input(state: WorkflowState) -> WorkflowState:
    """Node pertama: terima input dan siapkan state."""
    return {
        **state,
        "is_complete": False,
        "diagnosis_result": None,
    }


def node_followup_check(state: WorkflowState) -> WorkflowState:
    """Node kedua: cek apakah perlu follow-up ke pemilik kendaraan."""
    history_text = "\n".join(state["conversation_history"]) if state["conversation_history"] else "Belum ada"

    response = run_followup(
        vehicle_type=state["vehicle_type"],
        vehicle_brand=state["vehicle_brand"],
        vehicle_model=state["vehicle_model"],
        vehicle_year=state["vehicle_year"],
        symptoms=state["symptoms"],
        history=history_text,
    )

    if "CUKUP" in response.upper():
        return {**state, "need_clarification": False, "clarification_question": ""}
    else:
        return {
            **state,
            "need_clarification": True,
            "clarification_question": response,
            "followup_count": state["followup_count"] + 1,
        }


def node_run_diagnosis(state: WorkflowState) -> WorkflowState:
    """Node ketiga: jalankan diagnosis lengkap via LangChain."""
    history_text = "\n".join(state["conversation_history"]) if state["conversation_history"] else "Belum ada"

    result: VehicleDiagnosisResult = run_diagnosis(
        vehicle_type=state["vehicle_type"],
        vehicle_brand=state["vehicle_brand"],
        vehicle_model=state["vehicle_model"],
        vehicle_year=state["vehicle_year"],
        symptoms=state["symptoms"],
        history=history_text,
    )

    return {
        **state,
        "diagnosis_result": result.model_dump(),
        "is_complete": True,
    }


# ---------- Conditional Edge ----------
def route_after_followup(state: WorkflowState) -> str:
    """Maksimal 2x follow-up lalu langsung diagnosis."""
    if state["need_clarification"] and state["followup_count"] < 3:
        return "pause_for_user"
    return "run_diagnosis"


# ---------- Build Workflow ----------
def build_workflow() -> StateGraph:
    wf = StateGraph(WorkflowState)

    wf.add_node("receive_input", node_receive_input)
    wf.add_node("followup_check", node_followup_check)
    wf.add_node("run_diagnosis", node_run_diagnosis)

    wf.set_entry_point("receive_input")
    wf.add_edge("receive_input", "followup_check")

    wf.add_conditional_edges(
        "followup_check",
        route_after_followup,
        {
            "pause_for_user": END,
            "run_diagnosis": "run_diagnosis",
        }
    )

    wf.add_edge("run_diagnosis", END)

    return wf.compile()


vehicle_workflow = build_workflow()
