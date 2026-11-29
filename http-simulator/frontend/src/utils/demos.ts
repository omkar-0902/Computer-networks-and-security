import type { DemoScenario } from '../types';
import { API_BASE_URL } from './api';

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-get-success',
    name: 'GET — Fetch All Users',
    shortLabel: 'GET Users',
    expectedStatus: 200,
    description: 'Ask the server for the list of sample users',
    method: 'GET',
    url: `${API_BASE_URL}/api/users`,
    headers: {},
    body: ''
  },
  {
    id: 'demo-post-success',
    name: 'POST — Create a New User',
    shortLabel: 'POST User',
    expectedStatus: 201,
    description: 'Send JSON data to create a new user on the server',
    method: 'POST',
    url: `${API_BASE_URL}/api/users`,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(
      {
        name: 'David Brown',
        email: 'david@example.com',
        role: 'user'
      },
      null,
      2
    )
  },
  {
    id: 'demo-put-success',
    name: 'PUT — Update User #1',
    shortLabel: 'PUT User #1',
    expectedStatus: 200,
    description: 'Update user #1 with new details on the server',
    method: 'PUT',
    url: `${API_BASE_URL}/api/users/1`,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(
      {
        name: 'Alice Johnson',
        email: 'alice.updated@example.com',
        role: 'admin'
      },
      null,
      2
    )
  },
  {
    id: 'demo-delete-success',
    name: 'DELETE — Remove User #3',
    shortLabel: 'DELETE User #3',
    expectedStatus: 200,
    description: 'Delete user #3 from the server memory',
    method: 'DELETE',
    url: `${API_BASE_URL}/api/users/3`,
    headers: {},
    body: ''
  }
];
