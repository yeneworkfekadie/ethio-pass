import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { KaTeXRenderer } from '../components/KaTeXRenderer';
import { QUESTION_BANK } from '../mockExamData';
import { QuestionItem } from '../types';
import { LocalStorageManager } from '../storage/storage';

interface MockExamScreenProps {
  onBack: () => void;
  onFinishExam: (score: number, total: number) => void;
}

export const MockExamScreen: React.FC<MockExamScreenProps> = ({
  onBack,
  onFinishExam,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(120 * 60); // 120 minutes
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [showGridModal, setShowGridModal] = useState(false);
  const completedRef = useRef(false);
  const answersRef = useRef(userAnswers);
  answersRef.current = userAnswers;

  const questions: QuestionItem[] = QUESTION_BANK;
  const currentQ = questions[currentIdx] || questions[0];

  // Countdown timer — interval created once, cleared on completion/unmount
  useEffect(() => {
    if (isExamCompleted) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExamCompleted]);

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (key: string) => {
    setUserAnswers((prev) => ({ ...prev, [currentIdx]: key }));
  };

  const toggleFlag = () => {
    setFlaggedQuestions((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
  };

  const finishExam = () => {
    if (completedRef.current) return;
    completedRef.current = true;

    // Persist every answered question into BKT mastery + telemetry queue
    const finalAnswers = answersRef.current;
    const attempts = questions.map((q, idx) => {
      const selectedKey = finalAnswers[idx];
      return {
        questionId: q.id,
        conceptId: q.concept_id,
        isCorrect: !!selectedKey && selectedKey === q.correct_key,
        selectedKey,
      };
    });
    LocalStorageManager.recordAttempts(attempts);
    LocalStorageManager.flushTelemetry();

    const correct = attempts.filter((a) => a.isCorrect).length;
    onFinishExam(correct, questions.length);
    setIsExamCompleted(true);
  };

  const handleFinalSubmit = () => {
    finishExam();
  };

  // Calculate results
  const correctCount = questions.reduce((acc, q, idx) => {
    return userAnswers[idx] === q.correct_key ? acc + 1 : acc;
  }, 0);

  const projectedScore = Math.round((correctCount / questions.length) * 700);

  if (isExamCompleted) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.resultsContent}>
          <Text style={styles.resultsBadge}>Official Mock Exam Results</Text>
          <Text style={styles.resultsTitle}>EUEE Projected Scorecard</Text>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreNumber}>{projectedScore}</Text>
            <Text style={styles.scoreMax}>/ 700 Total Marks</Text>
            <Text style={styles.scoreSubtitle}>
              You scored {correctCount} / {questions.length} ({Math.round((correctCount / questions.length) * 100)}% Accuracy)
            </Text>
          </View>

          {/* Breakdown by Question */}
          <Text style={styles.sectionHeader}>Question Review & Key</Text>
          <View style={styles.reviewList}>
            {questions.map((q, idx) => {
              const studentAnswer = userAnswers[idx];
              const isCorrect = studentAnswer === q.correct_key;
              return (
                <View
                  key={q.id}
                  style={[styles.reviewCard, isCorrect ? styles.reviewPass : styles.reviewFail]}
                >
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewNum}>Q{q.question_number}. {q.curriculum_unit}</Text>
                    <Text style={[styles.reviewStatus, isCorrect ? styles.passText : styles.failText]}>
                      {isCorrect ? 'CORRECT (+1)' : 'MISSED (0)'}
                    </Text>
                  </View>
                  <Text style={styles.ansLine}>
                    Your Choice: <Text style={styles.bold}>{studentAnswer || 'Not Answered'}</Text> | Correct Key: <Text style={styles.boldGreen}>{q.correct_key}</Text>
                  </Text>
                  <KaTeXRenderer content={q.solution_latex} fontSize={14} />
                </View>
              );
            })}
          </View>

          <TouchableOpacity style={styles.finishBtn} onPress={onBack}>
            <Text style={styles.finishBtnText}>Return to Dashboard</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Status Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.exitBtn}>
          <Text style={styles.exitText}>✕ Exit</Text>
        </TouchableOpacity>

        <View style={styles.timerBadge}>
          <Text style={styles.timerIcon}>⏱️</Text>
          <Text style={styles.timerText}>{formatTimer(secondsRemaining)}</Text>
        </View>

        <TouchableOpacity onPress={() => setShowGridModal(!showGridModal)} style={styles.gridToggleBtn}>
          <Text style={styles.gridToggleText}>Grid ⊞</Text>
        </TouchableOpacity>
      </View>

      {/* Question Palette Modal Grid */}
      {showGridModal && (
        <View style={styles.gridContainer}>
          <Text style={styles.gridTitle}>Question Navigation Sheet:</Text>
          <View style={styles.palette}>
            {questions.map((_, idx) => {
              const isAnswered = !!userAnswers[idx];
              const isFlagged = !!flaggedQuestions[idx];
              const isCurrent = idx === currentIdx;

              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.paletteBtn,
                    isAnswered && styles.paletteAnswered,
                    isFlagged && styles.paletteFlagged,
                    isCurrent && styles.paletteCurrent,
                  ]}
                  onPress={() => {
                    setCurrentIdx(idx);
                    setShowGridModal(false);
                  }}
                >
                  <Text style={styles.paletteText}>{idx + 1}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Tag */}
        <View style={styles.subHeader}>
          <Text style={styles.unitText}>{currentQ.curriculum_unit}</Text>
          <TouchableOpacity onPress={toggleFlag} style={styles.flagBtn}>
            <Text style={styles.flagText}>
              {flaggedQuestions[currentIdx] ? '🚩 Flagged' : '🏳️ Flag for Review'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stem */}
        <Text style={styles.qNum}>Question {currentIdx + 1} of {questions.length}</Text>
        <KaTeXRenderer content={currentQ.question_text_latex} fontSize={18} />

        {/* Multiple Choice Options */}
        <View style={styles.optionsList}>
          {currentQ.options.map((opt) => {
            const isSelected = userAnswers[currentIdx] === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[styles.optCard, isSelected && styles.optCardSelected]}
                onPress={() => handleSelectOption(opt.key)}
                activeOpacity={0.8}
              >
                <View style={[styles.optKeyCircle, isSelected && styles.optKeyCircleSelected]}>
                  <Text style={[styles.optKeyText, isSelected && styles.optKeyTextSelected]}>
                    {opt.key}
                  </Text>
                </View>
                <View style={styles.optLatex}>
                  <KaTeXRenderer content={opt.text} fontSize={16} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, currentIdx === 0 && styles.navBtnDisabled]}
            disabled={currentIdx === 0}
            onPress={() => setCurrentIdx((prev) => prev - 1)}
          >
            <Text style={styles.navBtnText}>← Previous</Text>
          </TouchableOpacity>

          {currentIdx + 1 < questions.length ? (
            <TouchableOpacity
              style={styles.navBtnPrimary}
              onPress={() => setCurrentIdx((prev) => prev + 1)}
            >
              <Text style={styles.navBtnPrimaryText}>Next →</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.submitExamBtn} onPress={handleFinalSubmit}>
              <Text style={styles.submitExamText}>Submit Exam ✓</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  exitBtn: { padding: 4 },
  exitText: { color: '#64748B', fontWeight: '700' },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  timerIcon: { fontSize: 13, marginRight: 4 },
  timerText: { color: '#DC2626', fontWeight: '800', fontSize: 14 },
  gridToggleBtn: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  gridToggleText: { color: '#4F46E5', fontWeight: '700', fontSize: 12 },
  gridContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  gridTitle: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  paletteBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paletteAnswered: { backgroundColor: '#10B981' },
  paletteFlagged: { backgroundColor: '#F59E0B' },
  paletteCurrent: { borderWidth: 2, borderColor: '#4F46E5' },
  paletteText: { fontWeight: '700', color: '#1E293B' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  unitText: { fontSize: 12, fontWeight: '600', color: '#4F46E5', flex: 1 },
  flagBtn: { padding: 4 },
  flagText: { fontSize: 12, fontWeight: '700', color: '#D97706' },
  qNum: { fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  optionsList: { gap: 12, marginTop: 20, marginBottom: 28 },
  optCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  optCardSelected: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  optKeyCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optKeyCircleSelected: { backgroundColor: '#4F46E5' },
  optKeyText: { fontWeight: '700', color: '#334155' },
  optKeyTextSelected: { color: '#FFFFFF' },
  optLatex: { flex: 1 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  navBtn: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  navBtnDisabled: { opacity: 0.5 },
  navBtnText: { color: '#334155', fontWeight: '700' },
  navBtnPrimary: {
    flex: 1,
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  navBtnPrimaryText: { color: '#FFFFFF', fontWeight: '700' },
  submitExamBtn: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitExamText: { color: '#FFFFFF', fontWeight: '700' },

  // Results styling
  resultsContent: { padding: 24, paddingBottom: 40 },
  resultsBadge: {
    alignSelf: 'center',
    backgroundColor: '#EEF2FF',
    color: '#4F46E5',
    fontWeight: '700',
    fontSize: 12,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 8,
  },
  resultsTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center', color: '#0F172A' },
  scoreCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginVertical: 20,
  },
  scoreNumber: { fontSize: 48, fontWeight: '900', color: '#38BDF8' },
  scoreMax: { fontSize: 16, color: '#C7D2FE', fontWeight: '600' },
  scoreSubtitle: { fontSize: 13, color: '#A5B4FC', marginTop: 8 },
  sectionHeader: { fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 12 },
  reviewList: { gap: 12, marginBottom: 24 },
  reviewCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, borderWidth: 1.5 },
  reviewPass: { borderColor: '#10B981' },
  reviewFail: { borderColor: '#EF4444' },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  reviewNum: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  reviewStatus: { fontSize: 12, fontWeight: '800' },
  passText: { color: '#10B981' },
  failText: { color: '#EF4444' },
  ansLine: { fontSize: 13, color: '#64748B', marginBottom: 8 },
  bold: { fontWeight: '700', color: '#0F172A' },
  boldGreen: { fontWeight: '700', color: '#10B981' },
  finishBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  finishBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
