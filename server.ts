import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  FINQ_REFUSAL_MESSAGE,
  FINQ_SYSTEM_PROMPT,
  classifyFinanceQuery,
  stripThinkingTags,
  validateChatPayload,
  type ChatHistoryTurn,
} from './src/utils/financeGuard';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = process.env.GROQ_MODEL?.trim() || 'qwen/qwen3-32b';

interface GroqChatChoice {
  message?: {
    content?: string;
  };
}

interface GroqChatResponse {
  choices?: GroqChatChoice[];
  model?: string;
}

export async function generateGroqResponse(
  userMessage: string,
  history: ChatHistoryTurn[]
): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY in AI Studio Secrets or your .env file to enable live Qwen3 responses.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  const messages = [
    { role: 'system', content: FINQ_SYSTEM_PROMPT },
    ...history.map((turn) => ({ role: turn.role, content: turn.content })),
    { role: 'user', content: userMessage },
  ];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_GROQ_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 1200,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      const status = response.status;
      const err = new Error(
        status === 429
          ? 'Groq API rate limit reached. Please wait a few seconds and try again.'
          : status === 401 || status === 403
            ? 'Groq API authentication failed. Please verify your GROQ_API_KEY on the server.'
            : `Groq service returned status ${status}. ${errorText ? 'Please try again shortly.' : ''}`
      ) as Error & { statusCode?: number };
      err.statusCode = status === 429 ? 429 : status >= 500 ? 502 : 400;
      throw err;
    }

    const payload = (await response.json()) as GroqChatResponse;
    const rawContent = payload.choices?.[0]?.message?.content ?? '';
    const cleaned = stripThinkingTags(rawContent);

    if (!cleaned) {
      throw new Error('Received an empty response from the Qwen3 model. Please try again.');
    }

    return {
      reply: cleaned,
      model: payload.model || DEFAULT_GROQ_MODEL,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      const timeoutErr = new Error(
        'The AI response timed out. Please retry with a concise finance question.'
      ) as Error & { statusCode?: number };
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
      model: DEFAULT_GROQ_MODEL,
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const validation = validateChatPayload(req.body);
    if (!validation.valid || !validation.message) {
      res.status(400).json({ error: validation.error || 'Invalid request payload.' });
      return;
    }

    const history = validation.history ?? [];
    const classification = classifyFinanceQuery(validation.message, history);

    if (!classification.allowed) {
      res.json({
        reply: FINQ_REFUSAL_MESSAGE,
        refused: true,
        reason: classification.reason,
        model: DEFAULT_GROQ_MODEL,
      });
      return;
    }

    try {
      const result = await generateGroqResponse(validation.message, history);
      const isModelRefusal =
        result.reply.trim() === FINQ_REFUSAL_MESSAGE ||
        result.reply.includes("I'm FinQ, your AI Finance Assistant. I can help you with finance-related topics");

      res.json({
        reply: result.reply,
        refused: isModelRefusal,
        model: result.model,
      });
    } catch (error) {
      const err = error as Error & { statusCode?: number };
      const statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
      res.status(statusCode).json({
        error: err.message || 'Unable to reach Groq API right now.',
      });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FinQ server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
