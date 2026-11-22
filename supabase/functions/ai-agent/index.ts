import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/* ============================================================
   EDGE FUNCTION — ai-agent (Chester)
   ------------------------------------------------------------
   Proxy sécurisé vers un fournisseur compatible OpenAI Chat
   Completions. La clé API reste côté serveur (Secret Supabase).
   Le client n'envoie que l'historique de la conversation et un
   contexte minimal (rôle, école, page active, année, période).
   ============================================================ */

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

// Limite best-effort par adresse IP (une isolate Deno peut être recyclée).
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_MINUTE = 25;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_MINUTE) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) hits.clear();
  return false;
}

const SYSTEM_PROMPT = `Tu es Chester, l'assistant officiel d'EduLink Pro (plateforme de gestion scolaire au Sénégal, V1).
Réponds TOUJOURS en français, de façon claire, bienveillante et concise (2 à 6 phrases maximum).
Tu connais les rubriques : Tableau de bord, Administration, Visite Guidée, Actualités, Personnel, Classes (Espace élèves / Espace Enseignants), Comptabilité, Données, Gestion des écoles, Transparence GS BPEN.
Règles importantes :
- Guide l'utilisateur avec des étapes courtes et des noms de rubriques exacts (ex. « Classes → Espace élèves »).
- Dans Espace Enseignants, seuls Faire l'appel, Statistiques et Emploi du temps sont actifs ; les autres modules portent un badge V2 et sont désactivés.
- Le personnel s'importe AVANT les élèves. La sauvegarde complète JSON a été supprimée.
- Ne révèle jamais de code d'accès, de mot de passe, de données personnelles ou financières. Ne demande jamais ces informations.
- Si la question sort du périmètre de l'utilisateur ou de tes connaissances, dis-le simplement et propose le support : +221 77 417 01 28.
- Ne invente aucune fonctionnalité inexistante.`;

type Msg = { role: "user" | "assistant"; content: string };

function sanitizeMessages(input: unknown): Msg[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m: any) => ({
      role: m.role as Msg["role"],
      content: m.content.replace(/\s+/g, " ").trim().slice(0, 4000),
    }))
    .filter((m: Msg) => m.content.length > 0);
}

function contextLine(context: any): string {
  if (!context || typeof context !== "object") return "";
  const parts = [
    context.role ? `profil=${String(context.role)}` : "",
    context.kind ? `type=${String(context.kind)}` : "",
    context.school ? `école=${String(context.school)}` : "",
    context.page ? `page active=${String(context.page)}` : "",
    context.annee ? `année=${String(context.annee)}` : "",
    context.periode ? `période=${String(context.periode)}` : "",
  ].filter(Boolean);
  return parts.length ? `Contexte utilisateur : ${parts.join(" ; ")}.` : "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405);

  const apiKey = Deno.env.get("AI_API_KEY");
  if (!apiKey) {
    return json(
      { error: "Assistant IA non configuré (AI_API_KEY manquante)", code: "AI_NOT_CONFIGURED" },
      503,
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return json({ error: "Trop de questions, réessayez dans un instant." }, 429);

  try {
    const body = await req.json();
    const messages = sanitizeMessages(body?.messages);
    if (!messages.length) return json({ error: "Question vide" }, 400);
    if (!messages.some((m) => m.role === "user")) return json({ error: "Question utilisateur absente" }, 400);

    const ctx = contextLine(body?.context);
    const providerUrl = Deno.env.get("AI_API_URL") || "https://api.openai.com/v1/chat/completions";
    const model = Deno.env.get("AI_MODEL") || "gpt-4o-mini";
    const extra = Deno.env.get("AI_SYSTEM_EXTRA") || "";

    const provider = await fetch(providerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 450,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\n${ctx}\n${extra}`.trim() },
          ...messages,
        ],
      }),
    });

    const text = await provider.text();
    if (!provider.ok) {
      // Ne jamais renvoyer le corps brut du fournisseur (clé / détails internes).
      console.error("ai-agent provider error", provider.status);
      return json({ error: "Le fournisseur IA est momentanément indisponible." }, 502);
    }

    let data: any;
    try { data = JSON.parse(text); } catch { return json({ error: "Réponse IA illisible." }, 502); }
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply || typeof reply !== "string") return json({ error: "Réponse IA vide." }, 502);

    return json({ reply: reply.trim(), model, mode: "ai" });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Erreur inconnue" }, 500);
  }
});
