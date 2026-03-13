/**
 * LLM Integration for Playtest Feedback Summarization
 * Supports generic LLM API with fallback to deterministic mock summaries
 */

interface FeedbackItem {
    rating: number;
    comment: string;
    playtime?: number;
    crash_count?: number;
}

interface SessionMeta {
    title: string;
    start_time?: string;
}

interface LLMSummaryResponse {
    summary: {
        health: string;
        biggest_issue: string;
        stability: string;
    };
    top_bugs: Array<{ 
        bug: string; 
        severity: 'high' | 'medium' | 'low'; 
        repro_steps: string; 
        suggested_fix: string 
    }>;
    action_items: Array<{ 
        priority: 'high' | 'medium' | 'low'; 
        task: string 
    }>;
    stats: {
        crash_rate: string;
        engagement_score: string;
        frustration_level: 'low' | 'medium' | 'high';
    };
}

/**
 * Main function to call LLM for summarizing playtest feedback
 * Falls back to mock summary if no API key is configured
 */
export async function callLLMSummarize(
    feedbackItems: FeedbackItem[],
    sessionMeta: SessionMeta
): Promise<LLMSummaryResponse> {
    const apiKey = process.env.LLM_API_KEY || 'DM9NRiB8hMH9kdVboNlSKUNJeEpvu2vP'; // Default for local Ollama
    const apiUrl = process.env.LLM_API_URL || 'https://api.mistral.ai/v1/chat/completions';
    const model = process.env.LLM_MODEL || 'mistral-medium';

    // Fallback to mock summary if no API key configured and not a local Ollama setup
    if (!apiKey || (apiKey === 'your-llm-api-key' && !apiUrl.includes('localhost'))) {
        console.warn('LLM_API_KEY not configured and no local URL, using deterministic mock summary');
        return generateMockSummary(feedbackItems, sessionMeta);
    }

    // Build comprehensive prompt for LLM
    const prompt = buildSummarizationPrompt(feedbackItems, sessionMeta);

    try {
        // Call LLM API with retry logic and JSON mode enabled
        const response = await callLLMWithRetry(apiUrl, apiKey, prompt, model, 3, true);

        // Parse and validate response
        const parsedResponse = parseAndValidateLLMResponse(response);
        return parsedResponse;
    } catch (error) {
        console.error('LLM API call failed, falling back to mock summary:', error);
        return generateMockSummary(feedbackItems, sessionMeta);
    }
}

/**
 * Generic chat function for AI assistant
 */
export async function callLLMChat(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[]
): Promise<string> {
    const apiKey = process.env.LLM_API_KEY || 'DM9NRiB8hMH9kdVboNlSKUNJeEpvu2vP';
    const apiUrl = process.env.LLM_API_URL || 'https://api.mistral.ai/v1/chat/completions';
    const model = process.env.LLM_MODEL || 'mistral-medium';

    const systemMessage = { 
        role: 'system' as const, 
        content: `You are the PlayTestHub Assistant. You help users navigate the platform, understand how to manage playtests, and interpret feedback. 
        PlayTestHub is a SaaS for game developers to organize playtests, distribute builds, and get AI-summarized feedback.
        Be helpful, concise, and professional. Use a "tester-friendly" and "dev-supportive" tone.` 
    };

    try {
        const fullMessages = [systemMessage, ...messages];
        const response = await callLLMWithRetry(apiUrl, apiKey, JSON.stringify(fullMessages), model, 2);
        
        // Extract content depending on return type
        if (typeof response === 'string') return response;
        return response.choices?.[0]?.message?.content || response.message?.content || "I'm sorry, I couldn't process that.";
    } catch (error) {
        console.error('Chat API call failed:', error);
        return "I'm having trouble connecting to my brain right now. Please try again later!";
    }
}

/**
 * Build structured prompt for LLM summarization
 */
function buildSummarizationPrompt(
    feedbackItems: FeedbackItem[],
    sessionMeta: SessionMeta
): string {
    const avgRating = feedbackItems.reduce((sum, f) => sum + f.rating, 0) / feedbackItems.length;
    const totalCrashes = feedbackItems.reduce((sum, f) => sum + (f.crash_count || 0), 0);
    const avgPlaytime = feedbackItems
        .filter(f => f.playtime)
        .reduce((sum, f) => sum + (f.playtime || 0), 0) / feedbackItems.filter(f => f.playtime).length || 0;

    const feedbackList = feedbackItems
        .map((f, i) => `Tester #${i + 1}: [Rating: ${f.rating}/5, Playtime: ${f.playtime ? Math.round(f.playtime / 60) + 'm' : 'N/A'}, Crashes: ${f.crash_count || 0}] Comment: ${f.comment || 'No comment'}`)
        .join('\n');

    return `You are a practical Game Engineering Analyst.  
Your job is to help a solo game developer improve their prototype based on real playtest feedback.

Analyze the following playtest session and return ONLY valid JSON — nothing else.

SESSION INFO:
Title: ${sessionMeta.title}
Average Rating: ${avgRating.toFixed(1)}/5  
Total Crashes: ${totalCrashes}  
Average Playtime: ${Math.round(avgPlaytime / 60)} minutes  

TESTER FEEDBACK:
${feedbackList}

TASK:
Provide concise, actionable, and technical insights that a student game developer can actually implement.

Return exactly this JSON structure:

{
  "summary": {
    "health": "one clear sentence about overall game quality",
    "biggest_issue": "the single most critical problem",
    "stability": "one sentence about crashes/performance"
  },
  "top_bugs": [
    {
      "bug": "clear technical description",
      "severity": "high/medium/low",
      "repro_steps": "how to reproduce",
      "suggested_fix": "concrete code or design idea"
    }
  ],
  "action_items": [
    {
      "priority": "high/medium/low",
      "task": "specific next step for the developer"
    }
  ],
  "stats": {
    "crash_rate": "percentage",
    "engagement_score": "0-100",
    "frustration_level": "low/medium/high"
  }
}

RULES:
- Be practical, not academic.
- Avoid vague advice like “improve UI.”
- Assume this is a student working alone.
- Keep answers short but useful.
- DO NOT include any conversational preamble, markdown headers like "**Summary:", or postscripts. Return ONLY the JSON object.`;
}

/**
 * Call LLM API with exponential backoff retry logic
 * Implements rate limiting and error handling
 */
async function callLLMWithRetry(
    apiUrl: string,
    apiKey: string,
    prompt: string,
    model: string,
    maxRetries: number = 3,
    jsonMode: boolean = false
): Promise<any> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            if (attempt > 0) {
                const delay = Math.pow(2, attempt) * 1000;
                console.log(`Retrying LLM API call in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }

            // Detect if prompt is already JSON (from Chat interface)
            let messages = [];
            try {
                const parsed = JSON.parse(prompt);
                if (Array.isArray(parsed)) {
                    messages = parsed;
                } else {
                    messages = [{ role: 'user', content: prompt }];
                }
            } catch {
                messages = [
                    { role: 'system', content: 'You are an expert game development analyst.' },
                    { role: 'user', content: prompt }
                ];
            }

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: 0.7,
                    ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
                }),
                signal: AbortSignal.timeout(60000),
            });

            if (response.status === 429) {
                const retryAfter = response.headers.get('Retry-After');
                const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, attempt + 1) * 1000;
                console.warn(`Rate limited. Waiting ${waitTime}ms before retry`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
                continue;
            }

            if (!response.ok) {
                const errorBody = await response.text().catch(() => 'No error body');
                if (response.status === 401) {
                    throw new Error(`LLM API error: 401 Unauthorized. Check your API key for "${apiUrl}".`);
                }
                if (response.status === 404) {
                    throw new Error(`LLM API error: 404 Not Found. Make sure the model "${model}" is available on the provider.`);
                }
                throw new Error(`LLM API error: ${response.status} ${response.statusText} - ${errorBody}`);
            }

            const data = await response.json();

            // Extract content from various formats (OpenAI, Mistral, Anthropic, etc.)
            const content = data.choices?.[0]?.message?.content || 
                          data.choices?.[0]?.text || 
                          data.message?.content || 
                          data.response || 
                          (typeof data === 'string' ? data : null);

            if (content === null) {
                console.error('Unexpected LLM response format:', data);
                throw new Error('Could not extract message content from LLM response');
            }

            return content;
        } catch (error) {
            lastError = error as Error;
            console.error(`LLM API call attempt ${attempt + 1} failed:`, error);

            if (error instanceof TypeError && (error.message.includes('fetch') || error.message.includes('network'))) {
                // If it's a network error and it's pointing to localhost, it's likely Ollama not running
                if (apiUrl.includes('localhost') || apiUrl.includes('127.0.0.1')) {
                    throw new Error(`Local LLM server (Ollama) is not reachable at ${apiUrl}. Please start Ollama or switch to a Cloud API.`);
                }
                // For cloud APIs, retry on network errors
                continue;
            }
            
            // If it's a timeout or specific abort, retry
            if ((error as any).name === 'AbortError' || (error as any).name === 'TimeoutError') {
                continue;
            }
        }
    }

    throw lastError || new Error('LLM API call failed after retries');
}

/**
 * Parse and validate LLM response
 */
function parseAndValidateLLMResponse(response: any): LLMSummaryResponse {
    try {
        // If response is already an object with expected structure, use it
        let parsed = response;

        // If response is a string, try to extract and parse as JSON
        if (typeof response === 'string') {
            let cleaned = response.trim();
            
            // Remove markdown code block wrappers if present
            if (cleaned.startsWith('```')) {
                cleaned = cleaned.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
            }

            // Find the first '{' and the last '}' to handle potential conversational noise
            const firstBrace = cleaned.indexOf('{');
            const lastBrace = cleaned.lastIndexOf('}');

            if (firstBrace === -1 || lastBrace === -1) {
                console.error('No JSON braces found in LLM response:', cleaned);
                throw new Error('No JSON found in response');
            }

            cleaned = cleaned.substring(firstBrace, lastBrace + 1).trim();
            parsed = JSON.parse(cleaned);
        }

        // Validate required fields
        if (!parsed.summary || typeof parsed.summary !== 'object' || !Array.isArray(parsed.top_bugs) || !Array.isArray(parsed.action_items) || !parsed.stats) {
            throw new Error('Invalid LLM response structure');
        }

        return {
            summary: parsed.summary,
            top_bugs: parsed.top_bugs,
            action_items: parsed.action_items,
            stats: parsed.stats
        };
    } catch (error) {
        console.error('Failed to parse LLM response:', error);
        throw new Error('Invalid JSON response from LLM');
    }
}

/**
 * Generate deterministic mock summary using simple heuristics
 * Used as fallback when LLM API is not available
 */
function generateMockSummary(
    feedbackItems: FeedbackItem[],
    sessionMeta: SessionMeta
): LLMSummaryResponse {
    const avgRating = feedbackItems.reduce((sum, f) => sum + f.rating, 0) / feedbackItems.length;
    const totalCrashes = feedbackItems.reduce((sum, f) => sum + (f.crash_count || 0), 0);
    const avgPlaytime = feedbackItems
        .filter(f => f.playtime)
        .reduce((sum, f) => sum + (f.playtime || 0), 0) / feedbackItems.filter(f => f.playtime).length || 0;

    // Extract common words from comments (simple heuristic)
    const allWords = feedbackItems
        .filter(f => f.comment)
        .flatMap(f => f.comment!.toLowerCase().split(/\s+/))
        .filter(w => w.length > 4); // Filter short words

    const wordFrequency: Record<string, number> = {};
    allWords.forEach(word => {
        wordFrequency[word] = (wordFrequency[word] || 0) + 1;
    });

    const commonWords = Object.entries(wordFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word]) => word);

    // Build summary based on metrics
    const sentiment = avgRating >= 4 ? 'stable and well-received' : avgRating >= 3 ? 'functional but requiring polish' : 'technically compromised';
    const summary = `System health for "${sessionMeta.title}" is currently ${sentiment} based on ${feedbackItems.length} data points.
The primary bottleneck appears to be related to ${commonWords[0] || 'core interactions'} and ${commonWords[1] || 'user flow'}, which are impacting the average playtime of ${Math.round(avgPlaytime / 60)}m.
Technical stability shows ${totalCrashes} critical failures, requiring an immediate audit of the state machine or memory management in the ${commonWords[2] || 'active'} modules.`;

    // Extract bugs from comments mentioning crashes or errors
    const top_bugs = feedbackItems
        .filter(f => f.comment && (
            f.comment.toLowerCase().includes('bug') ||
            f.comment.toLowerCase().includes('crash') ||
            f.comment.toLowerCase().includes('error') ||
            f.comment.toLowerCase().includes('issue') ||
            (f.crash_count && f.crash_count > 0)
        ))
        .slice(0, 5)
        .map(f => {
            const comment = f.comment || '';
            let technicalHypothesis = "Investigate event listener lifecycle";
            if (comment.includes('ui') || comment.includes('menu')) technicalHypothesis = "Audit UI layout re-renders and depth sorting";
            if (comment.includes('physics') || comment.includes('fall') || comment.includes('stuck')) technicalHypothesis = "Check collision matrix and CCD settings";
            if (f.crash_count && f.crash_count > 0) technicalHypothesis = "Analyze stack trace for null reference exceptions";

            return {
                bug: f.comment ? `Issue detected: "${f.comment.substring(0, 50)}..."` : `${f.crash_count} unexpected process termination(s)`,
                severity: f.crash_count && f.crash_count > 2 ? 'high' : f.rating < 3 ? 'medium' : 'low',
                steps: 'Analyze logs for correlated input sequences',
                suggested_fix: technicalHypothesis
            };
        });

    // Generate action items based on heuristics
    const action_items = [];

    if (totalCrashes > 0) {
        action_items.push({
            priority: 'high',
            item: `Perform a deep audit of the crash-site logs to isolate memory leaks or race conditions (${totalCrashes} instances).`
        });
    }

    if (avgRating < 3.5) {
        const primaryRef = commonWords[0] ? `related to ${commonWords[0]}` : 'in the core loop';
        action_items.push({
            priority: 'high',
            item: `Refactor the ${primaryRef} mechanics to improve response latency and input predictability.`
        });
    } else {
        action_items.push({
            priority: 'medium',
            item: `Optimize asset loading and texture compression for the ${commonWords[0] || 'main'} scenes to reduce frame spikes.`
        });
    }

    if (avgPlaytime < 600) { // Less than 10 mins
        action_items.push({
            priority: 'medium',
            item: 'Implement a telemetry-backed analytics pass on the onboarding flow to identify specific drop-off coordinates.'
        });
    }

    if (action_items.length < 3) {
        action_items.push({
            priority: 'low',
            item: 'Standardize UI components and theme constants to ensure consistent visual feedback across all subsystems.'
        });
    }

    return {
        summary: {
            health: `System health for "${sessionMeta.title}" is currently ${sentiment} based on ${feedbackItems.length} data points.`,
            biggest_issue: `The primary bottleneck appears to be related to ${commonWords[0] || 'core interactions'}.`,
            stability: `Technical stability shows ${totalCrashes} critical failures requiring audit.`
        },
        top_bugs: top_bugs.map(b => ({
            bug: b.bug,
            severity: b.severity as 'high' | 'medium' | 'low',
            repro_steps: b.steps,
            suggested_fix: b.suggested_fix
        })),
        action_items: action_items.slice(0, 3).map(ai => ({
            priority: ai.priority as 'high' | 'medium' | 'low',
            task: ai.item.replace(/\s+/g, ' ')
        })),
        stats: {
            crash_rate: `${((totalCrashes / feedbackItems.length) * 100).toFixed(1)}%`,
            engagement_score: Math.round(avgRating * 20).toString(),
            frustration_level: avgRating < 3 ? 'high' : avgRating < 4 ? 'medium' : 'low'
        }
    };
}
