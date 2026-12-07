import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  visible,
  onClose,
  onPaymentSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    // Simulate Chapa / Telebirr direct checkout initialization
    setTimeout(() => {
      setIsLoading(false);
      onPaymentSuccess();
      onClose();
    }, 1800);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.dragBar} />
          
          <Text style={styles.title}>Unlock EthioPass Pro 🇪🇹</Text>
          <Text style={styles.subTitle}>
            Full access to 10+ years of solved national exams, offline packs & KaTeX explanations.
          </Text>

          {/* Pricing Options */}
          <View style={styles.plansContainer}>
            {/* Monthly */}
            <TouchableOpacity
              style={[styles.planCard, selectedPlan === 'MONTHLY' && styles.planCardActive]}
              onPress={() => setSelectedPlan('MONTHLY')}
              activeOpacity={0.8}
            >
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>Monthly Pass</Text>
                <Text style={styles.planPrice}>50 ETB</Text>
              </View>
              <Text style={styles.planDesc}>Billed monthly via Telebirr or CBE Birr</Text>
            </TouchableOpacity>

            {/* Yearly / Full Season */}
            <TouchableOpacity
              style={[styles.planCard, selectedPlan === 'YEARLY' && styles.planCardActive]}
              onPress={() => setSelectedPlan('YEARLY')}
              activeOpacity={0.8}
            >
              <View style={styles.badgeSavings}>
                <Text style={styles.badgeSavingsText}>BEST VALUE - SAVE 58%</Text>
              </View>
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>Full Exam Season</Text>
                <Text style={styles.planPrice}>250 ETB</Text>
              </View>
              <Text style={styles.planDesc}>Unlimited access until Entrance Exam Day</Text>
            </TouchableOpacity>
          </View>

          {/* Payment Methods */}
          <View style={styles.methodsRow}>
            <View style={styles.methodBadge}>
              <Text style={styles.methodText}>📱 Telebirr</Text>
            </View>
            <View style={styles.methodBadge}>
              <Text style={styles.methodText}>🏦 CBE Birr</Text>
            </View>
            <View style={styles.methodBadge}>
              <Text style={styles.methodText}>💳 Chapa</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            style={styles.payBtn}
            onPress={handleCheckout}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.payBtnText}>
                Pay {selectedPlan === 'MONTHLY' ? '50 ETB' : '250 ETB'} with Telebirr
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  dragBar: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  subTitle: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, marginBottom: 20 },
  plansContainer: { gap: 12, marginBottom: 20 },
  planCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  planCardActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  badgeSavings: {
    alignSelf: 'flex-start',
    backgroundColor: '#10B981',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 6,
  },
  badgeSavingsText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  planPrice: { fontSize: 18, fontWeight: '800', color: '#4F46E5' },
  planDesc: { fontSize: 12, color: '#64748B', marginTop: 4 },
  methodsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 24 },
  methodBadge: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  methodText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  payBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  payBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  cancelBtn: { alignItems: 'center', marginTop: 14, paddingVertical: 6 },
  cancelBtnText: { color: '#94A3B8', fontWeight: '600', fontSize: 14 },
});
