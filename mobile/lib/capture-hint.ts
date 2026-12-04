// Copy of lib/utils/capture-hint.ts in the web app (the apps do not share code). Keep both in step.
// Spots capture text that reads like a request to an AI assistant rather than a
// task ("Can you plan my week?"). Quick Capture looks like a chat box, so some
// people type prompts into it. The hint only explains; it never blocks saving.

const ADDRESSES_ASSISTANT = /^(?:hey|hi|hello|ok(?:ay)?)?[\s,!]*(?:can|could|would|will) you\b|^(?:please|pls)\b|^help me\b|^i (?:want|need|would like) you\b|^(?:tell|give|show) me\b|^explain\b|^act as\b|^you are\b|^i'?m looking for (?:advice|help|ideas)\b/i
const QUESTION_WORD = /^(?:what|how|why|which|who|where|when|is|are|do|does|should)\b/i

export function looksLikePrompt(text: string): boolean {
  const value = text.trim()
  if (value.length < 8) return false
  if (ADDRESSES_ASSISTANT.test(value)) return true
  // A question about oneself ("What should I do first?") asks the app for advice.
  // "What to buy for Mom?" stays a plain note.
  if (QUESTION_WORD.test(value) && value.endsWith('?') && (value.length > 40 || /\b(?:you|i|my|me)\b/i.test(value))) return true
  // Several sentences of instructions read like a prompt, not an action.
  const sentences = value.split(/[.!?]+\s+/).filter((s) => s.trim().length > 0)
  return value.length > 120 && sentences.length >= 3
}

export const CAPTURE_EXAMPLES = [
  'Call Anna about the invoice',
  'Book a dentist appointment',
  'Send the Q3 report to Mark',
  'Buy a birthday gift for Mom',
  'Reply to the landlord about the lease',
]
