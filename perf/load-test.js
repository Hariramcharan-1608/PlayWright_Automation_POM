import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

/**
 * K6 Load Test - REST API Performance Testing
 * 
 * Target: JSONPlaceholder API (public)
 * 
 * Run: k6 run perf/load-test.js
 * Run with report: k6 run --out json=perf/reports/results.json perf/load-test.js
 */

// Custom metrics
const errorRate = new Rate('errors');
const apiDuration = new Trend('api_duration', true);

// Load test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users over 30s
    { duration: '1m', target: 10 },    // Stay at 10 users for 1 minute
    { duration: '30s', target: 30 },   // Ramp up to 30 users
    { duration: '1m', target: 30 },    // Stay at 30 users for 1 minute
    { duration: '30s', target: 0 },    // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],    // 95% of requests under 2s
    http_req_failed: ['rate<0.05'],       // Less than 5% failure rate
    errors: ['rate<0.1'],                 // Custom error rate under 10%
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  // GET - Fetch all posts
  const postsRes = http.get(`${BASE_URL}/posts`);
  check(postsRes, {
    'GET /posts status is 200': (r) => r.status === 200,
    'GET /posts response has posts': (r) => JSON.parse(r.body).length > 0,
  }) || errorRate.add(1);
  apiDuration.add(postsRes.timings.duration);

  sleep(1);

  // GET - Fetch single post
  const postId = Math.floor(Math.random() * 100) + 1;
  const postRes = http.get(`${BASE_URL}/posts/${postId}`);
  check(postRes, {
    'GET /posts/:id status is 200': (r) => r.status === 200,
    'GET /posts/:id has correct id': (r) => JSON.parse(r.body).id === postId,
  }) || errorRate.add(1);
  apiDuration.add(postRes.timings.duration);

  sleep(1);

  // POST - Create a post
  const payload = JSON.stringify({
    title: `Load Test Post ${Date.now()}`,
    body: 'Performance testing with k6',
    userId: 1,
  });

  const createRes = http.post(`${BASE_URL}/posts`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  check(createRes, {
    'POST /posts status is 201': (r) => r.status === 201,
    'POST /posts returns created post': (r) => JSON.parse(r.body).id !== undefined,
  }) || errorRate.add(1);
  apiDuration.add(createRes.timings.duration);

  sleep(1);

  // GET - Fetch comments for a post
  const commentsRes = http.get(`${BASE_URL}/posts/${postId}/comments`);
  check(commentsRes, {
    'GET /comments status is 200': (r) => r.status === 200,
    'GET /comments returns array': (r) => Array.isArray(JSON.parse(r.body)),
  }) || errorRate.add(1);
  apiDuration.add(commentsRes.timings.duration);

  sleep(1);
}
