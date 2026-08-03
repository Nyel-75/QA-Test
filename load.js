import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    load_test: {
      executor: 'shared-iterations',

      vus: 15,           // 15 concurrent users
      iterations: 150,   // Total of 150 requests
      maxDuration: '10m',
    },
  },

  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

const BASE_URL = 'http://172.20.0.121:8001';

const TOKEN = 'cc9ec027-b250-4fc9-84b8-f7427d7eb581';

const params = {
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    Accept: 'application/json',
  },
};

const endpoints = [
  '/health',
  '/api/health',
  '/api/template-manager/clients',
  '/api/template-manager/dl-types?doc_type=dl',
  '/api/template-manager/existing-names',
  '/api/template-manager/ftp-templates',
  '/api/folders',
  '/api/printers',
  '/api/jobs',
  '/api/system_check',
];

export default function () {

  const endpoint =
    endpoints[Math.floor(Math.random() * endpoints.length)];

  const res = http.get(`${BASE_URL}${endpoint}`, params);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response < 2 sec': (r) => r.timings.duration < 2000,
    'body not empty': (r) => r.body && r.body.length > 0,
  });

  console.log(
    `${__VU}-${__ITER} | ${endpoint} | ${res.status} | ${res.timings.duration.toFixed(
      2
    )} ms`
  );

  sleep(1);
}