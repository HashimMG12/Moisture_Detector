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
  value: number;
  unit?: string;
  raw?: number;
}

/**
 * Fetch current moisture value from ESP.
 * Update the response parsing when ESP coder provides the exact JSON shape.
 * Supports JSON (e.g. { moisture: 42 }) or plain text number.
 */
export async function fetchMoisture(): Promise<MoistureReading | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), MOISTURE_TIMEOUT_MS);
    const res = await fetch(`${ESP_BASE_URL}${ESP_ENDPOINTS.moisture}`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    let value: number | null = null;
    let unit: string | undefined = '%';
    let raw: number | undefined;

    if (contentType.includes('application/json')) {
      const data = await res.json();
      value =
        typeof data.moisture === 'number'
          ? data.moisture
          : typeof data.value === 'number'
            ? data.value
            : typeof data.reading === 'number'
              ? data.reading
              : null;
      unit = data.unit ?? '%';
      raw = typeof data.raw === 'number' ? data.raw : undefined;
    } else {
      const text = await res.text();
      const num = parseFloat(text.trim());
      if (!Number.isNaN(num)) value = num;
    }
    if (value === null) return null;
    return { value, unit, raw };
  } catch {
    return null;
  }
}
