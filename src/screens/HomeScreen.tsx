/**
 * Home Screen - MoistureDetector
 * Connect to ESP hotspot (192.168.4.1) and show moisture reading.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { checkConnection, fetchMoisture } from '../services/espService';
import { rw, rh } from '../utils';

const MOISTURE_POLL_INTERVAL_MS = 2000;

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

export function HomeScreen(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [moisture, setMoisture] = useState<number | null>(null);

  const handleConnect = useCallback(async () => {
    setStatus('connecting');
    setErrorMessage(null);
    setMoisture(null);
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
    setMoisture(null);
  }, []);

  // Poll moisture when connected
  useEffect(() => {
    if (status !== 'connected') return;
    const poll = async () => {
      const reading = await fetchMoisture();
      if (reading !== null) setMoisture(reading.value);
    };
    poll();
    const id = setInterval(poll, MOISTURE_POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [status]);

  return (
    <SafeAreaView
      style={[styles.container, isDarkMode && styles.containerDark]}
      edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.content}>
        <Text style={[styles.title, isDarkMode && styles.textDark]}>
          Moisture Detector
        </Text>
        <Text style={[styles.subtitle, isDarkMode && styles.textMutedDark]}>
          Connect to the ESP's WiFi hotspot, then tap Connect below.
        </Text>

        {status === 'idle' && (
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleConnect}
            activeOpacity={0.8}>
            <Text style={styles.buttonText}>Connect to ESP</Text>
          </TouchableOpacity>
        )}

        {status === 'connecting' && (
          <View style={styles.statusRow}>
            <ActivityIndicator size="small" color={isDarkMode ? '#fff' : '#333'} />
            <Text style={[styles.statusText, isDarkMode && styles.textDark]}>
              Scanning 192.168.4.1…
            </Text>
          </View>
        )}

        {status === 'error' && (
          <>
            <Text style={[styles.errorText, isDarkMode && styles.textMutedDark]}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={handleConnect}
              activeOpacity={0.8}>
              <Text style={styles.buttonText}>Retry</Text>
            </TouchableOpacity>
          </>
        )}

        {status === 'connected' && (
          <>
            <View style={[styles.connectedBadge, isDarkMode && styles.connectedBadgeDark]}>
              <Text style={[styles.connectedText, isDarkMode && styles.connectedTextDark]}>
                Connected to ESP
              </Text>
            </View>
            <View style={[styles.moistureCard, isDarkMode && styles.moistureCardDark]}>
              <Text style={[styles.moistureLabel, isDarkMode && styles.textMutedDark]}>
                Moisture
              </Text>
              <Text style={[styles.moistureValue, isDarkMode && styles.textDark]}>
                {moisture !== null ? `${moisture}%` : '—'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={handleDisconnect}
              activeOpacity={0.8}>
              <Text style={[styles.buttonTextSecondary, isDarkMode && styles.textDark]}>
                Disconnect
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: rw(24),
    paddingVertical: rh(24),
  },
  title: {
    fontSize: rh(28),
    fontWeight: '700',
    color: '#111',
    marginBottom: rh(8),
    textAlign: 'center',
  },
  textDark: {
    color: '#f5f5f5',
  },
  subtitle: {
    fontSize: rh(16),
    color: '#666',
    textAlign: 'center',
    marginBottom: rh(32),
  },
  textMutedDark: {
    color: '#999',
  },
  button: {
    paddingHorizontal: rw(32),
    paddingVertical: rh(14),
    borderRadius: 8,
    minWidth: rw(200),
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#2563eb',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#666',
    marginTop: rh(16),
  },
  buttonText: {
    color: '#fff',
    fontSize: rh(16),
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#f5f5f5',
    fontSize: rh(16),
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusText: {
    fontSize: rh(16),
    color: '#333',
  },
  errorText: {
    fontSize: rh(14),
    color: '#666',
    textAlign: 'center',
    marginBottom: rh(16),
    paddingHorizontal: rw(16),
  },
  connectedBadge: {
    paddingHorizontal: rw(16),
    paddingVertical: rh(8),
    borderRadius: 8,
    backgroundColor: '#dcfce7',
    marginBottom: rh(24),
  },
  connectedBadgeDark: {
    backgroundColor: '#166534',
  },
  connectedText: {
    fontSize: rh(14),
    fontWeight: '600',
    color: '#166534',
  },
  connectedTextDark: {
    color: '#fff',
  },
  moistureCard: {
    width: '100%',
    maxWidth: rw(280),
    paddingVertical: rh(32),
    paddingHorizontal: rw(24),
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  moistureCardDark: {
    backgroundColor: '#262626',
  },
  moistureLabel: {
    fontSize: rh(14),
    color: '#666',
    marginBottom: rh(8),
  },
  moistureValue: {
    fontSize: rh(40),
    fontWeight: '700',
    color: '#111',
  },
});
