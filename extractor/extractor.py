import os
import json
import time
from typing import Optional
import google.generativeai as genai
from models import ExamPaperExtraction


class ExamDigitizer:
    def __init__(self, api_key: Optional[str] = None, model_name: str = "gemini-2.0-flash"):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError(
                "GEMINI_API_KEY environment variable is required.\n"
                "Set it via PowerShell: $env:GEMINI_API_KEY='your_api_key'"
            )
        
        genai.configure(api_key=self.api_key)
        self.model_name = model_name
        self.model = genai.GenerativeModel(
            model_name=self.model_name,
            generation_config={
                "response_mime_type": "application/json",
                "response_schema": ExamPaperExtraction,
                "temperature": 0.1,
            }
        )

    def extract_from_pdf(self, pdf_path: str, subject: str, grade: int, year_ec: int) -> ExamPaperExtraction:
        """
        Uploads an exam PDF to Gemini File API and extracts structured questions with LaTeX.
        """
        print(f"[*] Uploading {pdf_path} to Gemini File API...")
        uploaded_file = genai.upload_file(path=pdf_path)
        
        while uploaded_file.state.name == "PROCESSING":
            print("[*] Processing document with Gemini...")
            time.sleep(2)
            uploaded_file = genai.get_file(uploaded_file.name)

        if uploaded_file.state.name == "FAILED":
            raise RuntimeError(f"File upload failed: {uploaded_file.name}")

        prompt = f"""
        You are an expert Ethiopian National Examination board (NEAEA / MoE) curriculum specialist and LaTeX typist.
        
        TASK:
        Analyze the attached Ethiopian National Exam paper for:
        - Subject: {subject}
        - Grade: {grade}
        - Year (Ethiopian Calendar): {year_ec} E.C.
        
        EXTRACTION RULES:
        1. Extract EVERY multiple-choice question in the document without omitting any items.
        2. Format all mathematical equations, chemical formulas, and scientific notations using strict standard LaTeX enclosed in $...$ (inline) or $$...$$ (block).
        3. For every question:
           - Provide the exact options A, B, C, and D.
           - Identify the definitive correct key ('A', 'B', 'C', or 'D').
           - Write a clear, pedagogical step-by-step solution derivation in Markdown with LaTeX.
           - For each INCORRECT option, identify the 'misconception_trap' (e.g. 'Confused vector addition with scalar sum', 'Forgot negative sign in exponent').
           - Tag the specific Ethiopian curriculum unit and concept_id.
           - Estimate the IRT difficulty rating between -3.0 (foundational) and +3.0 (advanced multi-step).
        """

        print("[*] Generating structured extraction via Gemini...")
        response = self.model.generate_content([uploaded_file, prompt])
        
        raw_json = response.text
        extracted_data = ExamPaperExtraction.model_validate_json(raw_json)
        
        try:
            genai.delete_file(uploaded_file.name)
        except Exception:
            pass

        return extracted_data
