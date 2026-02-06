
const fetch = require('node-fetch');

async function test() {
    const baseUrl = 'http://localhost:3000';
    // Use a project ID that exists or a dummy one
    const projectId = 'test-id'; 
    const sessionId = 'test-session-id';

    console.log(`Testing GET /api/projects/${projectId}...`);
    try {
        const res = await fetch(`${baseUrl}/api/projects/${projectId}`);
        console.log(`Status: ${res.status}`);
        const data = await res.json();
        console.log('Data:', JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error fetching project:', err.message);
    }

    console.log(`\nTesting DELETE /api/sessions/${sessionId}...`);
    try {
        const res = await fetch(`${baseUrl}/api/sessions/${sessionId}`, { method: 'DELETE' });
        console.log(`Status: ${res.status}`);
        const data = await res.json();
        console.log('Data:', JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error deleting session:', err.message);
    }
}

test();
