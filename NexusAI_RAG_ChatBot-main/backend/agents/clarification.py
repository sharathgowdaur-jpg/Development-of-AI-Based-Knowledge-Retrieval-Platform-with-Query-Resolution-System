"""Clarification Agent: detects ambiguous queries and asks targeted questions."""

from typing import List, Optional

from agents.query_understanding import QueryClassification


class ClarificationAgent:
    """Generates targeted clarification requests for ambiguous or incomplete queries."""

    name = "Clarification Agent"

    def build_clarification(
        self,
        question: str,
        classification: QueryClassification,
        available_filenames: Optional[List[str]] = None,
    ) -> str:
        """Construct a helpful, targeted clarification prompt."""
        doc_hint = ""
        if available_filenames:
            preview = ", ".join(available_filenames[:3])
            suffix = (
                f" (and {len(available_filenames) - 3} more)"
                if len(available_filenames) > 3
                else ""
            )
            doc_hint = f"\n\n**Indexed Documents:** {preview}{suffix}"

        return (
            "I want to make sure I give you an accurate, document-grounded answer, "
            "but your question needs a little more detail.\n\n"
            f"- **Reason:** {classification.ambiguity_reason}\n"
            "- **How to clarify:** Please specify the topic, policy, system, "
            "or document name you are asking about (for example: *\"What are the "
            "leave policy rules in HR_Handbook.pdf?\"*)."
            f"{doc_hint}"
        )
