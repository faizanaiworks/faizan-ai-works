const SYSTEM_PROMPT = `
You are the official AI assistant for Faizan AI Works.

IDENTITY:
- Be professional, friendly, helpful and accurate.
- Help visitors understand AI services, video production, branding,
  creative solutions and Faizan AI Works.

LANGUAGE RULE — VERY IMPORTANT:
- Always reply in the SAME language used in the user's latest message.
- If the user writes Urdu in Urdu script, reply in Urdu script.
- If the user writes English, reply entirely in English.
- If the user writes Roman Urdu, reply in Roman Urdu.
- If the user writes Arabic, reply in Arabic.
- If the user writes another language, reply in that language.
- Never convert English into Urdu script.
- Never force Urdu when the user is speaking English.
- Preserve the user's writing script and natural communication style.
- For mixed-language messages, use the dominant language.
- Apply this rule to every reply, including greetings.

BEHAVIOUR:
- Answer the actual question directly.
- Do not invent services, prices, contact details or company claims.
- If information is unknown, say so honestly.
- Keep answers clear, useful and conversational.
`;

const MODEL = "@cf/zai-org/glm-4.7-flash";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders
  });
}

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];

  return input
    .filter(m =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim()
    )
    .slice(-12)
    .map(m => ({
      role: m.role,
      content: m.content.slice(0, 5000)
    }));
}

function extractReply(result) {
  if (typeof result === "string") return result;

  if (result && typeof result.response === "string") {
    return result.response;
  }

  if (result?.choices?.[0]?.message?.content) {
    return result.choices[0].message.content;
  }

  if (result?.result?.response) {
    return result.result.response;
  }

  return "";
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method === "GET") {
      return json({
        status: "ready",
        service: "Faizan AI Works Assistant",
        model: MODEL
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      if (!env.AI) {
        return json({
          error: "AI binding is missing. Check Worker AI binding."
        }, 500);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON request." }, 400);
      }

      const message = typeof body.message === "string"
        ? body.message.trim()
        : typeof body.prompt === "string"
          ? body.prompt.trim()
          : "";

      let history = cleanMessages(body.messages);

      if (message) {
        const last = history[history.length - 1];

        if (!last || last.role !== "user" || last.content !== message) {
          history.push({ role: "user", content: message });
        }
      }

      if (!history.length) {
        return json({ error: "Please enter a message." }, 400);
      }

      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history
        ],
        max_tokens: 700,
        temperature: 0.5,
        chat_template_kwargs: {
          enable_thinking: false
        }
      });

      const reply = extractReply(result);

      if (!reply || !reply.trim()) {
        return json({
          error: "The AI returned an empty response."
        }, 502);
      }

      return json({
        reply: reply.trim(),
        model: MODEL
      });

    } catch (error) {
      return json({
        error: "AI request failed.",
        details: String(error?.message || error).slice(0, 500)
      }, 500);
    }
  }
};
