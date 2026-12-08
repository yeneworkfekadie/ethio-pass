import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export interface ConceptMasteryItem {
  conceptId: string;
  name: string;
  grade: number;
  masteryScore: number; // 0.0 to 1.0
  status: 'MASTERED' | 'DEVELOPING' | 'CRITICAL_GAP';
}

interface DiagnosticReportProps {
  subject: string;
  masteryList: ConceptMasteryItem[];
  onStartRemedialDrill: (conceptId: string) => void;
}

export const DiagnosticReport: React.FC<DiagnosticReportProps> = ({
  subject,
  masteryList,
  onStartRemedialDrill,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.headerTitle}>{subject} Diagnostic Report</Text>
      <Text style={styles.subTitle}>
        Identified conceptual gaps based on past exam attempts
      </Text>

      {masteryList.length === 0 ? (
        <Text style={styles.emptyText}>
          No mastery data for {subject} yet. Complete a quiz to generate your gap analysis.
        </Text>
      ) : (
      <View style={styles.list}>
        {masteryList.map((item) => {
          const percentage = Math.round(item.masteryScore * 100);
          const isGap = item.masteryScore < 0.6;

          return (
            <View key={item.conceptId} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.conceptName}>{item.name}</Text>
                <Text style={styles.gradeBadge}>Grade {item.grade} Prerequisite</Text>
              </View>

              <View style={styles.actionCol}>
                <Text style={[styles.pctText, isGap ? styles.pctGap : styles.pctPass]}>
                  {percentage}%
                </Text>
                {isGap && (
                  <TouchableOpacity
                    style={styles.drillBtn}
                    onPress={() => onStartRemedialDrill(item.conceptId)}
                  >
                    <Text style={styles.drillBtnText}>Bridge Gap</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16, margin: 16 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  subTitle: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 20 },
  list: { gap: 16 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemInfo: { flex: 1 },
  conceptName: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  gradeBadge: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  actionCol: { alignItems: 'flex-end', gap: 6 },
  pctText: { fontSize: 16, fontWeight: '700' },
  pctGap: { color: '#EF4444' },
  pctPass: { color: '#10B981' },
  drillBtn: {
    backgroundColor: '#EEF2FF',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  drillBtnText: { color: '#4F46E5', fontSize: 12, fontWeight: '700' },
  emptyText: { fontSize: 14, color: '#64748B', lineHeight: 20, paddingVertical: 12 },
});
