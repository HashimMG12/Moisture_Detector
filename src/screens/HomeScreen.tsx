/**
 * Home Screen - MoistureDetector
 * Connect to ESP hotspot (192.168.4.1) and show moisture reading.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  checkConnection,
  fetchMoisture,
  MoistureReading,
} from '../services/espService';
import { rw, rh } from '../utils';

const MOISTURE_POLL_INTERVAL_MS = 2000;

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

const COLORS = {
  background: '#FFFFFF',
  surface: '#F8FAFC',
  card: '#FFFFFF',
  primary: '#0D9488',
  success: '#059669',
  successBg: '#D1FAE5',
  text: '#1E293B',
  textMuted: '#64748B',
  border: '#E2E8F0',
  shadow: '#0F172A',
};

export function HomeScreen(): React.JSX.Element {
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reading, setReading] = useState<MoistureReading | null>(null);

  const handleConnect = useCallback(async () => {
    setStatus('connecting');
    setErrorMessage(null);
    setReading(null);
    const ok = await checkConnection();
    if (ok) {
      setStatus('connected');
    } else {
      setStatus('error');
      setErrorMessage(
        "Could not reach ESP. Connect your phone to the ESP's WiFi hotspot first, then try again.",
      );
    }
  }, []);

  const handleDisconnect = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
    setReading(null);
  }, []);

  // Poll moisture when connected
  useEffect(() => {
    if (status !== 'connected') return;
    const poll = async () => {
      const reading = await fetchMoisture();
      if (reading !== null) setReading(reading);
    };
    poll();
    const id = setInterval(poll, MOISTURE_POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [status]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoEmoji}>💧</Text>
          </View>
          <Text style={styles.title}>Moisture Detector</Text>
          <Text style={styles.subtitle}>
            Connect to the ESP's WiFi hotspot, then tap Connect to start.
          </Text>
        </View>

        {status === 'idle' && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleConnect}
            activeOpacity={0.85}>
            <Text style={styles.primaryButtonText}>Connect to ESP</Text>
          </TouchableOpacity>
        )}

        {status === 'connecting' && (
          <View style={styles.statusCard}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.statusText}>Scanning 192.168.4.1…</Text>
          </View>
        )}

        {status === 'error' && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleConnect}
              activeOpacity={0.85}>
              <Text style={styles.primaryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {status === 'connected' && (
          <View style={styles.connectedSection}>
            <View style={styles.connectedBadge}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>Connected to ESP</Text>
            </View>

            <View style={styles.readingsCard}>
              <Text style={styles.readingsCardTitle}>Live sensor readings</Text>
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Raw ADC</Text>
                <Text style={styles.readingValue}>
                  {reading?.adcRaw != null ? reading.adcRaw : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Voltage</Text>
                <Text style={styles.readingValue}>
                  {reading?.voltage != null
                    ? `${reading.voltage.toFixed(2)} V`
                    : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Moisture</Text>
                <Text style={[styles.readingValue, styles.moistureHighlight]}>
                  {reading?.moisturePercent != null
                    ? `${Math.round(reading.moisturePercent)}%`
                    : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Status</Text>
                <Text style={styles.readingValueStatus} numberOfLines={2}>
                  {reading?.status ?? '—'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleDisconnect}
              activeOpacity={0.85}>
              <Text style={styles.secondaryButtonText}>Disconnect</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: rw(24),
    paddingTop: rh(20),
    paddingBottom: rh(40),
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: rh(36),
  },
  logoBadge: {
    width: rw(64),
    height: rw(64),
    borderRadius: rw(32),
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: rh(16),
  },
  logoEmoji: {
    fontSize: rh(32),
  },
  title: {
    fontSize: rh(26),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: rh(8),
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: rh(15),
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: rh(22),
    paddingHorizontal: rw(8),
  },
  primaryButton: {
    width: '100%',
    maxWidth: rw(280),
    paddingVertical: rh(16),
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: rh(16),
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: rh(20),
    paddingHorizontal: rw(24),
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    width: '100%',
    maxWidth: rw(280),
  },
  statusText: {
    fontSize: rh(15),
    color: COLORS.text,
    fontWeight: '500',
  },
  errorCard: {
    width: '100%',
    maxWidth: rw(280),
    alignItems: 'center',
  },
  errorText: {
    fontSize: rh(14),
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: rh(22),
    marginBottom: rh(20),
    paddingHorizontal: rw(8),
  },
  connectedSection: {
    width: '100%',
    maxWidth: rw(320),
    alignItems: 'center',
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: rh(10),
    paddingHorizontal: rh(16),
    backgroundColor: COLORS.successBg,
    borderRadius: 20,
    marginBottom: rh(24),
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  connectedText: {
    fontSize: rh(14),
    fontWeight: '600',
    color: COLORS.success,
  },
  readingsCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingVertical: rh(20),
    paddingHorizontal: rw(20),
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  readingsCardTitle: {
    fontSize: rh(15),
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: rh(16),
    paddingHorizontal: rw(4),
  },
  readingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: rh(12),
    paddingHorizontal: rw(4),
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: rw(4),
    marginRight: rw(4),
  },
  readingLabel: {
    fontSize: rh(14),
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  readingValue: {
    fontSize: rh(15),
    fontWeight: '600',
    color: COLORS.text,
  },
  moistureHighlight: {
    color: COLORS.primary,
    fontSize: rh(16),
  },
  readingValueStatus: {
    fontSize: rh(13),
    fontWeight: '500',
    color: COLORS.text,
    maxWidth: '60%',
    textAlign: 'right',
  },
  secondaryButton: {
    width: '100%',
    maxWidth: rw(280),
    paddingVertical: rh(14),
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: rh(24),
  },
  secondaryButtonText: {
    color: COLORS.textMuted,
    fontSize: rh(15),
    fontWeight: '600',
  },
});
