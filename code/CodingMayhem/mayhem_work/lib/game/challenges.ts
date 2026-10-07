import type { Difficulty, MicrogameDefinition, PlayerId } from './types'

export interface DodgePayload {
  code: string
  lanes: string[]
  safeIndex: number
  explanation: string
}

export interface TracePayload {
  code: string
  steps: string[]
  correctIndex: number
  explanation: string
  wrongExplanation?: string
}

export interface ChoicePayload {
  code: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface BugHuntPayload {
  code: string[]
  bugIndex: number
  bugIndices?: number[]
  explanation: string
}

export interface BuildCodePayload {
  blocks: string[]
  correctOrder: number[]
  explanation: string
}

export interface BubblePayload {
  prompt: string
  code?: string
  bubbles: string[]
  correctIndex: number
  explanation: string
  positions?: Array<{ x: number; y: number; size: number }>
}

export interface MatchPayload {
  left: string[]
  right: string[]
  pairs: number[]
  explanation: string
}

export interface BooleanPayload {
  expression: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface LoopPayload {
  code: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface FunctionPayload {
  code: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface ComplexityPayload {
  code: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface LoopCountPayload {
  code: string
  answer: number
  explanation: string
}

export interface AlgorithmArenaPayload {
  maze: string[]
  start1: [number, number]
  start2: [number, number]
  crown: [number, number]
  raceSeconds: number
}

export type ChallengePayload = ChoicePayload | BugHuntPayload | BuildCodePayload | BubblePayload | MatchPayload | BooleanPayload | LoopPayload | FunctionPayload | ComplexityPayload | LoopCountPayload | AlgorithmArenaPayload

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const shuffle = <T,>(items: T[]) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const uniqueId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const choiceChallenges = [
  () => {
    const a = 2 + Math.floor(Math.random() * 8)
    const b = 2 + Math.floor(Math.random() * 8)
    const answer = a + b
    const options = shuffle([answer, answer + 1, answer - 2, answer + 3].map(String))
    return {
      code: `x = ${a}\nx = x + ${b}`,
      question: 'What does x equal after this code?',
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `x starts at ${a}. Adding ${b} gives ${answer}.`,
    }
  },
  () => {
    const n = 2 + Math.floor(Math.random() * 7)
    const answer = n * 2 + 1
    const options = shuffle([answer, answer - 1, answer + 2, n].map(String))
    return {
      question: 'What value is printed?',
      code: `n = ${n}\nprint(n * 2 + 1)`,
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `Multiply ${n} by 2 to get ${n * 2}, then add 1. The result is ${answer}.`,
    }
  },
  () => {
    const options = shuffle(['True', 'False', '0', 'Error'])
    return {
      question: 'What does this expression evaluate to?',
      code: `print(8 > 3 and 2 == 2)`,
      options,
      correctIndex: options.indexOf('True'),
      explanation: 'Both comparisons are true, and True and True evaluates to True.',
    }
  },
]

const bugChallenges = [
  () => ({
    code: ['def greet(name):', '    message = "Hi " + name', '    print(mesage)', 'greet("Ada")'],
    bugIndex: 2,
    explanation: 'The variable was created as message, but line 3 tries to print mesage. That misspelling causes a NameError.',
  }),
  () => ({
    code: ['numbers = [10, 20, 30]', 'for i in range(4):', '    print(numbers[i])', 'print("done")'],
    bugIndex: 1,
    explanation: 'The list has indexes 0 through 2, but range(4) eventually asks for index 3. Use range(3) or range(len(numbers)).',
  }),
  () => ({
    code: ['score = 10', 'if score > 5', '    print("Win!")', 'else:', '    print("Try again")'],
    bugIndex: 1,
    explanation: 'Python needs a colon after the if condition: if score > 5:',
  }),
  () => ({
    code: ['name = "Ada"', 'age = 20', 'print("Hello " + name)', 'print(age + " years old")'],
    bugIndex: 3,
    explanation: 'age is an integer. Python cannot concatenate an int directly with a string; use str(age).',
  }),
]

const buildChallenges = [
  () => ({
    blocks: ['print("Go!")', 'if ready:', 'ready = True', '    print("Ready!")'],
    correctOrder: [2, 1, 3, 0],
    explanation: 'Create the variable first, test it with if, indent the body, then print the final message.',
  }),
  () => ({
    blocks: ['return total', 'def add(a, b):', '    total = a + b', 'print(add(2, 3))'],
    correctOrder: [1, 2, 0, 3],
    explanation: 'A function definition comes first, then its body, then the return, and finally the function call.',
  }),
  () => ({
    blocks: ['print(count)', 'count = 0', 'for i in range(3):', '    count += 1'],
    correctOrder: [1, 2, 3, 0],
    explanation: 'Initialize count, start the loop, update count inside it, then print the result.',
  }),
]


const advancedChoiceChallenges = [
  () => {
    const n = 4 + Math.floor(Math.random() * 4)
    const answer = n === 0 ? 0 : n * (n - 1) / 2
    const options = shuffle([answer, answer + 1, answer * 2, n])
    return {
      code: `total = 0\nfor i in range(${n}):\n    total += i\nprint(total)`,
      question: 'What does total equal?',
      options: options.map(String),
      correctIndex: options.indexOf(answer),
      explanation: `range(${n}) produces 0 through ${n - 1}. Adding those values gives ${answer}.`,
    }
  },
  () => {
    const answer = 24
    const options = shuffle([24, 12, 16, 8].map(String))
    return {
      code: `def mystery(n):\n    if n == 1:\n        return 1\n    return n * mystery(n - 1)\n\nprint(mystery(4))`,
      question: 'What does mystery(4) print?',
      options,
      correctIndex: options.indexOf('24'),
      explanation: 'The function multiplies 4 × 3 × 2 × 1, which is 24. This is a recursive factorial pattern.',
    }
  },
  () => {
    const options = shuffle(['O(n)', 'O(1)', 'O(log n)', 'O(n²)'])
    return {
      code: `for i in range(n):\n    print(i)`,
      question: 'What is the time complexity?',
      options,
      correctIndex: options.indexOf('O(n)'),
      explanation: 'The loop runs once for each value of n, so the work grows linearly: O(n).',
    }
  },
]

const advancedBugChallenges = [
  () => ({
    code: ['def factorial(n):', '    if n == 0:', '        return 0', '    return n * factorial(n - 1)'],
    bugIndex: 2,
    explanation: 'The base case should return 1, not 0. Returning 0 makes every factorial result become 0.',
  }),
  () => ({
    code: ['items = [1, 2, 3, 4]', 'for item in items:', '    if item % 2 == 0:', '        print(items[item])'],
    bugIndex: 3,
    explanation: 'item is a value, not a safe index. When item is 4, items[4] is out of range. Print item instead.',
  }),
]

const bubbleChallenges = [
  () => {
    const answer = 3 + Math.floor(Math.random() * 6)
    const bubbles = shuffle([String(answer), String(answer + 2), String(answer - 1), String(answer + 5)])
    return {
      prompt: `POP the output of this code!`,
      code: `x = ${answer - 1}\nprint(x + 1)`,
      bubbles,
      correctIndex: bubbles.indexOf(String(answer)),
      explanation: `x is ${answer - 1}; adding 1 produces ${answer}. Pop that bubble.`,
    }
  },
  () => {
    const bubbles = shuffle(['str', 'int', 'float', 'bool'])
    return {
      prompt: 'POP the correct type!',
      code: 'value = "42"\nprint(type(value))',
      bubbles,
      correctIndex: bubbles.indexOf('str'),
      explanation: '"42" is inside quotes, so Python treats it as a string (str), not an integer.',
    }
  },
]

const matchChallenges = [
  () => ({
    left: ['x = 7', 'name = "Ada"', 'ready = True'],
    right: ['bool', 'int', 'str'],
    pairs: [1, 2, 0],
    explanation: '7 is an int, "Ada" is a str, and True is a bool. Match each value to its type.',
  }),
  () => ({
    left: ['+', '==', 'and'],
    right: ['comparison', 'logical', 'addition'],
    pairs: [2, 0, 1],
    explanation: '+ performs addition, == compares values, and and combines boolean conditions.',
  }),
]

const dodgeChallenges = [
  () => ({
    code: 'score = 8\nif score > 5:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"',
    lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: 2,
    explanation: '8 is greater than 5, so the condition chooses the RIGHT lane.',
  }),
  () => ({
    code: 'lives = 2\nif lives == 0:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
    lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: 0,
    explanation: 'lives is 2, so the else branch runs and selects LEFT.',
  }),
]

const traceChallenges = [
  () => ({
    code: 'x = 2\nfor i in range(3):\n    x += i\nprint(x)',
    steps: ['2', '3', '5', '5'], correctIndex: 3,
    explanation: 'The loop adds 0, then 1, then 2. Starting at 2 gives 5.',
  }),
  () => ({
    code: 'def double(n):\n    return n * 2\n\nvalue = double(4) + 1\nprint(value)',
    steps: ['8', '9', '10', '12'], correctIndex: 1,
    explanation: 'double(4) returns 8, then 1 is added, producing 9.',
  }),
]

const booleanChallenges = [
  () => {
    const a = 2 + Math.floor(Math.random() * 8)
    const b = 1 + Math.floor(Math.random() * 8)
    const truth = a > b && b > 0
    const options = shuffle(['True', 'False', '0', 'Error'])
    return {
      expression: `${a} > ${b} and ${b} > 0`,
      options,
      correctIndex: options.indexOf(String(truth)),
      explanation: `${a} > ${b} is ${a > b}, and ${b} > 0 is True. The and operator requires both sides to be True.`,
    }
  },
  () => {
    const value = 2 + Math.floor(Math.random() * 6)
    const truth = !(value === value + 1)
    const options = shuffle(['True', 'False', '0', 'Error'])
    return {
      expression: `not (${value} == ${value + 1})`,
      options,
      correctIndex: options.indexOf(String(truth)),
      explanation: `${value} is not equal to ${value + 1}, so the comparison is False. not False becomes True.`,
    }
  },
]

const loopChallenges = [
  () => {
    const start = 1 + Math.floor(Math.random() * 4)
    const count = 3 + Math.floor(Math.random() * 3)
    const answer = start + (count - 1) * count / 2
    const options = shuffle([answer, answer + 1, answer - 1, answer + 3].map(String))
    return {
      code: `x = ${start}\nfor i in range(${count}):\n    x += i\nprint(x)`,
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `The loop adds 0 through ${count - 1}. Starting at ${start} produces ${answer}.`,
    }
  },
  () => {
    const count = 2 + Math.floor(Math.random() * 4)
    const answer = count * 2
    const options = shuffle([answer, count, answer + 1, answer - 2].map(String))
    return {
      code: `total = 0\nfor i in range(${count}):\n    total += 2\nprint(total)`,
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `The loop runs ${count} times and adds 2 each time, so the total is ${answer}.`,
    }
  },
]

const functionChallenges = [
  () => {
    const n = 2 + Math.floor(Math.random() * 6)
    const add = 1 + Math.floor(Math.random() * 5)
    const answer = n * 2 + add
    const options = shuffle([answer, answer - 1, answer + 2, n + add].map(String))
    return {
      code: `def transform(x):\n    return x * 2 + ${add}\n\nprint(transform(${n}))`,
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `transform(${n}) doubles ${n} to ${n * 2}, then adds ${add}, producing ${answer}.`,
    }
  },
  () => {
    const n = 2 + Math.floor(Math.random() * 6)
    const answer = n * n
    const options = shuffle([answer, answer + n, n * 2, answer - 1].map(String))
    return {
      code: `def square(x):\n    return x * x\n\nresult = square(${n})`,
      options,
      correctIndex: options.indexOf(String(answer)),
      explanation: `square(${n}) multiplies ${n} by itself, giving ${answer}.`,
    }
  },
]

const complexityChallenges = [
  () => {
    const options = shuffle(['O(1)', 'O(n)', 'O(log n)', 'O(n²)'])
    return {
      code: `for i in range(n):\n    print(i)`,
      options,
      correctIndex: options.indexOf('O(n)'),
      explanation: 'The loop runs once for each value of n, so the work grows linearly: O(n).',
    }
  },
  () => {
    const options = shuffle(['O(1)', 'O(n)', 'O(log n)', 'O(n²)'])
    return {
      code: `for i in range(n):\n    for j in range(n):\n        print(i, j)`,
      options,
      correctIndex: options.indexOf('O(n²)'),
      explanation: 'There are n iterations of the outer loop and n for each inner loop, giving n × n = O(n²).',
    }
  },
]



const DIFFICULTY_LEVEL: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3, extreme: 4 }


function makeLoopCountPayload(difficulty: Difficulty): LoopCountPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  if (level === 1) {
    const count = 3 + Math.floor(Math.random() * 5)
    return { code: `for i in range(${count}):\n    print(i)`, answer: count, explanation: `range(${count}) produces ${count} iterations: 0 through ${count - 1}.` }
  }
  if (level === 2) {
    const start = 1 + Math.floor(Math.random() * 3)
    const stop = start + 3 + Math.floor(Math.random() * 4)
    const step = Math.random() < 0.5 ? 1 : 2
    const answer = Math.max(0, Math.ceil((stop - start) / step))
    return { code: `for i in range(${start}, ${stop}, ${step}):\n    print(i)`, answer, explanation: `The loop starts at ${start}, stops before ${stop}, and advances by ${step}. That produces ${answer} iterations.` }
  }
  if (level === 3) {
    const outer = 2 + Math.floor(Math.random() * 3)
    const inner = 2 + Math.floor(Math.random() * 3)
    const answer = outer * inner
    return { code: `for i in range(${outer}):\n    for j in range(${inner}):\n        print(i, j)`, answer, explanation: `The inner loop runs ${inner} times for each of ${outer} outer iterations: ${outer} × ${inner} = ${answer}.` }
  }
  const outer = 3 + Math.floor(Math.random() * 2)
  const inner = 3
  const answer = Array.from({ length: outer }, (_, i) => Array.from({ length: inner }, (_, j) => (i + j) % 2 === 0).filter(Boolean).length).reduce((a, b) => a + b, 0)
  return {
    code: `hits = 0\nfor i in range(${outer}):\n    for j in range(${inner}):\n        if (i + j) % 2 == 0:\n            hits += 1`,
    answer,
    explanation: `Only iterations where (i + j) is even increment hits. Trace the nested loop pairs and count those matches: ${answer}.`,
  }
}


function makeBubblePayload(difficulty: Difficulty, serial = 0): BubblePayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const count =
  level === 1 ? 4 :
  level === 2 ? 8 :
  level === 3 ? 12 :
  16
  const a = level === 1 ? 2 + Math.floor(Math.random() * 8) : 4 + Math.floor(Math.random() * 18)
  const b = level === 1 ? 1 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * 12)
  const mode = Math.floor(Math.random() * 3)
  let answer: number
  let code: string
  let explanation: string
  if (mode === 0) {
    answer = a + b
    code = `x = ${a}\nx = x + ${b}\nprint(x)`
    explanation = `x starts at ${a}. The program adds ${b}, so the correct output is ${answer}.`
  } else if (mode === 1) {
    answer = a + a * b
    code = `x = ${a}\nfor i in range(${b}):\n    x += ${a}\nprint(x)`
    explanation = `The loop runs ${b} times and adds ${a} each time. Starting at ${a} gives ${answer}.`
  } else {
    answer = a * 2 - b
    code = `value = ${a}\nvalue *= 2\nvalue -= ${b}\nprint(value)`
    explanation = `Double ${a} to get ${a * 2}, then subtract ${b}. The output is ${answer}.`
  }

  const mistakes = [answer - 1, answer + 1, answer - b, answer + b, a, b, answer * 2, Math.max(0, answer - 2), answer + 2, a * b, a + b, answer + 3, answer - 3, answer + 4]
  const values = new Set<string>([String(answer)])
  for (const value of mistakes) if (values.size < count) values.add(String(value))
  let filler = Math.max(0, answer - 10)
  while (values.size < count) {
    const candidate = String(filler++)
    if (!values.has(candidate)) values.add(candidate)
  }
  let bubbles = shuffle([...values])
  // Rotate the correct option to a different logical slot each round so the
  // player cannot learn a repeated answer position.
  const answerValue = String(answer)
  const targetIndex = ((serial % count) + count) % count
  const currentAnswerIndex = bubbles.indexOf(answerValue)
  if (currentAnswerIndex !== targetIndex) {
    ;[bubbles[currentAnswerIndex], bubbles[targetIndex]] = [bubbles[targetIndex]!, bubbles[currentAnswerIndex]!]
  }


 return {
  prompt: count === 4 ? 'POP the output!' : `POP the correct output — ${count} targets!`,
  code,
  bubbles,
  correctIndex: bubbles.indexOf(String(answer)),
  explanation,
}
}

function makeMatchPayload(difficulty: Difficulty): MatchPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const sets = [
    [['x = 7', 'name = "Ada"', 'ready = True'], ['bool', 'int', 'str'], [1, 2, 0], '7 is an int, "Ada" is a str, and True is a bool.'],
    [['len([1,2,3])', '"7"', '3.14', 'False', 'range(4)'], ['float', 'range', 'str', 'int', 'bool'], [3, 2, 0, 4, 1], 'len([1,2,3]) returns an int, "7" is a str, 3.14 is a float, False is a bool, and range(4) creates a range object.'],
    [['for', 'def', 'return', '==', '[]', 'if', 'len()'], ['loop', 'function definition', 'send a value back', 'comparison', 'list', 'conditional', 'size'], [0, 1, 2, 3, 4, 5, 6], 'Match each Python token to what it does.'],
    [['append()', 'len()', 'range()', '==', 'and', 'def', 'return', 'if'], ['add to a list', 'get a size', 'generate a sequence', 'compare values', 'combine conditions', 'define a function', 'send a value back', 'branch on a condition'], [0, 1, 2, 3, 4, 5, 6, 7], 'Extreme Match Attack mixes built-ins, operators, and control-flow keywords.']
  ] as const
  const chosen = sets[Math.min(level - 1, sets.length - 1)]
  const right = shuffle([...chosen[1]])
  const pairs = chosen[2].map((targetIndex) => right.indexOf(chosen[1][targetIndex]!))
  return { left: [...chosen[0]], right, pairs, explanation: chosen[3] }
}

function makeDodgePayload(difficulty: Difficulty): DodgePayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const score = 3 + Math.floor(Math.random() * 9)
  const bonus = 1 + Math.floor(Math.random() * 5)
  if (level === 1) return { code: `score = ${score}\nif score > 5:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"`, lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: score > 5 ? 2 : 0, explanation: `score is ${score}, so the ${score > 5 ? 'if' : 'else'} branch selects ${score > 5 ? 'RIGHT' : 'LEFT'}.` }
  if (level === 2) return { code: `score = ${score}\nbonus = ${bonus}\nif score >= 8:\n    lane = "RIGHT"\nelif bonus >= 4:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"`, lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: score >= 8 ? 2 : bonus >= 4 ? 1 : 0, explanation: `Check the branches top to bottom. score >= 8 wins first; otherwise bonus >= 4 selects CENTER; otherwise LEFT.` }
  if (level === 3) {
    const lives = 1 + Math.floor(Math.random() * 4)
    const combo = 2 + Math.floor(Math.random() * 6)
    const first = score >= 9 && combo >= 5
    const second = lives === 1 || combo >= 6
    const third = score >= 5
    const safe = first ? 2 : second ? 1 : third ? 2 : 0
    return { code: `score = ${score}\nlives = ${lives}\ncombo = ${combo}\nif score >= 9 and combo >= 5:\n    lane = "RIGHT"\nelif lives == 1 or combo >= 6:\n    lane = "CENTER"\nelif score >= 5:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"`, lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: safe, explanation: `Evaluate each condition in order. Python stops at the first true branch; remember that and/or combine the sub-conditions.` }
  }
  const lives = 1 + Math.floor(Math.random() * 3)
  const combo = 3 + Math.floor(Math.random() * 8)
  const shield = Math.floor(Math.random() * 2) === 1
  const first = (score >= 10 && combo >= 8) || (shield && lives > 2)
  const second = (shield && lives > 1) || combo >= 9
  const third = score >= 7 || combo >= 6
  const safe = first ? 2 : second ? 1 : third ? 2 : 0
  return { code: `score = ${score}\nlives = ${lives}\ncombo = ${combo}\nshield = ${shield}\nif (score >= 10 and combo >= 8) or shield and lives > 2:\n    lane = "RIGHT"\nelif (shield and lives > 1) or combo >= 9:\n    lane = "CENTER"\nelif score >= 7 or combo >= 6:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"`, lanes: ['LEFT', 'CENTER', 'RIGHT'], safeIndex: safe, explanation: `Extreme Lane Logic mixes parentheses with and/or and multiple branches. Evaluate the grouped condition first, then move to the next elif only if the earlier branch is false.` }
}

function makeBuildPayload(difficulty: Difficulty): BuildCodePayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const programs: string[][] = [
    ['score = 0', 'score += 1', 'if score == 1:', '    print("Ready")'],
    ['def add(a, b):', '    total = a + b', '    return total', 'result = add(2, 3)', 'print(result)'],
    ['numbers = [1, 2, 3]', 'total = 0', 'for number in numbers:', '    total += number', 'if total > 5:', '    print("big")', 'print(total)'],
    ['def classify(values):', '    total = 0', '    for value in values:', '        if value % 2 == 0:', '            total += value', '    return total', 'values = [2, 5, 8, 11]', 'result = classify(values)', 'print(result)', 'print("done")'],
  ]
  const blocks = [...programs[level - 1]]
  const shuffled = shuffle(blocks.map((block, index) => ({ block, index })))
  const indexMap = new Map(shuffled.map((item, i) => [item.index, i]))
  const correctOrder = blocks.map((_, i) => indexMap.get(i) ?? 0)
  return { blocks: shuffled.map((item) => item.block), correctOrder, explanation: level === 1 ? 'Initialize the value, change it, check the condition, then execute the indented body.' : 'Use Python structure: define or initialize first, execute loops/conditions in order, then use the resulting value. Indentation determines which lines belong together.' }
}

function makeBugPayload(difficulty: Difficulty): BugHuntPayload {
  type BugQuestion = {
    code: string[]
    bugs: number[]
    explanation: string
  }

  const easyQuestions: BugQuestion[] = [
    {
      code: ['name = "Ada"', 'print(name)', 'print(nam)'],
      bugs: [2],
      explanation: 'The third line uses nam, but the variable was named name. Variable names must match exactly.',
    },
    {
      code: ['x = 5', 'y = 3', 'print(x + y)', 'print(x - )'],
      bugs: [3],
      explanation: 'The last line is missing a value after the minus sign. The subtraction expression is incomplete.',
    },
    {
      code: ['score = 10', 'score = score + 5', 'print(score)', 'print(scor)'],
      bugs: [3],
      explanation: 'The variable is named score, not scor. The misspelled name causes the problem.',
    },
    {
      code: ['age = 10', 'if age > 5:', '    print("old")', 'if age <'],
      bugs: [3],
      explanation: 'The final condition is incomplete. A comparison needs a value after the < operator.',
    },
    {
      code: ['x = 4', 'y = 2', 'result = x * y', 'print(result'],
      bugs: [3],
      explanation: 'The print call is missing its closing parenthesis.',
    },
    {
      code: ['name = "Sam"', 'message = "Hello"', 'print(name)', 'print(message'],
      bugs: [3],
      explanation: 'The final print call is missing its closing parenthesis.',
    },
    {
      code: ['x = 7', 'x = x + 1', 'print(x)', 'print(y)'],
      bugs: [3],
      explanation: 'The program never creates a variable named y, so print(y) refers to something that does not exist.',
    },
    {
      code: ['ready = True', 'if ready:', '    print("Go")', 'else'],
      bugs: [3],
      explanation: 'else must be followed by a colon before its indented block.',
    },
    {
      code: ['x = 3', 'if x > 2:', 'print("yes")', 'print("done")'],
      bugs: [2],
      explanation: 'The line controlled by the if statement needs to be indented.',
    },
    {
      code: ['items = [1, 2, 3]', 'print(items[0])', 'print(items[1])', 'print(items[3])'],
      bugs: [3],
      explanation: 'The list has positions 0, 1, and 2. Position 3 does not exist.',
    },
    {
      code: ['x = 5', 'if x == 5:', '    print("yes")', 'if x = 5:'],
      bugs: [3],
      explanation: 'A single = assigns a value. A condition that checks equality needs ==.',
    },
    {
      code: ['numbers = [1, 2, 3]', 'print(numbers)', 'print(numbers[1])', 'print(numbers[4])'],
      bugs: [3],
      explanation: 'The list only has indexes 0 through 2. Index 4 is outside the list.',
    },
    {
      code: ['x = 8', 'if x > 4:', '    x = x - 2', 'print(x'],
      bugs: [3],
      explanation: 'The print call is missing its closing parenthesis.',
    },
    {
      code: ['first = 2', 'second = 3', 'total = first + second', 'print(totl)'],
      bugs: [3],
      explanation: 'The variable is named total, but the final line uses the misspelled name totl.',
    },
    {
      code: ['x = 2', 'if x < 5:', '    x += 1', 'else:'],
      bugs: [3],
      explanation: 'The else statement needs an indented body underneath it.',
    },
    {
      code: ['color = "blue"', 'if color == "blue":', '    print("correct")', 'print(colour)'],
      bugs: [3],
      explanation: 'The program created color, but the final line asks for colour. Those are different variable names.',
    },
    {
      code: ['x = 10', 'if x > 5', '    print(x)', 'print("done")'],
      bugs: [1],
      explanation: 'The if condition is missing its colon.',
    },
    {
      code: ['x = 4', 'y = 2', 'if x > y:', 'print("x wins")'],
      bugs: [3],
      explanation: 'The print statement belongs inside the if block, so it needs indentation.',
    },
    {
      code: ['message = "Hello"', 'print(message)', 'message = "Bye"', 'print(mesage)'],
      bugs: [3],
      explanation: 'The variable is message, but the final line misspells it as mesage.',
    },
    {
      code: ['numbers = [1, 2, 3]', 'print(numbers[0])', 'print(numbers[2])', 'print(numbers[5])'],
      bugs: [3],
      explanation: 'The largest valid index is 2. Index 5 does not exist.',
    },
  ]

   const mediumQuestions: BugQuestion[] = [
    {
      code: [
        'numbers = [2, 4, 6, 8]',
        'total = 0',
        'for i in range(len(numbers)):',
        '    total += numbers[i]',
        'print(numbers[i + 1])',
      ],
      bugs: [4],
      explanation:
        'After the loop finishes, i is the last valid index, 3. Using i + 1 produces index 4, which does not exist.',
    },
    {
      code: [
        'def count_even(values):',
        '    count = 0',
        '    for value in values:',
        '        if value % 2 == 0:',
        '            count += 1',
        '    return values',
      ],
      bugs: [6],
      explanation:
        'The function calculates the number of even values in count, but returns the original list instead. It should return count.',
    },
    {
      code: [
        'def find_first_positive(values):',
        '    for value in values:',
        '        if value > 0:',
        '            return value',
        '    return 0',
      ],
      bugs: [5],
      explanation:
        'Returning 0 when no positive value exists is fine, but the function fails if 0 is supposed to be distinguished from “not found.” It should use a clear sentinel such as None if the caller needs to distinguish the two cases.',
    },
    {
      code: [
        'numbers = [1, 2, 3, 4]',
        'result = []',
        'for number in numbers:',
        '    if number % 2 == 0:',
        '        result.append(number)',
        'print(numbers)',
      ],
      bugs: [6],
      explanation:
        'The function correctly builds result with the even numbers, but prints numbers instead. The intended filtered result is stored in result.',
    },
    {
      code: [
        'def double_values(values):',
        '    for value in values:',
        '        value *= 2',
        '    return values',
      ],
      bugs: [3],
      explanation:
        'Changing the loop variable value does not replace the elements inside the list. The list itself must be updated by index or rebuilt with the new values.',
    },
    {
      code: [
        'def sum_positive(values):',
        '    total = 0',
        '    for value in values:',
        '        if value > 0:',
        '            total += value',
        '        return total',
      ],
      bugs: [6],
      explanation:
        'return is inside the loop, so the function stops after checking only the first value. It should return total after the loop finishes.',
    },
    {
      code: [
        'def find_value(values, target):',
        '    for value in values:',
        '        if value == target:',
        '            return True',
        '    return True',
      ],
      bugs: [5],
      explanation:
        'The function returns True even when the loop never finds the target. The final return should be False.',
    },
    {
      code: [
        'def count_greater(values, limit):',
        '    count = 0',
        '    for value in values:',
        '        if value > limit:',
        '            count += 1',
        '        else:',
        '            count += 1',
        '    return count',
      ],
      bugs: [6],
      explanation:
        'Both branches increase count, so every value is counted. Only values greater than limit should increase the counter.',
    },
    {
      code: [
        'def first_three(values):',
        '    result = []',
        '    for i in range(3):',
        '        result.append(values[i])',
        '    return result',
      ],
      bugs: [3],
      explanation:
        'The function assumes the list always contains at least three elements. A shorter list causes an index error. The loop should be limited by the actual list length.',
    },
    {
      code: [
        'def remove_zeroes(values):',
        '    for value in values:',
        '        if value == 0:',
        '            values.remove(value)',
        '    return values',
      ],
      bugs: [2],
      explanation:
        'Removing items while iterating through the same list can cause elements to be skipped because the remaining elements shift positions.',
    },
    {
      code: [
        'def average(values):',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '    return total / len(value)',
      ],
      bugs: [5],
      explanation:
        'value is one element from the list, not the list itself. The average should divide by len(values), the number of elements.',
    },
    {
      code: [
        'def get_last(values):',
        '    return values[len(values)]',
      ],
      bugs: [1],
      explanation:
        'List indexes start at 0, so the last element is at len(values) - 1. Index len(values) is one position past the end.',
    },
    {
      code: [
        'def double_until_ten(x):',
        '    while x < 10:',
        '        x *= 2',
        '    return x',
        '',
        'print(double_until_ten(0))',
      ],
      bugs: [2],
      explanation:
        'Starting with 0 causes the loop to run forever because 0 multiplied by 2 is still 0. The loop needs a starting value that can eventually reach 10.',
    },
    {
      code: [
        'def find_even(values):',
        '    for value in values:',
        '        if value % 2 == 0:',
        '            return value',
        '        else:',
        '            return None',
      ],
      bugs: [6],
      explanation:
        'The function stops after the first odd value. It should continue checking the remaining values before deciding that no even value exists.',
    },
    {
      code: [
        'def build_message(names):',
        '    message = ""',
        '    for name in names:',
        '        message += name',
        '    return names',
      ],
      bugs: [6],
      explanation:
        'The function builds the result in message but returns names instead. It should return message.',
    },
    {
      code: [
        'def multiply_all(values):',
        '    result = 0',
        '    for value in values:',
        '        result *= value',
        '    return result',
      ],
      bugs: [2],
      explanation:
        'Multiplication should start at 1. Starting result at 0 makes every multiplication produce 0.',
    },
    {
      code: [
        'def get_middle(values):',
        '    middle = len(values) // 2',
        '    return values[middle + 1]',
      ],
      bugs: [3],
      explanation:
        'The middle index is already stored in middle. Adding 1 moves to the element after the middle and can go outside the list.',
    },
    {
      code: [
        'def count_down(n):',
        '    while n > 0:',
        '        print(n)',
        '        n += 1',
      ],
      bugs: [4],
      explanation:
        'n increases instead of decreasing, so the condition n > 0 never becomes false. The loop should subtract from n.',
    },
    {
      code: [
        'def replace_negatives(values):',
        '    for i in range(len(values)):',
        '        if values[i] < 0:',
        '            values[i] = 0',
        '    return values',
        '',
        'numbers = [-2, 4, -1]',
        'print(values)',
      ],
      bugs: [8],
      explanation:
        'The list is stored in numbers, but the final line tries to print values. values only exists as the function parameter and is not available here.',
    },
    {
      code: [
        'def find_max(values):',
        '    largest = values[0]',
        '    for value in values:',
        '        if value > largest:',
        '            largest = value',
        '    return values',
      ],
      bugs: [7],
      explanation:
        'The function correctly finds the largest value in largest, but returns the original list instead. It should return largest.',
    },
  ]
    const hardQuestions: BugQuestion[] = [
    {
      code: [
        'def factorial(n):',
        '    if n == 0:',
        '        return 0',
        '    return n * factorial(n - 1)',
        '',
        'print(factorial(4))',
      ],
      bugs: [2],
      explanation:
        'The recursive structure is correct, but the base case must return 1. Returning 0 makes every factorial result become 0.',
    },
    {
      code: [
        'numbers = [2, 4, 6, 8]',
        'total = 0',
        'for i in range(len(numbers)):',
        '    total += numbers[i + 1]',
        'print(total)',
      ],
      bugs: [4],
      explanation:
        'The final iteration uses i = 3, so i + 1 becomes 4. The largest valid index is 3, so the code goes past the end of the list.',
    },
    {
      code: [
        'def count_positive(values):',
        '    count = 0',
        '    for value in values:',
        '        if value > 0:',
        '            count += 1',
        '        else:',
        '            count += 1',
        '    return count',
      ],
      bugs: [6],
      explanation:
        'The else branch also increments count. That means zero and negative values are counted as positive. The else branch should not increment the counter.',
    },
    {
      code: [
        'def find_max(values):',
        '    largest = 0',
        '    for value in values:',
        '        if value > largest:',
        '            largest = value',
        '    return largest',
        '',
        'print(find_max([-8, -3, -5]))',
      ],
      bugs: [2],
      explanation:
        'Starting largest at 0 fails when every value is negative. For [-8, -3, -5], the function incorrectly returns 0 instead of -3.',
    },
    {
      code: [
        'numbers = [1, 2, 3, 4]',
        'for i in range(len(numbers)):',
        '    if numbers[i] % 2 == 0:',
        '        numbers.remove(numbers[i])',
        'print(numbers)',
      ],
      bugs: [4],
      explanation:
        'The code changes the list while iterating through its indexes. Removing an element shifts later elements left, so the next element can be skipped.',
    },
    {
      code: [
        'def average(values):',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '    return total / len(value)',
      ],
      bugs: [5],
      explanation:
        'value is one element, not the collection. The denominator should be len(values), because the average is divided by the number of values.',
    },
    {
      code: [
        'def double_until_large(x):',
        '    while x < 100:',
        '        x *= 2',
        '    return x',
        '',
        'result = double_until_large(0)',
      ],
      bugs: [2],
      explanation:
        'Starting with 0 causes x to remain 0 forever because 0 multiplied by 2 is still 0. The loop condition never becomes false.',
    },
    {
      code: [
        'def first_even(values):',
        '    for value in values:',
        '        if value % 2 == 0:',
        '            return value',
        '        else:',
        '            return None',
      ],
      bugs: [6],
      explanation:
        'The function stops after the first odd value. It should continue searching instead of immediately returning None.',
    },
    {
      code: [
        'def total(values):',
        '    result = 0',
        '    for value in values:',
        '        result += value',
        '    result += values',
        '    return result',
      ],
      bugs: [4],
      explanation:
        'result is a number, while values is a list. A number cannot be added directly to the entire list.',
    },
    {
      code: [
        'numbers = [1, 2, 3, 4]',
        'result = []',
        'for number in numbers:',
        '    if number % 2 == 0:',
        '        result.append(number)',
        '    result.append(number)',
        'print(result)',
      ],
      bugs: [5],
      explanation:
        'Every number is appended once, and even numbers are appended twice. If the goal is a list containing only even numbers, the second append is outside the condition.',
    },
    {
      code: [
        'def power(base, exponent):',
        '    result = 1',
        '    for i in range(exponent):',
        '        result *= base',
        '    return results',
      ],
      bugs: [5],
      explanation:
        'The function creates a variable named result but tries to return results. Those are different variable names.',
    },
    {
      code: [
        'def contains(values, target):',
        '    for value in values:',
        '        if value == target:',
        '            return True',
        '        else:',
        '            return False',
        '    return False',
      ],
      bugs: [5],
      explanation:
        'The function returns False after checking the first nonmatching value. It needs to continue checking the rest of the collection.',
    },
    {
      code: [
        'values = [3, 6, 9]',
        'total = 0',
        'for i in range(len(values) - 1):',
        '    total += values[i]',
        'print(total)',
      ],
      bugs: [3],
      explanation:
        'range(len(values) - 1) stops at index 1, so the final value at index 2 is never included. If every value should be summed, the loop needs to reach the final index.',
    },
    {
      code: [
        'def subtract_all(values):',
        '    result = values[0]',
        '    for value in values:',
        '        result -= value',
        '    return result',
      ],
      bugs: [3],
      explanation:
        'The first value is already stored in result, but the loop subtracts that same value again. The loop should begin with the remaining values.',
    },
    {
      code: [
        'def classify(x):',
        '    if x > 10:',
        '        return "large"',
        '    if x > 5:',
        '        return "medium"',
        '    if x > 0:',
        '        return "small"',
        '    return "zero"',
      ],
      bugs: [8],
      explanation:
        'Negative values are incorrectly classified as zero. The final case needs to distinguish negative values from exactly zero.',
    },
    {
      code: [
        'values = [2, 4, 6]',
        'for i, value in enumerate(values):',
        '    values[i] = value * 2',
        'print(value)',
      ],
      bugs: [4],
      explanation:
        'The list is updated, but print(value) only prints the final loop variable. If the goal is to display the updated collection, the program should print values.',
    },
    {
      code: [
        'def sum_until(values, limit):',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '        if total > limit:',
        '            break',
        '    return total',
      ],
      bugs: [4],
      explanation:
        'The value that pushes total above the limit is added before the limit is checked. If the goal is to stop before exceeding the limit, the value must be checked before adding it.',
    },
    {
      code: [
        'def reverse(values):',
        '    result = []',
        '    for i in range(len(values)):',
        '        result.append(values[-i])',
        '    return result',
      ],
      bugs: [3],
      explanation:
        'When i is 0, -i is also 0, so the first element is selected instead of the last. The reverse index needs an offset such as -(i + 1).',
    },
    {
      code: [
        'def remove_negatives(values):',
        '    for value in values:',
        '        if value < 0:',
        '            values.remove(value)',
        '    return values',
      ],
      bugs: [2],
      explanation:
        'Removing items from a list while iterating over that same list can cause elements to be skipped because the remaining elements shift positions.',
    },
    {
      code: [
        'def running_total(values):',
        '    totals = []',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '        totals.append(total)',
        '    return total',
      ],
      bugs: [6],
      explanation:
        'The function builds a list of running totals in totals, but returns only the final number. If the intended result is the running-total sequence, it must return totals.',
    },
  ]
  const extremeQuestions: BugQuestion[] = [
    {
      code: [
        'def factorial(n):',
        '    if n <= 1:',
        '        return 1',
        '    return n * factorial(n)',
      ],
      bugs: [3],
      explanation:
        'The recursive call uses factorial(n), so n never decreases. The function never reaches its base case. It must recurse with n - 1.',
    },
    {
      code: [
        'def binary_search(values, target):',
        '    low = 0',
        '    high = len(values) - 1',
        '    while low <= high:',
        '        mid = (low + high) // 2',
        '        if values[mid] == target:',
        '            return mid',
        '        elif values[mid] < target:',
        '            low = mid',
        '        else:',
        '            high = mid',
        '    return -1',
      ],
      bugs: [7, 9],
      explanation:
        'Both boundary updates are wrong. When the midpoint is too small, low must become mid + 1. When it is too large, high must become mid - 1. Otherwise the search can repeat the same midpoint forever.',
    },
    {
      code: [
        'def deduplicate(values):',
        '    result = []',
        '    for value in values:',
        '        if value not in result:',
        '            result.append(values)',
        '    return result',
      ],
      bugs: [4],
      explanation:
        'The function is supposed to append the individual value, but it appends the entire values list. The operation should be result.append(value).',
    },
    {
      code: [
        'def running_total(values):',
        '    totals = []',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '        totals.append(total)',
        '    return total',
      ],
      bugs: [6],
      explanation:
        'The function builds a list of running totals in totals, but returns only the final number. If the intended result is the running-total sequence, it must return totals.',
    },
    {
      code: [
        'def find_second_largest(values):',
        '    largest = float("-inf")',
        '    second = float("-inf")',
        '    for value in values:',
        '        if value > largest:',
        '            largest = value',
        '        elif value > second:',
        '            second = value',
        '    return second',
      ],
      bugs: [6],
      explanation:
        'When a new largest value is found, the old largest value must become second. Without second = largest before replacing largest, the previous maximum is lost.',
    },
    {
      code: [
        'def partition(values, pivot):',
        '    left = []',
        '    right = []',
        '    for value in values:',
        '        if value < pivot:',
        '            left.append(value)',
        '        else:',
        '            left.append(value)',
        '    return left, right',
      ],
      bugs: [7],
      explanation:
        'Both branches append to left. Values that are greater than or equal to the pivot should be appended to right.',
    },
    {
      code: [
        'def first_duplicate(values):',
        '    seen = set()',
        '    for value in values:',
        '        if value in seen:',
        '            return value',
        '        seen.add(values)',
        '    return None',
      ],
      bugs: [5],
      explanation:
        'seen is supposed to store individual values, but the entire list is added instead. The correct operation is seen.add(value).',
    },
    {
      code: [
        'def contains_all(values, targets):',
        '    for target in targets:',
        '        if target not in values:',
        '            return False',
        '        return True',
      ],
      bugs: [4],
      explanation:
        'return True is inside the loop, so the function stops after checking only the first target. It must verify every target before returning True.',
    },
    {
      code: [
        'def longest_run(values):',
        '    best = 0',
        '    current = 0',
        '    for value in values:',
        '        if value == 1:',
        '            current += 1',
        '        else:',
        '            current = 0',
        '        best = max(best, current)',
        '    return current',
      ],
      bugs: [8],
      explanation:
        'The program correctly tracks the best run in best, but returns current, which only represents the final run. It should return best.',
    },
    {
      code: [
        'def count_frequency(values):',
        '    counts = {}',
        '    for value in values:',
        '        if value not in counts:',
        '            counts[value] = 0',
        '        counts[value] += 1',
        '    return count',
      ],
      bugs: [6],
      explanation:
        'The dictionary is named counts, but the function returns count. The variable names do not match.',
    },
    {
      code: [
        'def unique_sorted(values):',
        '    seen = set()',
        '    result = []',
        '    for value in values:',
        '        if value not in seen:',
        '            seen.add(value)',
        '            result.append(value)',
        '    return sorted(values)',
      ],
      bugs: [7],
      explanation:
        'The function correctly builds result containing unique values, but returns sorted(values), which can still contain duplicates. It should return sorted(result).',
    },
    {
      code: [
        'def all_positive(values):',
        '    for value in values:',
        '        if value <= 0:',
        '            return False',
        '        else:',
        '            return True',
      ],
      bugs: [6],
      explanation:
        'The function returns True after checking only the first positive value. It must inspect every value before deciding that all values are positive.',
    },
    {
      code: [
        'def merge(left, right):',
        '    result = []',
        '    while left and right:',
        '        if left[0] < right[0]:',
        '            result.append(left.pop(0))',
        '        else:',
        '            result.append(right.pop(0))',
        '    result.extend(left)',
        '    result.extend(right)',
        '    return result',
      ],
      bugs: [4],
      explanation:
        'The merge condition itself works for sorting, but using < instead of <= changes which side wins when values are equal. For a stable merge, equal values should preserve the left-side ordering.',
    },
    {
      code: [
        'def is_sorted(values):',
        '    for i in range(len(values) - 1):',
        '        if values[i] > values[i + 1]:',
        '            return False',
        '        return True',
      ],
      bugs: [5],
      explanation:
        'return True is inside the loop. The function stops after checking only the first adjacent pair instead of checking the entire list.',
    },
     {
      code: [
        'def rotate_right(values):',
        '    if not values:',
        '        return values',
        '    last = values[-1]',
        '    for i in range(len(values) - 1):',
        '        values[i + 1] = values[i]',
        '    values[0] = last',
        '    return values',
      ],
      bugs: [5],
      explanation:
        'The loop moves values from left to right, but each assignment overwrites the value needed by the next step. The elements must be shifted from right to left.',
    },
     {
      code: [
        'def flatten(matrix):',
        '    result = []',
        '    for row in matrix:',
        '        result.append(row)',
        '    return result',
      ],
      bugs: [4],
      explanation:
        'The function adds each entire row to result, producing a list of lists. Flattening requires adding the individual values from each row.',
    },
    {
      code: [
        'def find_min(values):',
        '    smallest = 0',
        '    for value in values:',
        '        if value < smallest:',
        '            smallest = value',
        '    return smallest',
      ],
      bugs: [1],
      explanation:
        'Starting smallest at 0 fails when every value is positive. For [4, 7], the function incorrectly returns 0 instead of 4.',
    },
    {
      code: [
        'def prefix_sum(values):',
        '    result = values',
        '    for i in range(1, len(result)):',
        '        result[i] = result[i] + result[i - 1]',
        '    return result',
      ],
      bugs: [1],
      explanation:
        'result references the original list rather than a copy. The function therefore mutates the caller’s input. Use values.copy() if the original list must remain unchanged.',
    },
    {
      code: [
        'def find_pair(values, target):',
        '    seen = set()',
        '    for value in values:',
        '        if target - value in seen:',
        '            return True',
        '        seen.add(values)',
        '    return False',
      ],
      bugs: [6],
      explanation:
        'The algorithm is trying to store each individual value in seen, but it adds the entire values list instead. It should use seen.add(value).',
    },
    {
      code: [
        'def longest_unique(values):',
        '    current = set()',
        '    best = 0',
        '    for value in values:',
        '        if value in current:',
        '            current.clear()',
        '        current.add(value)',
        '        best = max(best, len(current))',
        '    return best',
      ],
      bugs: [6],
      explanation:
        'Clearing the entire set when a duplicate appears discards values that could still belong to the current unique window. A proper sliding-window approach must remove only the necessary earlier values.',
    },
    ]

  const pools = [
    easyQuestions,
    mediumQuestions,
    hardQuestions,
    extremeQuestions,
  ]

  const pool = pools[DIFFICULTY_LEVEL[difficulty] - 1]!
  const question = pick(pool)

  return {
    code: question.code,
    bugIndex: question.bugs[0]!,
    bugIndices: question.bugs,
    explanation: question.explanation,
  }
}

function makeTracePayload(difficulty: Difficulty): TracePayload {
  const level = DIFFICULTY_LEVEL[difficulty]

  const easyQuestions: TracePayload[] = [
  {
    code: 'x = 2\nx += 3\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: 'x starts at 2. Adding 3 makes x equal 5.',
    wrongExplanation: 'The important part is x += 3. It means “add 3 to the current value,” so 2 becomes 5.'
  },
  {
    code: 'x = 5\nx -= 2\nprint(x)',
    steps: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'x starts at 5. Subtracting 2 gives 3.',
    wrongExplanation: 'The code subtracts 2 from 5. You do not subtract the final answer from 5; you simply calculate 5 - 2 = 3.'
  },
  {
    code: 'x = 4\nx *= 2\nprint(x)',
    steps: ['6', '7', '8', '9'],
    correctIndex: 2,
    explanation: 'x is multiplied by 2, so 4 becomes 8.',
    wrongExplanation: 'The *= operator multiplies the current value. Since x is 4, 4 × 2 gives 8.'
  },
  {
    code: 'x = 10\nx /= 2\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: '10 divided by 2 is 5.',
    wrongExplanation: 'The code divides 10 by 2. That gives 5, not 8 or another nearby value.'
  },
  {
    code: 'x = 1\nfor i in range(3):\n    x += 1\nprint(x)',
    steps: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'The loop runs three times. Starting at 1, x becomes 2, then 3, then 4.',
    wrongExplanation: 'range(3) makes the loop run three times. Each loop adds exactly 1, so 1 → 2 → 3 → 4.'
  },
  {
    code: 'x = 2\nfor i in range(2):\n    x += 2\nprint(x)',
    steps: ['4', '5', '6', '7'],
    correctIndex: 2,
    explanation: 'The loop runs twice and adds 2 each time: 2 → 4 → 6.',
    wrongExplanation: 'range(2) means two loop iterations. You add 2 twice, not once: 2 → 4 → 6.'
  },
  {
    code: 'x = 3\nif x > 2:\n    x += 1\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 1,
    explanation: '3 is greater than 2, so the if block runs and x becomes 4.',
    wrongExplanation: 'The condition 3 > 2 is true, so the code inside the if statement runs. That adds 1 to x.'
  },
  {
    code: 'x = 3\nif x > 5:\n    x += 2\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 0,
    explanation: '3 is not greater than 5, so the if block does not run. x stays 3.',
    wrongExplanation: 'The condition asks whether 3 is greater than 5. It is not, so nothing inside the if statement happens.'
  },
  {
    code: 'x = 0\nfor i in range(4):\n    x += i\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: 'range(4) gives 0, 1, 2, and 3. Adding them gives 6.',
    wrongExplanation: 'range(4) includes 0 through 3. The loop adds 0 + 1 + 2 + 3, which equals 6.'
  },
  {
    code: 'x = 5\nfor i in range(3):\n    x -= 1\nprint(x)',
    steps: ['2', '3', '4', '5'],
    correctIndex: 1,
    explanation: 'The loop subtracts 1 three times: 5 → 4 → 3 → 2.',
    wrongExplanation: 'The loop runs three times, so 1 is subtracted three times. Starting from 5 gives 2.'
  },
  {
    code: 'x = 2\nif x == 2:\n    x += 5\nprint(x)',
    steps: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'x is equal to 2, so the condition is true. Adding 5 gives 7.',
    wrongExplanation: 'The == operator checks whether two values are equal. Since x is 2, the condition is true and 5 is added.'
  },
  {
    code: 'x = 7\nif x < 5:\n    x += 1\nprint(x)',
    steps: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: '7 is not less than 5, so the if block is skipped. x remains 7.',
    wrongExplanation: 'The condition 7 < 5 is false. Because the condition is false, the code inside the if statement does not run.'
  },
  {
    code: 'x = 1\nfor i in range(3):\n    x *= 2\nprint(x)',
    steps: ['4', '6', '8', '10'],
    correctIndex: 2,
    explanation: 'x doubles three times: 1 → 2 → 4 → 8.',
    wrongExplanation: 'The loop multiplies x by 2 on every iteration. Three doublings take 1 to 2, then 4, then 8.'
  },
  {
    code: 'x = 8\nx //= 2\nprint(x)',
    steps: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: '8 divided by 2 is 4.',
    wrongExplanation: 'The //= operator divides x by 2 and keeps the whole-number result. 8 // 2 is 4.'
  },
  {
    code: 'x = 3\nfor i in range(2):\n    x += 1\n    x *= 2\nprint(x)',
    steps: ['8', '10', '18', '20'],
    correctIndex: 2,
    explanation: 'First: 3 + 1 = 4, then 4 × 2 = 8. Second: 8 + 1 = 9, then 9 × 2 = 18.',
    wrongExplanation: 'Each iteration performs two operations in order. You must add 1 first and then multiply by 2 before starting the next iteration.'
  },
  {
    code: 'x = 6\nfor i in range(2):\n    if x > 4:\n        x -= 2\nprint(x)',
    steps: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'The condition is true both times: 6 → 4 → 2.',
    wrongExplanation: 'The condition is checked on each iteration. x starts at 6, becomes 4, then the second check sees 4 > 4 is false, so x actually stays 4.'
  },
  {
    code: 'x = 2\nfor i in range(3):\n    x += i + 1\nprint(x)',
    steps: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'The loop adds 1, then 2, then 3: 2 → 3 → 5 → 8.',
    wrongExplanation: 'The value being added is i + 1, not just i. The three additions are 1, 2, and 3.'
  },
  {
    code: 'x = 10\nfor i in range(2):\n    x -= i\nprint(x)',
    steps: ['7', '8', '9', '10'],
    correctIndex: 2,
    explanation: 'range(2) gives 0 and 1. Subtracting them gives 10 → 10 → 9.',
    wrongExplanation: 'The first iteration subtracts 0, so x stays 10. The second subtracts 1, giving 9.'
  },
  {
    code: 'x = 4\nfor i in range(3):\n    if i == 1:\n        x *= 2\nprint(x)',
    steps: ['6', '7', '8', '9'],
    correctIndex: 2,
    explanation: 'The condition is true only when i equals 1. That doubles 4 to 8.',
    wrongExplanation: 'i takes the values 0, 1, and 2. Only i = 1 satisfies the condition, so x is doubled exactly once.'
  },
  {
    code: 'x = 5\nfor i in range(3):\n    x += 2\n    if x > 8:\n        x -= 1\nprint(x)',
    steps: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation: '5 → 7 → 9 → 11, with the condition reducing the last two values by 1: final x is 10.',
    wrongExplanation: 'The condition is checked after adding 2. Once x reaches 9, it is greater than 8, so 1 is subtracted before the next iteration.'
  },
]
const mediumQuestions: TracePayload[] = [
  {
    code: 'x = 3\nfor i in range(3):\n    x += i\nprint(x)',
    steps: ['3', '4', '6', '7'],
    correctIndex: 2,
    explanation: 'range(3) gives 0, 1, and 2. Starting at 3: 3 → 3 → 4 → 6.',
    wrongExplanation: 'Remember that range(3) starts with 0. The loop adds 0 first, then 1, then 2. The final value is 6.'
  },
  {
    code: 'total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)',
    steps: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation: 'range(1, 5) gives 1, 2, 3, and 4. Their sum is 10.',
    wrongExplanation: 'The stop value 5 is not included. The loop adds 1 + 2 + 3 + 4, which equals 10.'
  },
  {
    code: 'x = 10\nfor i in range(3):\n    x -= i + 1\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: 'The loop subtracts 1, then 2, then 3: 10 → 9 → 7 → 4.',
    wrongExplanation: 'The amount subtracted changes each iteration because it is i + 1. The three subtractions are 1, 2, and 3.'
  },
  {
    code: 'x = 2\nfor i in range(3):\n    x *= 2\n    x -= 1\nprint(x)',
    steps: ['11', '12', '13', '14'],
    correctIndex: 2,
    explanation: 'Each iteration doubles x and then subtracts 1: 2 → 3 → 5 → 9.',
    wrongExplanation: 'The operations happen in order. You multiply first and subtract 1 afterward on every iteration.'
  },
  {
    code: 'x = 5\nfor i in range(4):\n    if x % 2 == 1:\n        x += 1\n    else:\n        x //= 2\nprint(x)',
    steps: ['1', '2', '3', '4'],
    correctIndex: 1,
    explanation: '5 is odd, so it becomes 6. Then 6 is even and becomes 3. Then 3 becomes 4, and 4 becomes 2.',
    wrongExplanation: 'The branch depends on whether x is odd or even at that moment. The value changes after every branch, so you must check the condition again on the next iteration.'
  },
  {
    code: 'x = 1\nfor i in range(1, 4):\n    x *= i\nprint(x)',
    steps: ['4', '5', '6', '7'],
    correctIndex: 2,
    explanation: 'The loop multiplies by 1, then 2, then 3: 1 → 1 → 2 → 6.',
    wrongExplanation: 'The first multiplication is by 1, not 2. The values of i are 1, 2, and 3.'
  },
  {
    code: 'x = 4\nfor i in range(3):\n    x += i\n    if x > 5:\n        x -= 2\nprint(x)',
    steps: ['3', '4', '5', '6'],
    correctIndex: 1,
    explanation: 'The values progress 4 → 4 → 5 → 5. The condition only becomes true when the value exceeds 5.',
    wrongExplanation: 'The condition is greater than 5, not greater than or equal to 5. Reaching exactly 5 does not trigger the subtraction.'
  },
  {
    code: 'x = 0\nfor i in range(4):\n    if i % 2 == 0:\n        x += i\nprint(x)',
    steps: ['1', '2', '3', '4'],
    correctIndex: 1,
    explanation: 'The even values are 0 and 2. Their sum is 2.',
    wrongExplanation: 'The condition keeps only even i values. From 0, 1, 2, 3, only 0 and 2 are added.'
  },
  {
    code: 'x = 10\nfor i in range(1, 4):\n    x -= i\n    if x < 7:\n        x += 2\nprint(x)',
    steps: ['7', '8', '9', '10'],
    correctIndex: 1,
    explanation: '10 → 9 → 7 → 4. After the final subtraction, 4 is below 7, so 2 is added and the final value is 6.',
    wrongExplanation: 'The condition is checked after the subtraction. On the final iteration x becomes 4, which is below 7, so 2 is added back.'
  },
  {
    code: 'value = 2\nfor i in range(3):\n    value = value + i * 2\nprint(value)',
    steps: ['6', '7', '8', '9'],
    correctIndex: 2,
    explanation: 'The additions are 0, 2, and 4. Starting at 2 gives 2 → 2 → 4 → 8.',
    wrongExplanation: 'i is multiplied by 2 before being added. The three additions are 0, 2, and 4, not 1, 2, and 3.'
  },
  {
    code: 'x = 1\nfor i in range(4):\n    x += 2\n    if i == 2:\n        x *= 3\nprint(x)',
    steps: ['9', '10', '11', '12'],
    correctIndex: 2,
    explanation: 'x becomes 3, 5, then 7. When i is 2, 7 is multiplied by 3 to become 21. The final iteration adds 2, giving 23.',
    wrongExplanation: 'The multiplication happens only when i equals 2. It occurs after the +2 on that iteration, and the loop still has one more iteration afterward.'
  },
  {
    code: 'x = 8\nfor i in range(2):\n    x //= 2\n    x += 3\nprint(x)',
    steps: ['6', '7', '8', '9'],
    correctIndex: 2,
    explanation: 'First: 8 // 2 = 4, then +3 = 7. Second: 7 // 2 = 3, then +3 = 6.',
    wrongExplanation: 'The division uses floor division. After the first iteration x is 7, and 7 // 2 is 3, not 3.5.'
  },
  {
    code: 'count = 0\nfor i in range(2, 6):\n    count += i\nprint(count)',
    steps: ['12', '13', '14', '15'],
    correctIndex: 2,
    explanation: 'range(2, 6) gives 2, 3, 4, and 5. Their sum is 14.',
    wrongExplanation: 'The starting value 2 is included, but the ending value 6 is excluded. Add 2 + 3 + 4 + 5.'
  },
  {
    code: 'x = 3\nfor i in range(3):\n    if i == 0:\n        x += 2\n    else:\n        x *= 2\nprint(x)',
    steps: ['18', '19', '20', '21'],
    correctIndex: 0,
    explanation: 'When i is 0, x becomes 5. The next two iterations multiply by 2: 5 → 10 → 20.',
    wrongExplanation: 'The first iteration uses the special i == 0 branch, so x is increased by 2 instead of doubled. Only the next two iterations multiply it.'
  },
  {
    code: 'x = 2\nfor i in range(1, 4):\n    x += i\n    x *= 2\nprint(x)',
    steps: ['24', '26', '28', '30'],
    correctIndex: 0,
    explanation: 'Each iteration adds i first and then doubles: 2 → 6 → 16 → 38.',
    wrongExplanation: 'The addition happens before multiplication. You cannot simply add all the i values first because the doubled result carries into the next iteration.'
  },
  {
    code: 'x = 20\nfor i in range(3):\n    x -= 5\n    if x == 10:\n        x += 4\nprint(x)',
    steps: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation: '20 → 15 → 10. When x reaches exactly 10, 4 is added, giving 14. The final subtraction gives 9.',
    wrongExplanation: 'The equality check happens after subtracting 5. When x becomes exactly 10, the code immediately adds 4 before the next iteration.'
  },
  {
    code: 'x = 1\nfor i in range(1, 4):\n    x += x * i\nprint(x)',
    steps: ['10', '11', '12', '13'],
    correctIndex: 0,
    explanation: 'The update uses the current x each time: 1 → 2 → 6 → 24.',
    wrongExplanation: 'x * i uses the current value of x, not its original value. Each update makes x grow before the next iteration.'
  },
  {
    code: 'x = 9\nfor i in range(2):\n    if x > 5:\n        x -= 3\n    else:\n        x += 4\nprint(x)',
    steps: ['1', '2', '3', '4'],
    correctIndex: 1,
    explanation: '9 is greater than 5, so it becomes 6. Then 6 is still greater than 5, so it becomes 3.',
    wrongExplanation: 'The condition is checked again after x changes. Even though x becomes 6, it is still greater than 5, so the same branch runs again.'
  },
  {
    code: 'x = 2\nfor i in range(3):\n    x += i\n    if x % 2 == 0:\n        x += 1\nprint(x)',
    steps: ['4', '5', '6', '7'],
    correctIndex: 1,
    explanation: 'The values are 2 → 3 → 4 → 7. When x becomes 4, it is even, so 1 is added.',
    wrongExplanation: 'The even check happens after adding i. You need to update x first, then determine whether the new value is even.'
  },
  {
    code: 'x = 5\nfor i in range(1, 4):\n    x = x - i * 2\nprint(x)',
    steps: ['-1', '0', '1', '2'],
    correctIndex: 0,
    explanation: 'Subtract 2, then 4, then 6: 5 → 3 → -1 → -7.',
    wrongExplanation: 'i is multiplied by 2 before being subtracted. The three changes are -2, -4, and -6.'
  },
  {
    code: 'x = 2\nfor i in range(3):\n    x = x * 2 + 1\nprint(x)',
    steps: ['13', '14', '15', '16'],
    correctIndex: 0,
    explanation: 'Each iteration doubles x and then adds 1: 2 → 5 → 11 → 23.',
    wrongExplanation: 'The formula is applied to the updated value every time. You cannot use the original 2 for all three calculations.'
  },
]

const hardQuestions: TracePayload[] = [
  {
    code: `x = 2
for i in range(4):
    x += i
    if x % 2 == 0:
        x += 1
print(x)`,
    steps: ['7', '8', '9', '10'],
    correctIndex: 2,
    explanation:
      'Trace each iteration: 2 → 3 → 4 → 5 → 7 → 8 → 9. The final value is 9.',
    wrongExplanation:
      'The even check happens after adding i. When x becomes even, 1 is added immediately.',
  },

  {
    code: `x = 10
for i in range(3):
    x -= i
    if x < 9:
        x *= 2
print(x)`,
    steps: ['12', '13', '14', '15'],
    correctIndex: 2,
    explanation:
      'The values are 10 → 10 → 9 → 7. Since 7 is below 9, it doubles to 14.',
    wrongExplanation:
      'The multiplication only happens after x becomes less than 9. That does not happen until the final iteration.',
  },

  {
    code: `value = 3
for i in range(1, 4):
    value *= i
    if value > 5:
        value -= 2
print(value)`,
    steps: ['8', '9', '10', '11'],
    correctIndex: 0,
    explanation:
      '3 × 1 = 3. Then 3 × 2 = 6, so 2 is removed and it becomes 4. Finally 4 × 3 = 12, so 2 is removed and the result is 10.',
    wrongExplanation:
      'The condition is checked after multiplication. When the value exceeds 5, 2 is subtracted before the next iteration.',
  },

  {
    code: `x = 5
for i in range(3):
    if i % 2 == 0:
        x += i
    else:
        x *= 2
print(x)`,
    steps: ['10', '11', '12', '13'],
    correctIndex: 2,
    explanation:
      'i = 0 adds 0, so x stays 5. i = 1 doubles it to 10. i = 2 adds 2, giving 12.',
    wrongExplanation:
      'The operation depends on whether i is even or odd. The middle iteration uses multiplication because i is 1.',
  },

  {
    code: `x = 4
for i in range(3):
    x += i + 1
    if x > 7:
        x -= 3
print(x)`,
    steps: ['5', '7', '8', '10'],
    correctIndex: 1,
    explanation:
      '4 + 1 = 5. Then 5 + 2 = 7. Finally 7 + 3 = 10, which is greater than 7, so 3 is removed and x becomes 7.',
    wrongExplanation:
      'The comparison happens after adding i + 1. Only the final update pushes x above 7.',
  },

  {
    code: `x = 1
for i in range(4):
    x *= 2
    if i == 1:
        x += 3
print(x)`,
    steps: ['24', '26', '28', '30'],
    correctIndex: 0,
    explanation:
      'x becomes 2, then 4 + 3 = 7, then 14, then 28. The final value is 28.',
    wrongExplanation:
      'The +3 happens only when i equals 1. Every other iteration only doubles x.',
  },

  {
    code: `x = 20
for i in range(3):
    x //= 2
    if x % 2 == 0:
        x += 3
print(x)`,
    steps: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation:
      '20 // 2 = 10, then +3 gives 13. 13 // 2 = 6, then +3 gives 9. 9 // 2 = 4, then +3 gives 7.',
    wrongExplanation:
      'Floor division happens first. After division, you check whether the new value is even.',
  },

  {
    code: `x = 2
for i in range(1, 4):
    x += i
    x *= i
print(x)`,
    steps: ['30', '36', '39', '42'],
    correctIndex: 2,
    explanation:
      'i = 1: (2 + 1) × 1 = 3. i = 2: (3 + 2) × 2 = 10. i = 3: (10 + 3) × 3 = 39.',
    wrongExplanation:
      'The addition happens before multiplication on each iteration. The updated x carries into the next iteration.',
  },

  {
    code: `x = 6
for i in range(3):
    if x > 5:
        x -= i + 1
    else:
        x += i + 1
print(x)`,
    steps: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation:
      'Start at 6. Subtract 1 → 5. Since 5 is not greater than 5, add 2 → 7. Then add 3 → 10.',
    wrongExplanation:
      'The condition is evaluated again every iteration. Once x reaches exactly 5, the code switches to the else branch.',
  },

  {
    code: `x = 3
for i in range(4):
    x += i
    if x % 3 == 0:
        x += 2
print(x)`,
    steps: ['11', '12', '13', '14'],
    correctIndex: 0,
    explanation:
      'The values are 3 → 3 → 6 → 10 → 13. When x is divisible by 3, 2 is added.',
    wrongExplanation:
      'The divisibility check happens after adding i. The updated x is what gets tested.',
  },

  {
    code: `x = 2
for i in range(3):
    x = x * 2 - i
print(x)`,
    steps: ['10', '11', '12', '13'],
    correctIndex: 2,
    explanation:
      'i = 0: 2 × 2 − 0 = 4. i = 1: 4 × 2 − 1 = 7. i = 2: 7 × 2 − 2 = 12.',
    wrongExplanation:
      'Each iteration uses the updated x from the previous iteration, and i changes the amount subtracted.',
  },

  {
    code: `x = 8
for i in range(3):
    if x % 2 == 0:
        x //= 2
    else:
        x += 3
print(x)`,
    steps: ['0', '1', '2', '3'],
    correctIndex: 3,
    explanation:
      '8 is even, so it becomes 4. Then 4 becomes 2. Then 2 becomes 1. The final value is 1.',
    wrongExplanation:
      'The condition is checked using the current x each time. All three starting values—8, 4, and 2—are even.',
  },

  {
    code: `total = 1
for i in range(1, 4):
    total += i
    if total % 2 == 0:
        total //= 2
print(total)`,
    steps: ['1', '2', '3', '4'],
    correctIndex: 0,
    explanation:
      '1 + 1 = 2, which becomes 1 after division. Then 1 + 2 = 3. Finally 3 + 3 = 6, which becomes 3.',
    wrongExplanation:
      'The division happens only when the updated total is even. The final 6 therefore becomes 3.',
  },

  {
    code: `x = 10
for i in range(1, 4):
    if i == 2:
        x //= 2
    else:
        x -= i
print(x)`,
    steps: ['0', '1', '2', '3'],
    correctIndex: 0,
    explanation:
      'i = 1 subtracts 1: 10 → 9. i = 2 divides by 2: 9 // 2 = 4. i = 3 subtracts 3: 4 → 1.',
    wrongExplanation:
      'The i == 2 iteration does division instead of subtraction. Also remember that // performs floor division.',
  },

  {
    code: `x = 2
for i in range(3):
    x += i
    if x > 4:
        x *= 2
print(x)`,
    steps: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation:
      'x stays 2 after i = 0, becomes 3 after i = 1, then becomes 5 after i = 2. Since 5 > 4, it doubles to 10.',
    wrongExplanation:
      'The multiplication only happens after x becomes greater than 4. That occurs on the final iteration.',
  },

  {
    code: `x = 3
for i in range(3):
    x *= 2
    if x > 10:
        x -= i
print(x)`,
    steps: ['20', '21', '22', '23'],
    correctIndex: 2,
    explanation:
      '3 doubles to 6, then 12, then 24. On the final iteration i is 2, so 2 is subtracted and the result is 22.',
    wrongExplanation:
      'The condition is checked after doubling. The subtraction uses the current value of i, which is 2 on the final iteration.',
  },

  {
    code: `x = 7
for i in range(3):
    x -= 2
    if x < 5:
        x += i
print(x)`,
    steps: ['1', '2', '3', '4'],
    correctIndex: 0,
    explanation:
      '7 → 5 → 3 → 1. When x becomes 3, i is 1, so 1 is added and x becomes 4. Then the final iteration subtracts 2, giving 2.',
    wrongExplanation:
      'The condition is checked after subtracting 2, and the amount added is the current i—not a fixed number.',
  },

  {
    code: `x = 1
for i in range(1, 4):
    x += i
    if x > 3:
        x -= 1
    x *= 2
print(x)`,
    steps: ['20', '22', '24', '26'],
    correctIndex: 0,
    explanation:
      'i = 1: x becomes 2, then doubles to 4. i = 2: 4 + 2 = 6, minus 1 = 5, then doubles to 10. i = 3: 10 + 3 = 13, minus 1 = 12, then doubles to 24.',
    wrongExplanation:
      'Each iteration has three possible steps: add i, check whether x exceeds 3, then multiply the resulting value by 2.',
  },

  {
    code: `x = 5
for i in range(4):
    if i % 2 == 0:
        x += 2
    else:
        x -= 1
print(x)`,
    steps: ['5', '6', '7', '8'],
    correctIndex: 1,
    explanation:
      'i = 0: 5 + 2 = 7. i = 1: 7 − 1 = 6. i = 2: 6 + 2 = 8. i = 3: 8 − 1 = 7.',
    wrongExplanation:
      'Even i values add 2, while odd i values subtract 1. The operations alternate.',
  },

  {
    code: `x = 4
for i in range(1, 4):
    x += i
    if i == 3:
        x *= 2
print(x)`,
    steps: ['18', '19', '20', '21'],
    correctIndex: 2,
    explanation:
      'x becomes 5, then 7, then 10. On the final iteration i is 3, so 10 is doubled to 20.',
    wrongExplanation:
      'The multiplication happens only when i equals 3, so it occurs once, on the final iteration.',
  },
]

const extremeQuestions: TracePayload[] = [
  {
    code: 'def step(x):\n    if x % 2 == 0:\n        return x // 2\n    return x * 3 + 1\n\nvalue = 10\nvalue = step(value)\nvalue = step(value)\nprint(value)',
    steps: ['5', '10', '16', '31'],
    correctIndex: 2,
    explanation: 'step(10) returns 5. step(5) returns 16. The final value is 16.',
    wrongExplanation: 'The first call uses the even branch, so 10 becomes 5. The second call uses the odd branch, so 5 becomes 16.',
  },
  {
    code: 'def update(x):\n    x += 3\n    if x > 10:\n        x //= 2\n    return x\n\nvalue = 4\nfor i in range(3):\n    value = update(value)\nprint(value)',
    steps: ['4', '6', '7', '10'],
    correctIndex: 1,
    explanation: '4 → 7. Then 7 + 3 = 10. Then 10 + 3 = 13, which becomes 6. The final value is 6.',
    wrongExplanation: 'The important step is the condition after adding 3. When the value reaches 13, it is greater than 10, so integer division changes it to 6.',
  },
  {
    code: 'def transform(x):\n    if x < 5:\n        return x * 2\n    return x - 3\n\nvalue = 3\nfor i in range(4):\n    value = transform(value)\nprint(value)',
    steps: ['3', '5', '6', '9'],
    correctIndex: 0,
    explanation: '3 → 6 → 3 → 6 → 3. The final value is 3.',
    wrongExplanation: 'The function switches behavior depending on whether x is below 5. Starting at 3 gives 6, then 6 becomes 3, and that pattern repeats.',
  },
  {
    code: 'def adjust(x, n):\n    for i in range(n):\n        if x % 2 == 0:\n            x //= 2\n        else:\n            x += 3\n    return x\n\nvalue = adjust(20, 4)\nprint(value)',
    steps: ['2', '4', '6', '8'],
    correctIndex: 1,
    explanation: '20 → 10 → 5 → 8 → 4. The final value is 4.',
    wrongExplanation: 'Each iteration checks whether the current value is even. Even values are divided by 2; odd values have 3 added.',
  },
  {
    code: 'def process(x):\n    for i in range(3):\n        x += i\n        if x % 2 == 0:\n            x //= 2\n    return x\n\nprint(process(5))',
    steps: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: 'Start at 5. i=0 leaves 5. i=1 gives 6, which becomes 3. i=2 gives 5. The result is 5.',
    wrongExplanation: 'The division happens only when x is even. After i=1, x becomes 6 and is divided to 3. The final iteration adds 2, producing 5.',
  },
  {
    code: 'def change(x):\n    if x > 10:\n        return x - 4\n    if x % 2 == 0:\n        return x // 2\n    return x + 5\n\nvalue = 12\nfor i in range(3):\n    value = change(value)\nprint(value)',
    steps: ['2', '4', '6', '8'],
    correctIndex: 0,
    explanation: '12 → 8 because it is greater than 10. 8 → 4 because it is even. 4 → 2 because it is even.',
    wrongExplanation: 'The first condition has priority. 12 is greater than 10, so it becomes 8. After that, the even-number branch repeatedly divides by 2.',
  },
  {
    code: 'def accumulate(values):\n    total = 0\n    for value in values:\n        if value > 3:\n            total += value\n        else:\n            total -= value\n    return total\n\nprint(accumulate([2, 5, 3, 7]))',
    steps: ['5', '7', '9', '11'],
    correctIndex: 1,
    explanation: 'Start at 0. Subtract 2 → -2. Add 5 → 3. Subtract 3 → 0. Add 7 → 7.',
    wrongExplanation: 'Values greater than 3 are added, while values 3 or below are subtracted. The running total is -2 → 3 → 0 → 7.',
  },
  {
    code: 'def mystery(x):\n    if x == 0:\n        return 1\n    return x * mystery(x - 1)\n\nprint(mystery(4))',
    steps: ['12', '16', '20', '24'],
    correctIndex: 3,
    explanation: 'This recursively calculates 4 × 3 × 2 × 1 × 1, giving 24.',
    wrongExplanation: 'The function keeps calling itself with x - 1 until it reaches 0. The base case returns 1, so the result is 4 × 3 × 2 × 1 × 1 = 24.',
  },
  {
    code: 'def update(a, b):\n    a = a + b\n    b = a - b\n    return a, b\n\nx, y = 2, 5\nx, y = update(x, y)\nx, y = update(x, y)\nprint(x, y)',
    steps: ['7 2', '9 7', '12 7', '14 9'],
    correctIndex: 1,
    explanation: 'First update: (2,5) becomes (7,2). Second update: (7,2) becomes (9,7).',
    wrongExplanation: 'The function changes a first, then uses the new value of a to calculate b. The first call produces (7,2), and the second produces (9,7).',
  },
  {
    code: 'def reduce_value(x):\n    while x > 3:\n        if x % 2 == 0:\n            x //= 2\n        else:\n            x -= 1\n    return x\n\nprint(reduce_value(13))',
    steps: ['2', '3', '4', '5'],
    correctIndex: 1,
    explanation: '13 → 12 → 6 → 3. Once x reaches 3, the loop stops.',
    wrongExplanation: 'Odd values are reduced by 1, while even values are divided by 2. The sequence is 13 → 12 → 6 → 3.',
  },
  {
    code: 'def calculate(x):\n    result = 0\n    for i in range(1, x):\n        if i % 2 == 0:\n            result += i\n        else:\n            result -= i\n    return result\n\nprint(calculate(6))',
    steps: ['-3', '-2', '-1', '0'],
    correctIndex: 0,
    explanation: 'The calculation is -1 + 2 - 3 + 4 - 5 = -3.',
    wrongExplanation: 'Odd numbers are subtracted and even numbers are added. The sequence is -1 + 2 - 3 + 4 - 5, which equals -3.',
  },
  {
    code: 'def step(x):\n    if x < 3:\n        return x + 4\n    if x < 7:\n        return x * 2\n    return x - 5\n\nvalue = 1\nfor i in range(4):\n    value = step(value)\nprint(value)',
    steps: ['5', '7', '9', '10'],
    correctIndex: 3,
    explanation: '1 → 5 → 10 → 5 → 10. The final value is 10.',
    wrongExplanation: 'Each new value determines which branch runs on the next iteration. Starting at 1 produces 5, then 10, then 5, then 10.',
  },
  {
    code: 'def transform(values):\n    for i in range(len(values)):\n        if values[i] % 2 == 0:\n            values[i] //= 2\n        else:\n            values[i] += 1\n    return values\n\nnumbers = [4, 5, 8]\nprint(transform(numbers))',
    steps: ['[2, 6, 4]', '[2, 5, 4]', '[4, 6, 8]', '[2, 6, 8]'],
    correctIndex: 0,
    explanation: '4 becomes 2, 5 becomes 6, and 8 becomes 4. The final list is [2, 6, 4].',
    wrongExplanation: 'Each element is handled separately. Even numbers are divided by 2, while odd numbers have 1 added.',
  },
  {
    code: 'def calculate(x):\n    for i in range(3):\n        x = x * 2 - i\n    return x\n\nprint(calculate(3))',
    steps: ['17', '18', '20', '23'],
    correctIndex: 2,
    explanation: '3 → 6 → 11 → 20. The final value is 20.',
    wrongExplanation: 'Each iteration doubles x and then subtracts the current i. The values are 6, then 11, then 20.',
  },
  {
    code: 'def search(values, target):\n    count = 0\n    for value in values:\n        if value < target:\n            count += 1\n        elif value == target:\n            return count\n    return count\n\nprint(search([2, 5, 3, 5], 5))',
    steps: ['1', '2', '3', '4'],
    correctIndex: 0,
    explanation: '2 is below 5, so count becomes 1. The next value is 5, so the function immediately returns 1.',
    wrongExplanation: 'The function stops as soon as it finds the target. It sees 2 first and counts it, then immediately returns when it reaches the first 5.',
  },
  {
    code: 'def modify(x):\n    for i in range(1, 4):\n        if x % i == 0:\n            x += i\n        else:\n            x -= i\n    return x\n\nprint(modify(10))',
    steps: ['9', '10', '11', '12'],
    correctIndex: 3,
    explanation: 'i=1: 10+1=11. i=2: 11−2=9. i=3: 9+3=12. The final value is 12.',
    wrongExplanation: 'The divisibility test is performed using the current x each time. The sequence is 10 → 11 → 9 → 12.',
  },
  {
    code: 'def build(n):\n    result = []\n    for i in range(n):\n        if i % 2 == 0:\n            result.append(i + 1)\n        else:\n            result.append(i * 2)\n    return result\n\nprint(build(5))',
    steps: [
      '[1, 2, 3, 6, 5]',
      '[1, 2, 3, 4, 5]',
      '[0, 2, 2, 6, 4]',
      '[1, 3, 3, 7, 5]',
    ],
    correctIndex: 0,
    explanation: 'i=0→1, i=1→2, i=2→3, i=3→6, and i=4→5.',
    wrongExplanation: 'Even i values append i + 1, while odd i values append i × 2. Following i from 0 through 4 produces [1, 2, 3, 6, 5].',
  },
  {
    code: 'def evolve(x):\n    for i in range(4):\n        if x % 2 == 0:\n            x = x // 2 + i\n        else:\n            x = x * 2 - i\n    return x\n\nprint(evolve(7))',
    steps: ['4', '6', '8', '10'],
    correctIndex: 0,
    explanation: '7→14→7→12→6. The final value is 6.',
    wrongExplanation: 'The operation changes based on whether x is even or odd. The sequence is 7 → 14 → 7 → 12 → 6, so the answer is 6.',
  },
  {
    code: 'def combine(a, b):\n    for i in range(2):\n        a += b\n        b -= 1\n    return a + b\n\nprint(combine(3, 5))',
    steps: ['13', '14', '15', '16'],
    correctIndex: 2,
    explanation: 'First: a=8, b=4. Second: a=12, b=3. Returning a+b gives 15.',
    wrongExplanation: 'Both variables change every iteration. After the two iterations, a is 12 and b is 3, so a + b equals 15.',
  },
  {
    code: 'def run(x):\n    if x > 5:\n        x -= 2\n    for i in range(2):\n        x += i\n    if x % 2 == 0:\n        x //= 2\n    return x\n\nprint(run(8))',
    steps: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: '8 becomes 6. The loop adds 0 then 1, giving 7. Since 7 is odd, the final division does not happen.',
    wrongExplanation: 'The final division only happens when the value is even. After 8 becomes 6, the loop changes it to 7, so the division is skipped.',
  },
]
return pick(extremeQuestions)
}

function makeChoicePayload(difficulty: Difficulty): ChoicePayload {
  const easyQuestions = [
    {
      code: 'x = 3\nx = x + 2',
      question: 'What is the value of x?',
      options: ['5', '3', '2', '6'],
      answer: '5',
      explanation: 'x starts at 3. We add 2, so 3 + 2 = 5. The value of x is 5.',
    },
    {
      code: 'x = 7\nx = x - 3',
      question: 'What is the value of x?',
      options: ['4', '7', '3', '10'],
      answer: '4',
      explanation: 'x starts at 7. We take away 3, so 7 - 3 = 4.',
    },
    {
      code: 'x = 4\nx = x + 4',
      question: 'What is the value of x?',
      options: ['8', '4', '0', '16'],
      answer: '8',
      explanation: 'x starts at 4. Adding another 4 gives 8.',
    },
    {
      code: 'x = 10\nx = x - 1',
      question: 'What is the value of x?',
      options: ['9', '10', '11', '1'],
      answer: '9',
      explanation: 'x starts at 10. We subtract 1, so x becomes 9.',
    },
    {
      code: 'name = "Ada"\nprint(name)',
      question: 'What will the program print?',
      options: ['Ada', 'name', '"name"', 'Error'],
      answer: 'Ada',
      explanation: 'name stores the word "Ada". Printing name shows the value stored there: Ada.',
    },
    {
      code: 'age = 5\nage = age + 1',
      question: 'What is the value of age?',
      options: ['6', '5', '4', '1'],
      answer: '6',
      explanation: 'age starts at 5. We add 1, so the new value is 6.',
    },
    {
      code: 'x = 2\nx = x * 3',
      question: 'What is the value of x?',
      options: ['6', '5', '3', '9'],
      answer: '6',
      explanation: 'x starts at 2. Multiplying by 3 gives 6.',
    },
    {
      code: 'x = 8\nx = x / 2',
      question: 'What is the value of x?',
      options: ['4', '6', '16', '2'],
      answer: '4',
      explanation: 'x starts at 8. Dividing 8 by 2 gives 4.',
    },
    {
      code: 'score = 10\nscore = score + 5',
      question: 'What is the new score?',
      options: ['15', '10', '5', '50'],
      answer: '15',
      explanation: 'The score starts at 10. Adding 5 gives a new score of 15.',
    },
    {
      code: 'x = 6\nx = x - 2',
      question: 'What is x after the second line?',
      options: ['4', '8', '6', '2'],
      answer: '4',
      explanation: 'Start with 6 and take away 2. That leaves 4.',
    },
    {
      code: 'print(2 + 3)',
      question: 'What will this program print?',
      options: ['5', '6', '23', '2'],
      answer: '5',
      explanation: 'The + symbol means add. 2 + 3 equals 5.',
    },
    {
      code: 'print(6 - 2)',
      question: 'What will this program print?',
      options: ['4', '8', '3', '2'],
      answer: '4',
      explanation: 'The - symbol means subtract. 6 - 2 equals 4.',
    },
    {
      code: 'print(3 * 2)',
      question: 'What will this program print?',
      options: ['6', '5', '32', '1'],
      answer: '6',
      explanation: 'The * symbol means multiply. 3 × 2 equals 6.',
    },
    {
      code: 'x = 5\nprint(x)',
      question: 'What does print(x) show?',
      options: ['5', 'x', '0', 'Error'],
      answer: '5',
      explanation: 'x stores the number 5. print(x) displays that number.',
    },
    {
      code: 'ready = True',
      question: 'What value is stored in ready?',
      options: ['True', 'False', '1', 'ready'],
      answer: 'True',
      explanation: 'The program stores the value True in ready.',
    },
    {
      code: 'x = 2\nx = x + 1\nprint(x)',
      question: 'What will be printed?',
      options: ['3', '2', '1', '4'],
      answer: '3',
      explanation: 'x starts at 2. Then 1 is added, making x equal to 3.',
    },
    {
      code: 'x = 9\nx = x - 4\nprint(x)',
      question: 'What will be printed?',
      options: ['5', '13', '9', '4'],
      answer: '5',
      explanation: 'x starts at 9. Taking away 4 leaves 5.',
    },
    {
      code: 'x = 3\nx = x * 2\nprint(x)',
      question: 'What will be printed?',
      options: ['6', '5', '3', '9'],
      answer: '6',
      explanation: 'x starts at 3. Multiplying it by 2 gives 6.',
    },
    {
      code: 'x = 12\nx = x / 3\nprint(x)',
      question: 'What will be printed?',
      options: ['4', '9', '36', '3'],
      answer: '4',
      explanation: '12 divided by 3 equals 4, so the program prints 4.',
    },
    {
      code: 'favorite = "blue"\nprint(favorite)',
      question: 'What will the program print?',
      options: ['blue', 'favorite', 'red', 'Error'],
      answer: 'blue',
      explanation: 'favorite stores the word "blue". Printing favorite displays blue.',
    },
  ]

  const mediumQuestions = [
    {
      code: 'x = 4\nx = x * 2\nx = x + 3',
      question: 'What is the final value of x?',
      options: ['11', '14', '10', '7'],
      answer: '11',
      explanation: 'Work from top to bottom. x becomes 8, then 3 is added. The final value is 11.',
    },
    {
      code: 'a = 5\nb = 3\nresult = a + b * 2',
      question: 'What is stored in result?',
      options: ['11', '16', '13', '10'],
      answer: '11',
      explanation: 'Multiplication happens first: 3 × 2 = 6. Then 5 + 6 = 11.',
    },
    {
      code: 'x = 10\nif x > 5:\n    x = x - 2',
      question: 'What is x after the code runs?',
      options: ['8', '10', '5', '12'],
      answer: '8',
      explanation: '10 is greater than 5, so the if body runs and subtracts 2. x becomes 8.',
    },
    {
      code: 'score = 4\nif score >= 5:\n    result = "win"\nelse:\n    result = "lose"',
      question: 'What is stored in result?',
      options: ['lose', 'win', '4', 'False'],
      answer: 'lose',
      explanation: '4 is not at least 5, so the condition is false and the else branch runs.',
    },
    {
      code: 'x = 3\nif x < 5:\n    x += 4',
      question: 'What is x after the code runs?',
      options: ['7', '3', '1', '12'],
      answer: '7',
      explanation: '3 is less than 5, so the condition is true. Adding 4 makes x equal 7.',
    },
    {
      code: 'a = 2\nb = 4\nprint(a * b + 1)',
      question: 'What is printed?',
      options: ['9', '10', '12', '7'],
      answer: '9',
      explanation: 'Multiply first: 2 × 4 = 8. Then add 1, giving 9.',
    },
    {
      code: 'x = 8\nif x == 8:\n    x = 2\nprint(x)',
      question: 'What is printed?',
      options: ['2', '8', '16', '0'],
      answer: '2',
      explanation: '8 == 8 is true, so the program changes x to 2 before printing it.',
    },
    {
      code: 'count = 0\nfor i in range(3):\n    count += 1',
      question: 'What is count after the loop?',
      options: ['3', '2', '4', '0'],
      answer: '3',
      explanation: 'range(3) creates three iterations: 0, 1, and 2. count increases once each time.',
    },
    {
      code: 'x = 1\nfor i in range(4):\n    x += 2',
      question: 'What is the final value of x?',
      options: ['9', '8', '6', '5'],
      answer: '9',
      explanation: 'The loop runs four times and adds 2 each time. That is an increase of 8, so 1 becomes 9.',
    },
    {
      code: 'x = 5\nif x > 10:\n    x += 5\nprint(x)',
      question: 'What is printed?',
      options: ['5', '10', '15', '0'],
      answer: '5',
      explanation: '5 is not greater than 10, so the if body is skipped. x stays 5.',
    },
  ]

  const hardQuestions = [
    {
      code: 'x = 5\nif x > 3:\n    x += 2\nif x > 6:\n    x *= 2',
      question: 'What is the final value of x?',
      options: ['14', '10', '7', '12'],
      answer: '14',
      explanation: 'The first if changes x from 5 to 7. The second if then sees 7 > 6, so x becomes 14.',
    },
    {
      code: 'x = 2\nfor i in range(3):\n    x += i\nprint(x)',
      question: 'What is printed?',
      options: ['5', '6', '8', '3'],
      answer: '5',
      explanation: 'range(3) gives 0, 1, and 2. Therefore 2 + 0 + 1 + 2 = 5.',
    },
    {
      code: 'x = 10\nfor i in range(3):\n    if x > 8:\n        x -= 2\n    else:\n        x += 1',
      question: 'What is the final value of x?',
      options: ['7', '6', '8', '9'],
      answer: '7',
      explanation: 'Trace each iteration: 10 becomes 8, then 8 becomes 9, then 9 becomes 7.',
    },
    {
      code: 'x = 1\nfor i in range(4):\n    x *= 2\n    if x > 4:\n        x -= 1',
      question: 'What is the final value of x?',
      options: ['13', '14', '15', '16'],
      answer: '13',
      explanation: 'Trace each iteration: 1 → 2 → 4 → 8 → 7 → 14 → 13 → 26 → 25. The final value is 25.',
    },
    {
      code: 'x = 3\nif x % 2 == 1:\n    x += 4\nif x > 5:\n    x -= 2',
      question: 'What is the final value of x?',
      options: ['5', '7', '3', '9'],
      answer: '5',
      explanation: '3 is odd, so x becomes 7. Then 7 > 5, so 2 is subtracted. The result is 5.',
    },
  ]

  const extremeQuestions = [
    {
      code: 'x = 5\nif x > 3:\n    x += 2\nif x >= 7:\n    x *= 3\nelse:\n    x -= 4',
      question: 'What is the final value of x?',
      options: ['21', '15', '7', '3'],
      answer: '21',
      explanation: 'The first condition changes x from 5 to 7. The second condition is true, so x becomes 7 × 3 = 21.',
    },
    {
      code: 'x = 2\nfor i in range(1, 4):\n    x += i\n    if x % 2 == 0:\n        x //= 2',
      question: 'What is the final value of x?',
      options: ['4', '5', '6', '3'],
      answer: '4',
      explanation: 'Start at 2. Add 1 → 3. Add 2 → 5. Add 3 → 8. Since 8 is even, divide by 2. The final value is 4.',
    },
    {
      code: 'x = 4\nfor i in range(3):\n    if x % 2 == 0:\n        x //= 2\n    else:\n        x = x * 3 + 1',
      question: 'What is the final value of x?',
      options: ['4', '1', '2', '7'],
      answer: '4',
      explanation: 'Start at 4. It becomes 2, then 1. On the final iteration, 1 is odd, so 1 × 3 + 1 = 4.',
    },
    {
      code: 'x = 1\nfor i in range(3):\n    x += i + 1\n    if x > 3:\n        x -= 2',
      question: 'What is the final value of x?',
      options: ['3', '4', '5', '2'],
      answer: '3',
      explanation: 'Trace the iterations: 1 → 2 → 4 → 2 → 5 → 3. The final value is 3.',
    },
    {
      code: 'x = 6\nif x % 2 == 0:\n    x //= 2\nif x < 4:\n    x += 5\nelse:\n    x -= 1',
      question: 'What is the final value of x?',
      options: ['8', '3', '2', '5'],
      answer: '8',
      explanation: '6 is even, so x becomes 3. Since 3 < 4, the second condition adds 5. The final value is 8.',
    },
  ]

  const pools = [
    easyQuestions,
    mediumQuestions,
    hardQuestions,
    extremeQuestions,
  ]

  const pool = pools[DIFFICULTY_LEVEL[difficulty] - 1]
  const question = pick(pool)
  const options = shuffle(question.options)

  return {
    code: question.code,
    question: question.question,
    options,
    correctIndex: options.indexOf(question.answer),
    explanation: question.explanation,
  }
}

function makeBooleanPayload(difficulty: Difficulty): BooleanPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  if (level === 1) { const a: number = 4, b: number = 2; const truth = a > b && b > 0; const options = shuffle(['True','False','0','Error']); return { expression: `${a} > ${b} and ${b} > 0`, options, correctIndex: options.indexOf(truth ? 'True' : 'False'), explanation: 'Both comparisons are true, so True and True evaluates to True.' } }
  if (level === 2) { const a: number = 7, b: number = 4; const truth = !(a < b) || b === 0; const options = shuffle(['True','False','0','Error']); return { expression: `not (${a} < ${b}) or ${b} == 0`, options, correctIndex: options.indexOf(truth ? 'True' : 'False'), explanation: 'The comparison is false, not false becomes true, and True or anything is True.' } }
  if (level === 3) { const a: number = 9, b: number = 6, c: number = 2; const truth = (a > b && b > c) || c === 0; const options = shuffle(['True','False','Short-circuit','Error']); return { expression: `(${a} > ${b} and ${b} > ${c}) or ${c} == 0`, options, correctIndex: options.indexOf(truth ? 'True' : 'False'), explanation: 'The grouped and expression is true because 9 > 6 and 6 > 2. True or anything is True.' } }
  const truth = !((5 > 3 && 2 > 7) || (4 == 4 && 1 > 9)); const options = shuffle(['True','False','None','Error']); return { expression: `not ((5 > 3 and 2 > 7) or (4 == 4 and 1 > 9))`, options, correctIndex: options.indexOf(truth ? 'True' : 'False'), explanation: 'Each inner and group is false, so the or expression is false. not False becomes True.' }
}

function makeLoopPayload(difficulty: Difficulty, serial = 0): LoopPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const variant = ((serial % 4) + 4) % 4

  if (level === 1) {
    const questions = [
      { code: 'total = 0\nfor i in range(3):\n    total += 2\nprint(total)', options: ['4', '6', '8', '3'], answer: '6', explanation: 'The loop runs three times and adds 2 each time: 2 + 2 + 2 = 6.' },
      { code: 'x = 5\nfor i in range(2):\n    x += 3\nprint(x)', options: ['8', '10', '11', '13'], answer: '11', explanation: 'The loop runs twice, adding 3 each time. Starting at 5 gives 11.' },
      { code: 'count = 1\nfor i in range(4):\n    count += 1\nprint(count)', options: ['4', '5', '6', '3'], answer: '5', explanation: 'The loop executes four times and increases count from 1 to 5.' },
      { code: 'for i in range(3):\n    print(i)', options: ['2', '3', '4', '0'], answer: '3', explanation: 'range(3) produces 0, 1, and 2, so the loop executes three times.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  if (level === 2) {
    const questions = [
      { code: 'x = 1\nfor i in range(1, 5):\n    x += i\nprint(x)', options: ['10', '11', '12', '15'], answer: '11', explanation: 'Add 1 + 2 + 3 + 4 to the starting value 1, producing 11.' },
      { code: 'total = 0\nfor i in range(2, 6):\n    total += i\nprint(total)', options: ['12', '14', '16', '18'], answer: '14', explanation: 'range(2, 6) gives 2, 3, 4, 5. Their sum is 14.' },
      { code: 'x = 10\nfor i in range(3):\n    x -= 2\nprint(x)', options: ['4', '6', '8', '10'], answer: '4', explanation: 'The loop runs three times and subtracts 2 each time: 10 → 8 → 6 → 4.' },
      { code: 'total = 1\nfor i in range(1, 4):\n    total *= i\nprint(total)', options: ['6', '7', '9', '12'], answer: '6', explanation: 'The accumulator becomes 1 × 1 × 2 × 3 = 6.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  if (level === 3) {
    const questions = [
      { code: 'total = 0\nfor i in range(2, 8):\n    if i % 2 == 0:\n        total += i\n    else:\n        total -= 1\nprint(total)', options: ['8', '9', '10', '12'], answer: '9', explanation: 'Even values add themselves; odd values subtract 1: 2 - 1 + 4 - 1 + 6 - 1 = 9.' },
      { code: 'value = 2\nfor i in range(4):\n    if i % 2 == 0:\n        value += 3\n    else:\n        value *= 2\nprint(value)', options: ['13', '16', '22', '26'], answer: '26', explanation: 'Trace each iteration: 2 → 5 → 10 → 13 → 26. The operations alternate.' },
      { code: 'total = 0\nfor i in range(3):\n    for j in range(2):\n        total += i + j\nprint(total)', options: ['6', '7', '8', '9'], answer: '9', explanation: 'The inner loop contributes 0+1, then 1+2, then 2+3. The total is 9.' },
      { code: 'x = 5\nfor i in range(1, 5):\n    if x % 2 == 1:\n        x += i\n    else:\n        x -= 1\nprint(x)', options: ['7', '8', '9', '10'], answer: '7', explanation: 'Trace the changing parity: 5→6→5→8→7. The condition is reevaluated every iteration.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  const questions = [
    { code: 'total = 1\nfor i in range(1, 5):\n    for j in range(i):\n        if (i + j) % 2 == 0:\n            total += j\n        else:\n            total -= 1\nprint(total)', answer: (() => { let a=1; for(let i=1;i<5;i++) for(let j=0;j<i;j++) a += (i+j)%2===0 ? j : -1; return a })(), explanation: 'Extreme Loop Lab nests two loops and changes the accumulator based on parity. Trace every inner iteration before moving to the next outer iteration.' },
    { code: 'hits = 0\nfor i in range(4):\n    for j in range(3):\n        if (i + j) % 2 == 0:\n            hits += 1\nprint(hits)', answer: 6, explanation: 'Only pairs where i + j is even increment hits. Count those matching pairs across the nested loops.' },
    { code: 'score = 0\nfor i in range(1, 5):\n    for j in range(i):\n        if j == 0:\n            score += i\n        elif i % 2 == 0:\n            score += j\n        else:\n            score -= 1\nprint(score)', answer: (() => { let a=0; for(let i=1;i<5;i++) for(let j=0;j<i;j++) a += j===0 ? i : i%2===0 ? j : -1; return a })(), explanation: 'The nested loop changes behavior based on both j and the parity of i. Work through each inner iteration carefully.' },
    { code: 'value = 0\nfor i in range(5):\n    for j in range(i + 1):\n        if (i * j) % 3 == 0:\n            value += 2\n        else:\n            value -= 1\nprint(value)', answer: (() => { let a=0; for(let i=0;i<5;i++) for(let j=0;j<i+1;j++) a += (i*j)%3===0 ? 2 : -1; return a })(), explanation: 'This combines nested loops, multiplication, modulo, and two branches. Trace the condition rather than trying to guess the final value.' },
  ].map((q) => ({ ...q, options: shuffle([String(q.answer), String(q.answer + 1), String(q.answer - 2), String(q.answer + 3)]) }))
  const q = questions[variant]!
  return { code: q.code, options: q.options, correctIndex: q.options.indexOf(String(q.answer)), explanation: q.explanation }
}

function makeFunctionPayload(difficulty: Difficulty, serial = 0): FunctionPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const variant = ((serial % 4) + 4) % 4

  if (level === 1) {
    const questions = [
      { code: 'def double(x):\n    return x * 2\n\nprint(double(4))', options: ['6', '8', '10', '4'], answer: '8', explanation: 'double(4) returns 4 × 2 = 8.' },
      { code: 'def add_one(x):\n    return x + 1\n\nprint(add_one(7))', options: ['6', '7', '8', '9'], answer: '8', explanation: 'The function adds 1 to its input: 7 + 1 = 8.' },
      { code: 'def triple(x):\n    return x * 3\n\nprint(triple(3))', options: ['6', '9', '12', '3'], answer: '9', explanation: 'triple(3) multiplies 3 by 3, giving 9.' },
      { code: 'def subtract(x):\n    return x - 2\n\nprint(subtract(9))', options: ['5', '7', '9', '11'], answer: '7', explanation: 'The function subtracts 2 from 9, producing 7.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  if (level === 2) {
    const questions = [
      { code: 'def transform(x):\n    return x * 2 + 3\n\nprint(transform(5))', options: ['10', '11', '13', '15'], answer: '13', explanation: 'transform(5) doubles 5 to 10, then adds 3 for 13.' },
      { code: 'def add(a, b):\n    return a + b\n\nprint(add(4, 7) * 2)', options: ['11', '18', '22', '24'], answer: '22', explanation: 'add(4, 7) returns 11, and the caller then multiplies that result by 2.' },
      { code: 'def change(x):\n    x -= 2\n    return x * 3\n\nprint(change(6))', options: ['10', '12', '14', '18'], answer: '12', explanation: 'The function first changes 6 to 4, then returns 4 × 3 = 12.' },
      { code: 'def power(x):\n    return x * x\n\nprint(power(5) - 4)', options: ['21', '25', '29', '9'], answer: '21', explanation: 'power(5) returns 25, then the caller subtracts 4 to get 21.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  if (level === 3) {
    const questions = [
      { code: 'def step(x):\n    if x > 5:\n        return x - 2\n    return x + 4\n\nprint(step(step(8)))', options: ['4', '6', '8', '10'], answer: '4', explanation: 'step(8) returns 6; step(6) returns 4. The inner function call finishes before the outer one.' },
      { code: 'def update(x):\n    if x % 2 == 0:\n        return x // 2\n    return x + 3\n\nprint(update(update(9)))', options: ['6', '12', '9', '15'], answer: '6', explanation: 'update(9) returns 12, then update(12) returns 6. The second call sees the changed value.' },
      { code: 'def calc(x):\n    total = 0\n    for i in range(x):\n        if i % 2 == 0:\n            total += i\n    return total\n\nprint(calc(6))', options: ['6', '8', '9', '12'], answer: '6', explanation: 'The even values below 6 are 0, 2, and 4. Their sum is 6.' },
      { code: 'def adjust(x):\n    for i in range(3):\n        x += i\n    return x\n\nprint(adjust(4) + adjust(2))', options: ['12', '13', '14', '15'], answer: '12', explanation: 'Each call adds 0 + 1 + 2 = 3. So adjust(4)=7 and adjust(2)=5; together they make 12.' },
    ]
    const q = questions[variant]!
    const options = shuffle(q.options)
    return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
  }

  const questions = [
    { code: 'def transform(x):\n    if x % 2 == 0:\n        x //= 2\n    else:\n        x = x * 3 + 1\n    return x + 2\n\nvalue = transform(transform(10))\nprint(value)', options: ['24', '26', '28', '32'], answer: '26', explanation: 'transform(10) returns 7. Then transform(7) returns 24, and the final +2 produces 26.' },
    { code: 'def fold(n):\n    if n <= 1:\n        return 1\n    return n + fold(n - 2)\n\nprint(fold(7))', options: ['10', '12', '16', '18'], answer: '16', explanation: 'fold(7) becomes 7 + fold(5), then 5 + fold(3), then 3 + fold(1), and fold(1)=1. Total: 16.' },
    { code: 'def score(values):\n    total = 0\n    for i, value in enumerate(values):\n        if i % 2 == 0:\n            total += value * 2\n        else:\n            total -= value\n    return total\n\nprint(score([2, 3, 4, 5]))', options: ['2', '4', '5', '7'], answer: '4', explanation: 'Even indexes add double the value: 4 + 8. Odd indexes subtract: 3 + 5. The total is 4 + 8 - 3 - 5 = 4.' },
    { code: 'def mystery(n):\n    if n <= 0:\n        return 0\n    return n + mystery(n - 3)\n\nprint(mystery(10))', options: ['16', '18', '21', '22'], answer: '22', explanation: 'The recursive calls are 10 + 7 + 4 + 1 + 0 = 22. Track the decreasing argument until the base case.' },
  ]
  const q = questions[variant]!
  const options = shuffle(q.options)
  return { code: q.code, options, correctIndex: options.indexOf(q.answer), explanation: q.explanation }
}

function makeComplexityPayload(difficulty: Difficulty): ComplexityPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  if (level === 1) return { code: 'x = values[0]\nprint(x)', options: ['O(1)','O(n)','O(log n)','O(n²)'], correctIndex: 0, explanation: 'Accessing one known list position is constant time: O(1).' }
  if (level === 2) return { code: 'for i in range(n):\n    print(i)', options: ['O(1)','O(n)','O(log n)','O(n²)'], correctIndex: 1, explanation: 'One loop through n items is linear: O(n).' }
  if (level === 3) return { code: 'for i in range(n):\n    for j in range(n):\n        print(i, j)', options: ['O(log n)','O(n)','O(n²)','O(n³)'], correctIndex: 2, explanation: 'Two nested n-sized loops perform about n × n operations: O(n²).' }
  return { code: 'for i in range(n):\n    for j in range(i, n):\n        for k in range(2):\n            print(i, j, k)', options: ['O(n)','O(n log n)','O(n²)','O(n³)'], correctIndex: 2, explanation: 'The outer and middle loops combine for roughly n² work. The innermost loop only runs twice, a constant factor, so the total is O(n²).' }
}



function makeAlgorithmArenaPayload(difficulty: Difficulty): AlgorithmArenaPayload {
  const size = 15
  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => '#'))
  const carve = (r: number, c: number) => { grid[r]![c] = ' ' }
  const stack: Array<[number, number]> = [[1, 1]]
  carve(1, 1)
  while (stack.length) {
    const current = stack[stack.length - 1]!
    const [r, c] = current
    const neighbors: Array<[number, number, number, number]> = []
    if (r > 1 && grid[r - 2]![c] === '#') neighbors.push([r - 2, c, r - 1, c])
    if (r < size - 2 && grid[r + 2]![c] === '#') neighbors.push([r + 2, c, r + 1, c])
    if (c > 1 && grid[r]![c - 2] === '#') neighbors.push([r, c - 2, r, c - 1])
    if (c < size - 2 && grid[r]![c + 2] === '#') neighbors.push([r, c + 2, r, c + 1])
    if (!neighbors.length) { stack.pop(); continue }
    const next = neighbors[Math.floor(Math.random() * neighbors.length)]!
    carve(next[0], next[1]); carve(next[2], next[3]); stack.push([next[0], next[1]])
  }
  const start1: [number, number] = [1, 1]
  const start2: [number, number] = [13, 13]
  const crown: [number, number] = [7, 7]
  carve(...start1); carve(...start2); carve(...crown)
  grid[start1[0]]![start1[1]] = '1'
  grid[start2[0]]![start2[1]] = '2'
  grid[crown[0]]![crown[1]] = 'C'
  return { maze: grid.map((row) => row.join('')), start1, start2, crown, raceSeconds: 90 }
}

function timeLimitFor(difficulty: Difficulty) {
  return difficulty === 'easy' ? 30 : difficulty === 'medium' ? 25 : 20
}

export function generateMicrogame(difficulty: Difficulty, serial = 0, forcedFamily?: 'bubble' | 'choice' | 'match' | 'dodge' | 'boolean' | 'loop' | 'function' | 'complexity' | 'trace' | 'bug' | 'build' | 'loop-count' | 'algorithm'): MicrogameDefinition {
  const level = { easy: 1, medium: 2, hard: 3, extreme: 4 }[difficulty]
  const families =
    level === 1
      ? ['bubble', 'choice', 'match', 'dodge', 'boolean', 'loop', 'build', 'loop-count']
      : level === 2
        ? ['bubble', 'bug', 'match', 'build', 'dodge', 'boolean', 'loop', 'function', 'trace', 'loop-count']
        : level === 3
          ? ['bug', 'build', 'choice', 'match', 'dodge', 'trace', 'boolean', 'loop', 'function', 'complexity', 'loop-count', 'algorithm']
          : ['bug', 'build', 'choice', 'match', 'bubble', 'dodge', 'trace', 'boolean', 'loop', 'function', 'complexity', 'loop-count', 'algorithm']

  const family = forcedFamily ?? pick(families)
  const choiceControls = [
    { input: 'cross' as const, label: 'Answer 1' },
    { input: 'circle' as const, label: 'Answer 2' },
    { input: 'square' as const, label: 'Answer 3' },
    { input: 'triangle' as const, label: 'Answer 4' },
  ]
  const controls = {
    choice: [
      { input: 'cross' as const, label: 'Answer 1' },
      { input: 'circle' as const, label: 'Answer 2' },
      { input: 'square' as const, label: 'Answer 3' },
      { input: 'triangle' as const, label: 'Answer 4' },
    ],
    bubble: [
      { input: 'cross' as const, label: 'Pop target' },
      { input: 'lstick' as const, label: 'Aim / move' },
    ],
    bug: [
      { input: 'dpad' as const, label: 'Select line' },
      { input: 'cross' as const, label: 'Submit' },
    ],
    build: [
      { input: 'dpad' as const, label: 'Choose block' },
      { input: 'cross' as const, label: 'Place block' },
    ],
    match: [
      { input: 'dpad' as const, label: 'Select item' },
      { input: 'cross' as const, label: 'Match' },
    ],
    dodge: [
      { input: 'left' as const, label: 'Move left' },
      { input: 'right' as const, label: 'Move right' },
      { input: 'cross' as const, label: 'Lock lane' },
    ],
    trace: [
      { input: 'up' as const, label: 'Choose output' },
      { input: 'down' as const, label: 'Choose output' },
      { input: 'cross' as const, label: 'Lock answer' },
    ],
    boolean: choiceControls,
    loop: choiceControls,
    function: choiceControls,
    complexity: choiceControls,
     'loop-count': [
      { input: 'square' as const, label: 'Add one' },
      { input: 'circle' as const, label: 'Take one away' },
      { input: 'cross' as const, label: 'Lock in your answer' },
    ],
  } as const

  if (family === 'loop-count') {
    const payload = makeLoopCountPayload(difficulty)
        return { id: uniqueId(`loop-count-${serial}`), kind: 'loop-count', mechanic: 'trace', name: 'LOOP COUNT', description: 'Work out how many times the loop runs.', objective: 'Set your answer with □ and ○, then press ✕ to lock it in. Your number stays hidden until you lock in.', controls: [...controls['loop-count']], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }


  if (family === 'boolean') {
    const payload = makeBooleanPayload(difficulty)
    return { id: uniqueId(`boolean-${serial}`), kind: 'boolean-blitz', mechanic: 'predict', name: 'BOOLEAN BLITZ', description: 'Crack the logic before the signal flips.', objective: 'Decide whether the expression is True or False.', controls: [...controls.boolean], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'loop') {
    const payload = makeLoopPayload(difficulty, serial)
    return { id: uniqueId(`loop-${serial}`), kind: 'loop-lab', mechanic: 'trace', name: 'LOOP LAB', description: 'Trace every iteration before the counter hits zero.', objective: difficulty === 'easy' ? 'Predict the final value printed by the loop.' : 'Trace the loop carefully and predict the result.', controls: [...controls.loop], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'function') {
    const payload = makeFunctionPayload(difficulty, serial)
    return { id: uniqueId(`function-${serial}`), kind: 'function-forge', mechanic: 'predict', name: 'FUNCTION FORGE', description: 'Send the input through the function machine.', objective: 'Predict the function output.', controls: [...controls.function], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'algorithm') {
    const payload = makeAlgorithmArenaPayload(difficulty)
    return { id: uniqueId(`algorithm-${serial}`), kind: 'algorithm-arena', mechanic: 'algorithm', name: 'ALGORITHM ARENA', description: 'Race through the maze by choosing the movement program that gets your robot closer to the crown.', objective: 'Choose one of four movement programs. Execute it, move through the maze, and reach the crown before the other player.', controls: [...controls.choice], difficulty, timeLimit: payload.raceSeconds, payload }
  }

  if (family === 'complexity') {
    const payload = makeComplexityPayload(difficulty)
    return { id: uniqueId(`complexity-${serial}`), kind: 'complexity-crash', mechanic: 'algorithm', name: 'COMPLEXITY CRASH', description: 'Spot the growth rate before the code explodes.', objective: 'Identify the time complexity.', controls: [...controls.complexity], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'dodge') {
    const payload = makeDodgePayload(difficulty)
    return { id: uniqueId(`dodge-${serial}`), kind: 'dodge-code', mechanic: 'dodge', name: 'LANE LOGIC', description: 'Read the condition, dodge the crash, and lock the safe lane.', objective: difficulty === 'easy' ? 'Use the code to choose the safe lane.' : 'Evaluate every branch in order and choose the safe lane.', controls: [...controls.dodge], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'trace') {
    const payload = makeTracePayload(difficulty)
    return { id: uniqueId(`trace-${serial}`), kind: 'trace-race', mechanic: 'trace', name: 'TRACE RACE', description: 'Follow the code before the call stack catches you.', objective: difficulty === 'easy' ? 'Predict the output.' : 'Predict the next meaningful state, not just the final output.', controls: [...controls.trace], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }


  if (family === 'bug') {
    const payload = makeBugPayload(difficulty)
    return {
      id: uniqueId(`bug-${serial}`),
      kind: 'bug-hunt',
      mechanic: 'debug',
      name: 'BUG HUNT',
      description: 'Find the broken line before the timer bites back.',
      objective: 'Select the line containing the bug.',
      controls: [...controls.bug],
      difficulty,
      timeLimit: timeLimitFor(difficulty),
      payload,
    }
  }

  if (family === 'build') {
    const payload = makeBuildPayload(difficulty)

    return {
      id: uniqueId(`build-${serial}`),
      kind: 'code-build',
      mechanic: 'build',
      name: 'CODE ORDER',
      description: 'Arrange the scrambled lines into a working program.',
      objective: 'Click code blocks in the correct execution order.',
      controls: [...controls.build],
      difficulty,
      timeLimit: timeLimitFor(difficulty),
      payload,
    }
  }

  if (family === 'bubble') {
    const raw = makeBubblePayload(difficulty, serial)
    return {
      id: uniqueId(`bubble-${serial}`),
      kind: 'bubble-blitz',
      mechanic: 'catch',
      name: 'BUBBLE BLITZ',
      description: 'Pop the answer before it escapes!',
      objective: raw.prompt,
      controls: [...controls.bubble],
      difficulty,
      timeLimit: timeLimitFor(difficulty),
      payload: raw,
    }
  }

  if (family === 'match') {
    const payload = makeMatchPayload(difficulty)
    return {
      id: uniqueId(`match-${serial}`),
      kind: 'match-pairs',
      mechanic: 'match',
      name: 'MATCH ATTACK',
      description: 'Pair the programming concepts before the clock hits zero.',
      objective: 'Match every item on the left with its correct partner.',
      controls: [...controls.match],
      difficulty,
      timeLimit: timeLimitFor(difficulty),
      payload,
    }
  }

  const payload = makeChoicePayload(difficulty)
  return {
    id: uniqueId(`choice-${serial}`),
    kind: 'quick-choice',
    mechanic: level >= 3 ? 'predict' : 'predict',
    name: level >= 3 ? 'CODE SNAP' : 'QUICK CODE',
    description: 'Read it. Think fast. Lock your answer.',
    objective: payload.question,
    controls: [...controls.choice],
    difficulty,
    timeLimit: timeLimitFor(difficulty),
    payload,
  }
}
