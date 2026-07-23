import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Spike Test
 * 
 * Simulates a sudden burst of traffic (flash sale, marketing campaign).
 * Tests how the system handles rapid load increase and recovery.
 */

export const options = {
  stages: [
    { duration: '10s', target: 5 },     // Normal traffic
    { duration: '10s', target: 200 },   // Sudden spike!
    { duration: '30s', target: 200 },   // Hold spike
    { duration: '10s', target: 5 },     // Recovery
    { duration: '30s', target: 5 },     // Verify recovery
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000'],   // More lenient during spike
    http_req_failed: ['rate<0.10'],      // Up to 10% error acceptable during spike
  },
};

export default function () {
  const res = http.get('https://www.saucedemo.com/');

  check(res, {
    'status is 200': (r) => r.status === 200,
    'not server error': (r) => r.status < 500,
  });

  sleep(0.5);
}
