/**
 * "Fala de verdade" (Real talk) drill content: how Brazilians really say everyday sentences.
 * The learner hears the spoken form, picks what it means, then sees the textbook form.
 * Pure data, kept next to the course so a native reviewer can check it in one place.
 */
export interface RealTalkCard {
  /** How it's really said (played with text-to-speech). */
  spoken: string;
  /** The textbook / written form. */
  written: string;
  /** English meaning: the correct option. */
  meaning: string;
  /** Two wrong meanings that a learner might plausibly pick. */
  wrong: [string, string];
  /** What changed between the written and the spoken form. */
  swaps: string[];
}

export const realTalkCards: RealTalkCard[] = [
  {
    spoken: 'Cê tá com fome?',
    written: 'Você está com fome?',
    meaning: 'Are you hungry?',
    wrong: ['I’m hungry.', 'We’re hungry.'],
    swaps: ['você → cê', 'está → tá'],
  },
  {
    spoken: 'Tô chegando!',
    written: 'Estou chegando!',
    meaning: 'I’m almost there!',
    wrong: ['Are you almost there?', 'We just got here!'],
    swaps: ['estou → tô'],
  },
  {
    spoken: 'A gente vai pra praia.',
    written: 'Nós vamos para a praia.',
    meaning: 'We’re going to the beach.',
    wrong: ['You’re going to the beach.', 'I went to the beach.'],
    swaps: ['nós vamos → a gente vai', 'para a → pra'],
  },
  {
    spoken: 'Cadê você?',
    written: 'Onde você está?',
    meaning: 'Where are you?',
    wrong: ['Who are you?', 'How are you?'],
    swaps: ['onde… está → cadê'],
  },
  {
    spoken: 'Tô cansado.',
    written: 'Estou cansado.',
    meaning: 'I’m tired.',
    wrong: ['You’re tired.', 'Are you tired?'],
    swaps: ['estou → tô'],
  },
  {
    spoken: 'Pra onde cê vai?',
    written: 'Para onde você vai?',
    meaning: 'Where are you going?',
    wrong: ['Where are we going?', 'When are you going?'],
    swaps: ['para → pra', 'você → cê'],
  },
  {
    spoken: 'Tá tudo bem.',
    written: 'Está tudo bem.',
    meaning: 'Everything’s fine.',
    wrong: ['I’m doing well.', 'It was all good.'],
    swaps: ['está → tá'],
  },
  {
    spoken: 'Cê tá brincando!',
    written: 'Você está brincando!',
    meaning: 'You’re kidding!',
    wrong: ['I’m kidding!', 'Let’s play!'],
    swaps: ['você está → cê tá'],
  },
  {
    spoken: 'Bora!',
    written: 'Vamos embora!',
    meaning: 'Let’s go!',
    wrong: ['Go away!', 'I’m leaving.'],
    swaps: ['vamos embora → bora'],
  },
  {
    spoken: 'Peraí!',
    written: 'Espera aí!',
    meaning: 'Hang on!',
    wrong: ['Over there!', 'Come here!'],
    swaps: ['espera aí → peraí'],
  },
  {
    spoken: 'Tô com saudade.',
    written: 'Estou com saudade.',
    meaning: 'I miss you.',
    wrong: ['You miss me.', 'I’m sad.'],
    swaps: ['estou → tô'],
  },
  {
    spoken: 'Vou pro Rio.',
    written: 'Vou para o Rio.',
    meaning: 'I’m going to Rio.',
    wrong: ['I’m from Rio.', 'We’re going to Rio.'],
    swaps: ['para o → pro'],
  },
  {
    spoken: 'A gente se vê!',
    written: 'Nós nos vemos!',
    meaning: 'See you around!',
    wrong: ['We saw you!', 'Look at us!'],
    swaps: ['nós nos vemos → a gente se vê'],
  },
  {
    spoken: 'Tá caro!',
    written: 'Está caro!',
    meaning: 'That’s expensive!',
    wrong: ['That’s cheap!', 'That’s my car!'],
    swaps: ['está → tá'],
  },
  {
    spoken: 'Cê tá bem?',
    written: 'Você está bem?',
    meaning: 'Are you OK?',
    wrong: ['I’m OK.', 'We’re OK.'],
    swaps: ['você está → cê tá'],
  },
  {
    spoken: 'Tava ótimo!',
    written: 'Estava ótimo!',
    meaning: 'It was great!',
    wrong: ['It’s great!', 'I’m great!'],
    swaps: ['estava → tava'],
  },
  {
    spoken: 'Tá na hora!',
    written: 'Está na hora!',
    meaning: 'It’s time!',
    wrong: ['I’m on time!', 'What time is it?'],
    swaps: ['está → tá'],
  },
  {
    spoken: 'Cê viu?',
    written: 'Você viu?',
    meaning: 'Did you see?',
    wrong: ['I saw it.', 'Are you coming?'],
    swaps: ['você → cê'],
  },
];
