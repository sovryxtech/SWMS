const axios = require('axios');

async function test() {
  try {
    console.log('Logging in...');
    const loginRes = await axios.post('http://localhost:8000/api/auth/login', {
      email: 'itstudentsital@gmail.com',
      password: 'password'
    });
    
    console.log('Login Response Success:', loginRes.data.success);
    const token = loginRes.data.data.token;
    console.log('Token:', token);

    console.log('Fetching connection details...');
    const connRes = await axios.get('http://localhost:8000/api/citizen/connection', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('Connection Response:', JSON.stringify(connRes.data, null, 2));
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

test();
