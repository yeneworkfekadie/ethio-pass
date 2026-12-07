import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { KaTeXRenderer } from '../components/KaTeXRenderer';
import { QuestionItem, LanguageCode } from '../types';
import { MOCK_EXAM_QUESTIONS } from '../mockExamData';

interface QuizScreenProps {
  onBack: () => void;
  onFinishQuiz: () => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ onBack, onFinishQuiz }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('EN');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const question: QuestionItem = MOCK_EXAM_QUESTIONS[currentIdx] || MOCK_EXAM_QUESTIONS[0];

  const handleSelect = (key: string) => {
    if (!isSubmitted) setSelectedKey(key);
  };

  const handleSubmit = () => {
    if (selectedKey) setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIdx + 1 < MOCK_EXAM_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedKey(null);
      setIsSubmitted(false);
    } else {
      onFinishQuiz();
    }
  };

  const selectedOption = question.options.find((o) => o.key === selectedKey);

  // Pick localized trap text
  const getTrapExplanation = () => {
    if (!selectedOption) return '';
    if (selectedLanguage === 'AM' && selectedOption.misconception_trap_amharic) {
      return selectedOption.misconception_trap_amharic;
    }
    if (selectedLanguage === 'ORO' && selectedOption.misconception_trap_oromoo) {
      return selectedOption.misconception_trap_oromoo;
    }
    return selectedOption.misconception_trap || 'Conceptual error';
  };

  // Pick localized solution text
  const getSolutionText = () => {
    if (selectedLanguage === 'AM' && question.solution_amharic) {
      return question.solution_amharic;
    }
    if (selectedLanguage === 'ORO' && question.solution_oromoo) {
      return question.solution_oromoo;
    }
    return question.solution_latex;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Header & Language Selector */}
        <View style={styles.topNav}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backText}>← Exit</Text>
          </TouchableOpacity>

          {/* Language Toggle Pills */}
          <View style={styles.langContainer}>
            <TouchableOpacity
              style={[styles.langPill, selectedLanguage === 'EN' && styles.langPillActive]}
              onPress={() => setSelectedLanguage('EN')}
            >
              <Text style={[styles.langText, selectedLanguage === 'EN' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langPill, selectedLanguage === 'AM' && styles.langPillActive]}
              onPress={() => setSelectedLanguage('AM')}
            >
              <Text style={[styles.langText, selectedLanguage === 'AM' && styles.langTextActive]}>አማ</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langPill, selectedLanguage === 'ORO' && styles.langPillActive]}
              onPress={() => setSelectedLanguage('ORO')}
            >
              <Text style={[styles.langText, selectedLanguage === 'ORO' && styles.langTextActive]}>ORO</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Subject & Unit Badge */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{question.curriculum_unit}</Text>
        </View>

        {/* Question Stem */}
        <Text style={styles.questionNum}>Question {question.question_number} of {MOCK_EXAM_QUESTIONS.length}</Text>
        <KaTeXRenderer content={question.question_text_latex} fontSize={18} />

        {/* Options */}
        <View style={styles.optionsContainer}>
          {question.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.optionCard,
                  !isSubmitted && isSelected && styles.optionSelected,
                  isSubmitted && opt.is_correct && styles.optionCorrect,
                  isSubmitted && isSelected && !opt.is_correct && styles.optionWrong,
                ]}
                onPress={() => handleSelect(opt.key)}
                activeOpacity={0.8}
              >
                <View style={styles.keyCircle}>
                  <Text style={styles.keyText}>{opt.key}</Text>
                </View>
                <View style={styles.optContent}>
                  <KaTeXRenderer content={opt.text} fontSize={16} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Action Button */}
        {!isSubmitted ? (
          <TouchableOpacity
            style={[styles.submitButton, !selectedKey && styles.submitButtonDisabled]}
            disabled={!selectedKey}
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>Check Answer</Text>
          </TouchableOpacity>
        ) : (
          /* Diagnostic Explanation Box */
          <View style={styles.explanationBox}>
            {selectedOption?.is_correct ? (
              <Text style={styles.resultHeaderSuccess}>✓ Correct Answer! Well done.</Text>
            ) : (
              <View>
                <Text style={styles.resultHeaderFail}>⚠️ Concept Trap Detected:</Text>
                <Text style={styles.trapText}>{getTrapExplanation()}</Text>
              </View>
            )}

            <Text style={styles.solutionTitle}>
              Step-by-Step Derivation ({selectedLanguage === 'AM' ? 'አማርኛ' : selectedLanguage === 'ORO' ? 'Afaan Oromoo' : 'English'}):
            </Text>
            <KaTeXRenderer content={getSolutionText()} fontSize={15} />

            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextBtnText}>
                {currentIdx + 1 < MOCK_EXAM_QUESTIONS.length ? 'Next Question →' : 'View Full Diagnostic Report →'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: { padding: 6 },
  backText: { color: '#64748B', fontWeight: '700' },
  langContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 20,
    padding: 3,
  },
  langPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  langPillActive: {
    backgroundColor: '#4F46E5',
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  badge: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  badgeText: { color: '#4F46E5', fontWeight: '600', fontSize: 12 },
  questionNum: { fontSize: 13, color: '#64748B', fontWeight: '700', marginBottom: 8 },
  optionsContainer: { marginTop: 20, gap: 12 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  optionSelected: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  optionCorrect: { borderColor: '#10B981', backgroundColor: '#ECFDF5' },
  optionWrong: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
  keyCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  keyText: { fontWeight: '700', color: '#334155' },
  optContent: { flex: 1 },
  submitButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 28,
  },
  submitButtonDisabled: { backgroundColor: '#CBD5E1' },
  submitButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  explanationBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultHeaderSuccess: { color: '#10B981', fontWeight: '700', fontSize: 16, marginBottom: 8 },
  resultHeaderFail: { color: '#EF4444', fontWeight: '700', fontSize: 16, marginBottom: 4 },
  trapText: { color: '#7F1D1D', fontSize: 14, marginBottom: 12, lineHeight: 20 },
  solutionTitle: { fontWeight: '700', color: '#334155', marginTop: 12, marginBottom: 6 },
  nextBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  nextBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
