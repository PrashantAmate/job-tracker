import test, { before, after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let db;
before(async () => {
  process.env.JWT_SECRET = 'test-secret';
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  await mongoose.model('User').init(); // build the unique email index first
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});

const account = email => ({ email, password: 'password123' });
const register = async email =>
  'Bearer ' + (await request(app).post('/api/auth/register').send(account(email))).body.token;
const url = '/api/applications';

test('blocks requests without a token', async () => {
  assert.strictEqual((await request(app).get(url)).status, 401);
});

test('rejects duplicate emails and wrong passwords', async () => {
  await register('a@test.com');
  const dup = await request(app).post('/api/auth/register').send(account('a@test.com'));
  assert.strictEqual(dup.status, 409);
  const bad = await request(app).post('/api/auth/login')
    .send({ email: 'a@test.com', password: 'wrong-password' });
  assert.strictEqual(bad.status, 401);
});

test('create, validate, update and delete, private to the owner', async () => {
  const me = await register('me@test.com');
  const other = await register('other@test.com');
  const post = body => request(app).post(url).set('Authorization', me).send(body);

  assert.strictEqual((await post({})).status, 400);
  const { body, status } = await post({ company: 'Acme', role: 'Intern' });
  assert.strictEqual(status, 201);
  const one = `${url}/${body._id}`;

  assert.deepStrictEqual((await request(app).get(url).set('Authorization', other)).body, []);
  assert.strictEqual((await request(app).delete(one).set('Authorization', other)).status, 404);

  const bad = await request(app).put(one).set('Authorization', me).send({ status: 'Maybe' });
  assert.strictEqual(bad.status, 400);
  const good = await request(app).put(one).set('Authorization', me).send({ status: 'Offer' });
  assert.strictEqual(good.body.status, 'Offer');
  assert.strictEqual((await request(app).delete(one).set('Authorization', me)).status, 204);
});
