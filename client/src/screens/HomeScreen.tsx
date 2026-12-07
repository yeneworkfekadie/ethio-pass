import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { SubjectMasterySummary } from '../types';

interface HomeScreenProps {
  onSelectSubject: (subject: string) => void;
  onOpenMockExam: () => void;
  onOpenLeaderboard: () => void;
  onOpenUpgradeModal: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectSubject,
  onOpenMockExam,
  onOpenLeaderboard,
  onOpenUpgradeModal,
}) => {
  const [streakDays] = useState(7);
  const [studentName] = useState('Abebe');
  const [subjects] = useState<SubjectMasterySummary[]>([
    {
      subject: 'MATHEMATICS',
      title: 'Mathematics (Natural)',
      gradeLevel: 12,
      masteryPercentage: 68,
      questionsAttempted: 142,
      totalQuestions: 450,
      criticalGapsCount: 2,
      color: '#4F46E5',
      iconName: 'function-variant',
    },
    {
      subject: 'PHYSICS',
      title: 'Physics',
      gradeLevel: 12,
      masteryPercentage: 54,
      questionsAttempted: 98,
      totalQuestions: 380,
      criticalGapsCount: 3,
      color: '#0EA5E9',
      iconName: 'atom',
    },
    {
      subject: 'CHEMISTRY',
      title: 'Chemistry',
      gradeLevel: 12,
      masteryPercentage: 75,
      questionsAttempted: 110,
      totalQuestions: 400,
      criticalGapsCount: 1,
      color: '#10B981',
      iconName: 'flask',
    },
    {
      subject: 'APTITUDE',
      title: 'Scholastic Aptitude (SAT)',
      gradeLevel: 12,
      masteryPercentage: 82,
      questionsAttempted: 190,
      totalQuestions: 350,
      criticalGapsCount: 0,
      color: '#F59E0B',
      iconName: 'brain',
    },
  ]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top App Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTitle}>ETHIOPASS 🇪🇹</Text>
            <Text style={styles.greeting}>Selam, {studentName}! 👋</Text>
          </View>
          <TouchableOpacity style={styles.streakBadge} onPress={onOpenLeaderboard}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakText}>{streakDays} Day Streak</Text>
          </TouchableOpacity>
        </View>

        {/* EUEE Exam Countdown Banner */}
        <View style={styles.countdownCard}>
          <View style={styles.countdownContent}>
            <Text style={styles.countdownTag}>Grade 12 National Exit Exam</Text>
            <Text style={styles.countdownDays}>Estimated ~85 Days Left</Text>
            <Text style={styles.countdownSub}>Average Target: 550+ / 700</Text>
          </View>
          <TouchableOpacity
            style={styles.quickDiagBtn}
            onPress={() => onSelectSubject('MATHEMATICS')}
          >
            <Text style={styles.quickDiagBtnText}>Quick Diagnostic</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Action Navigation Grid (Mock Exam & Leaderboard) */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.mockExamCard}
            onPress={onOpenMockExam}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>⏱️</Text>
            <Text style={styles.actionTitle}>Timed Mock Exam</Text>
            <Text style={styles.actionSub}>120-Min Official EUEE Simulator</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.leaderboardCard}
            onPress={onOpenLeaderboard}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>🏆</Text>
            <Text style={styles.actionTitle}>Leaderboard</Text>
            <Text style={styles.actionSub}>National & Regional Rank (#4)</Text>
          </TouchableOpacity>
        </View>

        {/* Critical Weakness Alert Box */}
        <View style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <Text style={styles.alertIconSmall}>⚠️</Text>
            <Text style={styles.alertTitle}>2 Foundational Gaps Detected</Text>
          </View>
          <Text style={styles.alertDesc}>
            Calculus errors in Grade 12 Math are tied to <Text style={styles.boldText}>Grade 10 Trigonometry</Text>. Bridge this gap to raise your projected score by ~18 points.
          </Text>
          <TouchableOpacity
            style={styles.bridgeBtn}
            onPress={() => onSelectSubject('MATHEMATICS')}
          >
            <Text style={styles.bridgeBtnText}>Review 3-Min Concept & Drill</Text>
          </TouchableOpacity>
        </View>

        {/* Subject Mastery List */}
        <Text style={styles.sectionTitle}>Your Subject Readiness</Text>

        <View style={styles.subjectList}>
          {subjects.map((sub) => (
            <TouchableOpacity
              key={sub.subject}
              style={styles.subjectCard}
              onPress={() => onSelectSubject(sub.subject)}
              activeOpacity={0.85}
            >
              <View style={styles.subjectCardTop}>
                <View>
                  <Text style={styles.subjectCardTitle}>{sub.title}</Text>
                  <Text style={styles.subjectCardSub}>
                    {sub.questionsAttempted} / {sub.totalQuestions} Questions Mastered
                  </Text>
                </View>
                <View style={[styles.pctBadge, { borderColor: sub.color }]}>
                  <Text style={[styles.pctValue, { color: sub.color }]}>
                    {sub.masteryPercentage}%
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${sub.masteryPercentage}%`, backgroundColor: sub.color },
                  ]}
                />
              </View>

              {sub.criticalGapsCount > 0 && (
                <Text style={styles.gapsNotice}>
                  ⚡ {sub.criticalGapsCount} weak prerequisite{sub.criticalGapsCount > 1 ? 's' : ''} to resolve
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Upgrade / Telebirr Banner */}
        <TouchableOpacity
          style={styles.telebirrBanner}
          onPress={onOpenUpgradeModal}
          activeOpacity={0.9}
        >
          <View style={styles.telebirrInfo}>
            <Text style={styles.telebirrTitle}>EthioPass Premium 🌟</Text>
            <Text style={styles.telebirrSub}>
              Unlock 10+ Years of EUEE Solutions & Offline Packs for only 50 ETB / Month
            </Text>
          </View>
          <View style={styles.telebirrBtn}>
            <Text style={styles.telebirrBtnText}>Pay with Telebirr</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 18, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandTitle: { fontSize: 13, fontWeight: '800', color: '#4F46E5', letterSpacing: 1.2 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  streakEmoji: { fontSize: 14, marginRight: 4 },
  streakText: { fontSize: 13, fontWeight: '700', color: '#B45309' },
  countdownCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countdownContent: { flex: 1 },
  countdownTag: { color: '#A5B4FC', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  countdownDays: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 4 },
  countdownSub: { color: '#C7D2FE', fontSize: 12, marginTop: 2 },
  quickDiagBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  quickDiagBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  actionGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  mockExamCard: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
  },
  leaderboardCard: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
  },
  actionIcon: { fontSize: 24, marginBottom: 6 },
  actionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  actionSub: { fontSize: 11, color: '#64748B', marginTop: 2, lineHeight: 14 },
  alertCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },
  alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  alertIconSmall: { fontSize: 16, marginRight: 6 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  alertDesc: { fontSize: 13, color: '#78350F', lineHeight: 18, marginBottom: 12 },
  boldText: { fontWeight: '700' },
  bridgeBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bridgeBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B', marginBottom: 14 },
  subjectList: { gap: 12, marginBottom: 24 },
  subjectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subjectCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectCardTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  subjectCardSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  pctBadge: {
    borderWidth: 2,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  pctValue: { fontWeight: '800', fontSize: 14 },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  gapsNotice: { fontSize: 12, color: '#DC2626', fontWeight: '600', marginTop: 8 },
  telebirrBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  telebirrInfo: { flex: 1, marginRight: 12 },
  telebirrTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '800' },
  telebirrSub: { color: '#94A3B8', fontSize: 12, marginTop: 4, lineHeight: 16 },
  telebirrBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  telebirrBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
