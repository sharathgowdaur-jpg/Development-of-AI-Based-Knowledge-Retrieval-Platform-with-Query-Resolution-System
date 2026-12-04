"""Query Understanding Agent: classifies query intent and structure."""

from dataclasses import dataclass, field
import re
from typing import List

CASUAL_GREETINGS = {
    "hi",
    "hello",
    "hey",
    "hiya",
    "howdy",
    "greetings",
    "good morning",
    "good afternoon",
    "good evening",
    "who are you",
    "who are u",
    "what is your name",
    "what's your name",
    "how are you",
    "how are u",
    "thanks",
    "thank you",
    "help",
    "ping",
}

PROCEDURAL_PATTERNS = (
    r"\bhow\s+(to|do|can|should|would)\b",
    r"\bsteps?\b",
    r"\bprocess\b",
    r"\bprocedure\b",
    r"\bworkflow\b",
    r"\bguide\b",
    r"\binstall\b",
    r"\bsetup\b",
    r"\bconfigure\b",
)

COMPARATIVE_PATTERNS = (
    r"\bcompare\b",
    r"\bcomparison\b",
    r"\bdifference\s+between\b",
    r"\bvs\.?\b",
    r"\bversus\b",
    r"\bbetter\s+than\b",
    r"\bpros\s+and\s+cons\b",
    r"\badvantages?\b",
    r"\bdisadvantages?\b",
)

FOLLOWUP_PRONOUNS = {
    "it", "its", "that", "this", "they", "them", "their", "those", "these",
    "above", "previous", "more", "elaborate", "clarify",
}

VAGUE_SINGLE_WORDS = {
    "what", "why", "how", "when", "where", "who", "explain", "details",
    "summary", "summarize", "compare", "tell", "more", "info", "information",
}


@dataclass
class QueryClassification:
    """Result produced by the Query Understanding Agent."""

    query_type: str  # greeting | factual | procedural | comparative | ambiguous
    is_greeting: bool = False
    is_follow_up: bool = False
    is_ambiguous: bool = False
    ambiguity_reason: str = ""
    keywords: List[str] = field(default_factory=list)


class QueryUnderstandingAgent:
    """Classifies user queries into factual, procedural, comparative, or ambiguous."""

    name = "Query Understanding Agent"

    def classify(
        self, question: str, has_history: bool = False
    ) -> QueryClassification:
        """Analyze query intent, ambiguity, and follow-up references."""
        raw = (question or "").strip()
        lower = raw.lower()
        clean = lower.rstrip(".!?,")

        if clean in CASUAL_GREETINGS:
            return QueryClassification(
                query_type="greeting",
                is_greeting=True,
                keywords=[],
            )

        tokens = re.findall(r"[a-zA-Z0-9_-]+", lower)
        is_follow_up = has_history and any(
            tok in FOLLOWUP_PRONOUNS for tok in tokens[:6]
        )

        # Detect ambiguous or underspecified queries
        if len(tokens) == 0 or (len(tokens) == 1 and tokens[0] in VAGUE_SINGLE_WORDS):
            return QueryClassification(
                query_type="ambiguous",
                is_follow_up=is_follow_up,
                is_ambiguous=True,
                ambiguity_reason=(
                    "Query is too brief or lacks a specific subject."
                ),
                keywords=tokens,
            )

        if not has_history and len(tokens) <= 4 and any(
            tok in {"it", "that", "they", "them", "those", "this"}
            for tok in tokens
        ):
            return QueryClassification(
                query_type="ambiguous",
                is_follow_up=False,
                is_ambiguous=True,
                ambiguity_reason=(
                    "Pronoun reference ('it', 'that', 'they') has no prior "
                    "conversation context."
                ),
                keywords=tokens,
            )

        if any(re.search(pat, lower) for pat in COMPARATIVE_PATTERNS):
            q_type = "comparative"
        elif any(re.search(pat, lower) for pat in PROCEDURAL_PATTERNS):
            q_type = "procedural"
        else:
            q_type = "factual"

        return QueryClassification(
            query_type=q_type,
            is_greeting=False,
            is_follow_up=is_follow_up,
            is_ambiguous=False,
            keywords=tokens[:8],
        )
