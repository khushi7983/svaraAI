const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../server'); 
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const connectDB = require('../config/db');

require('dotenv').config();

let userToken;
let userId;
let projectId;

/* Connecting to the database before each test. */
beforeAll(async () => {
  const mongoUri = process.env.MONGO_URI_TEST || process.env.MONGO_URI;
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  // Register a user and get a token
  await request(app).post('/api/users/register').send({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  });
  const loginRes = await request(app).post('/api/users/login').send({
    email: 'test@example.com',
    password: 'password123',
  });
  userToken = loginRes.body.token;
  userId = loginRes.body._id;

  // Create a project
  const projectRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${userToken}`)
    .send({
      name: 'Test Project',
      description: 'This is a test project',
    });
  projectId = projectRes.body._id;
});


afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('Task API', () => {
  it('should create a new task', async () => {
    const res = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Test Task',
        status: 'todo',
        priority: 'high',
        deadline: '2025-10-01',
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.title).toEqual('Test Task');
  });

  it('should get tasks by project', async () => {
    const res = await request(app)
      .get(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.tasks).toBeInstanceOf(Array);
    expect(res.body.tasks.length).toBeGreaterThan(0);
    expect(res.body.tasks[0].title).toEqual('Test Task');
  });

  it('should update a task', async () => {
    const task = await Task.findOne({ project: projectId, title: 'Test Task' });
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        status: 'in-progress',
        priority: 'medium',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('in-progress');
    expect(res.body.priority).toEqual('medium');
  });

  it('should delete a task', async () => {
    const task = await Task.findOne({ project: projectId, title: 'Test Task' });
    const res = await request(app)
      .delete(`/api/tasks/${task._id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toEqual('Task removed');

    const deletedTask = await Task.findById(task._id);
    expect(deletedTask).toBeNull();
  });
});

