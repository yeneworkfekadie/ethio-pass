import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { API_BASE } from '../config';
import { LocalStorageManager } from '../storage/storage';
import { TelegramMiniApp } from '../telegram/tmaAdapter';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

type CheckoutState = 'IDLE' | 'INITIALIZING' | 'WAITING' | 'VERIFYING' | 'SUCCESS' | 'ERROR';

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 120000;

export const PaymentModal: React.FC<PaymentModalProps> = ({
  visible,
  onClose,
  onPaymentSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [checkoutState, setCheckoutState] = useState<CheckoutState>('IDLE');
  const [errorMsg, setErrorMsg] = useState('');
  const [isMock, setIsMock] = useState(false);
  const txRefRef = useRef<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollStartRef = useRef<number>(0);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

  const verifyPayment = async (txRef: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/api/payment/chapa/verify/${txRef}`);
      const data = await res.json();
      return !!data?.isPro;
    } catch {
      return false;
    }
  };

  const startPolling = (txRef: string) => {
    stopPolling();
    pollStartRef.current = Date.now();
    pollRef.current = setInterval(async () => {
      if (Date.now() - pollStartRef.current > POLL_TIMEOUT_MS) {
        stopPolling();
        setCheckoutState('WAITING'); // stop auto-checking; user can retry manually
        return;
      }
      setCheckoutState('VERIFYING');
      const ok = await verifyPayment(txRef);
      if (ok) {
        stopPolling();
        setCheckoutState('SUCCESS');
        LocalStorageManager.flushTelemetry();
        setTimeout(() => {
          onPaymentSuccess();
          onClose();
        }, 800);
      }
    }, POLL_INTERVAL_MS);
  };

  const handleCheckout = async () => {
    setErrorMsg('');
    setCheckoutState('INITIALIZING');

    const profile = TelegramMiniApp.getStudentProfile();
    const studentId = profile.id !== 'LOCAL_DEV' ? profile.id : LocalStorageManager.loadState().studentId;

    try {
      const res = await fetch(`${API_BASE}/api/payment/chapa/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          planType: selectedPlan,
          firstName: profile.firstName || 'Student',
          phoneNumber: '0911000000',
        }),
      });
      const data = await res.json();

      if (!res.ok || data?.status !== 'success') {
        throw new Error(data?.error || data?.message || 'Payment initialization failed');
      }

      const txRef: string = data.data?.tx_ref;
      const checkoutUrl: string = data.data?.checkout_url;
      txRefRef.current = txRef;
      setIsMock(!!data.data?.is_mock);

      // Open hosted Chapa checkout (Telebirr / CBE Birr / cards all supported)
      if (checkoutUrl) {
        await Linking.openURL(checkoutUrl).catch(() => {
          // If the browser can't open, still allow manual verification below
        });
      }

      setCheckoutState('WAITING');
      if (txRef) startPolling(txRef);
    } catch (e: any) {
      setCheckoutState('ERROR');
      setErrorMsg(e?.message || 'Could not reach payment server. Check your connection.');
    }
  };

  const handleDemoComplete = async () => {
    const txRef = txRefRef.current;
    if (!txRef) return;
    setCheckoutState('VERIFYING');
    try {
      await fetch(`${API_BASE}/api/payment/demo/complete/${txRef}`, { method: 'POST' });
      const ok = await verifyPayment(txRef);
      if (ok) {
        setCheckoutState('SUCCESS');
        setTimeout(() => {
          onPaymentSuccess();
          onClose();
        }, 800);
      } else {
        setCheckoutState('ERROR');
        setErrorMsg('Demo completion failed — is the backend running?');
      }
    } catch {
      setCheckoutState('ERROR');
      setErrorMsg('Could not reach payment server.');
    }
  };

  const handleManualCheck = async () => {
    const txRef = txRefRef.current;
    if (!txRef) return;
    setCheckoutState('VERIFYING');
    const ok = await verifyPayment(txRef);
    if (ok) {
      setCheckoutState('SUCCESS');
      setTimeout(() => {
        onPaymentSuccess();
        onClose();
      }, 800);
    } else {
      setCheckoutState('WAITING');
    }
  };

  const resetAndClose = () => {
    stopPolling();
    setCheckoutState('IDLE');
    setErrorMsg('');
    onClose();
  };

  const isBusy =
    checkoutState === 'INITIALIZING' ||
    checkoutState === 'VERIFYING' ||
    checkoutState === 'SUCCESS';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={resetAndClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.dragBar} />

          <Text style={styles.title}>Unlock EthioPass Pro 🇪🇹</Text>
          <Text style={styles.subTitle}>
            Full access to 10+ years of solved national exams, offline packs & KaTeX explanations.
          </Text>

          {/* Pricing Options */}
          <View style={styles.plansContainer}>
            <TouchableOpacity
              style={[styles.planCard, selectedPlan === 'MONTHLY' && styles.planCardActive]}
              onPress={() => setSelectedPlan('MONTHLY')}
              activeOpacity={0.8}
              disabled={isBusy}
            >
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>Monthly Pass</Text>
                <Text style={styles.planPrice}>50 ETB</Text>
              </View>
              <Text style={styles.planDesc}>Billed monthly via Telebirr or CBE Birr</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.planCard, selectedPlan === 'YEARLY' && styles.planCardActive]}
              onPress={() => setSelectedPlan('YEARLY')}
              activeOpacity={0.8}
              disabled={isBusy}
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

          {/* Status area */}
          {checkoutState === 'WAITING' && (
            <Text style={styles.statusText}>
              Complete the payment in your browser — this app will verify automatically…
            </Text>
          )}
          {checkoutState === 'VERIFYING' && (
            <Text style={styles.statusText}>Verifying payment with Chapa…</Text>
          )}
          {checkoutState === 'SUCCESS' && (
            <Text style={styles.statusSuccess}>✓ Payment confirmed! Activating Pro…</Text>
          )}
          {checkoutState === 'ERROR' && errorMsg ? (
            <Text style={styles.statusError}>{errorMsg}</Text>
          ) : null}

          {/* Action Buttons */}
          {checkoutState !== 'SUCCESS' && (
            <>
              <TouchableOpacity
                style={[styles.payBtn, isBusy && styles.payBtnDisabled]}
                onPress={handleCheckout}
                disabled={isBusy}
              >
                {checkoutState === 'INITIALIZING' ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.payBtnText}>
                    {checkoutState === 'WAITING' || checkoutState === 'VERIFYING'
                      ? 'Re-open Checkout'
                      : `Pay ${selectedPlan === 'MONTHLY' ? '50' : '250'} ETB with Telebirr`}
                  </Text>
                )}
              </TouchableOpacity>

              {checkoutState === 'WAITING' && (
                <TouchableOpacity style={styles.secondaryBtn} onPress={handleManualCheck}>
                  <Text style={styles.secondaryBtnText}>I've completed payment — check now</Text>
                </TouchableOpacity>
              )}

              {isMock && checkoutState === 'WAITING' && (
                <TouchableOpacity style={styles.demoBtn} onPress={handleDemoComplete}>
                  <Text style={styles.demoBtnText}>Dev: Simulate successful payment</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          <TouchableOpacity style={styles.cancelBtn} onPress={resetAndClose}>
            <Text style={styles.cancelBtnText}>
              {checkoutState === 'SUCCESS' ? 'Done' : 'Maybe Later'}
            </Text>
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
    maxHeight: '90%',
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
  methodsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 16 },
  methodBadge: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  methodText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  statusText: { fontSize: 13, color: '#4F46E5', textAlign: 'center', marginBottom: 12, fontWeight: '600' },
  statusSuccess: { fontSize: 14, color: '#10B981', textAlign: 'center', marginBottom: 12, fontWeight: '700' },
  statusError: { fontSize: 13, color: '#EF4444', textAlign: 'center', marginBottom: 12, fontWeight: '600' },
  payBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  payBtnDisabled: { opacity: 0.7 },
  payBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: '#4F46E5',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryBtnText: { color: '#4F46E5', fontWeight: '700', fontSize: 14 },
  demoBtn: {
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#FFFBEB',
  },
  demoBtnText: { color: '#B45309', fontWeight: '700', fontSize: 12 },
  cancelBtn: { alignItems: 'center', marginTop: 14, paddingVertical: 6 },
  cancelBtnText: { color: '#94A3B8', fontWeight: '600', fontSize: 14 },
});
