/**
 * ESP module connection constants.
 * Default IP when device is connected to ESP's hotspot (soft-AP).
 */
export const ESP_DEFAULT_IP = '192.168.4.1';

export const ESP_BASE_URL = `http://${ESP_DEFAULT_IP}`;

/**
 * Endpoints matching the ESP32 Soil Moisture Sensor (handleRoot, handleAPIData).
 * - ping: GET / → HTML 200 (used to check connection).
 * - data: GET /api/data → JSON { raw, moisture, voltage, status } for live readings.
 */
export const ESP_ENDPOINTS = {
  ping: '/',
  /** All sensor data in one JSON: raw, moisture, voltage, status */
  data: '/api/data',
} as const;
