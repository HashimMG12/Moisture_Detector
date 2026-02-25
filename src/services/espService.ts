/**
 * Service to connect to ESP module and fetch moisture data.
 * Device must be connected to ESP's WiFi hotspot first.
 */

import { ESP_BASE_URL, ESP_ENDPOINTS } from '../constants';

const PING_TIMEOUT_MS = 5000;
const MOISTURE_TIMEOUT_MS = 5000;

/**
 * Check if the ESP at 192.168.4.1 is reachable (user is on ESP hotspot).
 */
export async function checkConnection(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
    const res = await fetch(`${ESP_BASE_URL}${ESP_ENDPOINTS.ping}`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export interface MoistureReading {
  /** Raw ADC value from the sensor (e.g. 0–4095) */
  adcRaw?: number;
  /** Sensor voltage in volts (e.g. 1.23) */
  voltage?: number;
  /** Moisture level in percentage (0–100) */
  moisturePercent?: number;
  /** Status text (e.g. "Dry", "Wet", "OK") */
  status?: string;
}

/**
 * Fetch current moisture data from ESP.
 * Update the response parsing when ESP coder provides the exact JSON shape.
 * Supports:
 * - JSON: { moisture, adc, voltage, status, ... }
 * - Plain text: a single number representing moisture percentage
 */
export async function fetchMoisture(): Promise<MoistureReading | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), MOISTURE_TIMEOUT_MS);
    const res = await fetch(`${ESP_BASE_URL}${ESP_ENDPOINTS.data}`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';

    let adcRaw: number | undefined;
    let voltage: number | undefined;
    let moisturePercent: number | undefined;
    let status: string | undefined;

    if (contentType.includes('application/json')) {
      const data = await res.json();

      // Try common field names for each value.
      adcRaw =
        typeof data.adc === 'number'
          ? data.adc
          : typeof data.raw === 'number'
            ? data.raw
            : undefined;

      voltage = typeof data.voltage === 'number' ? data.voltage : undefined;

      moisturePercent =
        typeof data.moisture === 'number'
          ? data.moisture
          : typeof data.moisturePercent === 'number'
            ? data.moisturePercent
            : typeof data.value === 'number'
              ? data.value
              : typeof data.reading === 'number'
                ? data.reading
                : undefined;

      status =
        typeof data.status === 'string'
          ? data.status
          : typeof data.state === 'string'
            ? data.state
            : undefined;
    } else {
      // Plain text body: treat as moisture percentage.
      const text = await res.text();
      const num = parseFloat(text.trim());
      if (!Number.isNaN(num)) {
        moisturePercent = num;
      }
    }

    if (
      adcRaw === undefined &&
      voltage === undefined &&
      moisturePercent === undefined &&
      status === undefined
    ) {
      return null;
    }

    return { adcRaw, voltage, moisturePercent, status };
  } catch {
    return null;
  }
}
