import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 1,
  iterations: 1,

  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

const BASE_URL = 'http://172.20.0.121:8001';

const TOKEN = 'cc9ec027-b250-4fc9-84b8-f7427d7eb581';

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/json',
};

const endpoints = [
  // Health
  { name: 'Health', method: 'GET', url: '/health' },
  { name: 'API Health', method: 'GET', url: '/api/health' },

  // Template Manager
  { name: 'Template Clients', method: 'GET', url: '/api/template-manager/clients' },
  {
    name: 'Template DL Types',
    method: 'GET',
    url: '/api/template-manager/dl-types?doc_type=dl',
  },
  {
    name: 'Template Existing Names',
    method: 'GET',
    url: '/api/template-manager/existing-names',
  },
  {
    name: 'Template FTP Templates',
    method: 'GET',
    url: '/api/template-manager/ftp-templates',
  },

  // General APIs
  { name: 'Folders', method: 'GET', url: '/api/folders' },
  { name: 'Printers', method: 'GET', url: '/api/printers' },
  { name: 'Recent Jobs', method: 'GET', url: '/api/jobs' },
  { name: 'System Check', method: 'GET', url: '/api/system_check' },
];

export default function () {

  console.log('==========================================');
  console.log('Document Generator Smoke Test');
  console.log('==========================================');

  endpoints.forEach((endpoint) => {

    const res = http.request(
      endpoint.method,
      `${BASE_URL}${endpoint.url}`,
      null,
      { headers }
    );

    const passed = check(res, {
      [`${endpoint.name} - Status 200`]: (r) => r.status === 200,
      [`${endpoint.name} - Response <2s`]: (r) => r.timings.duration < 2000,
      [`${endpoint.name} - Body not empty`]: (r) =>
        r.body !== null && r.body.length > 0,
    });

    console.log(
      `${endpoint.name.padEnd(30)} | ${res.status} | ${res.timings.duration.toFixed(
        0
      )} ms | ${passed ? 'PASS' : 'FAIL'}`
    );

    sleep(0.2);
  });
}