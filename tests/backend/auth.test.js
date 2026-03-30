// tests/backend/auth.test.js
const request = require('supertest');
const app = require('../../backend/src/server');

describe('Auth API', () => {
  describe('POST /api/auth/signup', () => {
    it('should register a new user', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        timezone: 'UTC'
      };
      
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(201);
        
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', userData.email);
      expect(response.body.user).toHaveProperty('name', userData.name);
    });
    
    it('should not allow duplicate email registration', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        timezone: 'UTC'
      };
      
      // First registration
      await request(app)
        .post('/api/auth/signup')
        .send(userData);
        
      // Second registration with same email
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(400);
        
      expect(response.body).toHaveProperty('message', 'User already exists');
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);
        
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', loginData.email);
    });
    
    it('should reject invalid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(400);
        
      expect(response.body).toHaveProperty('message', 'Invalid credentials');
    });
  });
});