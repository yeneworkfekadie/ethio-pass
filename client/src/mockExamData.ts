import { QuestionItem } from './types';

export const MOCK_EXAM_QUESTIONS: QuestionItem[] = [
  {
    id: 'EUEE_2016_MATH_Q01',
    subject: 'MATHEMATICS',
    grade: 12,
    year_ec: 2016,
    question_number: 1,
    question_text_latex:
      'What is the derivative of $f(x) = \\ln(\\sin(3x))$ with respect to $x$?',
    options: [
      {
        key: 'A',
        text: '$3\\cot(3x)$',
        is_correct: true,
      },
      {
        key: 'B',
        text: '$\\cot(3x)$',
        is_correct: false,
        misconception_trap: 'Forgot to apply chain rule factor of $3$ from $(3x)$',
        misconception_trap_amharic: 'የውስጠኛውን አንግል (3x) ዲሪቬቲቭ በ Chain Rule ማባዛት ተረሳ',
        misconception_trap_oromoo: 'Kallattii Chain Rule fayyadamuun baay\'isaa 3 dagatame',
      },
      {
        key: 'C',
        text: '$-3\\tan(3x)$',
        is_correct: false,
        misconception_trap: 'Confused $\\frac{\\cos(x)}{\\sin(x)}$ with $-\\tan(x)$',
        misconception_trap_amharic: 'የ $\\cos/\\sin$ ውጤት $\\cot$ መሆኑን ስተህ $-\\tan$ አድርገሃል',
        misconception_trap_oromoo: '$\\cos/\\sin$ gara $-\\tan$ jijjiiruun dogoggora uume',
      },
      {
        key: 'D',
        text: '$\\frac{1}{\\sin(3x)}$',
        is_correct: false,
        misconception_trap: 'Differentiated outer $\\ln(u)$ but forgot to multiply by $u\'$',
        misconception_trap_amharic: 'የውጪኛውን Logarithm ብቻ ሠርተህ የውስጡን Sine ማባዛት ተረሳ',
        misconception_trap_oromoo: 'Logarithm alaa qofa daldaltee isa keessaa dagatte',
      },
    ],
    correct_key: 'A',
    solution_latex:
      '$$\\text{By Chain Rule: } f\'(x) = \\frac{1}{\\sin(3x)} \\cdot \\frac{d}{dx}(\\sin(3x)) = \\frac{1}{\\sin(3x)} \\cdot (3\\cos(3x)) = 3\\cot(3x)$$',
    solution_amharic:
      'የዚህ ጥያቄ ቁልፍ **Chain Rule** ነው:\n1. በመጀመሪያ የ $\\ln(u)$ ዲሪቬቲቭ $\\frac{1}{u}$ ነው ($u = \\sin(3x)$).\n2. በመቀጠል የውስጠኛው $\\sin(3x)$ ዲሪቬቲቭ $3\\cos(3x)$ ይሆናል.\n3. ሁለቱን ስናባዛ: $\\frac{3\\cos(3x)}{\\sin(3x)} = 3\\cot(3x)$ ይሆናል።',
    solution_oromoo:
      'Furtuun gaaffii kanaa **Chain Rule** fayyadamuu dha:\n1. Jalqaba daldalli $\\ln(u)$ gara $\\frac{1}{u}$ ta\'a ($u = \\sin(3x)$).\n2. Itti aansuun daldalli keessaa $\\sin(3x)$ gara $3\\cos(3x)$ jijjiirama.\n3. Yeroo baay\'ifamu: $\\frac{3\\cos(3x)}{\\sin(3x)} = 3\\cot(3x)$ arganna.',
    curriculum_unit: 'Grade 12 Mathematics - Unit 3: Differential Calculus',
    concept_id: 'G12-MATH-DERIVATIVES',
    learning_objective: 'Apply chain rule to composite trigonometric and logarithmic functions',
    difficulty: 0.15,
  },
  {
    id: 'EUEE_2016_PHYS_Q02',
    subject: 'PHYSICS',
    grade: 12,
    year_ec: 2016,
    question_number: 2,
    question_text_latex:
      'A uniform meter rule of mass $0.2\\text{ kg}$ is pivoted at the $40\\text{ cm}$ mark. Where must a $0.4\\text{ kg}$ mass be hung to achieve horizontal static equilibrium?',
    options: [
      { key: 'A', text: 'At the $35\\text{ cm}$ mark', is_correct: true },
      {
        key: 'B',
        text: 'At the $45\\text{ cm}$ mark',
        is_correct: false,
        misconception_trap: 'Placed mass on same side of pivot as center of gravity, causing double clockwise torque',
        misconception_trap_amharic: 'ክብደቱን ከመደገፊያው (pivot) በተሳሳተ አቅጣጫ በማስቀመጥ ሚዛኑን አዛብተሃል',
      },
      {
        key: 'C',
        text: 'At the $30\\text{ cm}$ mark',
        is_correct: false,
        misconception_trap: 'Calculated distance from 0 cm instead of distance relative to the pivot at 40 cm',
        misconception_trap_amharic: 'ርቀቱን ከመደገፊያው (40cm) ፋንታ ከመነሻው (0cm) አስልተሃል',
      },
      {
        key: 'D',
        text: 'At the $50\\text{ cm}$ mark',
        is_correct: false,
        misconception_trap: 'Assumed pivot is at center of gravity',
        misconception_trap_amharic: 'መደገፊያው ልክ መሃል ላይ (50cm) ያለ መስሎህ ተሳስተሃል',
      },
    ],
    correct_key: 'A',
    solution_latex:
      '$$\\text{Center of mass of meter rule is at } 50\\text{ cm}. \\text{ Distance from pivot } = 50 - 40 = 10\\text{ cm}.$$\n$$\\tau_{\\text{cw}} = \\tau_{\\text{ccw}} \\implies (0.2\\text{ kg})(10\\text{ cm}) = (0.4\\text{ kg})(d)$$\n$$d = \\frac{2}{0.4} = 5\\text{ cm to the left of pivot} \\implies 40 - 5 = 35\\text{ cm}.$$',
    solution_amharic:
      'የሜትር ሩለሩ የክብደት ማዕከል $50\\text{ cm}$ ላይ ነው። ከመደገፊያው ($40\\text{ cm}$) ያለው ርቀት $10\\text{ cm}$ ነው።\nሚዛን ለመጠበቅ:\n$$(0.2)(10) = (0.4)(d) \\implies d = 5\\text{ cm}$$\nስለዚህ ከመደገፊያው በስተግራ $5\\text{ cm}$ ላይ፣ ማለትም $40 - 5 = 35\\text{ cm}$ ላይ ይሰቀላል።',
    solution_oromoo:
      'Handhuurri ulfaatina meetira kanaa $50\\text{ cm}$ irratti argama. Fageenyi pivot irraa $10\\text{ cm}$ dha.\nWal-qixxummaa eeguuf:\n$$(0.2)(10) = (0.4)(d) \\implies d = 5\\text{ cm}$$\nKanaaf pivot irraa gara bitaatti $5\\text{ cm}$, jechuunis $40 - 5 = 35\\text{ cm}$ irratti fannifama.',
    curriculum_unit: 'Grade 12 Physics - Unit 3: Rotational Equilibrium',
    concept_id: 'G12-PHYS-TORQUE',
    learning_objective: 'Apply principle of moments for static equilibrium with off-center pivots',
    difficulty: 0.45,
  }
];
