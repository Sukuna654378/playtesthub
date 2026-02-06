
const fs = require('fs');
const path = require('path');

// Basic manual parsing of .env.local because dotenv might not be installed
function loadEnv() {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (!fs.existsSync(envPath)) return {};
    
    const content = fs.readFileSync(envPath, 'utf8');
    const env = {};
    content.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split('=');
        if (key && valueParts.length > 0) {
            env[key.trim()] = valueParts.join('=').trim();
        }
    });
    return env;
}

const env = loadEnv();

async function testLLM() {
    const apiUrl = env.LLM_API_URL || 'http://localhost:11434/v1/chat/completions';
    const model = env.LLM_MODEL || 'deepseek-r1';
    const apiKey = 'ollama';

    console.log(`Testing LLM API: ${apiUrl}`);
    console.log(`Using model: ${model}`);

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'user', content: 'Say "Connection Successful"' }
                ],
                stream: false
            }),
        });

        console.log(`Status: ${response.status} ${response.statusText}`);
        const data = await response.json();
        
        if (response.ok) {
            console.log('Response content:', data.choices?.[0]?.message?.content || data);
            console.log('SUCCESS');
        } else {
            console.error('ERROR DATA:', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('FETCH FAILED:', error.message);
    }
}

testLLM();
