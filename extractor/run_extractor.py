import argparse
import os
import sys
from models import (
    ExamPaperExtraction,
    ExtractedQuestion,
    OptionItem,
    SubjectEnum,
    StreamEnum,
    ExamTypeEnum,
)
from seed_exporter import SeedExporter


def create_demo_extraction(subject: str, grade: int, year_ec: int) -> ExamPaperExtraction:
    """Generates a demo parsed paper for testing the database seeding pipeline."""
    return ExamPaperExtraction(
        exam_type=ExamTypeEnum.EUEE_GRADE_12,
        subject=SubjectEnum(subject.upper()),
        stream=StreamEnum.NATURAL,
        year_ec=year_ec,
        grade_level=grade,
        questions=[
            ExtractedQuestion(
                question_number=1,
                question_text_latex="A body of mass $m = 2\\text{ kg}$ is dropped from a height $h = 20\\text{ m}$. What is its kinetic energy just before striking the ground? (Take $g = 10\\text{ m/s}^2$)",
                has_diagram=False,
                options=[
                    OptionItem(key="A", text="$400\\text{ J}$", is_correct=True),
                    OptionItem(
                        key="B",
                        text="$200\\text{ J}$",
                        is_correct=False,
                        misconception_trap="Forgot mass factor $m=2\\text{ kg}$ in $mgh$",
                    ),
                    OptionItem(
                        key="C",
                        text="$800\\text{ J}$",
                        is_correct=False,
                        misconception_trap="Doubled gravity or multiplied by 2 twice",
                    ),
                    OptionItem(
                        key="D",
                        text="$20\\text{ J}$",
                        is_correct=False,
                        misconception_trap="Confused energy with velocity or height",
                    ),
                ],
                correct_option_key="A",
                solution_latex="By conservation of mechanical energy: $$E_k = E_p = mgh = (2\\text{ kg})(10\\text{ m/s}^2)(20\\text{ m}) = 400\\text{ J}$$",
                curriculum_unit="Grade 12 Physics - Unit 2: Work, Energy and Power",
                concept_id="G12-PHYS-ENERGY",
                learning_objective="Apply work-energy theorem and conservation of energy",
                estimated_difficulty=-0.5,
            ),
            ExtractedQuestion(
                question_number=2,
                question_text_latex="If $z = 1 + i\\sqrt{3}$, what is the principal argument $\\text{Arg}(z)$ of the complex number?",
                has_diagram=False,
                options=[
                    OptionItem(key="A", text="$\\frac{\\pi}{3}$", is_correct=True),
                    OptionItem(
                        key="B",
                        text="$\\frac{\\pi}{6}$",
                        is_correct=False,
                        misconception_trap="Inverted the ratio $\\tan\\theta = \\frac{x}{y}$ instead of $\\frac{y}{x}$",
                    ),
                    OptionItem(
                        key="C",
                        text="$\\frac{2\\pi}{3}$",
                        is_correct=False,
                        misconception_trap="Placed point in second quadrant instead of first quadrant",
                    ),
                    OptionItem(
                        key="D",
                        text="$\\frac{\\pi}{4}$",
                        is_correct=False,
                        misconception_trap="Assumed equal real and imaginary coefficients",
                    ),
                ],
                correct_option_key="A",
                solution_latex="$$\\theta = \\arctan\\left(\\frac{\\text{Im}(z)}{\\text{Re}(z)}\\right) = \\arctan\\left(\\frac{\\sqrt{3}}{1}\\right) = \\frac{\\pi}{3}$$",
                curriculum_unit="Grade 12 Mathematics - Unit 1: Complex Numbers",
                concept_id="G12-MATH-COMPLEX-ARG",
                learning_objective="Determine the modulus and argument of complex numbers",
                estimated_difficulty=0.2,
            ),
        ],
    )


def main():
    parser = argparse.ArgumentParser(description="EthioPass National Exam PDF Extractor")
    parser.add_argument("--pdf", help="Path to past exam PDF")
    parser.add_argument("--subject", default="PHYSICS", help="Subject (e.g. PHYSICS, MATHEMATICS, CHEMISTRY)")
    parser.add_argument("--grade", type=int, default=12, help="Grade level (8 or 12)")
    parser.add_argument("--year_ec", type=int, default=2016, help="Ethiopian Calendar year (e.g. 2016)")
    parser.add_argument("--out", default="extracted_exam.json", help="Output JSON path")
    parser.add_argument("--sqlite", default="exam_prep.db", help="Output SQLite database path")
    parser.add_argument("--demo", action="store_true", help="Generate a sample extraction without needing a PDF")

    args = parser.parse_args()

    if args.demo or not args.pdf:
        print("[*] Running in DEMO extraction mode...")
        extracted = create_demo_extraction(args.subject, args.grade, args.year_ec)
    else:
        if not os.path.exists(args.pdf):
            print(f"[-] Error: File not found: {args.pdf}")
            sys.exit(1)

        from extractor import ExamDigitizer
        digitizer = ExamDigitizer()
        extracted = digitizer.extract_from_pdf(
            pdf_path=args.pdf,
            subject=args.subject.upper(),
            grade=args.grade,
            year_ec=args.year_ec,
        )

    print(f"[+] Successfully processed {len(extracted.questions)} questions!")

    # Export to JSON
    SeedExporter.export_to_json(extracted, args.out)

    # Export to SQLite for offline app use
    SeedExporter.export_to_sqlite([extracted], args.sqlite)


if __name__ == "__main__":
    main()
