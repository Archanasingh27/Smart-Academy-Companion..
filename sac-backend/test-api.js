import 'dotenv/config';
import fs from 'fs';

const BASE_URL = 'http://localhost:5000/api';
let studentToken = '';
let facultyToken = '';

async function request(method, endpoint, token, body = null) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    const data = await res.json();
    return { status: res.status, data };
  } catch (error) {
    return { status: 500, error: error.message };
  }
}

async function runTests() {
  console.log('--- Starting API Tests ---');

  // Test 1: Student Login
  console.log('\nTesting POST /auth/login (Student)...');
  const loginStudent = await request('POST', '/auth/login', null, { email: 'rahul.sharma@university.edu', password: 'student123' });
  if (loginStudent.status === 200 && loginStudent.data.success) {
    studentToken = loginStudent.data.token;
    console.log('✅ Student Login Success');
  } else {
    console.error('❌ Student Login Failed', loginStudent);
    return;
  }

  // Test 2: Faculty Login
  console.log('\nTesting POST /auth/login (Faculty)...');
  const loginFaculty = await request('POST', '/auth/login', null, { email: 'priya.mehta@university.edu', password: 'faculty123' });
  if (loginFaculty.status === 200 && loginFaculty.data.success) {
    facultyToken = loginFaculty.data.token;
    console.log('✅ Faculty Login Success');
  } else {
    console.error('❌ Faculty Login Failed', loginFaculty);
    return;
  }

  // Test /auth/me
  console.log('\nTesting GET /auth/me...');
  const meRes = await request('GET', '/auth/me', studentToken);
  if (meRes.status === 200 && meRes.data.success) console.log('✅ /auth/me Success');
  else console.error('❌ /auth/me Failed', meRes);

  // Define endpoints to fetch based on routes available
  const getEndpoints = [
    { name: 'Assignments', path: '/assignments', token: studentToken },
    { name: 'Marks', path: '/marks', token: studentToken },
    { name: 'Attendance Summary', path: '/attendance/summary', token: studentToken },
    { name: 'Events', path: '/events', token: studentToken },
    { name: 'Timetable', path: '/timetable/student', token: studentToken },
    { name: 'Doubts', path: '/doubts', token: studentToken },
    { name: 'Documents', path: '/documents', token: studentToken },
    { name: 'Notifications', path: '/notifications', token: studentToken },
  ];

  for (const ep of getEndpoints) {
    console.log(`\nTesting GET ${ep.path} (${ep.name})...`);
    const res = await request('GET', ep.path, ep.token);
    if (res.status === 200) {
      console.log(`✅ ${ep.name} Success. Received data: ${res.data.data ? (Array.isArray(res.data.data) ? res.data.data.length + ' items' : 'Object') : 'No data array'}`);
    } else {
      console.error(`❌ ${ep.name} Failed`, res);
    }
  }

  console.log('\nTesting POST /chat (AI Assistant)...');
  const chatRes = await request('POST', '/chat', studentToken, { message: 'What is my attendance?' });
  if (chatRes.status === 200 && chatRes.data.success) {
    console.log('✅ Chat AI Success. Response:', chatRes.data.data.response.substring(0, 50) + '...');
  } else {
    console.error('❌ Chat AI Failed', chatRes);
  }

  console.log('\n--- API Tests Completed ---');
}

runTests();
