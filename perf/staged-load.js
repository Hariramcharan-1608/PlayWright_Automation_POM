import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Staged Load Test (Stress Test)
 * 
 * Gradually increases load to find the breaking point.
 * Simulates realistic traffic patterns with ramp-up and cool-down phases.
 */

export const options = {
  stages: [
    { duration: '1m', target: 20 },    // Ramp up to 20 users
    { duration: '2m', target: 20 },    // Sustain at 20
    { duration: '1m', target: 50 },    // Spike to 50 users
    { duration: '2m', target: 50 },    // Sustain at 50
    { duration: '1m', target: 100 },   // Push to 100 users
    { duration: '2m', target: 100 },   // Sustain at 100
    { duration: '2m', target: 0 },     // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000', 'p(99)<5000'],
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  // Simulate a user browsing multiple pages
  const pages = [
    'https://www.saucedemo.com/',
    'https://www.saucedemo.com/inventory.html',
    'https://www.saucedemo.com/cart.html',
  ];

  for (const url of pages) {
    const res = http.get(url);

    check(res, {
      'status is 200 or 302': (r) => r.status === 200 || r.status === 302,
      'response time < 3s': (r) => r.timings.duration < 3000,
    });

    sleep(Math.random() * 2 + 1); // Random 1-3s think time
  }
}
