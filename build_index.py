import argparse
import json
import numpy as np
import pandas as pd
import faiss
from sentence_transformers import SentenceTransformer
from pathlib import Path

EMBEDDING_MODEL = "paraphrase-multilingual-mpnet-base-v2"

def build(csv_path: str, output_dir: str):
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(csv_path)
    df["label"] = df["label"].astype(int)
    print(f"Loaded {len(df)} rows")

    model = SentenceTransformer(EMBEDDING_MODEL)
    vecs = model.encode(df["text_a"].tolist(), normalize_embeddings=True, show_progress_bar=True)
    vecs = vecs.astype(np.float32)

    index = faiss.IndexFlatIP(vecs.shape[1])
    index.add(vecs)
    faiss.write_index(index, str(output_dir / "index.faiss"))

    records = df[["id", "text_a", "text_b", "label"]].to_dict(orient="records")
    with open(output_dir / "records.json", "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False)

    print(f"Saved {index.ntotal} vectors to {output_dir}/")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv",    required=True,          help="Path to training CSV")
    parser.add_argument("--output", default="index_store",  help="Output directory")
    args = parser.parse_args()
    build(args.csv, args.output)
