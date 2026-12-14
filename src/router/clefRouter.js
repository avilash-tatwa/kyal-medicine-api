export async function routeTurnWithClef(env, transcript, lastAgentMessage = "") {
  const response = await env.AI.run("@cf/cloudflare/clef-flash", {
    model: "clef-flash",
    state: {
      last_agent_message: lastAgentMessage,
      user_transcript: transcript
    },
    questions: {
      turn_intent: {
        type: "choice",
        instructions: "Classify the user's primary intent in this Odia/English pharmacy order call.",
        criteria: {
          medicine_lookup: "User is naming one or more medicines, tablets, syrups, or injections to order.",
          quantity_only: "User is only giving a quantity, number of strips/boxes/bottles/vials, or a number misheard as a timestamp like 10:00 or 15:00.",
          confirm_order: "User is confirming the order, saying yes/thik achi, or asking to finish.",
          readback_request: "User is asking the agent to repeat or list what has been noted so far.",
          other: "Transcript is garbled, off-topic, or requires human/LLM clarification."
        }
      },
      has_multiple_medicines: {
        type: "noul",
        instructions: "Does the user transcript mention more than one distinct medicine name in this turn?"
      },
      has_quantity_included: {
        type: "noul",
        instructions: "Did the user already include a quantity (strips, boxes, vials, bottles, or a number like 10:00/15:00) in this turn?"
      }
    }
  });

  return response.answers;
}
