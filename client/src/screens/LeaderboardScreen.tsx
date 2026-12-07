import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';

interface LeaderboardUser {
  rank: number;
  name: string;
  region: string;
  points: number;
  streak: number;
  isCurrentUser?: boolean;
}

interface LeaderboardScreenProps {
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onBack }) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('NATIONAL');

  const regions = [
    { id: 'NATIONAL', label: 'All Ethiopia 🇪🇹' },
    { id: 'ADDIS', label: 'Addis Ababa' },
    { id: 'OROMIA', label: 'Oromia' },
    { id: 'AMHARA', label: 'Amhara' },
    { id: 'SIDAMA', label: 'Sidama' },
    { id: 'TIGRAY', label: 'Tigray' },
  ];

  const leaders: LeaderboardUser[] = [
    { rank: 1, name: 'Hana Tadesse', region: 'Addis Ababa', points: 9450, streak: 28 },
    { rank: 2, name: 'Gemechu Tolosa', region: 'Oromia', points: 9120, streak: 21 },
    { rank: 3, name: 'Yared Melaku', region: 'Amhara', points: 8890, streak: 19 },
    { rank: 4, name: 'Abebe Bekele', region: 'Addis Ababa', points: 8420, streak: 7, isCurrentUser: true },
    { rank: 5, name: 'Semhar Gebre', region: 'Tigray', points: 8100, streak: 14 },
    { rank: 6, name: 'Tariku Desta', region: 'Sidama', points: 7950, streak: 11 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>National Leaderboard 🏆</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Region Filter Scroll */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.regionFilter}>
        {regions.map((reg) => (
          <TouchableOpacity
            key={reg.id}
            style={[styles.regionChip, selectedRegion === reg.id && styles.regionChipActive]}
            onPress={() => setSelectedRegion(reg.id)}
          >
            <Text style={[styles.regionText, selectedRegion === reg.id && styles.regionTextActive]}>
              {reg.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Top 3 Podium Cards */}
      <View style={styles.podiumContainer}>
        {/* 2nd Place */}
        <View style={styles.podiumCol}>
          <Text style={styles.medalIcon}>🥈</Text>
          <Text style={styles.podiumName}>{leaders[1].name.split(' ')[0]}</Text>
          <Text style={styles.podiumPts}>{leaders[1].points} pts</Text>
          <View style={[styles.podiumBlock, { height: 75, backgroundColor: '#CBD5E1' }]} />
        </View>

        {/* 1st Place */}
        <View style={styles.podiumCol}>
          <Text style={styles.medalIcon}>👑</Text>
          <Text style={[styles.podiumName, styles.podiumFirst]}>{leaders[0].name.split(' ')[0]}</Text>
          <Text style={styles.podiumPts}>{leaders[0].points} pts</Text>
          <View style={[styles.podiumBlock, { height: 100, backgroundColor: '#FDE047' }]} />
        </View>

        {/* 3rd Place */}
        <View style={styles.podiumCol}>
          <Text style={styles.medalIcon}>🥉</Text>
          <Text style={styles.podiumName}>{leaders[2].name.split(' ')[0]}</Text>
          <Text style={styles.podiumPts}>{leaders[2].points} pts</Text>
          <View style={[styles.podiumBlock, { height: 60, backgroundColor: '#FDBA74' }]} />
        </View>
      </View>

      {/* List of Remaining Leaders */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {leaders.map((user) => (
          <View
            key={user.rank}
            style={[styles.userRow, user.isCurrentUser && styles.userRowCurrent]}
          >
            <Text style={styles.rankNum}>#{user.rank}</Text>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {user.name} {user.isCurrentUser && ' (You)'}
              </Text>
              <Text style={styles.userRegion}>{user.region} • 🔥 {user.streak} day streak</Text>
            </View>
            <Text style={styles.pointsText}>{user.points} pts</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  backBtn: { padding: 4 },
  backText: { color: '#64748B', fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  regionFilter: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  regionChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  regionChipActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  regionText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  regionTextActive: { color: '#FFFFFF' },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#EEF2FF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E7FF',
  },
  podiumCol: { alignItems: 'center', flex: 1 },
  medalIcon: { fontSize: 24, marginBottom: 4 },
  podiumName: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  podiumFirst: { color: '#4F46E5' },
  podiumPts: { fontSize: 11, color: '#64748B', marginBottom: 6 },
  podiumBlock: { width: '80%', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  listContent: { padding: 16, gap: 10 },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  userRowCurrent: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  rankNum: { fontSize: 15, fontWeight: '800', color: '#64748B', width: 35 },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  userRegion: { fontSize: 12, color: '#64748B', marginTop: 2 },
  pointsText: { fontSize: 15, fontWeight: '800', color: '#4F46E5' },
});
