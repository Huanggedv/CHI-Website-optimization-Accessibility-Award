/**
 * Per-session access information (fictional sample data for the prototype).
 * captions = live captions (CART) on the room screen; asl = ASL interpreters booked;
 * recorded = video with captions after the conference; sensory = what to expect in the room.
 */
export interface SessionAccess {
  captions: boolean
  asl: boolean
  recorded: boolean
  sensory: ('loud' | 'flashing')[]
}

const A = (captions: boolean, asl: boolean, recorded: boolean, sensory: SessionAccess['sensory'] = []): SessionAccess => ({ captions, asl, recorded, sensory })

export const sessionAccess: Record<string, SessionAccess> = {
  'ai-shared-control': A(true, false, true),
  'access-beyond-compliance': A(true, true, true),
  'tangible-futures': A(false, false, false, ['loud']),
  'community-moderation': A(true, true, true),
  'wellbeing-boundaries': A(true, false, true),
  'creative-tools': A(false, false, false),
  'robots-in-public': A(true, false, true),
  'learning-together': A(true, true, true),
  'healthcare-handoffs': A(true, false, false),
  'platform-labor': A(true, false, true),
  'privacy-practice': A(true, false, true),
  'voice-and-sound': A(true, false, false, ['loud']),
  'climate-adaptation': A(true, true, true),
  'playful-bodies': A(false, false, false, ['loud', 'flashing']),
  'methods-and-power': A(true, false, true),
}

export const noAccessInfo: SessionAccess = A(false, false, false)
