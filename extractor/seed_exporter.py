import json
import sqlite3
from typing import List
from models import ExamPaperExtraction


class SeedExporter:
    @staticmethod
    def export_to_sqlite(extractions: List[ExamPaperExtraction], db_path: str = "exam_prep_offline.db"):
        """Creates an offline SQLite database bundle for mobile / offline app usage."""
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS questions (
            id TEXT PRIMARY KEY,
            subject TEXT,
            grade INTEGER,
            year_ec INTEGER,
            question_number INTEGER,
            question_text_latex TEXT,
            options_json TEXT,
            correct_key TEXT,
            solution_latex TEXT,
            curriculum_unit TEXT,
            concept_id TEXT,
            learning_objective TEXT,
            difficulty REAL
        )
        """)

        for paper in extractions:
            for q in paper.questions:
                q_id = f"{paper.subject.value}_{paper.grade_level}_{paper.year_ec}_Q{q.question_number}"
                options_str = json.dumps([opt.model_dump() for opt in q.options])
                
                cursor.execute("""
                INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    q_id,
                    paper.subject.value,
                    paper.grade_level,
                    paper.year_ec,
                    q.question_number,
                    q.question_text_latex,
                    options_str,
                    q.correct_option_key,
                    q.solution_latex,
                    q.curriculum_unit,
                    q.concept_id,
                    q.learning_objective,
                    q.estimated_difficulty
                ))

        conn.commit()
        conn.close()
        print(f"[+] Successfully exported offline SQLite database to: {db_path}")

    @staticmethod
    def export_to_json(extraction: ExamPaperExtraction, output_file: str):
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(extraction.model_dump_json(indent=2))
        print(f"[+] Saved structured JSON to: {output_file}")
