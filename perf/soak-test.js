import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Soak Test (Endurance Test)
 * 
 * Runs steady load over an extended period to detect:
 * - Memory leaks
 * - Resource exhaustion
 * - Gradual performance degradation
 */

export const options = {
  stages: [
    { duration: '2m', target: 30 },     // Ramp up
    { duration: '10m', target: 30 },    // Sustain for 10 minutes
    { duration: '2m', target: 0 },      // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
    // Track iteration duration to detect degradation over time
    iteration_duration: ['p(95)<10000'],
  },
};

export default function () {
  const pages = [
    'https://www.saucedemo.com/',
    'https://www.saucedemo.com/inventory.html',
  ];

  for (const url of pages) {
    const res = http.get(url);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 2s': (r) => r.timings.duration < 2000,
      'body is not empty': (r) => r.body.length > 0,
    });

    sleep(2);
  }
}
