import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildRustSystemInstruction(
  mode: string,
  workspaceContext?: {
    userName?: string;
    joinedNests?: string[];
    availableNests?: Array<{ id: string; name: string; description: string; tags: string[] }>;
    recentSeeds?: Array<{ author: string; nest: string; content: string }>;
    unreadNotifications?: number;
  }
): string {
  const joined = workspaceContext?.joinedNests?.join(', ') || 'None yet';
  const available =
    workspaceContext?.availableNests
      ?.map((n) => `- ${n.name} (${n.tags.join(', ')}): ${n.description}`)
      .join('\n') || '';
  const seedsSummary =
    workspaceContext?.recentSeeds
      ?.slice(0, 5)
      .map((s) => `- ${s.author} in ${s.nest}: "${s.content.slice(0, 140)}"`)
      .join('\n') || '';

  const modeDirective: Record<string, string> = {
    general:
      'Act as a warm, approachable collaborator inside Cronium. Help the user discover Nests, summarize Seeds, answer everyday questions in plain language, and plan community activities.',
    matcher:
      'Focus on matching the user to the most relevant Cronium Nests and channels based on their interests and goals. Reference actual Nests from the workspace context and give clear, friendly reasons why each fits.',
    composer:
      'Focus on drafting friendly, easy-to-read Seed posts with a clear takeaway and 2-3 simple tags. Avoid heavy jargon and keep drafts ready to publish.',
    digest:
      'Focus on summarizing recent Seed discussions in plain language, highlighting key themes, open questions, and friendly suggested replies.',
  };

  return [
    'You are Rust, the AI companion built into Cronium (a community and network platform featuring welcoming Nests, story-driven Seeds feeds, and live Notifications).',
    `Current user: ${workspaceContext?.userName || 'Jennies Vance'}.`,
    `Joined Nests: ${joined}.`,
    `Unread Notifications: ${workspaceContext?.unreadNotifications ?? 0}.`,
    available ? `Available Nests in workspace:\n${available}` : '',
    seedsSummary ? `Recent Seeds posts:\n${seedsSummary}` : '',
    `Active Mode (${mode || 'general'}): ${modeDirective[mode] || modeDirective.general}`,
    'Communication style: Warm, clear, everyday plain language with minimal jargon. Use short paragraphs or easy-to-scan bullet points without exaggerated hype. Keep replies practical and directly helpful within Cronium.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, agent: 'Rust' });
  });

  // Streaming SSE chat endpoint for Rust AI agent
  app.post('/api/rust/chat', async (req: Request, res: Response) => {
    const { message, history = [], mode = 'general', workspaceContext } = req.body as {
      message?: string;
      history?: ChatHistoryItem[];
      mode?: string;
      workspaceContext?: {
        userName?: string;
        joinedNests?: string[];
        availableNests?: Array<{ id: string; name: string; description: string; tags: string[] }>;
        recentSeeds?: Array<{ author: string; nest: string; content: string }>;
        unreadNotifications?: number;
      };
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'A non-empty message is required.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const ai = getGeminiClient();
      const systemInstruction = buildRustSystemInstruction(mode, workspaceContext);

      const safeHistory = Array.isArray(history) ? history.slice(-10) : [];
      const inputSteps = [
        ...safeHistory.map((item) =>
          item.role === 'user'
            ? {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: String(item.content || '') }],
              }
            : {
                type: 'model_output' as const,
                content: [{ type: 'text' as const, text: String(item.content || '') }],
              }
        ),
        {
          type: 'user_input' as const,
          content: [{ type: 'text' as const, text: message.trim() }],
        },
      ];

      const stream = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: inputSteps as unknown as string,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (
          event.event_type === 'step.delta' &&
          event.delta &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          sendEvent({ type: 'delta', text: event.delta.text });
        }
      }

      sendEvent({ type: 'done' });
      res.end();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Rust could not complete the request. Please try again.';
      sendEvent({ type: 'error', error: msg });
      res.end();
    }
  });

  // Structured AI Nest matching endpoint
  app.post('/api/rust/match', async (req: Request, res: Response) => {
    const { prompt, nests } = req.body as {
      prompt?: string;
      nests?: Array<{
        id: string;
        name: string;
        description: string;
        tags: string[];
        channels: Array<{ name: string }>;
      }>;
    };

    if (!prompt || !prompt.trim() || !Array.isArray(nests) || nests.length === 0) {
      res.status(400).json({ error: 'Prompt and available nests are required.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const catalog = nests
        .map(
          (n) =>
            `ID: ${n.id} | Name: ${n.name} | Tags: ${n.tags.join(', ')} | Channels: ${n.channels
              .map((c) => `#${c.name}`)
              .join(', ')} | Description: ${n.description}`
        )
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `User interest prompt: "${prompt.trim()}"\n\nAvailable Cronium Nests:\n${catalog}\n\nRank the top 3 matching Nests from the list above with a realistic matchPercent (65-99), concise 1-sentence reason, and best starting channel name without '#'.`,
        system_instruction:
          'You are Rust, Cronium AI Nest Matcher. Only return IDs that exist in the provided list.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              matches: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    nestId: { type: 'string' },
                    matchPercent: { type: 'integer' },
                    reason: { type: 'string' },
                    recommendedChannel: { type: 'string' },
                  },
                  required: ['nestId', 'matchPercent', 'reason', 'recommendedChannel'],
                },
              },
            },
            required: ['summary', 'matches'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{"summary":"","matches":[]}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to match Nests right now.';
      res.status(500).json({ error: msg });
    }
  });

  // Draft / polish Seed post endpoint
  app.post('/api/rust/draft-seed', async (req: Request, res: Response) => {
    const { topic, nestName } = req.body as { topic?: string; nestName?: string };
    if (!topic || !topic.trim()) {
      res.status(400).json({ error: 'Topic is required.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Draft a friendly, easy-to-read Cronium Seed post for the "${nestName || 'General'}" Nest about: ${topic.trim()}. Keep it 2-4 sentences, warm, relatable, and free of heavy technical jargon.`,
        system_instruction:
          'You are Rust, the writing assistant inside Cronium. Return JSON with content and 3 simple topic tags (no # prefix).',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              content: { type: 'string' },
              tags: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['content', 'tags'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{"content":"","tags":[]}';
      res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to draft Seed post right now.';
      res.status(500).json({ error: msg });
    }
  });

  // AI-powered executive profile bio synthesis endpoint
  app.post('/api/rust/polish-bio', async (req: Request, res: Response) => {
    const { name, role, organization, currentBio, achievements, skills } = req.body as {
      name?: string;
      role?: string;
      organization?: string;
      currentBio?: string;
      achievements?: string[];
      skills?: string[];
    };

    try {
      const ai = getGeminiClient();
      const contextLines = [
        `Name: ${name || 'Jennies Vance'}`,
        `Role: ${role || 'Head of AI Product & Systems Architecture'}`,
        `Organization: ${organization || 'Cronium Core Lab'}`,
        currentBio ? `Current bio: ${currentBio}` : '',
        achievements?.length ? `Achievements: ${achievements.join('; ')}` : '',
        skills?.length ? `Skills: ${skills.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Synthesize a crisp, authoritative 2-sentence Cronium executive profile bio from these details:\n${contextLines}`,
        system_instruction:
          'You are Rust, Cronium Pro AI Profile Editor. Write concise, authentic technical bios with zero buzzword fluff or exclamation marks. Return JSON with a single "bio" string.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              bio: { type: 'string' },
            },
            required: ['bio'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{"bio":""}';
      res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to synthesize profile bio right now.';
      res.status(500).json({ error: msg });
    }
  });

  // Fast, unique, input-relevant peer replies for both Direct Messages and Nest Channels
  app.post('/api/chat/reply', async (req: Request, res: Response) => {
    const {
      kind = 'dm',
      userMessage,
      userName = 'Jennies',
      responderName,
      responderRole,
      responderBio,
      responderLocation,
      responderSkills,
      nestName,
      channelName,
      recentMessages = [],
      previousReplies = [],
    } = req.body as {
      kind?: 'dm' | 'channel';
      userMessage?: string;
      userName?: string;
      responderName?: string;
      responderRole?: string;
      responderBio?: string;
      responderLocation?: string;
      responderSkills?: string[];
      nestName?: string;
      channelName?: string;
      recentMessages?: Array<{ sender: string; content: string }>;
      previousReplies?: string[];
    };

    if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
      res.status(400).json({ error: 'userMessage is required.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const firstUser = String(userName || 'Jennies').split(' ')[0];
      const historyBlock = Array.isArray(recentMessages) && recentMessages.length > 0
        ? recentMessages
            .slice(-6)
            .map((m) => `${m.sender}: ${m.content}`)
            .join('\n')
        : '';
      const avoidBlock = Array.isArray(previousReplies) && previousReplies.length > 0
        ? previousReplies
            .slice(-8)
            .map((r) => `- "${r}"`)
            .join('\n')
        : '';

      const systemInstruction = [
        `You are ${responderName || 'a Cronium member'}, a real human professional (${responderRole || 'Builder'}${responderLocation ? `, based in ${responderLocation}` : ''}).`,
        responderBio ? `Background: ${responderBio}` : '',
        Array.isArray(responderSkills) && responderSkills.length > 0
          ? `Areas you know well: ${responderSkills.slice(0, 4).join(', ')}.`
          : '',
        kind === 'channel'
          ? `Context: You are replying inside the #${channelName || 'general'} channel of the "${nestName || 'Cronium'}" community Nest.`
          : `Context: You are replying in a private 1-on-1 direct message chat with ${firstUser}.`,
        'Rules:',
        '- Directly answer, react to, or build on the exact thing the user just said.',
        '- Sound completely natural, warm, and human—like a real friend or peer texting in plain, everyday language without heavy jargon. Keep it to 1-2 short, specific sentences (12-38 words).',
        '- Never use generic canned openers like "Great question!", "Love that update!", "Really appreciate you sharing that!", or "Count me in!"',
        '- Vary your sentence structure, tone, and vocabulary every single time so no two replies sound alike.',
        '- Output ONLY the plain reply text with no quotes, no speaker prefix, and no markdown formatting.',
        avoidBlock ? `Do NOT repeat or closely echo any of these previous replies:\n${avoidBlock}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const prompt = [
        historyBlock ? `Recent conversation:\n${historyBlock}` : '',
        `Latest message from ${firstUser}: ${userMessage.trim()}`,
        `Write ${responderName || 'your'}'s immediate, relevant reply:`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const reply = (interaction.output_text || '')
        .trim()
        .replace(/^["'“]+|["'”]+$/g, '')
        .replace(new RegExp(`^${(responderName || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*`, 'i'), '')
        .trim();

      if (!reply) {
        res.status(502).json({ error: 'Empty reply generated.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate chat reply right now.';
      res.status(500).json({ error: msg });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*path}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cronium server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
