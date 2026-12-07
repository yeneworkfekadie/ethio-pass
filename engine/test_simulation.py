import json
from curriculum_graph import CURRICULUM_GRAPH, CONCEPT_METADATA
from bkt_engine import EthioPassAdaptiveEngine, BKTParameters


def main():
    print("=" * 65)
    print("   ETHIOPASS: AI ADAPTIVE EXAM PREP SIMULATION")
    print("   Target: Ethiopian University Entrance Examination (EUEE)")
    print("=" * 65)

    engine = EthioPassAdaptiveEngine(CURRICULUM_GRAPH, CONCEPT_METADATA)

    # Initial Student Profile (Grade 12 Natural Science student)
    student_name = "Abebe Bekele"
    student_theta = 0.0  # Average initial ability
    mastery_scores = {
        "G12-MATH-INTEGRALS": 0.45,
        "G12-MATH-DERIVATIVES": 0.50,
        "G11-MATH-LIMITS": 0.55,
        "G11-MATH-TRIG-IDENTITIES": 0.25,  # Hidden weak spot!
        "G10-MATH-BASIC-TRIG": 0.20,       # Foundational root gap!
        "G12-PHYS-PROJECTILE": 0.40,
        "G11-PHYS-2D-KINEMATICS": 0.50,
        "G11-PHYS-VECTORS": 0.30,          # Weak vector resolution
    }

    # Sample Exam Question Pool
    questions_pool = [
        {
            "id": "EUEE_2016_MATH_Q12",
            "concept_id": "G12-MATH-INTEGRALS",
            "subject": "MATHEMATICS",
            "stem": "Evaluate $\\int \\sin^2(x) \\cos(x)\\,dx$.",
            "difficulty": 0.3,
            "correct_key": "B",
            "options": {
                "A": "$\\frac{1}{2} \\sin^2(x) + C$",
                "B": "$\\frac{1}{3} \\sin^3(x) + C$",
                "C": "$\\cos^3(x) + C$",
                "D": "$2\\sin(x)\\cos(x) + C$"
            },
            "traps": {
                "A": "Integrated without applying power rule substitution correctly",
                "C": "Confused derivative of sine with negative cosine",
                "D": "Differentiated instead of integrating"
            }
        },
        {
            "id": "EUEE_2015_MATH_Q28",
            "concept_id": "G10-MATH-BASIC-TRIG",
            "subject": "MATHEMATICS",
            "stem": "In a right-angled triangle, if $\\sin(\\theta) = 3/5$, what is $\\cos(\\theta)$ for acute angle $\\theta$?",
            "difficulty": -1.2,
            "correct_key": "C",
            "options": {
                "A": "$3/4$",
                "B": "$5/4$",
                "C": "$4/5$",
                "D": "$1/5$"
            },
            "traps": {
                "A": "Calculated $\\tan(\\theta)$ instead of $\\cos(\\theta)$",
                "B": "Calculated $\\sec(\\theta)$ or inverted hypotenuse"
            }
        }
    ]

    print(f"\n[+] Student: {student_name}")
    print("[+] Diagnostic Subject: Mathematics & Physics (Grade 12 EUEE)")
    print("-" * 65)

    # Step 1: Student attempts a Grade 12 Integration Question
    q1 = questions_pool[0]
    print(f"\n[Step 1] Serving Target Question:")
    print(f"  ID: {q1['id']} | Topic: {CONCEPT_METADATA[q1['concept_id']]['title']}")
    print(f"  Question: {q1['stem']}")
    print(f"  Options: {q1['options']}")

    # Simulate Student picks wrong answer 'C'
    student_pick = "C"
    is_correct = (student_pick == q1["correct_key"])
    trap_diagnosed = q1["traps"].get(student_pick, "Calculation error")
    
    print(f"\n  >> Student Selected: ({student_pick})")
    print(f"  >> Result: {'CORRECT' if is_correct else 'INCORRECT'}")
    print(f"  >> Misconception Trap: \"{trap_diagnosed}\"")

    # Update BKT score for the concept
    prev_score = mastery_scores[q1["concept_id"]]
    new_score = engine.update_mastery(prev_score, is_correct)
    mastery_scores[q1["concept_id"]] = new_score
    print(f"  >> BKT Mastery for {q1['concept_id']}: {prev_score*100:.1f}% -> {new_score*100:.1f}%")

    # Step 2: Adaptive Root-Cause Diagnostic
    print("\n" + "=" * 65)
    print("   [Step 2] ETHIOPASS KNOWLEDGE GRAPH ROOT-GAP TRACER")
    print("=" * 65)
    root_cause_id, chain = engine.diagnose_root_gap(q1["concept_id"], mastery_scores)
    
    print(f"Dependency Traversal Path:")
    for idx, node in enumerate(chain):
        meta = CONCEPT_METADATA.get(node, {"title": node, "grade": "N/A"})
        score = mastery_scores.get(node, BKTParameters.P_INIT)
        prefix = "  |--> " if idx > 0 else "  [*] Target: "
        print(f"{prefix}[Grade {meta['grade']}] {meta['title']} (Mastery: {score*100:.1f}%)")

    root_meta = CONCEPT_METADATA[root_cause_id]
    print(f"\n>>> DIAGNOSTIC VERDICT:")
    print(f"    The student failed Grade 12 Integrals not because of calculus rules,")
    print(f"    but due to a critical prerequisite gap in:")
    print(f"    ==> [Grade {root_meta['grade']}] {root_meta['title']} ({root_cause_id})")

    # Step 3: Trigger Remedial Action
    print("\n" + "=" * 65)
    print(f"   [Step 3] SERVING REMEDIAL DRILL FOR: {root_meta['title']}")
    print("=" * 65)
    remedial_q = engine.select_next_question(root_cause_id, student_theta, questions_pool)
    if remedial_q:
        print(f"  Serving Remedial Question: {remedial_q['id']}")
        print(f"  Stem: {remedial_q['stem']}")
        print(f"  Target: Bridge foundational gap before re-attempting Grade 12 Calculus.")
    
    print("\n[+] Diagnostic simulation completed successfully!\n")


if __name__ == "__main__":
    main()
