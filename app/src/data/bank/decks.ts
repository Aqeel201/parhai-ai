// Flashcard decks (original content). Cards use either `back` or a small table in `rows`.
import type { Deck } from '../types';

export const deckBank: (Deck & { subject: string; icon: 'leaf' | 'flask' | 'atom' | 'pi' | 'text' | 'bulb' })[] = [
  {
    id: 'hybridisation', title: 'Hybridisation', subtitle: 'MDCAT Chemistry', subject: 'chemistry', icon: 'flask',
    cards: [
      { id: 'h1', front: 'What shape and bond angle does each hybridisation give?', rows: [{ k: 'sp', v: 'Linear · 180°' }, { k: 'sp²', v: 'Trigonal planar · 120°' }, { k: 'sp³', v: 'Tetrahedral · 109.5°' }], tip: 'Memory tip: “More p, smaller angle.”', example: 'CH₄ is sp³, so its H–C–H angle is 109.5°.' },
      { id: 'h2', front: 'Hybridisation of carbon in ethene (C₂H₄)?', back: 'sp² — one double bond, trigonal planar, 120°.', tip: 'Double bond → sp².', example: 'Each C has 3 electron domains.' },
      { id: 'h3', front: 'Hybridisation of N in ammonia (NH₃)?', back: 'sp³ — with one lone pair, so the shape is pyramidal (107°).', tip: 'Lone pairs squeeze the angle.', example: 'H₂O is also sp³, bent, 104.5°.' },
      { id: 'h4', front: 'How many σ and π bonds in ethyne (C₂H₂)?', back: '3 σ bonds and 2 π bonds.', tip: 'Triple bond = 1 σ + 2 π.', example: 'H–C≡C–H' },
      { id: 'h5', front: 'Which has more s-character: sp or sp³?', back: 'sp (50% s) vs sp³ (25% s).', tip: 'More s → shorter, stronger bond.', example: 'C–H in ethyne is the shortest.' },
      { id: 'h6', front: 'Hybridisation of carbon in CO₂?', back: 'sp — two double bonds, linear, 180°.', tip: 'Count domains, not bonds.', example: 'O=C=O' },
      { id: 'h7', front: 'Hybridisation of B in BF₃?', back: 'sp² — three bond pairs, no lone pair, trigonal planar.', tip: 'Boron has only 3 valence electrons.', example: 'BF₃ is a Lewis acid.' },
      { id: 'h8', front: 'Hybridisation of P in PCl₅?', back: 'sp³d — trigonal bipyramidal (90° and 120°).', tip: 'Five domains → sp³d.', example: 'SF₆ is sp³d² (octahedral).' },
    ],
  },
  {
    id: 'cell-biology', title: 'Cell biology', subtitle: 'MDCAT Biology', subject: 'biology', icon: 'leaf',
    cards: [
      { id: 'b1', front: 'Site of protein synthesis?', back: 'Ribosomes', tip: 'Free in cytoplasm or on rough ER.', example: 'Rough ER looks rough because of ribosomes.' },
      { id: 'b2', front: 'Powerhouse of the cell?', back: 'Mitochondria — make ATP by aerobic respiration.', tip: 'Has its own circular DNA.', example: 'Muscle cells have many.' },
      { id: 'b3', front: 'Function of the Golgi apparatus?', back: 'Modifies, packs and ships proteins and lipids.', tip: 'The cell’s post office.', example: 'Also forms lysosomes.' },
      { id: 'b4', front: '“Suicide bags” of the cell?', back: 'Lysosomes', tip: 'They hold hydrolytic enzymes.', example: 'Autolysis of old cells.' },
      { id: 'b5', front: 'Model of the cell membrane?', back: 'Fluid mosaic model (Singer & Nicolson, 1972).', tip: 'Phospholipid sea, protein icebergs.', example: '' },
      { id: 'b6', front: 'Which organelle does photosynthesis?', back: 'Chloroplast', tip: 'Light reaction: thylakoid. Calvin cycle: stroma.', example: 'Found in plant and algal cells.' },
      { id: 'b7', front: 'Smooth ER makes…', back: 'Lipids and steroids; also detoxifies drugs (liver).', tip: 'Smooth = no ribosomes.', example: '' },
      { id: 'b8', front: 'Prokaryotic vs eukaryotic ribosome size?', back: '70S in prokaryotes, 80S in eukaryotes.', tip: 'S = Svedberg unit (not additive).', example: '50S + 30S = 70S' },
    ],
  },
  {
    id: 'genetics', title: 'Genetics basics', subtitle: 'MDCAT Biology', subject: 'biology', icon: 'leaf',
    cards: [
      { id: 'g1', front: 'Base pairing in DNA?', rows: [{ k: 'A–T', v: '2 hydrogen bonds' }, { k: 'G–C', v: '3 hydrogen bonds' }], tip: 'RNA has U instead of T.', example: '' },
      { id: 'g2', front: 'Monohybrid cross ratio (F₂ phenotype)?', back: '3 : 1', tip: 'Genotype ratio is 1 : 2 : 1.', example: 'Tt × Tt' },
      { id: 'g3', front: 'Dihybrid cross ratio (F₂ phenotype)?', back: '9 : 3 : 3 : 1', tip: 'Law of independent assortment.', example: 'RrYy × RrYy' },
      { id: 'g4', front: 'Number of codons and stop codons?', back: '64 codons; 3 stop codons (UAA, UAG, UGA).', tip: 'AUG is the start codon.', example: '' },
      { id: 'g5', front: 'What is a test cross?', back: 'Crossing an organism with a homozygous recessive to find its genotype.', tip: 'Any recessive offspring → parent was heterozygous.', example: 'T? × tt' },
      { id: 'g6', front: 'Example of an X-linked recessive disorder?', back: 'Haemophilia or red-green colour blindness.', tip: 'More common in males (XY).', example: '' },
      { id: 'g7', front: 'Human chromosome number?', back: '46 in body cells (diploid), 23 in gametes (haploid).', tip: '22 pairs autosomes + 1 pair sex chromosomes.', example: '' },
    ],
  },
  {
    id: 'physics-formulas', title: 'Physics formulas', subtitle: 'ECAT & MDCAT Physics', subject: 'physics', icon: 'atom',
    cards: [
      { id: 'pf1', front: 'Equations of motion (constant a)?', rows: [{ k: '1', v: 'v = u + at' }, { k: '2', v: 's = ut + ½at²' }, { k: '3', v: 'v² = u² + 2as' }], tip: 'u = initial velocity.', example: '' },
      { id: 'pf2', front: 'Kinetic and potential energy?', rows: [{ k: 'KE', v: '½mv²' }, { k: 'PE', v: 'mgh' }], tip: 'Both measured in joules.', example: '' },
      { id: 'pf3', front: 'Ohm’s law?', back: 'V = IR', tip: 'Triangle: V on top, I and R below.', example: '5 V across 10 Ω → 0.5 A' },
      { id: 'pf4', front: 'Resistors in series and parallel?', rows: [{ k: 'Series', v: 'R = R₁ + R₂' }, { k: 'Parallel', v: '1/R = 1/R₁ + 1/R₂' }], tip: 'Parallel total is less than the smallest.', example: '' },
      { id: 'pf5', front: 'Wave speed?', back: 'v = fλ', tip: 'f in Hz, λ in metres.', example: '50 Hz × 2 m = 100 m/s' },
      { id: 'pf6', front: 'Simple pendulum period?', back: 'T = 2π√(L/g)', tip: 'Does not depend on mass.', example: '' },
      { id: 'pf7', front: 'Photon energy?', back: 'E = hf = hc/λ', tip: 'h = 6.63 × 10⁻³⁴ J s', example: '' },
      { id: 'pf8', front: 'Centripetal force?', back: 'F = mv²/r', tip: 'Always towards the centre.', example: '' },
    ],
  },
  {
    id: 'calculus', title: 'Calculus rules', subtitle: 'ECAT Maths', subject: 'maths', icon: 'pi',
    cards: [
      { id: 'c1', front: 'Power rule?', back: 'd/dx xⁿ = n xⁿ⁻¹', tip: 'Bring the power down, reduce by one.', example: 'd/dx x³ = 3x²' },
      { id: 'c2', front: 'Product rule?', back: '(uv)′ = u′v + uv′', tip: 'Both parts change, so two terms.', example: 'x² sin x → 2x sin x + x² cos x' },
      { id: 'c3', front: 'Quotient rule?', back: '(u/v)′ = (u′v − uv′) / v²', tip: '“Low d-high minus high d-low, over low squared.”', example: '' },
      { id: 'c4', front: 'Chain rule?', back: 'dy/dx = dy/du · du/dx', tip: 'Outside first, then multiply by inside.', example: '(3x + 1)⁵ → 15(3x + 1)⁴' },
      { id: 'c5', front: 'Derivatives of trig functions?', rows: [{ k: 'sin x', v: 'cos x' }, { k: 'cos x', v: '−sin x' }, { k: 'tan x', v: 'sec² x' }], tip: 'Co-functions get a minus sign.', example: '' },
      { id: 'c6', front: 'Derivatives of eˣ and ln x?', rows: [{ k: 'eˣ', v: 'eˣ' }, { k: 'ln x', v: '1/x' }], tip: '', example: '' },
      { id: 'c7', front: 'Basic integral of xⁿ?', back: '∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C, n ≠ −1', tip: 'Never forget + C.', example: '∫ 2x dx = x² + C' },
    ],
  },
  {
    id: 'english-vocab', title: 'Vocabulary builder', subtitle: 'English · entry tests', subject: 'english', icon: 'text',
    cards: [
      { id: 'e1', front: 'Abundant', back: 'Plentiful · opposite: scarce', tip: 'اردو: وافر', example: 'Pakistan has abundant sunshine.' },
      { id: 'e2', front: 'Meticulous', back: 'Very careful about details', tip: 'اردو: باریک بین', example: 'A meticulous student checks every step.' },
      { id: 'e3', front: 'Candid', back: 'Honest and direct · frank', tip: 'اردو: صاف گو', example: 'She gave a candid opinion.' },
      { id: 'e4', front: 'Benevolent', back: 'Kind and generous · opposite: malevolent', tip: 'اردو: مہربان', example: '' },
      { id: 'e5', front: 'Diligent', back: 'Hardworking and steady', tip: 'اردو: محنتی', example: 'Diligent revision beats last-night cramming.' },
      { id: 'e6', front: 'Ephemeral', back: 'Lasting a very short time', tip: 'اردو: عارضی', example: 'Exam stress is ephemeral; learning stays.' },
      { id: 'e7', front: 'Pragmatic', back: 'Practical, focused on what works', tip: 'اردو: عملی', example: '' },
      { id: 'e8', front: 'Lucid', back: 'Clear and easy to understand', tip: 'اردو: واضح', example: 'A lucid explanation.' },
    ],
  },
  {
    id: 'organic-groups', title: 'Functional groups', subtitle: 'MDCAT Chemistry', subject: 'chemistry', icon: 'flask',
    cards: [
      { id: 'o1', front: 'Alcohol functional group?', back: '–OH (hydroxyl)', tip: 'Ends in -ol.', example: 'Ethanol C₂H₅OH' },
      { id: 'o2', front: 'Aldehyde functional group?', back: '–CHO', tip: 'Ends in -al.', example: 'Methanal HCHO' },
      { id: 'o3', front: 'Ketone functional group?', back: 'C=O inside the chain (R–CO–R′)', tip: 'Ends in -one.', example: 'Propanone CH₃COCH₃' },
      { id: 'o4', front: 'Carboxylic acid functional group?', back: '–COOH', tip: 'Ends in -oic acid.', example: 'Ethanoic acid CH₃COOH' },
      { id: 'o5', front: 'Ester functional group?', back: '–COO–', tip: 'Acid + alcohol → ester + water.', example: 'Ethyl ethanoate' },
      { id: 'o6', front: 'Amine functional group?', back: '–NH₂', tip: 'Basic, like ammonia.', example: 'Methylamine CH₃NH₂' },
      { id: 'o7', front: 'General formulas of hydrocarbons?', rows: [{ k: 'Alkane', v: 'CₙH₂ₙ₊₂' }, { k: 'Alkene', v: 'CₙH₂ₙ' }, { k: 'Alkyne', v: 'CₙH₂ₙ₋₂' }], tip: 'Each π bond removes 2 H.', example: '' },
    ],
  },
];
