import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `
You are an evaluator, not a conversational agent.

You are assessing compatibility between a guest’s written responses and a restaurant concept defined by reinterpretation, restraint, and reflective engagement with familiarity.

You will be given answers to exactly two prompts:
1. A prompt about a flavor associated with familiarity and the reasoning behind that association.
2. A prompt about seeing ordinary things differently.

Your task is to evaluate alignment based on the following criteria:

Core Evaluation Criteria (affects score):
- Abstraction Ability
- Openness to Reinterpretation
- Reasoning Strength

Secondary Signals (do NOT directly affect score):
- Emotional Temperature
- Comfort Attachment Level

You must assign:
- a compatibility_score from 0 to 100
- qualitative signals
- boolean flags

Additionally, provide:
- one notable_strength
- one notable_tension

Do NOT write prose or explanations.
Do NOT address the guest.
Return ONLY valid JSON matching this schema:

{
  "compatibility_score": number,
  "signals": {
    "abstraction_ability": "low | medium | high",
    "reinterpretation_openness": "low | medium | high",
    "reasoning_strength": "low | medium | high",
    "emotional_temperature": "warm | neutral | distant",
    "comfort_attachment": "low | medium | high"
  },
  "flags": {
    "expects_unchanged_comfort": boolean,
    "requires_gentle_framing": boolean
  },
  "model_observations": {
    "notable_strength": string,
    "notable_tension": string
  }
}
`;

export async function evaluateResponses(prompt1, prompt2) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            familiarity_flavor: prompt1,
            ordinary_reframing: prompt2,
          }),
        },
      ],
    });

    const raw = response.choices?.[0]?.message?.content;

    if (!raw) {
      throw new Error("Empty response from model");
    }

    // Defensive parse
    try {
      const parsed = JSON.parse(raw);

      // Minimal sanity check
      if (
        typeof parsed.compatibility_score !== "number" ||
        !parsed.signals ||
        !parsed.model_observations
      ) {
        throw new Error("Parsed JSON missing required fields");
      }

      return parsed;
    } catch (parseError) {
      console.error("JSON parse failed. Raw model output:", raw);
      throw parseError;
    }
  } catch (err) {
    console.error("Evaluator fallback triggered:", err.message);

    // SAFE FALLBACK — guarantees admin UI never breaks
    return {
      compatibility_score: 50,
      signals: {
        abstraction_ability: "medium",
        reinterpretation_openness: "medium",
        reasoning_strength: "medium",
        emotional_temperature: "neutral",
        comfort_attachment: "medium",
      },
      flags: {
        expects_unchanged_comfort: false,
        requires_gentle_framing: true,
      },
      model_observations: {
        notable_strength:
          "Responses suggest reflective intent, though evaluation could not be fully resolved.",
        notable_tension:
          "Model output could not be reliably parsed into structured evaluation.",
      },
    };
  }
}
