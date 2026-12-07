import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { HomeScreen } from './screens/HomeScreen';
import { QuizScreen } from './screens/QuizScreen';
import { MockExamScreen } from './screens/MockExamScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { DiagnosticReport, ConceptMasteryItem } from './components/DiagnosticReport';
import { PaymentModal } from './components/PaymentModal';
import { LocalStorageManager, UserStorageState } from './storage/storage';
import { TelegramMiniApp } from './telegram/tmaAdapter';

type CurrentScreen = 'HOME' | 'QUIZ' | 'MOCK_EXAM' | 'DIAGNOSTIC' | 'LEADERBOARD';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<CurrentScreen>('HOME');
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [activeSubject, setActiveSubject] = useState('Mathematics');
  const [userState, setUserState] = useState<UserStorageState>(LocalStorageManager.loadState());

  useEffect(() => {
    // Initialize Telegram Mini App SDK if running inside Telegram
    TelegramMiniApp.initialize();
  }, []);

  const [diagnosticMastery] = useState<ConceptMasteryItem[]>([
    {
      conceptId: 'G12-MATH-INTEGRALS',
      name: 'Definite & Indefinite Integrals',
      grade: 12,
      masteryScore: 0.72,
      status: 'DEVELOPING',
    },
    {
      conceptId: 'G12-MATH-DERIVATIVES',
      name: 'Chain Rule & Optimization',
      grade: 12,
      masteryScore: 0.85,
      status: 'MASTERED',
    },
    {
      conceptId: 'G11-MATH-TRIG-IDENTITIES',
      name: 'Trigonometric Identities & Equations',
      grade: 11,
      masteryScore: 0.42,
      status: 'CRITICAL_GAP',
    },
    {
      conceptId: 'G10-MATH-BASIC-TRIG',
      name: 'Right Triangle Ratios & Angles',
      grade: 10,
      masteryScore: 0.38,
      status: 'CRITICAL_GAP',
    },
  ]);

  const handleSelectSubject = (subject: string) => {
    setActiveSubject(subject);
    setCurrentScreen('QUIZ');
  };

  const handleStartRemedialDrill = (conceptId: string) => {
    console.log(`Starting remedial drill for root concept: ${conceptId}`);
    setCurrentScreen('QUIZ');
  };

  const handlePaymentSuccess = () => {
    const updated = LocalStorageManager.activatePro();
    setUserState(updated);
    TelegramMiniApp.triggerHaptic('success');
    alert('🎉 Congratulations! EthioPass Pro activated via Telebirr.');
  };

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'HOME' && (
        <HomeScreen
          onSelectSubject={handleSelectSubject}
          onOpenMockExam={() => setCurrentScreen('MOCK_EXAM')}
          onOpenLeaderboard={() => setCurrentScreen('LEADERBOARD')}
          onOpenUpgradeModal={() => setIsPaymentModalVisible(true)}
        />
      )}

      {currentScreen === 'QUIZ' && (
        <QuizScreen
          onBack={() => setCurrentScreen('HOME')}
          onFinishQuiz={() => setCurrentScreen('DIAGNOSTIC')}
        />
      )}

      {currentScreen === 'MOCK_EXAM' && (
        <MockExamScreen
          onBack={() => setCurrentScreen('HOME')}
          onFinishExam={(score, total) => {
            console.log(`Exam submitted: ${score}/${total}`);
          }}
        />
      )}

      {currentScreen === 'LEADERBOARD' && (
        <LeaderboardScreen onBack={() => setCurrentScreen('HOME')} />
      )}

      {currentScreen === 'DIAGNOSTIC' && (
        <View style={styles.diagnosticWrapper}>
          <DiagnosticReport
            subject={activeSubject}
            masteryList={diagnosticMastery}
            onStartRemedialDrill={handleStartRemedialDrill}
          />
        </View>
      )}

      {/* Telebirr / CBE Birr / Chapa Payment Modal */}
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
});
