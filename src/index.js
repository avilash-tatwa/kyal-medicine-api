import { routeTurnWithClef } from "./router/clefRouter.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // 1. Clef Decision Router Endpoint
    if (request.method === "POST" && url.pathname === "/route") {
      const { transcript, last_agent_message } = await request.json();
      const answers = await routeTurnWithClef(env, transcript, last_agent_message);
      const intent = answers.turn_intent;

      let action = "fallback_to_llm";
      if (intent.confidence >= 0.75) {
        if (intent.choice === "quantity_only") action = "fast_note_quantity";
        else if (intent.choice === "confirm_order") action = "fast_close_order";
        else if (intent.choice === "medicine_lookup") action = "run_medicine_lookup";
      }

      return Response.json({ action, answers }, { headers: corsHeaders });
    }

    // 2. Medicine Search Endpoint (placeholder until we plug in your Odia + batch search)
    if (request.method === "POST" && url.pathname === "/") {
      const body = await request.json();
      return Response.json(
        { status: "ready", received_query: body.query || body.queries },
        { headers: corsHeaders }
      );
    }

    return Response.json({ error: "Not found" }, { status: 404, headers: corsHeaders });
  }
};
