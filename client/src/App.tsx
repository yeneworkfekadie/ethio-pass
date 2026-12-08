import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { HomeScreen } from './screens/HomeScreen';
import { QuizScreen, QuizResults } from './screens/QuizScreen';
import { MockExamScreen } from './screens/MockExamScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { DiagnosticReport, ConceptMasteryItem } from './components/DiagnosticReport';
import { PaymentModal } from './components/PaymentModal';
import { LocalStorageManager, UserStorageState } from './storage/storage';
import { TelegramMiniApp } from './telegram/tmaAdapter';
import { CONCEPT_METADATA, getConceptsForSubject } from './engine/curriculumGraph';
import { diagnoseRootGap, BKTParameters } from './engine/adaptiveEngine';
import { SubjectMasterySummary, SubjectType } from './types';
import { QUESTION_BANK } from './mockExamData';

type CurrentScreen = 'HOME' | 'QUIZ' | 'MOCK_EXAM' | 'DIAGNOSTIC' | 'LEADERBOARD';

const SUBJECT_COLORS: Record<string, string> = {
  MATHEMATICS: '#4F46E5',
  PHYSICS: '#0EA5E9',
  CHEMISTRY: '#10B981',
  BIOLOGY: '#EC4899',
  ENGLISH: '#F59E0B',
  CIVICS: '#8B5CF6',
  ECONOMICS: '#14B8A6',
  APTITUDE: '#F97316',
};

const SUBJECT_TITLES: Record<string, string> = {
  MATHEMATICS: 'Mathematics (Natural)',
  PHYSICS: 'Physics',
  CHEMISTRY: 'Chemistry',
  BIOLOGY: 'Biology',
  ENGLISH: 'English',
  CIVICS: 'Civics',
  ECONOMICS: 'Economics',
  APTITUDE: 'Scholastic Aptitude (SAT)',
};

function masteryStatus(score: number): ConceptMasteryItem['status'] {
  if (score >= 0.8) return 'MASTERED';
  if (score >= 0.6) return 'DEVELOPING';
  return 'CRITICAL_GAP';
}

/** Build diagnostic items for a subject from the student's real mastery map. */
function buildDiagnosticMastery(
  subject: string,
  masteryMap: Record<string, number>
): ConceptMasteryItem[] {
  const subjectConcepts = getConceptsForSubject(subject);
  const items = new Map<string, ConceptMasteryItem>();

  // 1. All subject concepts the student has attempted
  for (const conceptId of subjectConcepts) {
    const score = masteryMap[conceptId];
    if (score === undefined) continue;
    const meta = CONCEPT_METADATA[conceptId];
    items.set(conceptId, {
      conceptId,
      name: meta.title,
      grade: meta.grade,
      masteryScore: score,
      status: masteryStatus(score),
    });
  }

  // 2. Trace prerequisite gaps from the weakest attempted concept
  const attempted = [...items.values()].sort((a, b) => a.masteryScore - b.masteryScore);
  if (attempted.length > 0) {
    const weakest = attempted[0];
    if (weakest.masteryScore < 0.6) {
      const [, chain] = diagnoseRootGap(weakest.conceptId, masteryMap);
      for (const node of chain) {
        if (items.has(node)) continue;
        const meta = CONCEPT_METADATA[node];
        const score = masteryMap[node] ?? BKTParameters.P_INIT;
        items.set(node, {
          conceptId: node,
          name: meta.title,
          grade: meta.grade,
          masteryScore: score,
          status: masteryStatus(score),
        });
      }
    }
  }

  // Sort: gaps first, then by grade descending
  return [...items.values()].sort(
    (a, b) => a.masteryScore - b.masteryScore || b.grade - a.grade
  );
}

/** Per-subject readiness summaries for the home dashboard. */
function buildSubjectSummaries(
  masteryMap: Record<string, number>
): SubjectMasterySummary[] {
  const subjects = new Set<string>();
  for (const meta of Object.values(CONCEPT_METADATA)) subjects.add(meta.subject);

  return [...subjects].map((subject) => {
    const concepts = getConceptsForSubject(subject);
    const known = concepts
      .map((id) => masteryMap[id])
      .filter((v): v is number => v !== undefined);
    const readiness =
      known.length > 0
        ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 100)
        : 0;
    const gaps = known.filter((v) => v < 0.6).length;
    const bankCount = QUESTION_BANK.filter((q) => q.subject === subject).length;

    return {
      subject: subject as SubjectType,
      title: SUBJECT_TITLES[subject] || subject,
      gradeLevel: 12 as const,
      masteryPercentage: readiness,
      questionsAttempted: known.length,
      totalQuestions: Math.max(concepts.length, bankCount),
      criticalGapsCount: gaps,
      color: SUBJECT_COLORS[subject] || '#4F46E5',
      iconName: 'book',
    };
  });
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<CurrentScreen>('HOME');
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [activeSubject, setActiveSubject] = useState<string>('MATHEMATICS');
  const [focusConceptId, setFocusConceptId] = useState<string | null>(null);
  const [userState, setUserState] = useState<UserStorageState>(() =>
    LocalStorageManager.loadState()
  );
  const [quizResults, setQuizResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    TelegramMiniApp.initialize();
    // Identify the student (Telegram user id when inside TMA, else LOCAL_DEV)
    const profile = TelegramMiniApp.getStudentProfile();
    if (profile.id && profile.id !== 'LOCAL_DEV') {
      const state = LocalStorageManager.loadState();
      if (state.studentId !== profile.id) {
        state.studentId = profile.id;
        if (profile.firstName && state.studentName === 'Abebe Bekele') {
          state.studentName = profile.firstName;
        }
        LocalStorageManager.saveState(state);
        setUserState(state);
      }
    }
    // Best-effort sync: pull queued telemetry + server mastery on launch
    LocalStorageManager.flushTelemetry();
    LocalStorageManager.syncFromServer().then((s) => s && setUserState(s));
  }, []);

  const refreshState = () => setUserState(LocalStorageManager.loadState());

  const subjectSummaries = useMemo(
    () => buildSubjectSummaries(userState.masteryMap),
    [userState.masteryMap]
  );

  const diagnosticMastery = useMemo(
    () => buildDiagnosticMastery(activeSubject, userState.masteryMap),
    [activeSubject, userState.masteryMap]
  );

  // Global gap alert: weakest known concept's root prerequisite gap
  const gapAlert = useMemo(() => {
    const entries = Object.entries(userState.masteryMap);
    if (entries.length === 0) return null;
    const [weakestId, weakestScore] = entries.reduce((a, b) =>
      a[1] < b[1] ? a : b
    );
    if (weakestScore >= 0.6) return null;
    const [rootId, chain] = diagnoseRootGap(weakestId, userState.masteryMap);
    const rootMeta = CONCEPT_METADATA[rootId];
    const gapConcepts = chain.filter(
      (id) => (userState.masteryMap[id] ?? BKTParameters.P_INIT) < 0.6
    );
    return {
      count: gapConcepts.length,
      rootConceptId: rootId,
      rootTitle: rootMeta?.title || rootId,
      rootGrade: rootMeta?.grade || 0,
      subject: rootMeta?.subject || activeSubject,
      weakestTitle: CONCEPT_METADATA[weakestId]?.title || weakestId,
    };
  }, [userState.masteryMap, activeSubject]);

  const handleSelectSubject = (subject: string) => {
    setActiveSubject(subject);
    setFocusConceptId(null);
    setCurrentScreen('QUIZ');
  };

  const handleStartRemedialDrill = (conceptId: string) => {
    setFocusConceptId(conceptId);
    const meta = CONCEPT_METADATA[conceptId];
    if (meta) setActiveSubject(meta.subject);
    setCurrentScreen('QUIZ');
  };

  const handleFinishQuiz = (_results: QuizResults) => {
    setQuizResults(_results);
    refreshState();
    setFocusConceptId(null);
    setCurrentScreen('DIAGNOSTIC');
  };

  const handlePaymentSuccess = () => {
    const profile = TelegramMiniApp.getStudentProfile();
    const updated = LocalStorageManager.activatePro(profile.id);
    setUserState(updated);
    TelegramMiniApp.triggerHaptic('success');
  };

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'HOME' && (
        <HomeScreen
          studentName={userState.studentName.split(' ')[0]}
          streakDays={userState.streakDays}
          isProUser={userState.isProUser}
          subjects={subjectSummaries}
          gapAlert={gapAlert}
          onSelectSubject={handleSelectSubject}
          onOpenMockExam={() => setCurrentScreen('MOCK_EXAM')}
          onOpenLeaderboard={() => setCurrentScreen('LEADERBOARD')}
          onOpenUpgradeModal={() => setIsPaymentModalVisible(true)}
          onBridgeGap={() => {
            if (gapAlert) handleStartRemedialDrill(gapAlert.rootConceptId);
          }}
        />
      )}

      {currentScreen === 'QUIZ' && (
        <QuizScreen
          subject={activeSubject}
          focusConceptId={focusConceptId}
          onBack={() => {
            setFocusConceptId(null);
            setCurrentScreen('HOME');
          }}
          onFinishQuiz={handleFinishQuiz}
        />
      )}

      {currentScreen === 'MOCK_EXAM' && (
        <MockExamScreen
          onBack={() => setCurrentScreen('HOME')}
          onFinishExam={(score, total) => {
            refreshState();
            setQuizResults({ answered: total, correct: score, total });
          }}
        />
      )}

      {currentScreen === 'LEADERBOARD' && (
        <LeaderboardScreen onBack={() => setCurrentScreen('HOME')} />
      )}

      {currentScreen === 'DIAGNOSTIC' && (
        <View style={styles.diagnosticWrapper}>
          {quizResults && (
            <View style={styles.quizSummaryBanner}>
              <Text style={styles.quizSummaryText}>
                Session complete: {quizResults.correct}/{quizResults.total} correct
              </Text>
            </View>
          )}
          <DiagnosticReport
            subject={activeSubject}
            masteryList={diagnosticMastery}
            onStartRemedialDrill={handleStartRemedialDrill}
          />
        </View>
      )}

      <PaymentModal
        visible={isPaymentModalVisible}
        onClose={() => setIsPaymentModalVisible(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  diagnosticWrapper: {
    flex: 1,
    paddingTop: 10,
  },
  quizSummaryBanner: {
    backgroundColor: '#EEF2FF',
    marginHorizontal: 16,
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  quizSummaryText: { color: '#4F46E5', fontWeight: '700', fontSize: 14 },
});
