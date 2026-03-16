import json
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path

import faiss
import numpy as np
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from openai import OpenAI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

load_dotenv()

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

API_KEYS  = [k.strip() for k in os.environ["API_KEYS"].split(",") if k.strip()]
BASE_URL  = os.getenv("BASE_URL",  "https://gen.ai.kku.ac.th/api/v1")
MODEL     = os.getenv("MODEL",     "gemini-2.5-flash-lite")
INDEX_DIR = os.getenv("INDEX_DIR", "index_store")
EMB_MODEL = os.getenv("EMB_MODEL", "paraphrase-multilingual-mpnet-base-v2")
MAX_RETRY = int(os.getenv("MAX_RETRY", 3))
DEFAULT_K = int(os.getenv("DEFAULT_K", 3))

assert API_KEYS, "API_KEYS must be set in .env as comma-separated values"

_key_index = 0

def switch_key():
    global _key_index
    _key_index = (_key_index + 1) % len(API_KEYS)

def get_client() -> OpenAI:
    return OpenAI(api_key=API_KEYS[_key_index], base_url=BASE_URL)

# ---------------------------------------------------------------------------
# Shared state (loaded once at startup)
# ---------------------------------------------------------------------------

state: dict = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    index_path   = Path(INDEX_DIR) / "index.faiss"
    records_path = Path(INDEX_DIR) / "records.json"

    if not index_path.exists() or not records_path.exists():
        raise RuntimeError(f"Index not found in '{INDEX_DIR}'. Run build_index.py first.")

    state["index"]   = faiss.read_index(str(index_path))
    state["records"] = json.loads(records_path.read_text(encoding="utf-8"))
    state["model"]   = SentenceTransformer(EMB_MODEL)

    n = state["index"].ntotal
    print(f"Index loaded: {n} vectors | Keys: {len(API_KEYS)} | Model: {MODEL}")
    yield
    state.clear()

app = FastAPI(title="Thai Hate Speech Classifier", lifespan=lifespan)

# ---------------------------------------------------------------------------
# Retrieval
# ---------------------------------------------------------------------------

def retrieve(text: str, k: int) -> list[dict]:
    vec = state["model"].encode([text], normalize_embeddings=True).astype(np.float32)
    fetch_k = min(k * 2, len(state["records"]))
    _, idxs  = state["index"].search(vec, fetch_k)
    return [state["records"][i] for i in idxs[0] if i >= 0][:k]

# ---------------------------------------------------------------------------
# Prompt (Condition B — Pair Comparison Few-Shot, prompt.md §5)
# ---------------------------------------------------------------------------

SYSTEM = "You are a Thai language expert."

def build_prompt(text_a: str, examples: list[dict]) -> str:
    answer_map = {1: "A", 0: "B"}
    shots = "\n\n".join(
        f'Text A: "{ex["text_a"]}"\nText B: "{ex["text_b"]}"\nAnswer: {answer_map[ex["label"]]}'
        for ex in examples
    )
    top_b = examples[0]["text_b"] if examples else ""
    return (
        "Task:\n"
        "Two Thai social media comments are given.\n"
        "One expresses hate speech, the other does not.\n\n"
        "Question:\n"
        "Which text contains hate speech?\n\n"
        "IMPORTANT:\n"
        "Reply with only one letter.\n\n"
        f"Examples:\n\n{shots}\n\n"
        f'Text A:\n"{text_a}"\n\n'
        f'Text B:\n"{top_b}"\n\n'
        "Answer:\nA or B"
    )

# ---------------------------------------------------------------------------
# LLM call + parse
# ---------------------------------------------------------------------------

def call_llm(prompt: str) -> str:
    for attempt in range(MAX_RETRY * len(API_KEYS)):
        try:
            resp = get_client().chat.completions.create(
                model=MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM},
                    {"role": "user",   "content": prompt},
                ],
                temperature=0,
                top_p=1,
                max_tokens=10,
                stream=False,
            )
            return resp.choices[0].message.content.strip()
        except Exception as e:
            print(f"[attempt {attempt + 1}] {e}")
            switch_key()
            time.sleep(0.5)
    raise RuntimeError("All API attempts failed")

def parse(raw: str) -> tuple[str, float]:
    c = raw.strip().upper()
    if c.startswith("A"):
        return "HATE", 0.95
    if c.startswith("B"):
        return "NON_HATE", 0.95
    return "UNKNOWN", 0.0

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

class ClassifyRequest(BaseModel):
    text: str
    top_k: int = DEFAULT_K

class ClassifyResponse(BaseModel):
    label:      str
    confidence: float
    latency_ms: float

@app.post("/classify", response_model=ClassifyResponse)
def classify(req: ClassifyRequest):
    if not req.text.strip():
        raise HTTPException(status_code=422, detail="text must not be empty")
    if not 1 <= req.top_k <= 10:
        raise HTTPException(status_code=422, detail="top_k must be between 1 and 10")

    t0       = time.perf_counter()
    examples = retrieve(req.text, req.top_k)
    prompt   = build_prompt(req.text, examples)
    raw      = call_llm(prompt)
    label, confidence = parse(raw)

    return ClassifyResponse(
        label=label,
        confidence=confidence,
        latency_ms=round((time.perf_counter() - t0) * 1000, 1),
    )

@app.get("/health")
def health():
    return {
        "status": "ok",
        "index_size": state.get("index", None) and state["index"].ntotal,
        "model": MODEL,
        "keys_loaded": len(API_KEYS),
    }
