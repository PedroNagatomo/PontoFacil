const request = require('supertest');
const app = require('../app'); // Isso está correto se app.js está na pasta src

describe('Health Check API', () => {
  it('should return API status', async () => {
    const response = await request(app).get('/health');
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('message');
    expect(response.body).toHaveProperty('timestamp');
  });
});