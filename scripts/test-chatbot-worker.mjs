import assert from 'node:assert/strict';
import worker from '../workers/chatbot-worker.js';

const origin = 'https://faizanaiworks.github.io';
const endpoint = 'https://faizan-ai-chatbot.faizanaiworks01.workers.dev';

const options = await worker.fetch(new Request(endpoint, {
  method: 'OPTIONS',
  headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' }
}), {});
assert.equal(options.status, 204, 'allowed CORS preflight should return 204');
assert.equal(options.headers.get('Access-Control-Allow-Origin'), origin);

const health = await worker.fetch(new Request(endpoint, {
  method: 'GET',
  headers: { Origin: origin }
}), {});
assert.equal(health.status, 200, 'health endpoint should return 200');
assert.equal((await health.json()).status, 'ready');

let calledModel = '';
const env = {
  AI: {
    async run(model, input) {
      calledModel = model;
      assert.equal(input.messages[0].role, 'system');
      assert.equal(input.messages.at(-1).role, 'user');
      return { response: 'Mock assistant reply' };
    }
  }
};

const post = await worker.fetch(new Request(endpoint, {
  method: 'POST',
  headers: {
    Origin: origin,
    'Content-Type': 'application/json',
    'CF-Connecting-IP': '198.51.100.101'
  },
  body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
}), env);
assert.equal(post.status, 200, 'valid POST should return 200');
assert.equal(calledModel, '@cf/zai-org/glm-4.7-flash');
assert.deepEqual(await post.json(), { reply: 'Mock assistant reply' });

const denied = await worker.fetch(new Request(endpoint, {
  method: 'POST',
  headers: {
    Origin: 'https://not-the-site.example',
    'Content-Type': 'application/json',
    'CF-Connecting-IP': '198.51.100.102'
  },
  body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
}), env);
assert.equal(denied.status, 403, 'unapproved origins should be rejected');

const missingBinding = await worker.fetch(new Request(endpoint, {
  method: 'POST',
  headers: {
    Origin: origin,
    'Content-Type': 'application/json',
    'CF-Connecting-IP': '198.51.100.103'
  },
  body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
}), {});
assert.equal(missingBinding.status, 503, 'missing AI binding should fail safely');

console.log('Chatbot Worker contract tests passed: CORS preflight, health, POST {reply}, origin rejection, missing AI binding.');
