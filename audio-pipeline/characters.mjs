// The two recurring voices. Directions are in English because the TTS models
// follow English stage directions best; the spoken words are always Egyptian Arabic.
export const CHARACTERS = {
  narrator: {
    nameAr: 'الحكّاءة',
    description: 'Warm, friendly Cairene Egyptian woman telling a story to a 4-year-old.',
    direction:
      'Perform the Arabic line below in natural, everyday Cairene Egyptian Arabic (Masri, not Modern Standard Arabic), ' +
      'as a warm, affectionate young Egyptian woman telling a story to a four-year-old girl named Hala (حلا). ' +
      'Smiling, conversational, gentle, with natural pauses — never like a newsreader, never a baby voice.',
  },
  zizo: {
    nameAr: 'زيزو الروبوت',
    description: 'Funny, playful, energetic Egyptian cartoon robot sidekick; slightly higher voice.',
    direction:
      'Perform the Arabic line below in natural Cairene Egyptian Arabic (Masri) as Zizo (زيزو), a funny, lovable cartoon robot ' +
      'who is Hala’s sidekick: bright, playful, energetic, slightly higher-pitched, with comic timing and clear Egyptian ' +
      'pronunciation. Friendly and silly, never scary, never mechanical-sounding.',
  },
}

/** Emotion words → per-provider hints */
export const EMOTION_HINT = {
  warm: { en: 'warm and welcoming', tag: '[warmly]' },
  excited: { en: 'excited and full of wonder', tag: '[excited]' },
  explaining: { en: 'calm, curious, explaining simply', tag: '[gently]' },
  proud: { en: 'proud and encouraging', tag: '[happily]' },
  storytelling: { en: 'soft storytelling, slow and dreamy', tag: '[softly]' },
  playful: { en: 'playful and cheeky', tag: '[playfully]' },
  surprised: { en: 'amazed and surprised', tag: '[surprised]' },
  silly: { en: 'silly and funny', tag: '[mischievously]' },
  celebrating: { en: 'celebrating, very happy', tag: '[excited]' },
  laughing: { en: 'amused, light laugh', tag: '[laughs]' },
}

/**
 * The same two characters in every language: the warm storyteller and Zizo.
 * Directions stay in English (the model follows English stage directions best);
 * only the language and accent they ask for change. Arabic uses CHARACTERS
 * above, unchanged, so approved Arabic recordings are never invalidated.
 */
export const CHARACTERS_BY_LOCALE = {
  'ar-EG': CHARACTERS,
  'en-US': {
    narrator: {
      name: 'Storyteller',
      description: 'Warm, friendly American woman telling a story to a 4-year-old.',
      direction:
        'Perform the English line below in natural, everyday General American English, ' +
        'as a warm, affectionate young American woman narrating a children’s cartoon for a four-year-old girl named Hala ' +
        '(pronounced HAH-lah). Smiling, conversational, gentle, clear and unhurried, with natural pauses — ' +
        'never like a newsreader, never a baby voice, never British.',
    },
    zizo: {
      name: 'Zizo the robot',
      description: 'Funny, playful, energetic cartoon robot sidekick; slightly higher voice.',
      direction:
        'Perform the English line below in natural General American English as Zizo, a funny, lovable cartoon robot ' +
        'who is Hala’s sidekick (Hala is pronounced HAH-lah): bright, playful, energetic, slightly higher-pitched, with comic ' +
        'timing and clear pronunciation, like a sidekick in an American preschool cartoon. Friendly and silly, never scary, ' +
        'never mechanical-sounding.',
    },
  },
  'de-DE': {
    narrator: {
      name: 'Erzählerin',
      description: 'Warm, friendly German woman telling a story to a 4-year-old.',
      direction:
        'Perform the German line below in natural standard German (Hochdeutsch as spoken in Germany, no regional dialect), ' +
        'as a warm, affectionate young German woman reading a bedtime story to a four-year-old girl named Hala ' +
        '(pronounced HAH-lah). Smiling, conversational, gentle, clear and unhurried, with natural pauses — ' +
        'never like a newsreader, never a baby voice.',
    },
    zizo: {
      name: 'Zizo der Roboter',
      description: 'Funny, playful, energetic cartoon robot sidekick; slightly higher voice.',
      direction:
        'Perform the German line below in natural standard German (Hochdeutsch, no dialect) as Zizo, a funny, lovable cartoon ' +
        'robot who is Hala’s sidekick (Hala is pronounced HAH-lah): bright, playful, energetic, slightly higher-pitched, with ' +
        'comic timing and clear pronunciation, like a sidekick in a German children’s cartoon. Friendly and silly, never ' +
        'scary, never mechanical-sounding.',
    },
  },
}
