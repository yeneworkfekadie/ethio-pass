import math
from typing import Dict, List, Tuple, Optional


class BKTParameters:
    """Standard Bayesian Knowledge Tracing parameters calibrated for 4-choice national exams."""
    P_INIT = 0.20       # Baseline prior probability of knowing the concept
    P_TRANSIT = 0.15    # Probability of learning the concept after an attempt & explanation
    P_GUESS = 0.25      # 1 in 4 chance on 4-option multiple choice
    P_SLIP = 0.10       # 10% chance of making a careless error despite understanding


class EthioPassAdaptiveEngine:
    def __init__(self, curriculum_graph: Dict[str, List[str]], concept_metadata: Dict[str, dict]):
        self.curriculum_graph = curriculum_graph
        self.concept_metadata = concept_metadata

    def update_mastery(self, current_p_mastery: float, is_correct: bool) -> float:
        """
        Updates student's mastery probability P(L_t) using Bayes' Theorem.
        """
        p_l = max(0.01, min(0.99, current_p_mastery))
        p_slip = BKTParameters.P_SLIP
        p_guess = BKTParameters.P_GUESS
        p_transit = BKTParameters.P_TRANSIT

        if is_correct:
            p_obs_given_known = 1.0 - p_slip
            p_obs_given_unknown = p_guess
        else:
            p_obs_given_known = p_slip
            p_obs_given_unknown = 1.0 - p_guess

        # Total probability of the observed response
        p_obs = (p_l * p_obs_given_known) + ((1.0 - p_l) * p_obs_given_unknown)
        p_posterior = (p_l * p_obs_given_known) / p_obs

        # Transition for next step (learning from the attempt)
        p_next = p_posterior + (1.0 - p_posterior) * p_transit
        return round(p_next, 4)

    def diagnose_root_gap(
        self,
        failing_concept_id: str,
        student_mastery_map: Dict[str, float]
    ) -> Tuple[str, List[str]]:
        """
        Recursively traverses prerequisite graph to find the earliest foundational gap.
        Returns: (root_cause_concept_id, prerequisite_chain)
        """
        chain = [failing_concept_id]
        visited = {failing_concept_id}
        current_node = failing_concept_id

        while True:
            prereqs = self.curriculum_graph.get(current_node, [])
            if not prereqs:
                break

            # Find the prerequisite with the lowest mastery score
            weakest_prereq = None
            lowest_score = 1.0

            for p in prereqs:
                if p in visited:
                    continue
                score = student_mastery_map.get(p, BKTParameters.P_INIT)
                if score < lowest_score and score < 0.60:
                    lowest_score = score
                    weakest_prereq = p

            if weakest_prereq:
                chain.append(weakest_prereq)
                visited.add(weakest_prereq)
                current_node = weakest_prereq
            else:
                break

        root_cause = chain[-1]
        return root_cause, chain

    def select_next_question(
        self,
        target_concept_id: str,
        student_theta: float,
        available_questions: List[dict]
    ) -> Optional[dict]:
        """
        Selects the optimal question for a concept using IRT Fisher Information.
        """
        concept_questions = [q for q in available_questions if q.get("concept_id") == target_concept_id]
        if not concept_questions:
            return None

        best_q = None
        max_info = -1.0

        for q in concept_questions:
            b = q.get("difficulty", 0.0)
            a = q.get("discrimination", 1.2)

            p = 1.0 / (1.0 + math.exp(-a * (student_theta - b)))
            q_prob = 1.0 - p
            info = (a ** 2) * p * q_prob

            if info > max_info:
                max_info = info
                best_q = q

        return best_q or concept_questions[0]

    def get_concept_questions(self, concept_id: str, available_questions: List[dict]) -> List[dict]:
        """Returns all questions tagged with a concept, easiest first (remedial ordering)."""
        return sorted(
            [q for q in available_questions if q.get("concept_id") == concept_id],
            key=lambda q: q.get("difficulty", 0.0),
        )
