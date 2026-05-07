const request = require('supertest');
const app = require('../app');
const axios = require('axios');

jest.mock('axios'); // This line mocks the axios module

describe('POST /api/chat', () => {
  // Test for a successful response
  test('responds with a message from GPT-3', async () => {
    axios.post.mockResolvedValue({
      data: {
        id: "chatcmpl-7i6RzkN3Lrgxki5KxcyhK405zn64v",
        object: "chat.completion",
        created: 1690745583,
        model: "gpt-3.5-turbo-0613",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: 'Hello, User!'
            },
            finish_reason: "stop"
          }
        ],
        usage: {
          prompt_tokens: 20,
          completion_tokens: 10,
          total_tokens: 30
        }
      }
    });

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello, world!' })
      .expect(200);
      
    expect(res.body).toHaveProperty('choices');
    expect(res.body.choices[0]).toHaveProperty('message');
    expect(res.body.choices[0].message).toHaveProperty('content', 'Hello, User!');
  });

  // Test for a 401 error from the OpenAI API
  test('handles a 401 error from the OpenAI API', async () => {
    axios.post.mockRejectedValue({
      response: {
        status: 401,
      }
    });

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello, world!' })
      .expect(401);
      
    expect(res.text).toBe("Our services are currently unavailable. Please try again later.");
  });

  // Test for a 429 error from the OpenAI API
  test('handles a 429 error from the OpenAI API', async () => {
    axios.post.mockRejectedValue({
      response: {
        status: 429,
      }
    });

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello, world!' })
      .expect(429);
      
    expect(res.text).toBe("Our services are currently unavailable. Please try again later.");
  });

  // Test for an unexpected error (no status code)
  test('handles an unexpected error', async () => {
    axios.post.mockRejectedValue(new Error());

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello, world!' })
      .expect(500);
      
    expect(res.text).toBe("Something broke!");
  });
});
