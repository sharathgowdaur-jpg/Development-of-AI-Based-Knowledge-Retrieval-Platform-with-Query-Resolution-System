"""Query analytics and knowledge gap detection service for Info Query Master."""

from collections import Counter
from datetime import datetime, timezone
import json
import os
import re
from typing import Any, Dict, List, Optional

from config.settings import settings

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "could", "did",
    "do", "does", "for", "from", "had", "has", "have", "how", "i", "in", "is",
    "it", "its", "me", "my", "of", "on", "or", "our", "should", "tell", "that",
    "the", "their", "them", "there", "these", "they", "this", "to", "us",
    "was", "we", "were", "what", "when", "where", "which", "who", "why",
    "will", "with", "would", "you", "your", "please", "explain", "describe",
    "about", "give", "show", "find",
}


def _analytics_file_path() -> str:
    """Return path to the JSON file storing query analytics logs."""
    base_dir = os.path.dirname(os.path.abspath(settings.DOCUMENTS_DIR))
    return os.path.join(base_dir, "analytics", "query_logs.json")


def extract_keywords(text: str, max_keywords: int = 5) -> List[str]:
    """Extract normalized topic keywords from a query string."""
    tokens = re.findall(r"[a-zA-Z0-9_-]{3,}", text.lower())
    filtered = [t for t in tokens if t not in STOP_WORDS]
    counts = Counter(filtered)
    return [word for word, _ in counts.most_common(max_keywords)]


class QueryAnalyticsService:
    """Tracks query resolution telemetry and detects knowledge gaps."""

    def __init__(self, log_path: Optional[str] = None):
        self.log_path = log_path or _analytics_file_path()

    def _load_logs(self) -> List[Dict[str, Any]]:
        if not os.path.exists(self.log_path):
            return []
        try:
            with open(self.log_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, list) else []
        except Exception:
            return []

    def _save_logs(self, logs: List[Dict[str, Any]]) -> None:
        os.makedirs(os.path.dirname(self.log_path), exist_ok=True)
        # Keep the most recent 1,000 entries to bound disk usage
        bounded = logs[-1000:]
        with open(self.log_path, "w", encoding="utf-8") as f:
            json.dump(bounded, f, indent=2)

    def record_query(
        self,
        *,
        user_id: str,
        question: str,
        query_type: str,
        grounded: bool,
        confidence_score: float,
        confidence_level: str,
        needs_clarification: bool,
        retrieved_chunks: int,
    ) -> None:
        """Persist a single query resolution event."""
        if query_type == "greeting":
            return

        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "user_id": user_id or "default_user",
            "question": question[:300],
            "query_type": query_type,
            "grounded": grounded,
            "confidence_score": round(confidence_score, 4),
            "confidence_level": confidence_level,
            "needs_clarification": needs_clarification,
            "retrieved_chunks": retrieved_chunks,
            "keywords": extract_keywords(question),
        }
        logs = self._load_logs()
        logs.append(entry)
        self._save_logs(logs)

    def get_summary(
        self, user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Compute query analytics and knowledge gap report."""
        logs = self._load_logs()
        if user_id and user_id != "default_user":
            logs = [item for item in logs if item.get("user_id") == user_id]

        total = len(logs)
        if total == 0:
            return {
                "total_queries": 0,
                "answered_queries": 0,
                "unanswered_queries": 0,
                "low_confidence_queries": 0,
                "clarification_requests": 0,
                "average_confidence": 0.0,
                "query_type_breakdown": {},
                "common_query_themes": [],
                "knowledge_gaps": [],
            }

        answered = sum(
            1
            for item in logs
            if item.get("grounded") and not item.get("needs_clarification")
        )
        unanswered = sum(
            1
            for item in logs
            if not item.get("grounded") and not item.get("needs_clarification")
        )
        low_conf = sum(
            1
            for item in logs
            if item.get("confidence_level") == "low"
            and not item.get("needs_clarification")
        )
        clarifications = sum(
            1 for item in logs if item.get("needs_clarification")
        )
        avg_conf = round(
            sum(float(item.get("confidence_score", 0.0)) for item in logs)
            / total,
            4,
        )

        type_counts = Counter(
            item.get("query_type", "factual") for item in logs
        )
        theme_counts: Counter = Counter()
        for item in logs:
            for kw in item.get("keywords", []):
                theme_counts[kw] += 1

        common_themes = [
            {"theme": kw, "count": cnt}
            for kw, cnt in theme_counts.most_common(8)
        ]

        gaps: List[Dict[str, Any]] = []
        seen_questions = set()
        for item in reversed(logs):
            is_unanswered = (
                not item.get("grounded")
                and not item.get("needs_clarification")
            )
            is_low_conf = (
                item.get("confidence_level") == "low"
                and not item.get("needs_clarification")
            )
            if is_unanswered or is_low_conf:
                q_text = item.get("question", "")
                q_norm = q_text.strip().lower()
                if q_norm in seen_questions:
                    continue
                seen_questions.add(q_norm)
                gaps.append(
                    {
                        "question": q_text,
                        "query_type": item.get("query_type", "factual"),
                        "confidence_score": item.get("confidence_score", 0.0),
                        "reason": (
                            "No matching document context found"
                            if is_unanswered
                            else "Low retrieval relevance score"
                        ),
                        "timestamp": item.get("timestamp"),
                    }
                )
            if len(gaps) >= 10:
                break

        return {
            "total_queries": total,
            "answered_queries": answered,
            "unanswered_queries": unanswered,
            "low_confidence_queries": low_conf,
            "clarification_requests": clarifications,
            "average_confidence": avg_conf,
            "query_type_breakdown": dict(type_counts),
            "common_query_themes": common_themes,
            "knowledge_gaps": gaps,
        }
