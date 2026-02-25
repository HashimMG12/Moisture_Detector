/**
 * ESP module connection constants.
 * Default IP when device is connected to ESP's hotspot (soft-AP).
 */
export const ESP_DEFAULT_IP = '192.168.4.1';

export const ESP_BASE_URL = `http://${ESP_DEFAULT_IP}`;

/**
 * Endpoints the ESP will expose.
 * Update these in esp.ts when the ESP coder provides the actual API.
 *
 * App expects:
 * - ping: GET returns 200 (any body) so we know 192.168.4.1 is reachable.
 * - moisture: GET returns current reading. Supported formats:
 *   - JSON: { "moisture": number } or { "value": number } or { "reading": number }
 *   - Plain text: a single number (e.g. "42")
 */
export const ESP_ENDPOINTS = {
  ping: '/',
  moisture: '/moisture',
} as const;
