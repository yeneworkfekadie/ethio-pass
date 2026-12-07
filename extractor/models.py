from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class SubjectEnum(str, Enum):
    MATHEMATICS = "MATHEMATICS"
    PHYSICS = "PHYSICS"
    CHEMISTRY = "CHEMISTRY"
    BIOLOGY = "BIOLOGY"
    ENGLISH = "ENGLISH"
    CIVICS = "CIVICS"
    ECONOMICS = "ECONOMICS"
    HISTORY = "HISTORY"
    GEOGRAPHY = "GEOGRAPHY"
    APTITUDE = "APTITUDE"


class StreamEnum(str, Enum):
    NATURAL = "NATURAL"
    SOCIAL = "SOCIAL"
    GENERAL = "GENERAL"


class ExamTypeEnum(str, Enum):
    EUEE_GRADE_12 = "EUEE_GRADE_12"
    MINISTRY_GRADE_8 = "MINISTRY_GRADE_8"
    REGIONAL_MODEL = "REGIONAL_MODEL"


class OptionItem(BaseModel):
    key: str = Field(description="Option letter: 'A', 'B', 'C', or 'D'")
    text: str = Field(description="Option text with inline LaTeX (e.g. '$x = \\pm 4$')")
    is_correct: bool = Field(description="True if this is the correct answer key")
    misconception_trap: Optional[str] = Field(
        default=None,
        description="If incorrect, diagnose the specific student mistake/calculation error that leads to this option"
    )


class ExtractedQuestion(BaseModel):
    question_number: int = Field(description="Original question number in the exam paper")
    question_text_latex: str = Field(description="Full question stem with LaTeX formatting for formulas")
    has_diagram: bool = Field(default=False, description="True if the question refers to a diagram or figure")
    diagram_description: Optional[str] = Field(default=None, description="Detailed description of the diagram if present")
    options: List[OptionItem] = Field(min_length=4, max_length=4, description="Four options A, B, C, D")
    correct_option_key: str = Field(description="'A', 'B', 'C', or 'D'")
    solution_latex: str = Field(description="Step-by-step mathematical/conceptual derivation of the solution in Markdown/LaTeX")
    curriculum_unit: str = Field(description="Ethiopian curriculum unit code or title (e.g. 'Unit 2: Kinematics')")
    concept_id: str = Field(description="Canonical concept node ID (e.g. 'G12-PHYS-U02-PROJECTILE')")
    learning_objective: str = Field(description="Specific competency tested (e.g. 'Calculate maximum height of a projectile')")
    estimated_difficulty: float = Field(
        default=0.0,
        description="Item Response Theory (IRT) difficulty estimation from -3.0 (very easy) to +3.0 (very hard)"
    )


class ExamPaperExtraction(BaseModel):
    exam_type: ExamTypeEnum
    subject: SubjectEnum
    stream: StreamEnum
    year_ec: int = Field(description="Exam year in Ethiopian Calendar (e.g. 2015, 2016)")
    year_gc: Optional[int] = Field(default=None, description="Exam year in Gregorian Calendar (e.g. 2023, 2024)")
    grade_level: int = Field(description="8 or 12")
    questions: List[ExtractedQuestion]
