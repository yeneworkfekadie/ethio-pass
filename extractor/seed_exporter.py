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
            exam_type TEXT,
            subject TEXT,
            stream TEXT,
            grade INTEGER,
            year_ec INTEGER,
            year_gc INTEGER,
            question_number INTEGER,
            question_text_latex TEXT,
            has_diagram INTEGER DEFAULT 0,
            diagram_description TEXT,
            options_json TEXT,
            correct_key TEXT,
            solution_latex TEXT,
            curriculum_unit TEXT,
            concept_id TEXT,
            learning_objective TEXT,
            difficulty REAL
        )
        """)

        # Migrate older databases that predate the new columns
        existing_cols = {row[1] for row in cursor.execute("PRAGMA table_info(questions)")}
        for col, ddl in {
            "exam_type": "TEXT",
            "stream": "TEXT",
            "year_gc": "INTEGER",
            "has_diagram": "INTEGER DEFAULT 0",
            "diagram_description": "TEXT",
        }.items():
            if col not in existing_cols:
                cursor.execute(f"ALTER TABLE questions ADD COLUMN {col} {ddl}")

        for paper in extractions:
            for q in paper.questions:
                q_id = f"{paper.subject.value}_{paper.grade_level}_{paper.year_ec}_Q{q.question_number}"
                options_str = json.dumps([opt.model_dump() for opt in q.options])

                cursor.execute("""
                INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    q_id,
                    paper.exam_type.value,
                    paper.subject.value,
                    paper.stream.value,
                    paper.grade_level,
                    paper.year_ec,
                    paper.year_gc,
                    q.question_number,
                    q.question_text_latex,
                    1 if q.has_diagram else 0,
                    q.diagram_description,
                    options_str,
                    q.correct_option_key,
                    q.solution_latex,
                    q.curriculum_unit,
                    q.concept_id,
                    q.learning_objective,
                    q.estimated_difficulty,
                ))

        conn.commit()
        conn.close()
        print(f"[+] Successfully exported offline SQLite database to: {db_path}")

    @staticmethod
    def export_to_json(extraction: ExamPaperExtraction, output_file: str):
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(extraction.model_dump_json(indent=2))
        print(f"[+] Saved structured JSON to: {output_file}")
