import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Basic Load Test
 * 
 * Simulates users browsing the SauceDemo homepage.
 * Validates response status and response time thresholds.
 */

export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 10 },    // Hold at 10 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],  // 95% of requests under 2s
    http_req_failed: ['rate<0.01'],     // Error rate < 1%
  },
};

export default function () {
  const res = http.get('https://www.saucedemo.com/');

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 2s': (r) => r.timings.duration < 2000,
    'page contains login': (r) => r.body.includes('login-button'),
  });

  sleep(1);
}
