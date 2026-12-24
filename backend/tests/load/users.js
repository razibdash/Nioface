// k6 load test: ramps up to 200 users reading the user list.
import { check, sleep } from 'k6'
import http from 'k6/http'

const base = __ENV.BASE_URL || 'http://localhost:4000'

export const options = {
  stages: [
    { duration: '20s', target: 50 },
    { duration: '40s', target: 200 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
}

// The member list needs a session. This signs in once, with the account the seed makes.
export function setup() {
  const response = http.post(
    `${base}/api/v1/auth/login`,
    JSON.stringify({ email: 'demo@gmail.com', password: '12345678' }),
    { headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'nioface' } },
  )
  check(response, { 'signed in': (r) => r.status === 200 })
  return { sid: response.cookies.sid[0].value }
}

export default function ({ sid }) {
  const response = http.get(`${base}/api/v1/users?limit=20`, { headers: { Cookie: `sid=${sid}` } })
  check(response, { 'status is 200': (r) => r.status === 200 })
  sleep(1)
}
