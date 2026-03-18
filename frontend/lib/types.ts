export interface ExampleRecord {
  text_a: string;
  text_b: string;
  label: number; // 1 = hate, 0 = non-hate
}

export interface ClassifyResponse {
  request_id: string;
  timestamp: string;
  label: "HATE" | "NON_HATE";
  confidence: number;
  latency_ms: number;
  examples: ExampleRecord[];
}

export interface FeedbackPayload {
  request_id: string;
  text: string;
  predicted: string;
  correct: boolean;
}

export interface HistoryEntry {
  request_id: string;
  text: string;
  label: "HATE" | "NON_HATE";
  latency_ms: number;
  timestamp: string;
}
