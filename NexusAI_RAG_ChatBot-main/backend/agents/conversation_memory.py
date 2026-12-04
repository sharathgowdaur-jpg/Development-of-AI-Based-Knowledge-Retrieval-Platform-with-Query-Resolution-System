"""Conversation Memory Agent: maintains multi-turn context."""

from collections import defaultdict
from typing import Dict, List, Optional


class ConversationMemoryAgent:
    """Maintains multi-turn conversational context and resolves follow-ups."""

    name = "Conversation Memory Agent"

    def __init__(self, max_turns: int = 6):
        self.max_turns = max_turns
        self._sessions: Dict[str, List[Dict[str, str]]] = defaultdict(list)

    def get_history(
        self,
        user_id: str,
        client_history: Optional[List[Dict[str, str]]] = None,
    ) -> List[Dict[str, str]]:
        """Return effective conversation history, preferring client-supplied turns."""
        if client_history:
            normalized = [
                {
                    "role": str(turn.get("role", "user")),
                    "content": str(turn.get("content", "")).strip(),
                }
                for turn in client_history
                if str(turn.get("content", "")).strip()
            ]
            return normalized[-self.max_turns:]
        return self._sessions.get(user_id or "default_user", [])[-self.max_turns:]

    def record_turn(self, user_id: str, question: str, answer: str) -> None:
        """Store a completed user/assistant turn in the session buffer."""
        key = user_id or "default_user"
        self._sessions[key].append({"role": "user", "content": question.strip()})
        self._sessions[key].append({"role": "assistant", "content": answer.strip()})
        if len(self._sessions[key]) > self.max_turns * 2:
            self._sessions[key] = self._sessions[key][-(self.max_turns * 2):]

    def build_retrieval_query(
        self, question: str, history: List[Dict[str, str]], is_follow_up: bool
    ) -> str:
        """Enrich follow-up questions with recent user topic for vector search."""
        if not is_follow_up or not history:
            return question

        recent_user_turns = [
            t["content"] for t in history if t.get("role") == "user"
        ]
        if not recent_user_turns:
            return question

        last_topic = recent_user_turns[-1][:200]
        return f"{last_topic} — Follow-up: {question}"

    def format_history_block(self, history: List[Dict[str, str]]) -> str:
        """Format recent conversation turns for inclusion in the LLM prompt."""
        if not history:
            return ""
        lines = ["--- CONVERSATION HISTORY ---"]
        for turn in history[-self.max_turns:]:
            speaker = "User" if turn.get("role") == "user" else "Assistant"
            lines.append(f"{speaker}: {turn.get('content', '')[:500]}")
        lines.append("--- END OF CONVERSATION HISTORY ---")
        return "\n".join(lines)
