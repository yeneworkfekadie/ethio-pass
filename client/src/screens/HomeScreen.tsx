import React from 'react';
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

export interface GapAlertInfo {
  count: number;
  rootConceptId: string;
  rootTitle: string;
  rootGrade: number;
  subject: string;
  weakestTitle: string;
}

interface HomeScreenProps {
  studentName: string;
  streakDays: number;
  isProUser: boolean;
  subjects: SubjectMasterySummary[];
  gapAlert: GapAlertInfo | null;
  onSelectSubject: (subject: string) => void;
  onOpenMockExam: () => void;
  onOpenLeaderboard: () => void;
  onOpenUpgradeModal: () => void;
  onBridgeGap: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  studentName,
  streakDays,
  isProUser,
  subjects,
  gapAlert,
  onSelectSubject,
  onOpenMockExam,
  onOpenLeaderboard,
  onOpenUpgradeModal,
  onBridgeGap,
}) => {
  const hasProgress = subjects.some((s) => s.questionsAttempted > 0);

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
            <Text style={styles.countdownDays}>EUEE Preparation Mode</Text>
            <Text style={styles.countdownSub}>
              {hasProgress
                ? 'Keep drilling — consistency beats cramming.'
                : 'Start your first diagnostic to map your gaps.'}
            </Text>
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
            <Text style={styles.actionSub}>Official-style EUEE Simulator</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.leaderboardCard}
            onPress={onOpenLeaderboard}
            activeOpacity={0.85}
          >
            <Text style={styles.actionIcon}>🏆</Text>
            <Text style={styles.actionTitle}>Leaderboard</Text>
            <Text style={styles.actionSub}>National & Regional Rank</Text>
          </TouchableOpacity>
        </View>

        {/* Critical Weakness Alert Box — only when real gaps exist */}
        {gapAlert && (
          <View style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <Text style={styles.alertIconSmall}>⚠️</Text>
              <Text style={styles.alertTitle}>
                {gapAlert.count} Foundational Gap{gapAlert.count > 1 ? 's' : ''} Detected
              </Text>
            </View>
            <Text style={styles.alertDesc}>
              Struggling with <Text style={styles.boldText}>{gapAlert.weakestTitle}</Text>? The
              root cause traces back to{' '}
              <Text style={styles.boldText}>
                Grade {gapAlert.rootGrade} {gapAlert.rootTitle}
              </Text>
              . Bridge this gap to raise your projected score.
            </Text>
            <TouchableOpacity style={styles.bridgeBtn} onPress={onBridgeGap}>
              <Text style={styles.bridgeBtnText}>Review Concept & Drill</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Subject Mastery List */}
        <Text style={styles.sectionTitle}>Your Subject Readiness</Text>

        {hasProgress ? (
          <View style={styles.subjectList}>
            {subjects
              .filter((s) => s.questionsAttempted > 0)
              .map((sub) => (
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
                        {sub.questionsAttempted} / {sub.totalQuestions} concepts assessed
                      </Text>
                    </View>
                    <View style={[styles.pctBadge, { borderColor: sub.color }]}>
                      <Text style={[styles.pctValue, { color: sub.color }]}>
                        {sub.masteryPercentage}%
                      </Text>
                    </View>
                  </View>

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
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No diagnostics yet</Text>
            <Text style={styles.emptySub}>
              Pick a subject below to start an adaptive quiz. EthioPass will trace your
              prerequisite gaps automatically.
            </Text>
          </View>
        )}

        {/* All subjects entry point (even with no progress yet) */}
        {!hasProgress && (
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
                    <Text style={styles.subjectCardSub}>Tap to start diagnostic</Text>
                  </View>
                  <View style={[styles.pctBadge, { borderColor: sub.color }]}>
                    <Text style={[styles.pctValue, { color: sub.color }]}>NEW</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Upgrade / Telebirr Banner */}
        {!isProUser && (
          <TouchableOpacity
            style={styles.telebirrBanner}
            onPress={onOpenUpgradeModal}
            activeOpacity={0.9}
          >
            <View style={styles.telebirrInfo}>
              <Text style={styles.telebirrTitle}>EthioPass Premium 🌟</Text>
              <Text style={styles.telebirrSub}>
                Unlock full exam packs, offline downloads & detailed gap reports — 50 ETB / Month
              </Text>
            </View>
            <View style={styles.telebirrBtn}>
              <Text style={styles.telebirrBtnText}>Upgrade</Text>
            </View>
          </TouchableOpacity>
        )}

        {isProUser && (
          <View style={styles.proBadge}>
            <Text style={styles.proBadgeText}>👑 EthioPass Pro — Active</Text>
          </View>
        )}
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  emptySub: { fontSize: 13, color: '#64748B', lineHeight: 19 },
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
  proBadge: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  proBadgeText: { color: '#047857', fontWeight: '800', fontSize: 15 },
});
