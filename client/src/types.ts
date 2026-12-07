export type SubjectType = 'MATHEMATICS' | 'PHYSICS' | 'CHEMISTRY' | 'BIOLOGY' | 'ENGLISH' | 'ECONOMICS' | 'CIVICS' | 'APTITUDE';
export type StreamType = 'NATURAL' | 'SOCIAL' | 'GENERAL';
export type LanguageCode = 'EN' | 'AM' | 'ORO'; // English, Amharic, Afaan Oromoo

export interface SubjectMasterySummary {
  subject: SubjectType;
  title: string;
  gradeLevel: 8 | 12;
  masteryPercentage: number;
  questionsAttempted: number;
  totalQuestions: number;
  criticalGapsCount: number;
  color: string;
  iconName: string;
}

export interface OptionItem {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  is_correct: boolean;
  misconception_trap?: string;
  misconception_trap_amharic?: string;
  misconception_trap_oromoo?: string;
}

export interface QuestionItem {
  id: string;
  subject: SubjectType;
  grade: number;
  year_ec: number;
  question_number: number;
  question_text_latex: string;
  options: OptionItem[];
  correct_key: 'A' | 'B' | 'C' | 'D';
  solution_latex: string;
  solution_amharic?: string;
  solution_oromoo?: string;
  audio_voice_url?: string;
  curriculum_unit: string;
  concept_id: string;
  learning_objective: string;
  difficulty: number;
}

export interface PrerequisiteGap {
  conceptId: string;
  conceptTitle: string;
  gradeLevel: number;
  masteryScore: number;
  remedialQuestionCount: number;
}
