import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app.js'

const app = createApp()

describe('app', () => {
  it('answers the liveness check', async () => {
    const response = await request(app).get('/health/live')
    expect(response.status).toBe(200)
  })

  it('returns JSON for unknown paths', async () => {
    const response = await request(app).get('/nope')
    expect(response.status).toBe(404)
    expect(response.body).toEqual({ error: 'Not found' })
  })
})
