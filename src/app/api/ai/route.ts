import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
    try {
        const { action, apiKey, payload } = await req.json();

        if (!apiKey) {
            return NextResponse.json({ error: 'API Key is required' }, { status: 400 });
        }

        const anthropic = new Anthropic({ apiKey });

        switch (action) {
            case 'analyzeGoal':
                return await analyzeGoal(anthropic, payload);
            case 'parseLog':
                return await parseLog(anthropic, payload);
            case 'getFeedback':
                return await getFeedback(anthropic, payload);
            case 'refineGoal':
                return await refineGoal(anthropic, payload);
            case 'refineLog':
                return await refineLog(anthropic, payload);
            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }
    } catch (error: any) {
        console.error('AI API Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

function parseAIResponse(text: string) {
    try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) return { error: 'No JSON found in response' };

        // Basic cleaning for common AI formatting issues
        let cleanJson = jsonMatch[0]
            .replace(/[\u0000-\u001F\u007F-\u009F]/g, "") // Remove control characters
            .replace(/\\n/g, "\\n") // Ensure newlines are escaped
            .replace(/\\"/g, "\\\""); // Ensure quotes are escaped

        return JSON.parse(cleanJson);
    } catch (e) {
        console.error('JSON Parse Error:', e, 'Raw text:', text);
        return { error: 'Failed to parse AI response' };
    }
}

async function analyzeGoal(anthropic: Anthropic, { title, description }: any) {
    const prompt = `Analyze this New Year's resolution:
Title: ${title}
Description: ${description}

Is it specific and measurable? If not, suggest 2-3 ways to make it more SMART (Specific, Measurable, Achievable, Relevant, Time-bound).
Also, suggest a suitable category and a few milestones.

Return strictly valid JSON format only, with no other text:
{
  "isSMART": boolean,
  "suggestions": string[],
  "category": string,
  "suggestedMilestones": string[]
}`;

    const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    return NextResponse.json(parseAIResponse(text));
}

async function parseLog(anthropic: Anthropic, { text, resolutions }: any) {
    const resolutionsContext = resolutions.map((r: any) => `- ${r.title} (ID: ${r.id})`).join('\n');
    const prompt = `A user logged: "${text}"

Based on the following resolutions:
${resolutionsContext}

Which resolution is this referring to?
What is the sentiment? (positive, neutral, frustrated, discouraged)
Can you quantify any progress? (e.g., "3 times" -> 3)
Provide a brief encouraging response.

Return strictly valid JSON format only, with no other text:
{
  "resolutionId": string | null,
  "sentiment": string,
  "quantifiedValue": number | null,
  "feedback": string
}`;

    const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return NextResponse.json(parseAIResponse(responseText));
}

async function getFeedback(anthropic: Anthropic, { logs, resolution }: any) {
    const logsContext = logs.slice(0, 10).map((l: any) => `[${l.timestamp}] ${l.content} (${l.sentiment})`).join('\n');
    const prompt = `Analyze the progress for resolution: ${resolution.title}
Recent logs:
${logsContext}

Identify any trends (e.g., frequency, emotional state) and provide a personalized coaching message.
Suggest 1-2 concrete next steps.

Return strictly valid JSON format only, with no other text:
{
  "trends": string[],
  "coachMessage": string,
  "nextSteps": string[]
}`;

    const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return NextResponse.json(parseAIResponse(responseText));
}

async function refineGoal(anthropic: Anthropic, { type, value, context }: any) {
    const prompt = type === 'title'
        ? `Given the draft goal title: "${value}", optimize it to be more punchy, professional, and clear.
           Keep it under 60 characters.
           Also explain why the new version is better.

           Return strictly valid JSON format only, with no other text:
           {
             "refinedValue": "string",
             "explanation": "string"
           }`
        : `The user's goal is: "${context}".
           Their current motivation is: "${value}".

           Refine this motivation to be deeper, more inspiring, and specifically connected to the goal of "${context}".
           Suggest 1-2 additional relevant reasons/benefits they might have missed that are unique to this specific goal.
           Keep it concise (1-2 sentences) and highly motivating.

           Return strictly valid JSON format only, with no other text:
           {
             "refinedValue": "string",
             "explanation": "string"
           }`;

    const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return NextResponse.json(parseAIResponse(responseText));
}

async function refineLog(anthropic: Anthropic, { text }: any) {
    const prompt = `Refine this progress log entry to be more professional, clear, and free of typos. 
    Maintain the original meaning and core information, but make it sound more polished.
    Keep it concise.

    Log: "${text}"

    Return strictly valid JSON format only, with no other text:
    {
      "refinedValue": "string"
    }`;

    const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return NextResponse.json(parseAIResponse(responseText));
}
