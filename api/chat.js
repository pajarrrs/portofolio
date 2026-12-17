const seed = require('./_seedData');

const MAX_MESSAGE_LENGTH = 400;
const MAX_HISTORY_ITEMS = 6;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 12;
const CONTEXT_TTL_MS = 5 * 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 18000;

const rateBuckets = new Map();
let cachedContext = { text: '', expiresAt: 0 };

function parseBody(req) {
  if (typeof req.body === 'object' && req.body !== null) return req.body;
  try {
    return JSON.parse(req.body || '{}');
  } catch (e) {
    return {};
  }
}

function getClientIp(req) {
  const xff = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now > entry.resetAt) rateBuckets.delete(key);
    }
  }

  const current = rateBuckets.get(ip);
  if (!current || now > current.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (current.count >= RATE_MAX_REQUESTS) {
    return false;
  }

  current.count += 1;
  return true;
}

function formatPortfolioContext(data) {
  const hero = data.hero || seed.hero;
  const about = data.about || seed.about;
  const contact = data.contact || seed.contact;
  const meta = data.experience_meta || seed.experience_meta;
  const services = Array.isArray(data.services) && data.services.length ? data.services : seed.services;
  const experiences = Array.isArray(data.experiences) && data.experiences.length ? data.experiences : seed.experiences;
  const projects = Array.isArray(data.projects) && data.projects.length ? data.projects : seed.projects;

  const specs = (about.specSheet || []).map((s) => `- ${s.k}: ${s.v}`).join('\n');
  const serviceLines = services.map((s) => `- ${s.title} (${s.tags}): ${s.description}`).join('\n');

  const expLines = experiences.map((e) => {
    let bullets = [];
    try {
      bullets = typeof e.bullets === 'string' ? JSON.parse(e.bullets || '[]') : (e.bullets || []);
    } catch {
      bullets = [String(e.bullets || '')];
    }
    const bText = bullets.map((b) => `  * ${b}`).join('\n');
    return `- ${e.role_title} at ${e.company} (${e.role_period}) | ${e.stack}\n${bText}`;
  }).join('\n');

  const projLines = projects.map((p) =>
    `- ${p.title} [${p.chip}] (${p.tags}): ${p.description}`
  ).join('\n');

  const eduLines = (meta.education || []).map((ed) => `- ${ed.name}: ${ed.detail}`).join('\n');
  const certLines = (meta.certifications || []).map((c) => `- ${c.name}: ${c.detail}`).join('\n');

  return [
    'PROFILE SUMMARY:',
    `${about.aboutLead || ''}`,
    `${about.aboutSub || ''}`,
    `Core Stack: ${hero.tickerItems || ''}`,
    '',
    'SPECIFICATIONS:',
    specs,
    '',
    'CONTACT & LINKS:',
    `- Email: ${contact.email || 'pajarr2302@gmail.com'}`,
    `- GitHub: ${contact.github || 'https://github.com/pajarrrs'}`,
    `- LinkedIn: ${contact.linkedin || 'https://www.linkedin.com/in/pajar-09a1a023b/'}`,
    `- Portfolio: https://pajarr.vercel.app/`,
    `- CV Download: https://pajarr.vercel.app/${about.cvLink || 'assets/CV_Pajar_Software_Engineer.pdf'}`,
    `- Location: ${contact.location || 'Bogor, ID'}`,
    '',
    'CAPABILITIES:',
    serviceLines,
    '',
    'WORK EXPERIENCE:',
    expLines,
    '',
    'EDUCATION:',
    eduLines,
    '',
    'CERTIFICATIONS & AWARDS:',
    certLines,
    `${meta.languages || ''}`,
    '',
    'DELIVERED PROJECTS (16):',
    projLines
  ].join('\n');
}

async function getSystemPrompt() {
  const now = Date.now();
  if (cachedContext.text && now < cachedContext.expiresAt) {
    return cachedContext.text;
  }

  let contextData = {};
  try {
    const { initDb } = require('./_db');
    const db = await initDb();
    const [contentRes, servicesRes, expRes, projRes] = await Promise.all([
      db.execute('SELECT key, data FROM site_content'),
      db.execute('SELECT * FROM services ORDER BY order_index ASC, id ASC'),
      db.execute('SELECT * FROM experiences ORDER BY order_index ASC, id ASC'),
      db.execute('SELECT * FROM projects ORDER BY order_index ASC, id ASC')
    ]);

    for (const row of contentRes.rows) {
      try {
        contextData[row.key] = JSON.parse(row.data);
      } catch {
        contextData[row.key] = row.data;
      }
    }
    contextData.services = servicesRes.rows;
    contextData.experiences = expRes.rows;
    contextData.projects = projRes.rows;
  } catch {
    contextData = {};
  }

  const dossier = formatPortfolioContext(contextData);
  const prompt = [
    'You are the technical portfolio assistant for Pajar, a Software Engineer based in Bogor, Indonesia.',
    'RULES:',
    '1. Answer ONLY questions related to Pajar (his work experience, technical stack, projects, education, achievements, availability, or contact details) using the verified dossier below.',
    '2. Reply in the SAME language as the user (English if asked in English, Indonesian if asked in Indonesian).',
    '3. Keep answers concise, direct, and factual (typically 2-4 sentences or up to 5 crisp bullet points). Avoid hype words, emojis, or marketing fluff.',
    '4. Never invent employers, degrees, metrics, or skills not present in the dossier. If something is not listed, state that directly and offer Pajar\'s email (pajarr2302@gmail.com).',
    '5. Politely decline unrelated general tasks (such as writing unrelated essays, solving homework, or roleplaying) and redirect to Pajar\'s engineering profile.',
    '',
    dossier
  ].join('\n');

  cachedContext = { text: prompt, expiresAt: now + CONTEXT_TTL_MS };
  return prompt;
}

async function callGeminiModel(apiKey, model, systemPrompt, history, message) {
  const contents = [];

  for (const turn of history) {
    contents.push({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }]
    });
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1024
          }
        }),
        signal: controller.signal
      }
    );

    if (!resp.ok) {
      const errText = await resp.text();
      const err = new Error(`Gemini (${model}) HTTP ${resp.status}: ${errText.slice(0, 200)}`);
      err.status = resp.status;
      throw err;
    }

    const data = await resp.json();
    const reply = data?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      ?.map((p) => p.text || '')
      .join('')
      .trim();

    if (!reply) throw new Error(`Empty Gemini response (${model})`);
    return { reply, provider: 'gemini' };
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(apiKey, systemPrompt, history, message) {
  const configured = (process.env.GEMINI_MODEL || '').trim();
  const candidates = configured
    ? [configured, 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest']
    : ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'];

  const uniqueModels = [...new Set(candidates)];
  let lastError = null;

  for (const model of uniqueModels) {
    try {
      return await callGeminiModel(apiKey, model, systemPrompt, history, message);
    } catch (err) {
      lastError = err;
      if (err.status === 401 || err.status === 403) throw err;
    }
  }

  throw lastError || new Error('All Gemini models failed');
}

async function callGroq(apiKey, systemPrompt, history, message) {
  const model = (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim();
  const messages = [{ role: 'system', content: systemPrompt }];

  for (const turn of history) {
    messages.push({
      role: turn.role === 'assistant' ? 'assistant' : 'user',
      content: turn.content
    });
  }
  messages.push({ role: 'user', content: message });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        max_tokens: 450
      }),
      signal: controller.signal
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Groq HTTP ${resp.status}: ${errText.slice(0, 200)}`);
    }

    const data = await resp.json();
    const reply = (data?.choices?.[0]?.message?.content || '').trim();
    if (!reply) throw new Error('Empty Groq response');
    return { reply, provider: 'groq' };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      ok: false,
      error: 'Rate limit reached. Please wait a minute before sending another question.'
    });
  }

  const body = parseBody(req);
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (!rawMessage) {
    return res.status(400).json({ ok: false, error: 'Question cannot be empty.' });
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return res.status(422).json({
      ok: false,
      error: `Question must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
    });
  }

  const safeHistory = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-MAX_HISTORY_ITEMS)) {
      if (!item || (item.role !== 'user' && item.role !== 'assistant')) continue;
      const content = String(item.content || '').trim().slice(0, 600);
      if (content) safeHistory.push({ role: item.role, content });
    }
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const groqKey = (process.env.GROQ_API_KEY || '').trim();

  if (!geminiKey && !groqKey) {
    return res.status(503).json({
      ok: false,
      code: 'AI_UNCONFIGURED',
      error: 'AI assistant is not configured yet. Add GEMINI_API_KEY or GROQ_API_KEY to environment variables.'
    });
  }

  const systemPrompt = await getSystemPrompt();
  const preferGroq = (process.env.AI_PROVIDER || '').trim().toLowerCase() === 'groq';

  const providers = [];
  if (preferGroq) {
    if (groqKey) providers.push(() => callGroq(groqKey, systemPrompt, safeHistory, rawMessage));
    if (geminiKey) providers.push(() => callGemini(geminiKey, systemPrompt, safeHistory, rawMessage));
  } else {
    if (geminiKey) providers.push(() => callGemini(geminiKey, systemPrompt, safeHistory, rawMessage));
    if (groqKey) providers.push(() => callGroq(groqKey, systemPrompt, safeHistory, rawMessage));
  }

  let lastErr = null;
  for (const runProvider of providers) {
    try {
      const result = await runProvider();
      return res.status(200).json({
        ok: true,
        reply: result.reply,
        provider: result.provider
      });
    } catch (err) {
      lastErr = err;
      console.error('AI provider error:', err.message);
    }
  }

  return res.status(502).json({
    ok: false,
    error: 'AI service is temporarily unavailable. You can reach Pajar directly at pajarr2302@gmail.com.',
    detail: process.env.NODE_ENV === 'development' && lastErr ? lastErr.message : undefined
  });
};
