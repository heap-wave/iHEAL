export type SymptomOption = { id: string; label: string; emoji?: string };
export type SymptomGroup = { title: string; options: SymptomOption[]; perimenopauseOnly?: boolean };

export function makeSymptomOptions(prefix: string, labels: string[], emojis?: string[]): SymptomOption[] {
  return labels.map((label, index) => ({ id: `${prefix}-${index}`, label, ...(emojis?.[index] ? { emoji: emojis[index] } : {}) }));
}

const MOOD_EMOJIS = [
  '😌', '😊', '⚡', '😏',
  '🎢', '😤', '😢', '😰', '😞',
  '😔', '🌀', '😴', '😐', '😕', '🫥',
];

export const SYMPTOM_GROUPS: SymptomGroup[] = [
  {
    title: 'Moods',
    options: makeSymptomOptions('mood', [
      'Calm', 'Happy', 'Energetic', 'Frisky',
      'Mood swings', 'Irritated', 'Sad', 'Anxious', 'Depressed',
      'Feeling guilty', 'Obsessive thoughts', 'Low energy', 'Apathetic', 'Confused', 'Very self-critical',
    ], MOOD_EMOJIS),
  },
  {
    title: 'Pain & body',
    options: makeSymptomOptions('pain', [
      'Cramps', 'Tender breasts', 'Headache', 'Migraine', 'Backache', 'Joint or muscle pain',
    ]),
  },
  {
    title: 'Energy & sleep',
    options: makeSymptomOptions('energy', ['Fatigue', 'Insomnia']),
  },
  {
    title: 'Skin & hair',
    options: makeSymptomOptions('skin', ['Acne', 'Dry skin', 'Itchy skin']),
  },
  {
    title: 'Digestion & appetite',
    options: makeSymptomOptions('digest', ['Bloating', 'Cravings', 'Nausea', 'Diarrhea', 'Constipation', 'Indigestion']),
  },
  {
    title: 'Menstrual flow',
    options: makeSymptomOptions('flow', ['Light', 'Medium', 'Heavy', 'Blood clots']),
  },
  {
    title: 'Vaginal discharge',
    options: makeSymptomOptions('discharge', ['No discharge', 'Creamy', 'Watery', 'Sticky', 'Egg white', 'Spotting', 'Unusual']),
  },
  {
    title: 'Sex & sex drive',
    options: makeSymptomOptions('sex', [
      "Didn't have sex", 'Protected sex', 'Unprotected sex', 'Oral sex', 'Anal sex', 'Masturbation',
      'High sex drive', 'Neutral sex drive', 'Low sex drive',
    ]),
  },
  {
    title: 'Ovulation tests',
    options: makeSymptomOptions('ovulation', ["Didn't take tests", 'Positive', 'Negative', 'Ovulation: my method']),
  },
  {
    title: 'Pregnancy tests',
    options: makeSymptomOptions('pregnancy-test', ["Didn't take tests", 'Positive', 'Faint line', 'Negative']),
  },
  {
    title: 'More body & wellbeing',
    options: makeSymptomOptions('more', [
      'Dizziness', 'Fainting', 'Pelvic heaviness', 'Ovulation pain', 'Breast swelling', 'Hair loss',
      'Brittle nails', 'Brain fog', 'Forgetfulness', 'Dry eyes', 'Nightmares', 'Restlessness',
    ]),
  },
  {
    title: 'Perimenopause symptoms',
    perimenopauseOnly: true,
    options: makeSymptomOptions('peri', ['Hot flashes', 'Night sweats', 'Heart palpitations']),
  },
];

export const SYMPTOM_LABELS: Record<string, string> = Object.fromEntries(
  SYMPTOM_GROUPS.flatMap((group) => group.options.map((option) => [option.id, option.label])),
);

export const PERI_SYMPTOM_IDS = SYMPTOM_GROUPS.find((group) => group.perimenopauseOnly)?.options.map((option) => option.id) ?? [];
