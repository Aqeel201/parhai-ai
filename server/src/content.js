// Static study content served by the API (same sample data the app uses offline).
export const subjects = [
  { id: 'biology', name: 'Biology', icon: 'leaf', solved: 42, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry'] },
  { id: 'chemistry', name: 'Chemistry', icon: 'flask', solved: 28, color: '#0EA5A4', bg: '#E3F7F6', levels: ['entry', 'bs'] },
  { id: 'physics', name: 'Physics', icon: 'atom', solved: 15, color: '#2D9CDB', bg: '#E8F4FB', levels: ['entry', 'bs'] },
  { id: 'maths', name: 'Maths', icon: 'pi', solved: 11, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry', 'bs'] },
  { id: 'english', name: 'English', icon: 'text', solved: 9, color: '#F04F5E', bg: '#FDECEE', levels: ['entry', 'competitive'] },
  { id: 'reasoning', name: 'Reasoning', icon: 'bulb', solved: 6, color: '#FF9F1C', bg: '#FFF4E0', levels: ['entry', 'competitive'] },
];

const bio = [
  { q: 'Which organelle is the site of protein synthesis in a cell?', options: ['Ribosome', 'Lysosome', 'Golgi apparatus', 'Centriole'], correct: 0, explain: 'Ribosomes read mRNA and join amino acids into proteins. Lysosomes digest; the Golgi packs and ships proteins.' },
  { q: 'The powerhouse of the cell is the:', options: ['Nucleus', 'Mitochondrion', 'Vacuole', 'Ribosome'], correct: 1, explain: 'Mitochondria make most of the cell’s ATP by aerobic respiration.' },
  { q: 'Which molecule carries amino acids to the ribosome?', options: ['mRNA', 'rRNA', 'tRNA', 'DNA'], correct: 2, explain: 'tRNA brings the matching amino acid using its anticodon.' },
  { q: 'Cell membrane is mainly made of:', options: ['Cellulose', 'Phospholipids and proteins', 'Chitin', 'Starch'], correct: 1, explain: 'The fluid mosaic model: a phospholipid bilayer with proteins.' },
  { q: 'Which organelle contains digestive enzymes?', options: ['Lysosome', 'Peroxisome', 'Ribosome', 'Plastid'], correct: 0, explain: 'Lysosomes hold hydrolytic enzymes that break down waste.' },
];
export const quizzes = {
  'mdcat-biology': { topic: 'mdcat-biology', title: 'Mock test', exam: 'MDCAT', subject: 'Biology', questions: Array.from({ length: 20 }, (_, i) => ({ id: 'b' + i, tag: 'Past-paper style MCQ', ...bio[i % bio.length] })) },
  'mdcat-chemistry': {
    topic: 'mdcat-chemistry', title: 'Quick quiz', exam: 'MDCAT', subject: 'Chemistry',
    questions: [
      { id: 'c1', tag: 'Concept MCQ', q: 'The bond angle in methane (CH₄) is:', options: ['180°', '120°', '109.5°', '104.5°'], correct: 2, explain: 'CH₄ is sp³ hybridised, so it is tetrahedral with 109.5°.' },
      { id: 'c2', tag: 'Concept MCQ', q: 'Hybridisation of carbon in ethyne (C₂H₂) is:', options: ['sp', 'sp²', 'sp³', 'dsp²'], correct: 0, explain: 'A triple bond leaves two electron domains: sp, linear, 180°.' },
      { id: 'c3', tag: 'Concept MCQ', q: 'pH of a neutral solution at 25 °C is:', options: ['0', '7', '14', '1'], correct: 1, explain: '[H⁺] = 10⁻⁷ M so pH = 7.' },
      { id: 'c4', tag: 'Concept MCQ', q: 'Which is the most electronegative element?', options: ['Oxygen', 'Chlorine', 'Fluorine', 'Nitrogen'], correct: 2, explain: 'Fluorine has the highest electronegativity (3.98).' },
      { id: 'c5', tag: 'Concept MCQ', q: 'Avogadro’s number is about:', options: ['6.02 × 10²³', '3.0 × 10⁸', '9.8', '1.6 × 10⁻¹⁹'], correct: 0, explain: 'One mole contains 6.02 × 10²³ particles.' },
    ],
  },
  'ecat-physics': {
    topic: 'ecat-physics', title: 'Quick quiz', exam: 'ECAT', subject: 'Physics',
    questions: [
      { id: 'p1', tag: 'Numerical MCQ', q: 'A car goes from 0 to 20 m/s in 5 s. Its acceleration is:', options: ['2 m/s²', '4 m/s²', '5 m/s²', '100 m/s²'], correct: 1, explain: 'a = Δv/t = 20/5 = 4 m/s².' },
      { id: 'p2', tag: 'Concept MCQ', q: 'SI unit of force is:', options: ['Joule', 'Watt', 'Newton', 'Pascal'], correct: 2, explain: '1 N = 1 kg·m/s².' },
      { id: 'p3', tag: 'Numerical MCQ', q: 'Weight of a 10 kg mass (g = 10 m/s²) is:', options: ['1 N', '10 N', '100 N', '1000 N'], correct: 2, explain: 'W = mg = 10 × 10 = 100 N.' },
      { id: 'p4', tag: 'Concept MCQ', q: 'Which quantity is a vector?', options: ['Speed', 'Mass', 'Displacement', 'Time'], correct: 2, explain: 'Displacement has both size and direction.' },
      { id: 'p5', tag: 'Concept MCQ', q: 'Kinetic energy formula is:', options: ['mgh', '½mv²', 'Fd', 'mv'], correct: 1, explain: 'KE = ½mv².' },
    ],
  },
};

export const decks = {
  hybridisation: {
    id: 'hybridisation', title: 'Hybridisation', subtitle: 'MDCAT Chemistry',
    cards: [
      { id: 'h1', front: 'What shape and bond angle does each hybridisation give?', rows: [{ k: 'sp', v: 'Linear · 180°' }, { k: 'sp²', v: 'Trigonal planar · 120°' }, { k: 'sp³', v: 'Tetrahedral · 109.5°' }], tip: 'Memory tip: “More p, smaller angle.”', example: 'Example: CH₄ is sp³, so its H–C–H angle is 109.5°.' },
      { id: 'h2', front: 'Hybridisation of carbon in ethene (C₂H₄)?', back: 'sp² — one double bond, trigonal planar, 120°.', tip: 'Memory tip: double bond → sp².', example: 'Each C has 3 electron domains.' },
      { id: 'h3', front: 'Hybridisation of N in ammonia (NH₃)?', back: 'sp³ — with one lone pair, so the shape is pyramidal (107°).', tip: 'Lone pairs squeeze the angle.', example: 'H₂O is also sp³, bent, 104.5°.' },
      { id: 'h4', front: 'How many σ and π bonds in ethyne (C₂H₂)?', back: '3 σ bonds and 2 π bonds.', tip: 'Triple bond = 1 σ + 2 π.', example: 'H–C≡C–H' },
      { id: 'h5', front: 'Which has more s-character: sp or sp³?', back: 'sp (50% s) vs sp³ (25% s).', tip: 'More s → shorter, stronger bond.', example: 'C–H in ethyne is shortest.' },
    ],
  },
  'cell-biology': {
    id: 'cell-biology', title: 'Cell biology', subtitle: 'MDCAT Biology',
    cards: [
      { id: 'b1', front: 'Site of protein synthesis?', back: 'Ribosomes', tip: 'R for Ribosome, R for “make pRotein”.', example: 'Found free or on rough ER.' },
      { id: 'b2', front: 'Powerhouse of the cell?', back: 'Mitochondria — make ATP by aerobic respiration.', tip: 'Has its own DNA.', example: 'Muscle cells have many.' },
      { id: 'b3', front: 'Function of Golgi apparatus?', back: 'Modifies, packs and ships proteins and lipids.', tip: 'The cell’s post office.', example: 'Forms lysosomes too.' },
      { id: 'b4', front: 'Suicide bags of the cell?', back: 'Lysosomes', tip: 'They hold digestive enzymes.', example: 'Autolysis.' },
      { id: 'b5', front: 'Model of cell membrane?', back: 'Fluid mosaic model (Singer & Nicolson, 1972).', tip: 'Phospholipid sea, protein icebergs.', example: '' },
    ],
  },
};

export function demoProgress(name = 'Ayesha') {
  return {
    streak: 12, best: 19, freezes: 2, week: [true, true, true, true, true, false, false],
    questions: 86, accuracy: 78, studyTime: '5h 40m', minutes: [20, 36, 28, 42, 52, 6, 4],
    mastery: [
      { label: 'Biology · Cell structure', pct: 72, color: '#0E9F6E' },
      { label: 'Chemistry · Bonding', pct: 58, color: '#0EA5A4' },
      { label: 'Physics · Motion', pct: 44, color: '#2D9CDB' },
    ],
    group: {
      name: 'MDCAT 2027', rank: 3, friends: 5,
      members: [
        { name: 'Hamza', xp: 1420 }, { name: 'Sana', xp: 1310 }, { name: `${name.split(' ')[0]} (you)`, xp: 1180, me: true },
        { name: 'Bilal', xp: 960 }, { name: 'Zainab', xp: 870 }, { name: 'Usman', xp: 640 },
      ],
    },
  };
}
