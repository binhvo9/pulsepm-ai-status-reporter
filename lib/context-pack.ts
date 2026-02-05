// lib/context-pack.ts
/**
 * Context Pack for PulsePM
 * - Project-specific knowledge
 * - Acts like lightweight RAG (no embeddings)
 */

export const PROJECT_CONTEXT = `
Project: PulsePM — AI Smart Status Reporter

Audience:
- Engineering Managers
- Product Managers
- Executives

Output Style:
- Concise
- Executive-ready
- Bullet points
- No fluff

Reporting Framework:
- Progress
- Risks
- Next Steps

Tone:
- Professional
- Clear
- Action-oriented

Constraints:
- Do NOT invent facts
- Reflect only what is provided in notes
- If information is missing, state it clearly
`;
