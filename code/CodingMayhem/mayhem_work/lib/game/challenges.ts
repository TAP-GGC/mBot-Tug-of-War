import type { CodingLanguage, Difficulty, MicrogameDefinition, PlayerId } from './types'

export interface DodgePayload {
  code: string
  lanes: string[]
  safeIndex: number
  explanation: string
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
  /** Optional difficulty-easing hint shown before the round starts (easy/medium only). */
  hint?: string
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

const vocabularyChallenges: Record<
  Difficulty,
  Array<{
    question: string
    options: string[]
    answer: string
    explanation: string
  }>
> = {
  easy: [
    {
      question: 'What is a variable?',
      options: [
        'A named place to store a value',
        'A type of computer',
        'A programming mistake',
        'A command to stop a program',
      ],
      answer: 'A named place to store a value',
      explanation: 'A variable gives a name to a value that a program can use.',
    },
    {
      question: 'What does a loop do?',
      options: [
        'Repeats instructions',
        'Deletes every variable',
        'Turns off the computer',
        'Always stops a program',
      ],
      answer: 'Repeats instructions',
      explanation: 'A loop runs a block of instructions repeatedly.',
    },
  ],
  medium: [
    {
      question: 'What is a parameter?',
      options: [
        'A named input a function can receive',
        'A syntax error',
        'A database table',
        'A loop that never ends',
      ],
      answer: 'A named input a function can receive',
      explanation: 'Parameters define the inputs a function can accept.',
    },
    {
      question: 'What is a Boolean value?',
      options: [
        'A true-or-false value',
        'A list of files',
        'A reusable class only',
        'A type of loop',
      ],
      answer: 'A true-or-false value',
      explanation: 'Boolean values represent either true or false.',
    },
  ],
  hard: [
    {
      question: 'What does recursion mean?',
      options: [
        'A function calls itself',
        'A variable stores only text',
        'A program has no functions',
        'A database deletes a record',
      ],
      answer: 'A function calls itself',
      explanation: 'Recursive solutions call themselves and need a stopping condition.',
    },
    {
      question: 'What is variable scope?',
      options: [
        'Where a variable can be accessed',
        'How fast a monitor refreshes',
        'The number of comments in code',
        'The size of a keyboard',
      ],
      answer: 'Where a variable can be accessed',
      explanation: 'Scope determines where a name is visible and usable in a program.',
    },
  ],
  extreme: [
    {
      question: 'What is a race condition?',
      options: [
        'A result depends on the timing of concurrent operations',
        'An algorithm always runs in constant time',
        'A compiler automatically fixes every bug',
        'A database contains duplicate column names',
      ],
      answer: 'A result depends on the timing of concurrent operations',
      explanation: 'Race conditions occur when concurrent operations interact and timing affects the outcome.',
    },
    {
      question: 'What does Big O notation describe?',
      options: [
        'How resource requirements grow as input size increases',
        'The number of comments in a program',
        'The programming language a computer prefers',
        'The exact runtime on every computer',
      ],
      answer: 'How resource requirements grow as input size increases',
      explanation: 'Big O describes an asymptotic growth bound, commonly used to analyze time or space complexity.',
    },
  ],
}


function makeVocabularyPayload(difficulty: Difficulty): ChoicePayload {
  const challenge = pick(vocabularyChallenges[difficulty])
  const options = shuffle(challenge.options)

  const examples: Record<string, string> = {
    'What is a variable?': 'score = 10\nplayer_name = "Alex"',
    'What does a loop do?': 'for i in range(3):\n    print(i)',
    'What is a parameter?': 'def greet(name):\n    print(name)',
    'What is a Boolean value?': 'is_ready = True',
    'What does recursion mean?': 'def count_down(n):\n    if n > 0:\n        return count_down(n - 1)',
    'What is variable scope?': 'def greet():\n    message = "Hello"\n    print(message)',
    'What is a race condition?': 'Thread A: read(balance)\nThread B: read(balance)\nBoth update the same balance',
    'What does Big O notation describe?': 'for item in items:\n    print(item)  # O(n)',
  }

  return {
    code: examples[challenge.question] ?? '',
    question: challenge.question,
    options,
    correctIndex: options.indexOf(challenge.answer),
    explanation: challenge.explanation,
  }
}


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


function makeLoopCountPayload(
  difficulty: Difficulty,
  language: CodingLanguage = 'python',
): LoopCountPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const java = language === 'java'
  const randomInt = (min: number, max: number) =>
    min + Math.floor(Math.random() * (max - min + 1))
  const pick = (max: number) => randomInt(0, max - 1)

  // EASY: Learn how a single loop repeats.
  if (level === 1) {
    const count = randomInt(3, 6)
    const style = pick(3)

    if (style === 0) {
      const code = java
        ? `for (int i = 0; i < ${count}; i++) {\n    System.out.println(i);\n}`
        : `for i in range(${count}):\n    print(i)`

      return {
        code,
        answer: count,
        explanation:
          `The loop runs ${count} times. It starts at 0 and prints through ${count - 1}. ` +
          `Each trip through the loop is called an iteration.`,
      }
    }

    if (style === 1) {
      const code = java
        ? `for (int i = 1; i <= ${count}; i++) {\n    System.out.println(i);\n}`
        : `for i in range(1, ${count + 1}):\n    print(i)`

      return {
        code,
        answer: count,
        explanation:
          `The loop starts at 1 and ends at ${count}, including ${count}. ` +
          `Counting ${count} numbers means the loop runs ${count} times.`,
      }
    }

    const code = java
      ? `for (int i = ${count}; i > 0; i--) {\n    System.out.println(i);\n}`
      : `for i in range(${count}, 0, -1):\n    print(i)`

    return {
      code,
      answer: count,
      explanation:
        `This loop counts backward from ${count} to 1. ` +
        `It prints one number each time, so it runs ${count} times.`,
    }
  }

  // MEDIUM: Understand starting values, stopping points, and step sizes.
  if (level === 2) {
    const style = pick(3)

    if (style === 0) {
      const start = randomInt(1, 3)
      const stop = start + randomInt(4, 7)
      const step = Math.random() < 0.5 ? 1 : 2
      const values: number[] = []

      for (let i = start; i < stop; i += step) values.push(i)

      const code = java
        ? `for (int i = ${start}; i < ${stop}; i += ${step}) {\n    System.out.println(i);\n}`
        : `for i in range(${start}, ${stop}, ${step}):\n    print(i)`

      return {
        code,
        answer: values.length,
        explanation:
          `Start at ${start} and add ${step} each time. Stop before reaching ${stop}. ` +
          `The numbers printed are ${values.join(', ')}. Count them: ${values.length} repetitions.`,
      }
    }

    if (style === 1) {
      const start = randomInt(6, 10)
      const step = Math.random() < 0.5 ? 1 : 2
      const values: number[] = []

      for (let i = start; i > 0; i -= step) values.push(i)

      const code = java
        ? `for (int i = ${start}; i > 0; i -= ${step}) {\n    System.out.println(i);\n}`
        : `for i in range(${start}, 0, -${step}):\n    print(i)`

      return {
        code,
        answer: values.length,
        explanation:
          `Start at ${start} and count backward by ${step}. The loop stops before reaching 0. ` +
          `The numbers printed are ${values.join(', ')}, so there are ${values.length} repetitions.`,
      }
    }

    const start = randomInt(0, 2)
    const step = randomInt(2, 3)
    const stop = start + randomInt(5, 8)
    const values: number[] = []

    for (let i = start; i < stop; i += step) values.push(i)

    const code = java
      ? `for (int i = ${start}; i < ${stop}; i += ${step}) {\n    System.out.println(i);\n}`
      : `for i in range(${start}, ${stop}, ${step}):\n    print(i)`

    return {
      code,
      answer: values.length,
      explanation:
        `Start at ${start} and jump ahead by ${step}. Stop before ${stop}, even if the next jump passes it. ` +
        `The loop prints ${values.join(', ')}, for ${values.length} repetitions.`,
    }
  }

  // HARD: Understand how inner loops repeat inside outer loops.
  if (level === 3) {
    const style = pick(3)
    const outer = randomInt(2, 4)
    const inner = randomInt(2, 4)

    if (style === 0) {
      const answer = outer * inner
      const code = java
        ? `for (int i = 0; i < ${outer}; i++) {\n    for (int j = 0; j < ${inner}; j++) {\n        System.out.println(i + " " + j);\n    }\n}`
        : `for i in range(${outer}):\n    for j in range(${inner}):\n        print(i, j)`

      return {
        code,
        answer,
        explanation:
          `The outer loop runs ${outer} times. For each outer turn, the inner loop runs ${inner} times. ` +
          `That makes ${outer} groups of ${inner}: ${outer} × ${inner} = ${answer} total prints.`,
      }
    }

    if (style === 1) {
      const answer = (outer * (outer + 1)) / 2
      const code = java
        ? `for (int i = 0; i < ${outer}; i++) {\n    for (int j = 0; j <= i; j++) {\n        System.out.println(i + " " + j);\n    }\n}`
        : `for i in range(${outer}):\n    for j in range(i + 1):\n        print(i, j)`

      return {
        code,
        answer,
        explanation:
          `The inner loop runs a different number of times on each outer turn: 1, 2, then 3, and so on. ` +
          `Here the groups have ${Array.from({ length: outer }, (_, i) => i + 1).join(' + ')} prints. ` +
          `Add the groups to get ${answer} total prints.`,
      }
    }

    // The inner loop gets shorter on each outer turn.
    const answer = Array.from(
      { length: outer },
      (_, i) => Math.max(0, inner - i),
    ).reduce((total, turns) => total + turns, 0)

    const code = java
      ? `for (int i = 0; i < ${outer}; i++) {\n    for (int j = 0; j < ${inner} - i; j++) {\n        System.out.println(i + " " + j);\n    }\n}`
      : `for i in range(${outer}):\n    for j in range(${inner} - i):\n        print(i, j)`

    const groups = Array.from(
      { length: outer },
      (_, i) => Math.max(0, inner - i),
    )

    return {
      code,
      answer,
      explanation:
        `The inner loop gets shorter each time the outer loop repeats. ` +
        `The groups have ${groups.join(' + ')} prints. Add those groups: ${answer} total prints.`,
    }
  }

  // EXTREME: Count only the loop turns that pass a condition.
  const outer = randomInt(3, 4)
  const inner = randomInt(3, 4)
  const style = pick(3)

  const rules = [
    {
      condition: '(i + j) % 2 == 0',
      pythonCondition: '(i + j) % 2 == 0',
      description: 'the sum of i and j is even',
      matches: (sum: number) => sum % 2 === 0,
    },
    {
      condition: '(i + j) % 2 != 0',
      pythonCondition: '(i + j) % 2 != 0',
      description: 'the sum of i and j is odd',
      matches: (sum: number) => sum % 2 !== 0,
    },
    {
      condition: '(i + j) % 3 == 0',
      pythonCondition: '(i + j) % 3 == 0',
      description: 'the sum of i and j is divisible by 3',
      matches: (sum: number) => sum % 3 === 0,
    },
  ]

  const rule = rules[style]!
  let answer = 0

  for (let i = 0; i < outer; i++) {
    for (let j = 0; j < inner; j++) {
      if (rule.matches(i + j)) answer++
    }
  }

  const code = java
    ? `int hits = 0;\nfor (int i = 0; i < ${outer}; i++) {\n    for (int j = 0; j < ${inner}; j++) {\n        if (${rule.condition}) {\n            hits++;\n        }\n    }\n}`
    : `hits = 0\nfor i in range(${outer}):\n    for j in range(${inner}):\n        if ${rule.pythonCondition}:\n            hits += 1`

  return {
    code,
    answer,
    explanation:
      `The loops check ${outer} × ${inner} pairs. Each time, add i and j. ` +
      `Only pairs where ${rule.description} increase hits by 1. ` +
      `There are ${answer} matching pairs, so hits ends at ${answer}.`,
  }
}


function makeBubblePayload(
  difficulty: Difficulty,
  serial = 0,
  language: CodingLanguage = 'python',
): BubblePayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const count = level === 1 ? 4 : level === 2 ? 8 : level === 3 ? 12 : 16
  const java = language === 'java'

  const randomInt = (min: number, max: number) =>
    min + Math.floor(Math.random() * (max - min + 1))
  const pick = (max: number) => randomInt(0, max - 1)

  let answer = 0
  let code = ''
  let explanation = ''

  // EASY: Variables and simple arithmetic.
  if (level === 1) {
    const a = randomInt(3, 9)
    const b = randomInt(1, 5)
    const style = pick(3)

    if (style === 0) {
      answer = a + b
      code = java
        ? `int x = ${a};\nx = x + ${b};\nSystem.out.println(x);`
        : `x = ${a}\nx = x + ${b}\nprint(x)`
      explanation =
        `x starts at ${a}. Adding ${b} changes it to ${a} + ${b} = ${answer}. ` +
        `The program prints ${answer}.`
    } else if (style === 1) {
      const start = a + b
      answer = start - b
      code = java
        ? `int score = ${start};\nscore = score - ${b};\nSystem.out.println(score);`
        : `score = ${start}\nscore = score - ${b}\nprint(score)`
      explanation =
        `score starts at ${start}. Subtract ${b}: ${start} - ${b} = ${answer}. ` +
        `The program prints ${answer}.`
    } else {
      answer = a * 2
      code = java
        ? `int points = ${a};\npoints = points * 2;\nSystem.out.println(points);`
        : `points = ${a}\npoints = points * 2\nprint(points)`
      explanation =
        `points starts at ${a}. Multiplying by 2 doubles it: ${a} × 2 = ${answer}.`
    }
  }

  // MEDIUM: Repetition and changing values.
  else if (level === 2) {
    const a = randomInt(2, 6)
    const b = randomInt(2, 4)
    const repeats = randomInt(2, 4)
    const style = pick(3)

    if (style === 0) {
      answer = a + b * repeats
      code = java
        ? `int x = ${a};\nfor (int i = 0; i < ${repeats}; i++) {\n    x += ${b};\n}\nSystem.out.println(x);`
        : `x = ${a}\nfor i in range(${repeats}):\n    x += ${b}\nprint(x)`
      explanation =
        `x starts at ${a}. The loop adds ${b} a total of ${repeats} times. ` +
        `That adds ${b * repeats}, so ${a} + ${b * repeats} = ${answer}.`
    } else if (style === 1) {
      answer = a * b
      code = java
        ? `int groups = ${a};\ngroups = groups * ${b};\nSystem.out.println(groups);`
        : `groups = ${a}\ngroups = groups * ${b}\nprint(groups)`
      explanation =
        `There are ${a} groups with ${b} in each group. ` +
        `Multiply to find the total: ${a} × ${b} = ${answer}.`
    } else {
      answer = a * 2 - b
      code = java
        ? `int value = ${a};\nvalue *= 2;\nvalue -= ${b};\nSystem.out.println(value);`
        : `value = ${a}\nvalue *= 2\nvalue -= ${b}\nprint(value)`
      explanation =
        `First double ${a} to get ${a * 2}. Then subtract ${b}: ` +
        `${a * 2} - ${b} = ${answer}. Follow the instructions in order.`
    }
  }

  // HARD: Loops and conditions.
  else if (level === 3) {
    const n = randomInt(4, 7)
    const start = randomInt(2, 5)
    const step = randomInt(2, 4)
    const style = pick(3)

    if (style === 0) {
      answer = 0
      for (let i = 1; i <= n; i++) answer += i

      code = java
        ? `int total = 0;\nfor (int i = 1; i <= ${n}; i++) {\n    total += i;\n}\nSystem.out.println(total);`
        : `total = 0\nfor i in range(1, ${n + 1}):\n    total += i\nprint(total)`
      explanation =
        `The loop adds every number from 1 through ${n}: ` +
        `${Array.from({ length: n }, (_, i) => i + 1).join(' + ')} = ${answer}.`
    } else if (style === 1) {
      answer = 0
      for (let i = 1; i <= n; i++) {
        if (i % 2 === 0) answer += i
      }

      code = java
        ? `int total = 0;\nfor (int i = 1; i <= ${n}; i++) {\n    if (i % 2 == 0) {\n        total += i;\n    }\n}\nSystem.out.println(total);`
        : `total = 0\nfor i in range(1, ${n + 1}):\n    if i % 2 == 0:\n        total += i\nprint(total)`
      const evens = Array.from({ length: n }, (_, i) => i + 1)
        .filter((i) => i % 2 === 0)
      explanation =
        `The loop checks numbers from 1 through ${n}, but adds only even numbers. ` +
        `Those numbers are ${evens.join(', ')}. Their total is ${answer}.`
    } else {
      answer = 0
      for (let i = 0; i < n; i++) answer += start + i * step

      code = java
        ? `int total = 0;\nfor (int i = 0; i < ${n}; i++) {\n    total += ${start} + i * ${step};\n}\nSystem.out.println(total);`
        : `total = 0\nfor i in range(${n}):\n    total += ${start} + i * ${step}\nprint(total)`
      const values = Array.from({ length: n }, (_, i) => start + i * step)
      explanation =
        `Each loop turn adds the next value: ${values.join(', ')}. ` +
        `Add all ${n} values to get ${answer}.`
    }
  }

  // EXTREME: Combine loops, conditions, and counters.
  else {
    const outer = randomInt(3, 5)
    const inner = randomInt(3, 5)
    const style = pick(3)

    if (style === 0) {
      answer = 0
      for (let i = 0; i < outer; i++) {
        for (let j = 0; j < inner; j++) {
          if ((i + j) % 2 === 0) answer++
        }
      }

      code = java
        ? `int hits = 0;\nfor (int i = 0; i < ${outer}; i++) {\n    for (int j = 0; j < ${inner}; j++) {\n        if ((i + j) % 2 == 0) {\n            hits++;\n        }\n    }\n}\nSystem.out.println(hits);`
        : `hits = 0\nfor i in range(${outer}):\n    for j in range(${inner}):\n        if (i + j) % 2 == 0:\n            hits += 1\nprint(hits)`
      explanation =
        `The two loops check ${outer} × ${inner} pairs. ` +
        `hits increases only when i + j is even. There are ${answer} matching pairs, so the output is ${answer}.`
    } else if (style === 1) {
      answer = 0
      for (let i = 1; i <= outer; i++) {
        if (i % 2 !== 0) answer += i * inner
      }

      code = java
        ? `int total = 0;\nfor (int i = 1; i <= ${outer}; i++) {\n    if (i % 2 != 0) {\n        total += i * ${inner};\n    }\n}\nSystem.out.println(total);`
        : `total = 0\nfor i in range(1, ${outer + 1}):\n    if i % 2 != 0:\n        total += i * ${inner}\nprint(total)`
      const odds = Array.from({ length: outer }, (_, i) => i + 1)
        .filter((i) => i % 2 !== 0)
      explanation =
        `The loop uses only odd values of i: ${odds.join(', ')}. ` +
        `Multiply each by ${inner} and add the results: ` +
        `${odds.map((i) => i * inner).join(' + ')} = ${answer}.`
    } else {
      answer = 0
      for (let i = 1; i <= outer; i++) {
        for (let j = 1; j <= inner; j++) {
          if (j <= i) answer += j
        }
      }

      code = java
        ? `int total = 0;\nfor (int i = 1; i <= ${outer}; i++) {\n    for (int j = 1; j <= ${inner}; j++) {\n        if (j <= i) {\n            total += j;\n        }\n    }\n}\nSystem.out.println(total);`
        : `total = 0\nfor i in range(1, ${outer + 1}):\n    for j in range(1, ${inner + 1}):\n        if j <= i:\n            total += j\nprint(total)`
      explanation =
        `For each outer-loop value i, the inner loop adds only numbers j that are at most i. ` +
        `The accepted groups add up to ${answer}.`
    }
  }

  // Create distinct, plausible answer bubbles.
  const values = new Set<string>([String(answer)])
  const mistakes = [
    answer - 1,
    answer + 1,
    answer - 2,
    answer + 2,
    Math.floor(answer / 2),
    answer * 2,
    answer + 3,
    answer - 3,
    answer + 4,
    answer - 4,
    answer + 5,
    answer - 5,
  ]

  for (const value of mistakes) {
    if (value >= 0 && value !== answer && values.size < count) {
      values.add(String(value))
    }
  }

  let filler = Math.max(0, answer - 8)
  while (values.size < count) {
    if (filler !== answer) values.add(String(filler))
    filler++
  }

  const bubbles = shuffle([...values])
  const answerValue = String(answer)
  const targetIndex = ((serial % count) + count) % count
  const currentAnswerIndex = bubbles.indexOf(answerValue)

  if (currentAnswerIndex !== targetIndex) {
    ;[bubbles[currentAnswerIndex], bubbles[targetIndex]] = [
      bubbles[targetIndex]!,
      bubbles[currentAnswerIndex]!,
    ]
  }

  return {
    prompt: count === 4 ? 'POP the output!' : `POP the correct output — ${count} targets!`,
    code,
    bubbles,
    correctIndex: bubbles.indexOf(answerValue),
    explanation,
  }
}

function makeMatchPayload(
  difficulty: Difficulty,
  language: CodingLanguage = 'python',
): MatchPayload {
  const level = DIFFICULTY_LEVEL[difficulty]

  type MatchSet = readonly [
    readonly string[],
    readonly string[],
    readonly number[],
    string,
  ]

  // Each set is tagged with its difficulty level (1 easy – 4 extreme) so each
  // level can hold a pool of variants; the game randomly rotates between them.
  const pythonSets: Array<{ level: number; set: MatchSet }> = [
    // EASY pools: recognize basic values and data types.
    {
      level: 1,
      set: [
        ['x = 7', 'name = "Ada"', 'ready = True'],
        ['text (str)', 'whole number (int)', 'true/false value (bool)'],
        [1, 0, 2],
        'A number like 7 is an integer, text in quotes is a string, and True represents a true/false value.',
      ],
    },
    {
      level: 1,
      set: [
        ['x = 3.5', 'nums = [1, 2, 3]', 'flag = False'],
        ['decimal number (float)', 'list of values', 'true/false value (bool)'],
        [0, 1, 2],
        'A number with a decimal point like 3.5 is a float, [1, 2, 3] is a list holding several values, and False is a true/false value.',
      ],
    },
    {
      level: 1,
      set: [
        ['x = 8', 'word = "8"', 'time = 8.5'],
        ['decimal number (float)', 'text (str), not a math value', 'whole number (int)'],
        [2, 1, 0],
        'x = 8 is a whole number (int), "8" in quotes is just text (str), and 8.5 with a decimal point is a float.',
      ],
    },
    {
      level: 1,
      set: [
        ['x = 8.0', 'y = 8', 'z = "8"'],
        ['decimal number (float), even if whole', 'whole number (int)', 'text (str), not a number'],
        [0, 1, 2],
        'The decimal point makes 8.0 a float even though it looks whole, 8 with no decimal point is an int, and "8" in quotes is text.',
      ],
    },
    // MEDIUM: Recognize common built-ins and data types.
    {
      level: 2,
      set: [
        ['len([2, 4, 6])', '"7"', '3.14', 'False', 'range(4)'],
        ['range of numbers', 'text (str)', 'decimal number (float)', 'true/false value (bool)', 'number of items (int)'],
        [4, 1, 2, 3, 0],
        'len([2, 4, 6]) counts 3 items. "7" is text, 3.14 is a float, False is a Boolean, and range(4) represents numbers from 0 to 3.',
      ],
    },
    // HARD: Connect code structures to their purpose.
    {
      level: 3,
      set: [
        ['for', 'def', 'return', '==', '[]', 'if', 'len()'],
        ['repeat with a loop', 'define a function', 'send a result back', 'compare two values', 'create a list', 'check a condition', 'find the number of items'],
        [0, 1, 2, 3, 4, 5, 6],
        'A for loop repeats instructions, def defines a function, return sends back a result, == compares values, [] creates a list, if checks a condition, and len() counts items.',
      ],
    },
    // EXTREME: Connect related tools, operators, and control flow.
    {
      level: 4,
      set: [
        ['append()', 'len()', 'range()', '==', 'and', 'def', 'return', 'if'],
        ['add an item to a list', 'count items or characters', 'produce a range of numbers', 'check whether values are equal', 'require both conditions to be true', 'define a function', 'send a result back', 'run code when a condition is true'],
        [0, 1, 2, 3, 4, 5, 6, 7],
        'These tools and keywords serve different jobs: append adds to a list, len counts items or characters, range produces a number sequence, and the remaining terms help compare values, combine conditions, define functions, return results, or make decisions.',
      ],
    },
  ]

  const javaSets: Array<{ level: number; set: MatchSet }> = [
    // EASY pools: recognize basic values and data types.
    {
      level: 1,
      set: [
        ['int age = 7;', 'String name = "Ada";', 'boolean ready = true;'],
        ['true/false value (boolean)', 'whole number (int)', 'text (String)'],
        [1, 2, 0],
        'int stores whole numbers, String stores text, and boolean stores either true or false.',
      ],
    },
    {
      level: 1,
      set: [
        ['double price = 3.99;', 'int count = 4;', 'boolean on = true;'],
        ['decimal number (double)', 'whole number (int)', 'true/false value (boolean)'],
        [0, 1, 2],
        'double stores decimal numbers like 3.99, int stores whole numbers, and boolean stores either true or false.',
      ],
    },
    {
      level: 1,
      set: [
        ['float rate = 2.5f;', 'long big = 90000000000L;', 'String word = "hi";'],
        ['text (String)', 'decimal number (float)', 'very large whole number (long)'],
        [1, 2, 0],
        'The f suffix makes 2.5 a float, the L suffix marks a very large long, and "hi" in quotes is a String.',
      ],
    },
    {
      level: 1,
      set: [
        ["char letter = 'A';", 'double size = 1.5;', 'int level = 3;'],
        ['single character (char)', 'decimal number (double)', 'whole number (int)'],
        [0, 1, 2],
        "char holds a single character in single quotes, double holds decimal numbers, and int holds whole numbers.",
      ],
    },
    // MEDIUM: Recognize common types and array properties.
    {
      level: 2,
      set: [
        ['int score = 7;', 'String word = "hi";', '3.14', 'false', 'new int[4]'],
        ['creates an array of 4 integers', 'text (String)', 'decimal number (double)', 'true/false value (boolean)', 'whole number (int)'],
        [4, 1, 2, 3, 0],
        'An int stores a whole number, String stores text, a decimal such as 3.14 is a double by default, boolean stores true or false, and new int[4] creates an integer array with four spaces.',
      ],
    },
    // HARD: Connect code structures to their purpose.
    {
      level: 3,
      set: [
        ['for', 'static int add(int a, int b)', 'return', '==', 'int[] values', 'if', 'values.length'],
        ['repeat with a loop', 'declare an integer array', 'send a result back', 'compare two values', 'define a method that returns an int', 'check a condition', 'find the array size'],
        [0, 4, 2, 3, 1, 5, 6],
        'A for loop repeats instructions. A method declaration defines reusable code, return sends back a result, == compares values, int[] declares an integer array, if checks a condition, and values.length gives the array size.',
      ],
    },
    // EXTREME: Connect methods, arrays, operators, and control flow.
    {
      level: 4,
      set: [
        ['add(a, b)', 'values.length', 'new int[3]', '"cat".equals(word)', '&&', '||', 'return', 'if'],
        ['call the add method with two arguments', 'get the number of array elements', 'create an array with 3 integer slots', 'check whether the text matches "cat"', 'require both conditions to be true', 'allow either condition to be true', 'send a result back', 'run code when a condition is true'],
        [0, 1, 2, 3, 4, 5, 6, 7],
        'Method calls use parentheses, array length reports how many elements an array has, new int[3] creates three integer slots, equals compares strings by content, && requires both conditions, || allows either condition, return sends back a result, and if checks a condition.',
      ],
    },
  ]

  const sets = language === 'java' ? javaSets : pythonSets
  // Every variant tagged at this level participates; one is picked at random
  // so the same mini game shows different content between rounds.
  const pool = sets.filter((entry) => entry.level === level)
  const chosen = (
    pool.length ? pick(pool) : sets[Math.min(level - 1, sets.length - 1)]!
  ).set

  // Keep the board readable and preserve each original left-to-right match.
  const MAX_PAIRS = 8
  const indices = shuffle(
    Array.from({ length: chosen[0].length }, (_, index) => index),
  ).slice(0, MAX_PAIRS)

  const left = indices.map((index) => chosen[0][index]!)
  const correctAnswers = indices.map(
    (index) => chosen[1][chosen[2][index]!]!,
  )
  const right = shuffle([...correctAnswers])
  const pairs = correctAnswers.map((answer) => right.indexOf(answer))

  return {
    left,
    right,
    pairs,
    explanation: chosen[3],
  }
}

/*
 * Java twin for the Lane Logic branch templates. The Dodge code shapes are
 * formulaic (plain assignments + if/elif/else chains), so a structured
 * line conversion is safe and keeps every number and lane answer in
 * lockstep with the Python twin.
 */
function pythonBranchToJava(code: string): string {
  const lines = code.split('\n')
  const out: string[] = ['String lane;']
  let openBraces = 0

  for (const rawLine of lines) {
    const line = rawLine.trim()
    const indent = '    '.repeat(openBraces)

    if (/^else:$/.test(line)) {
      openBraces -= 1
      out.push('    '.repeat(openBraces) + '} else {')
      openBraces += 1
      continue
    }

    const elifMatch = /^elif (.+):$/.exec(line)
    if (elifMatch) {
      const condition = elifMatch[1]!.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||')
      openBraces -= 1
      out.push('    '.repeat(openBraces) + `} else if (${condition}) {`)
      openBraces += 1
      continue
    }

    const ifMatch = /^if (.+):$/.exec(line)
    if (ifMatch) {
      const condition = ifMatch[1]!.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||')
      out.push(indent + `if (${condition}) {`)
      openBraces += 1
      continue
    }

    const assignMatch = /^(\w+) = "?([^"?]*)"?$/.exec(line)
    if (assignMatch) {
      const name = assignMatch[1]!
      const value = assignMatch[2]!

      out.push(
        indent +
          (name === 'shield'
            ? `boolean ${name} = ${value};`
            : name === 'lane'
              ? `lane = "${value}";`
              : `int ${name} = ${value};`),
      )
      continue
    }

    out.push(indent + line)
  }

  while (openBraces > 0) {
    openBraces -= 1
    out.push('    '.repeat(openBraces) + '}')
  }

  return out.join('\n')
}


function makeDodgePayload(
  difficulty: Difficulty,
  language: CodingLanguage = 'python',
): DodgePayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const lanes = ['LEFT', 'CENTER', 'RIGHT']

  type DodgeQuestion = Omit<DodgePayload, 'lanes'>

  type QuestionDefinition = {
    python: string
    java: string
    safeIndex: number
    explanation: string
  }

  const bank: Record<number, QuestionDefinition[]> = {
    1: [
      {
        python: 'score = 4\nif score > 5:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"',
        java: 'int score = 4;\nString lane;\nif (score > 5) {\n    lane = "RIGHT";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 0,
        explanation: 'score is 4. Since 4 > 5 is false, the else branch runs and selects LEFT.',
      },
      {
        python: 'coins = 8\nif coins >= 7:\n    lane = "RIGHT"\nelse:\n    lane = "CENTER"',
        java: 'int coins = 8;\nString lane;\nif (coins >= 7) {\n    lane = "RIGHT";\n} else {\n    lane = "CENTER";\n}',
        safeIndex: 2,
        explanation: 'coins is 8. Since 8 >= 7 is true, the if branch selects RIGHT.',
      },
      {
        python: 'lives = 3\nif lives == 3:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int lives = 3;\nString lane;\nif (lives == 3) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'lives equals 3, so lives == 3 is true and CENTER is selected.',
      },
      {
        python: 'level = 2\nif level < 3:\n    lane = "LEFT"\nelse:\n    lane = "RIGHT"',
        java: 'int level = 2;\nString lane;\nif (level < 3) {\n    lane = "LEFT";\n} else {\n    lane = "RIGHT";\n}',
        safeIndex: 0,
        explanation: 'level is 2. Since 2 < 3 is true, the if branch selects LEFT.',
      },
      {
        python: 'score = 6\nif score == 5:\n    lane = "LEFT"\nelse:\n    lane = "RIGHT"',
        java: 'int score = 6;\nString lane;\nif (score == 5) {\n    lane = "LEFT";\n} else {\n    lane = "RIGHT";\n}',
        safeIndex: 2,
        explanation: 'score is 6, not 5. The equality condition is false, so the else branch selects RIGHT.',
      },
    ],

    2: [
      {
        python: 'score = 9\nbonus = 2\nif score >= 8:\n    lane = "RIGHT"\nelif bonus >= 4:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 9;\nint bonus = 2;\nString lane;\nif (score >= 8) {\n    lane = "RIGHT";\n} else if (bonus >= 4) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 2,
        explanation: 'score >= 8 is true because score is 9. The first branch selects RIGHT, and the later branches are skipped.',
      },
      {
        python: 'score = 7\nlives = 3\nif score % 2 == 0:\n    lane = "RIGHT"\nelif lives > 1:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 7;\nint lives = 3;\nString lane;\nif (score % 2 == 0) {\n    lane = "RIGHT";\n} else if (lives > 1) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: '7 % 2 is 1, so the first condition is false. lives is 3, so lives > 1 is true and CENTER is selected.',
      },
      {
        python: 'score = 5\nbonus = 5\nif score > 9 or bonus == 5:\n    lane = "RIGHT"\nelif score >= 6:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 5;\nint bonus = 5;\nString lane;\nif (score > 9 || bonus == 5) {\n    lane = "RIGHT";\n} else if (score >= 6) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 2,
        explanation: 'score > 9 is false, but bonus == 5 is true. Because OR needs at least one true condition, RIGHT is selected.',
      },
      {
        python: 'score = 4\nbonus = 2\nif score >= 6:\n    lane = "RIGHT"\nelif bonus == 2:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 4;\nint bonus = 2;\nString lane;\nif (score >= 6) {\n    lane = "RIGHT";\n} else if (bonus == 2) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'score >= 6 is false. The next condition, bonus == 2, is true, so CENTER is selected.',
      },
      {
        python: 'score = 10\nshield = False\nif score >= 10 and shield:\n    lane = "RIGHT"\nelse:\n    lane = "LEFT"',
        java: 'int score = 10;\nboolean shield = false;\nString lane;\nif (score >= 10 && shield) {\n    lane = "RIGHT";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 0,
        explanation: 'score >= 10 is true, but shield is false. AND requires both conditions to be true, so LEFT is selected.',
      },
    ],

    3: [
      {
        python: 'score = 9\ncombo = 5\nlives = 2\nif score >= 9 and combo >= 5:\n    lane = "RIGHT"\nelif lives == 1:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 9;\nint combo = 5;\nint lives = 2;\nString lane;\nif (score >= 9 && combo >= 5) {\n    lane = "RIGHT";\n} else if (lives == 1) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 2,
        explanation: 'Both score >= 9 and combo >= 5 are true. The first branch selects RIGHT.',
      },
      {
        python: 'score = 7\ncombo = 4\nlives = 3\nif score >= 8 or combo >= 7:\n    lane = "RIGHT"\nelif lives > 2:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 7;\nint combo = 4;\nint lives = 3;\nString lane;\nif (score >= 8 || combo >= 7) {\n    lane = "RIGHT";\n} else if (lives > 2) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'Both parts of the first condition are false. Since lives is 3, lives > 2 is true, so CENTER is selected.',
      },
      {
        python: 'score = 4\nlives = 1\ncombo = 8\nif score < 5 and lives == 1:\n    lane = "LEFT"\nelif combo > 5:\n    lane = "RIGHT"\nelse:\n    lane = "CENTER"',
        java: 'int score = 4;\nint lives = 1;\nint combo = 8;\nString lane;\nif (score < 5 && lives == 1) {\n    lane = "LEFT";\n} else if (combo > 5) {\n    lane = "RIGHT";\n} else {\n    lane = "CENTER";\n}',
        safeIndex: 0,
        explanation: 'score < 5 and lives == 1 are both true. LEFT is selected immediately; the later condition is not evaluated.',
      },
      {
        python: 'score = 6\ncombo = 4\nlives = 2\nif score > 8:\n    lane = "RIGHT"\nelif combo >= 6 and lives >= 2:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 6;\nint combo = 4;\nint lives = 2;\nString lane;\nif (score > 8) {\n    lane = "RIGHT";\n} else if (combo >= 6 && lives >= 2) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 0,
        explanation: 'score > 8 is false. The second condition is also false because combo is 4, below 6. The else branch selects LEFT.',
      },
      {
        python: 'score = 10\ncombo = 6\nlives = 1\nif score >= 10 and combo > 6:\n    lane = "RIGHT"\nelif lives == 1 or combo >= 6:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 10;\nint combo = 6;\nint lives = 1;\nString lane;\nif (score >= 10 && combo > 6) {\n    lane = "RIGHT";\n} else if (lives == 1 || combo >= 6) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'The first condition fails because combo is not greater than 6. The next condition is true because lives equals 1 (and combo is also at least 6), so CENTER is selected.',
      },
    ],

    4: [
      {
        python: 'score = 10\ncombo = 8\nshield = False\nlives = 2\nif (score >= 10 and combo >= 8) or (shield and lives > 2):\n    lane = "RIGHT"\nelif shield and lives > 1:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 10;\nint combo = 8;\nboolean shield = false;\nint lives = 2;\nString lane;\nif ((score >= 10 && combo >= 8) || (shield && lives > 2)) {\n    lane = "RIGHT";\n} else if (shield && lives > 1) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 2,
        explanation: 'The first grouped expression is true because score >= 10 and combo >= 8 are both true. OR makes the entire condition true, so RIGHT is selected.',
      },
      {
        python: 'score = 7\ncombo = 6\nshield = True\nlives = 2\nif (score % 2 == 0 and shield) or combo >= 10:\n    lane = "LEFT"\nelif lives == 1 or (score > 6 and combo > 5):\n    lane = "RIGHT"\nelse:\n    lane = "CENTER"',
        java: 'int score = 7;\nint combo = 6;\nboolean shield = true;\nint lives = 2;\nString lane;\nif ((score % 2 == 0 && shield) || combo >= 10) {\n    lane = "LEFT";\n} else if (lives == 1 || (score > 6 && combo > 5)) {\n    lane = "RIGHT";\n} else {\n    lane = "CENTER";\n}',
        safeIndex: 2,
        explanation: 'The first condition is false: score is odd and combo is below 10. The second condition is true because score > 6 and combo > 5 are both true, so RIGHT is selected.',
      },
      {
        python: 'score = 9\nlives = 2\nshield = False\ncombo = 4\nif (score >= 9 and lives > 1) or (shield and combo > 8):\n    lane = "RIGHT"\nelif combo >= 6 and lives >= 2:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 9;\nint lives = 2;\nboolean shield = false;\nint combo = 4;\nString lane;\nif ((score >= 9 && lives > 1) || (shield && combo > 8)) {\n    lane = "RIGHT";\n} else if (combo >= 6 && lives >= 2) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 2,
        explanation: 'score >= 9 and lives > 1 are both true, making the first grouped expression true. RIGHT is selected.',
      },
      {
        python: 'score = 8\nlives = 1\nshield = False\ncombo = 7\nif (score % 2 == 0 and shield) or combo > 9:\n    lane = "RIGHT"\nelif lives == 1 and combo >= 7:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 8;\nint lives = 1;\nboolean shield = false;\nint combo = 7;\nString lane;\nif ((score % 2 == 0 && shield) || combo > 9) {\n    lane = "RIGHT";\n} else if (lives == 1 && combo >= 7) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'The first condition is false because shield is false and combo is not greater than 9. Both parts of the second condition are true, so CENTER is selected.',
      },
      {
        python: 'score = 5\nlives = 3\nshield = True\ncombo = 8\nif (score > 8 and shield) or (lives == 1 and combo > 7):\n    lane = "RIGHT"\nelif shield and lives > 2:\n    lane = "CENTER"\nelse:\n    lane = "LEFT"',
        java: 'int score = 5;\nint lives = 3;\nboolean shield = true;\nint combo = 8;\nString lane;\nif ((score > 8 && shield) || (lives == 1 && combo > 7)) {\n    lane = "RIGHT";\n} else if (shield && lives > 2) {\n    lane = "CENTER";\n} else {\n    lane = "LEFT";\n}',
        safeIndex: 1,
        explanation: 'Both parts of each grouped expression in the first condition do not succeed together, so it is false. The second condition is true because shield is true and lives is 3, selecting CENTER.',
      },
    ],
  }

  const questions = bank[level]
  const question = questions[Math.floor(Math.random() * questions.length)]

  return {
    code: language === 'java' ? question.java : question.python,
    safeIndex: question.safeIndex,
    explanation: question.explanation,
    lanes,
  }
}



function makeBuildPayload(difficulty: Difficulty, language: CodingLanguage = 'python'): BuildCodePayload {
  const level = DIFFICULTY_LEVEL[difficulty]

  const programs: string[][] = [
    [
      'score = 0',
      'score += 1',
      'if score == 1:',
      '    print("Ready")',
    ],
    [
      'def add(a, b):',
      '    total = a + b',
      '    return total',
      'result = add(2, 3)',
      'print(result)',
    ],
    [
      'numbers = [1, 2, 3]',
      'total = 0',
      'for number in numbers:',
      '    total += number',
      'if total > 5:',
      '    print("big")',
      'print(total)',
    ],
    [
      'def classify(values):',
      '    total = 0',
      '    for value in values:',
      '        if value % 2 == 0:',
      '            total += value',
      '    return total',
      'values = [2, 5, 8, 11]',
      'result = classify(values)',
      'print(result)',
      'print("done")',
    ],
  ]

  const javaPrograms: string[][] = [
    [
      'int score = 0;',
      'score += 1;',
      'if (score == 1) {',
      '    System.out.println("Ready");',
      '}',
    ],
    [
      'static int add(int a, int b) {',
      '    int total = a + b;',
      '    return total;',
      '}',
      'int result = add(2, 3);',
      'System.out.println(result);',
    ],
    [
      'int[] numbers = {1, 2, 3};',
      'int total = 0;',
      'for (int number : numbers) {',
      '    total += number;',
      '}',
      'if (total > 5) {',
      '    System.out.println("big");',
      '}',
      'System.out.println(total);',
    ],
    [
      'static int classify(int[] values) {',
      '    int total = 0;',
      '    for (int value : values) {',
      '        if (value % 2 == 0) {',
      '            total += value;',
      '        }',
      '    }',
      '    return total;',
      '}',
      'int[] values = {2, 5, 8, 11};',
      'int result = classify(values);',
      'System.out.println(result);',
      'System.out.println("done");',
    ],
  ]

  const explanation =
    language === 'java'
      ? 'Arrange declarations before use, keep each statement inside the appropriate method or block, and match every opening brace with its closing brace.'
      : level === 1
        ? 'Initialize the variable, update its value, check the condition, and place the indented statement inside the if block.'
        : 'Arrange the code so functions are defined before they are called, variables are initialized before use, and loop and conditional bodies are correctly indented.'

  const source = language === 'java' ? javaPrograms : programs
  const blocks = [...source[level - 1]!]
  const shuffled = shuffle(
    blocks.map((block, index) => ({ block, index })),
  )
  const indexMap = new Map(
    shuffled.map((item, index) => [item.index, index]),
  )
  const correctOrder = blocks.map(
    (_, index) => indexMap.get(index) ?? 0,
  )

  return {
    blocks: shuffled.map((item) => item.block),
    correctOrder,
    explanation,
  }
}


function makeBugPayload(difficulty: Difficulty): BugHuntPayload {
  type BugQuestion = {
    code: string[]
    bugs: number[]
    /** Category hint shown to players on easy/medium. Never includes line numbers. */
    hint?: string
    explanation: string
  }

  
  const easyQuestions: BugQuestion[] = [
    {
      code: ['name = "Ada"', 'print(name)', 'print(nam)'],
      bugs: [2],
      hint: 'One line spells a variable name differently from where it was created.',
      explanation:
        'The third line uses nam, but the variable was created as name. Python treats these as different names, so print(nam) raises a NameError. Change the line to print(name).',
    },
    {
      code: ['x = 5', 'y = 3', 'print(x + y)', 'print(x - )'],
      bugs: [3],
      hint: 'One line has an incomplete expression — something is missing after the minus sign.',
      explanation:
        'The fourth line has a minus sign without a value after it. Python cannot parse this incomplete subtraction expression, so the program fails with a SyntaxError. Add the missing value or remove the unfinished statement.',
    },
    {
      code: ['score = 10', 'score = score + 5', 'print(score)', 'print(scor)'],
      bugs: [3],
      hint: 'One line spells a variable name differently from where it was created.',
      explanation:
        'The fourth line uses scor, but the variable is named score. Since scor was never defined, Python raises a NameError. Change print(scor) to print(score).',
    },
    {
      code: ['age = 10', 'if age > 5:', '    print("old")', 'if age <'],
      bugs: [3],
      hint: 'One line has an unfinished comparison — the value to compare against is missing.',
      explanation:
        'The fourth line starts a comparison but never provides the value to compare age against. The incomplete condition causes a SyntaxError before the program can run. Finish the condition, for example, if age < 18:.',
    },
    {
      code: ['x = 4', 'y = 2', 'result = x * y', 'print(result'],
      bugs: [3],
      hint: 'One line opens a parenthesis but never closes it.',
      explanation:
        'The fourth line opens print( but never closes the parenthesis. Python cannot parse the statement, so it raises a SyntaxError. Write print(result).',
    },
    {
      code: ['name = "Sam"', 'message = "Hello"', 'print(name)', 'print(message'],
      bugs: [3],
      hint: 'One line opens a parenthesis but never closes it.',
      explanation:
        'The fourth line opens a print call without closing its parenthesis. This incomplete statement causes a SyntaxError. Add the closing parenthesis: print(message).',
    },
    {
      code: ['x = 7', 'x = x + 1', 'print(x)', 'print(y)'],
      bugs: [3],
      hint: 'One line uses a variable that was never created.',
      explanation:
        'The fourth line tries to print y, but the program only defines x. Python raises a NameError because y does not exist. If you want to print the updated number, use print(x).',
    },
    {
      code: ['ready = True', 'if ready:', '    print("Go")', 'else'],
      bugs: [3],
      hint: 'One line is missing the colon that finishes its statement.',
      explanation:
        'The fourth line begins an else branch but omits the required colon. Python expects else: followed by an indented body. Add the colon and provide the body on the next line.',
    },
    {
      code: ['x = 3', 'if x > 2:', 'print("yes")', 'print("done")'],
      bugs: [2],
      hint: 'Watch how the lines inside the if are indented.',
      explanation:
        'The third line should be indented because it is the body of if x > 2:. Without indentation, Python raises an IndentationError. Indent the print statement so it belongs to the if block.',
    },
    {
      code: ['items = [1, 2, 3]', 'print(items[0])', 'print(items[1])', 'print(items[3])'],
      bugs: [3],
      hint: 'One line asks for a list position that does not exist.',
      explanation:
        'The fourth line accesses index 3, but a three-item list has indexes 0, 1, and 2. Python raises an IndexError because that position does not exist. Use a valid index, such as items[2], to access the last item.',
    },
    {
      code: ['x = 5', 'if x == 5:', '    print("yes")', 'if x = 5:'],
      bugs: [3],
      hint: 'One line assigns inside a comparison where == belongs.',
      explanation:
        'The fourth line uses a single equals sign inside an if condition. In Python, = assigns a value, while == compares two values. The single equals sign here causes a SyntaxError. Use if x == 5:.',
    },
    {
      code: ['numbers = [1, 2, 3]', 'print(numbers)', 'print(numbers[1])', 'print(numbers[4])'],
      bugs: [3],
      hint: 'One line asks for a list position that does not exist.',
      explanation:
        'The fourth line tries to access index 4, but this list only has indexes 0 through 2. The access raises an IndexError. Choose an index within the list, such as numbers[2].',
    },
    {
      code: ['x = 8', 'if x > 4:', '    x = x - 2', 'print(x'],
      bugs: [3],
      hint: 'One line opens a parenthesis but never closes it.',
      explanation:
        'The fourth line opens print( without closing the parenthesis. Python cannot parse the statement and raises a SyntaxError. Correct it to print(x).',
    },
    {
      code: ['first = 2', 'second = 3', 'total = first + second', 'print(totl)'],
      bugs: [3],
      hint: 'One line spells a variable name differently from where it was created.',
      explanation:
        'The fourth line uses totl, but the calculated variable is named total. Python raises a NameError because totl was never defined. Change the statement to print(total).',
    },
    {
      code: ['x = 2', 'if x < 5:', '    x += 1', 'else:'],
      bugs: [3],
      hint: 'One line has a branch with nothing underneath it.',
      explanation:
        'The fourth line starts an else branch, but no indented statement follows it. Python requires a body after else:. Add the intended fallback statement on the next indented line.',
    },
    {
      code: ['color = "blue"', 'if color == "blue":', '    print("correct")', 'print(colour)'],
      bugs: [3],
      hint: 'One line spells a variable name differently from where it was created.',
      explanation:
        'The fourth line uses colour, but the variable was defined as color. Python treats those as different names and raises a NameError. Use print(color) to print the defined variable.',
    },
    {
      code: ['x = 10', 'if x > 5', '    print(x)', 'print("done")'],
      bugs: [1],
      hint: 'One line is missing the colon at the end of its condition.',
      explanation:
        'The second line is missing the colon that ends an if statement. Python raises a SyntaxError before executing the block. Change it to if x > 5:.',
    },
    {
      code: ['x = 4', 'y = 2', 'if x > y:', 'print("x wins")'],
      bugs: [3],
      hint: 'Watch the indentation of the line that should run inside the if.',
      explanation:
        'The fourth line is intended to run only when x > y is true, but it is not indented under the if statement. Python raises an IndentationError. Indent print("x wins") beneath the condition.',
    },
    {
      code: ['message = "Hello"', 'print(message)', 'message = "Bye"', 'print(mesage)'],
      bugs: [3],
      hint: 'One line spells a variable name differently from where it was created.',
      explanation:
        'The fourth line spells the variable mesage, missing an s. The actual variable is message, so Python raises a NameError. Correct the statement to print(message).',
    },
    {
      code: ['numbers = [1, 2, 3]', 'print(numbers[0])', 'print(numbers[2])', 'print(numbers[5])'],
      bugs: [3],
      hint: 'One line asks for a list position that does not exist.',
      explanation:
        'The fourth line accesses index 5, but the list only has indexes 0, 1, and 2. This raises an IndexError. Use a valid index based on the list length.',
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
      hint: 'Watch how the loop variable is used after the loop has finished.',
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
      bugs: [5],
      hint: 'Check what the return line hands back.',
      explanation:
        'The function calculates the number of even values in count, but returns the original list instead. It should return count.',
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
      bugs: [5],
      hint: 'Check what the final print uses.',
      explanation:
        'The function correctly builds result with the even numbers, but prints numbers instead. The intended filtered result is stored in result.',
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
      bugs: [5],
      hint: 'Watch the position of the return relative to the loop.',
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
      bugs: [4],
      hint: 'Compare the two return statements — what should the final one give back?',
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
      hint: 'Compare what the if and else branches do.',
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
      hint: 'Think about lists shorter than the loop expects.',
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
      hint: 'The loop both reads and removes from the same list.',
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
      bugs: [4],
      hint: 'Check which variable is inside len().',
      explanation:
        'value is one element from the list, not the list itself. The average should divide by len(values), the number of elements.',
    },
    {
      code: [
        'def get_last(values):',
        '    return values[len(values)]',
      ],
      bugs: [1],
      hint: 'Compare the index against the list length.',
      explanation:
        'List indexes start at 0, so the last element is at len(values) - 1. Index len(values) is one position past the end.',
    },
    {
      code: [
        'def double_until_ten(x):',
        '    while x < 10:',
        '        x *= 2',
        '    return x',
        'print(double_until_ten(0))',
      ],
      bugs: [4],
      hint: 'Trace the starting value: can the loop ever end?',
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
      bugs: [5],
      hint: 'Watch the position of the return relative to the loop.',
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
      bugs: [4],
      hint: 'Check what the return line hands back.',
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
      hint: 'Check the starting value the loop builds on.',
      explanation:
        'Multiplication should start at 1. Starting result at 0 makes every multiplication produce 0.',
    },
    {
      code: [
        'def get_middle(values):',
        '    middle = len(values) // 2',
        '    return values[middle + 1]',
      ],
      bugs: [2],
      hint: 'Compare the final index against the value stored earlier.',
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
      bugs: [3],
      hint: 'Watch whether n moves toward or away from the loop ending.',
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
        'numbers = [-2, 4, -1]',
        'print(values)',
      ],
      bugs: [6],
      hint: 'The last print uses a name — where was it created?',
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
      bugs: [5],
      hint: 'Check what the return line hands back.',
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
        'print(factorial(4))',
      ],
      bugs: [2],
      explanation:
        'The base case returns 0, so factorial(0) is 0. Every recursive multiplication eventually multiplies by that zero, making factorial(4) return 0 instead of 24. The base case should return 1 because 0! = 1.',
    },
    {
      code: [
        'numbers = [2, 4, 6, 8]',
        'total = 0',
        'for i in range(len(numbers)):',
        '    total += numbers[i + 1]',
        'print(total)',
      ],
      bugs: [3],
      explanation:
        'The loop reaches i = 3 on its last iteration, so numbers[i + 1] becomes numbers[4]. The valid indexes are 0 through 3, so this raises an IndexError. Use numbers[i] to process each element.',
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
        'The else branch increments count for zero and negative values too. For [-2, 4, 0], this function returns 3 even though only one value is positive. Remove the increment from the else branch.',
    },
    {
      code: [
        'def find_max(values):',
        '    largest = 0',
        '    for value in values:',
        '        if value > largest:',
        '            largest = value',
        '    return largest',
        'print(find_max([-8, -3, -5]))',
      ],
      bugs: [1],
      explanation:
        'Starting largest at 0 fails when every value is negative. The example returns 0 even though the maximum is -3. Initialize largest from the first element, assuming the list is nonempty, or use an appropriate negative-infinity sentinel.',
    },
    {
      code: [
        'numbers = [1, 2, 3, 4]',
        'for i in range(len(numbers)):',
        '    if numbers[i] % 2 == 0:',
        '        numbers.remove(numbers[i])',
        'print(numbers)',
      ],
      bugs: [3],
      explanation:
        'The loop removes items from numbers while iterating through its indexes. Removing an element shifts later elements left, so the loop can skip an element. For example, consecutive even values may not all be removed. Build a filtered list instead, or iterate over a copy.',
    },
    {
      code: [
        'def average(values):',
        '    total = 0',
        '    for value in values:',
        '        total += value',
        '    return total / len(value)',
      ],
      bugs: [4],
      explanation:
        'value is a single element from the loop, not the list. Calling len(value) on a number raises a TypeError. Divide by len(values) instead, and handle an empty list separately to avoid division by zero.',
    },
    {
      code: [
        'def double_until_large(x):',
        '    while x < 100:',
        '        x *= 2',
        '    return x',
        'result = double_until_large(0)',
      ],
      bugs: [4],
      explanation:
        'The example starts x at 0. Multiplying zero by two keeps it at zero, so x < 100 stays true forever and the function never returns. Handle zero explicitly or use a starting value that can grow toward 100.',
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
      bugs: [5],
      explanation:
        'The else branch returns None as soon as the first odd value is encountered. With [3, 8], the function returns None without reaching 8. Remove the else return and return None only after the loop has checked every element.',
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
        'result is an integer, while values is a list. Adding the entire list to an integer raises a TypeError. The loop has already calculated the sum, so remove the extra result += values line.',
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
        'The final append is outside the if block, so every number is appended. Even numbers are appended twice. If result should contain only even numbers, indent the final append under the if and remove the duplicate append, leaving one append inside the condition.',
    },
    {
      code: [
        'def power(base, exponent):',
        '    result = 1',
        '    for i in range(exponent):',
        '        result *= base',
        '    return results',
      ],
      bugs: [4],
      explanation:
        'The function stores the answer in result but tries to return results. Because results was never defined, calling the function raises a NameError. Change the last line to return result.',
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
        'The function returns False immediately after the first nonmatching value. For [2, 7] searching for 7, it stops at 2 and never checks 7. Remove the else return so the loop continues; return False only after the loop finishes.',
    },
    {
      code: [
        'values = [3, 6, 9]',
        'total = 0',
        'for i in range(len(values) - 1):',
        '    total += values[i]',
        'print(total)',
      ],
      bugs: [2],
      explanation:
        'range(len(values) - 1) produces indexes 0 and 1 for this three-element list, so the final value 9 is skipped. The printed total is 9 instead of 18. Use range(len(values)) to include every element.',
    },
    {
      code: [
        'def subtract_all(values):',
        '    result = values[0]',
        '    for value in values:',
        '        result -= value',
        '    return result',
      ],
      bugs: [2],
      explanation:
        'The first element is already assigned to result, but the loop subtracts that same element again. For [10, 3], the result becomes 10 - 10 - 3 = -3. Iterate over values[1:] so only the remaining elements are subtracted. This assumes values is nonempty.',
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
      bugs: [7],
      explanation:
        'The final return labels every value that is not positive as "zero". That incorrectly classifies negative numbers, such as -3. Add a separate condition for x == 0 and a negative-value case, or change the final return to an appropriate negative label.',
    },
    {
      code: [
        'values = [2, 4, 6]',
        'for i, value in enumerate(values):',
        '    values[i] = value * 2',
        'print(value)',
      ],
      bugs: [3],
      explanation:
        'The loop updates every element in values, but the final line prints value, which contains only the last loop element. If the goal is to display the updated list, print(values).',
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
      bugs: [3],
      explanation:
        'The function adds each value before checking whether the total would exceed the limit. For values [4, 5] and limit 6, it returns 9. If the intended behavior is to stop before exceeding the limit, check total + value first, then add only when it stays within the limit.',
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
        'When i is 0, -i is 0, so the first element is appended first. Later, negative indexes move backward and eventually repeat the first element instead of producing a proper reverse. Use values[-(i + 1)] to read from the last element toward the first.',
    },
    {
      code: [
        'def remove_negatives(values):',
        '    for value in values:',
        '        if value < 0:',
        '            values.remove(value)',
        '    return values',
      ],
      bugs: [1],
      explanation:
        'The function removes values from the same list it is iterating over. Elements shift after each removal, which can cause consecutive negative values to be skipped. Build a new list containing values greater than or equal to zero, or iterate over a copy.',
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
        'The function builds a list of cumulative sums in totals, but returns only the final sum. For [2, 3, 4], totals becomes [2, 5, 9], while the function returns 9. If the intended result is the sequence of running totals, return totals.',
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
        'The recursive call passes n unchanged, so the function never moves toward the base case for n > 1. Calling factorial(4) eventually causes a RecursionError. Change the call to factorial(n - 1) so each recursive step reduces n.',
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
      bugs: [8, 10],
      explanation:
        'When the middle value is too small, low = mid can leave low unchanged. When it is too large, high = mid can leave high unchanged. The search may repeatedly inspect the same element and never terminate. Use low = mid + 1 and high = mid - 1. Binary search also requires values to be sorted.',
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
        'The function checks individual values for duplicates but appends the entire list instead of the current value. For [1, 2, 1], result contains a nested reference to the input list rather than the unique elements. Change result.append(values) to result.append(value).',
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
        'The function correctly builds cumulative sums in totals, but returns only the final number. For [2, 3, 4], totals becomes [2, 5, 9], while the function returns 9. If the goal is to return the full running-total sequence, return totals.',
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
      bugs: [5],
      explanation:
        'When a new largest value is found, the previous largest value should become second. The code overwrites largest without saving its old value, so [3, 8, 5] incorrectly produces 5 instead of 5 only by coincidence in some cases; for [3, 8, 4], it produces 4 instead of 3. Before updating largest, assign second = largest. Decide whether duplicates count as a second-largest value and handle that rule consistently.',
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
        'Both branches append values to left, so right remains empty. Values equal to or greater than pivot belong in right under this partition rule. Change the append in the else branch to right.append(value).',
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
        'The set should store each individual value, but seen.add(values) tries to add the entire list. Lists are unhashable, so Python raises a TypeError. Use seen.add(value) to record each item after checking whether it has appeared before.',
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
        'return True is inside the loop, so the function stops after checking the first target. If the first target is present but a later one is missing, the function incorrectly returns True. Move return True outside the loop so every target is checked.',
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
      bugs: [9],
      explanation:
        'best stores the longest run of consecutive 1s found anywhere in the list. current stores only the run ending at the latest element. For [1, 1, 0, 1], best is 2 but current is 1. Return best to report the longest run.',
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
        'The frequency dictionary is named counts, but the function returns count, which was never defined. This raises a NameError. Return counts to provide the frequency of each value.',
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
        'The loop builds result with unique values, but the last line sorts and returns the original list, which can still contain duplicates. Return sorted(result) to produce the sorted unique values.',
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
      bugs: [5],
      explanation:
        'The function returns True as soon as it encounters the first positive value, without checking the remaining elements. For [2, -1], it incorrectly returns True. Remove the else return and return True only after the loop finishes. This treats an empty list as all-positive; add an explicit nonempty check if that is not the intended behavior.',
    },
    {
      code: [
        'def is_sorted(values):',
        '    for i in range(len(values) - 1):',
        '        if values[i] > values[i + 1]:',
        '            return False',
        '        return True',
      ],
      bugs: [4],
      explanation:
        'return True is inside the loop, so only the first adjacent pair is checked. For [1, 3, 2], the function returns True before reaching the out-of-order pair 3, 2. Move return True outside the loop so every adjacent pair is checked.',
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
        'The loop moves from left to right, overwriting values before they can be copied. For [1, 2, 3], it changes the list to [1, 1, 1] before placing last at index 0, producing [3, 1, 1] instead of [3, 1, 2]. Shift from right to left, or create a new rotated list.',
    },
    {
      code: [
        'def flatten(matrix):',
        '    result = []',
        '    for row in matrix:',
        '        result.append(row)',
        '    return result',
      ],
      bugs: [3],
      explanation:
        'append(row) adds each entire row as one item, so the result remains a list of lists. For [[1, 2], [3, 4]], the result is still [[1, 2], [3, 4]]. To flatten one level, extend result with each row or loop through each item in each row.',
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
        'Starting smallest at zero fails when all values are positive. For [4, 7], the function incorrectly returns 0, which is not in the list. Initialize smallest from values[0] when the list is nonempty, or use min(values) with an appropriate empty-list check.',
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
        'result = values does not make a copy; both names refer to the same list. The function therefore changes the caller’s original list while building prefix sums. If the original list must remain unchanged, start with result = values.copy().',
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
      bugs: [5],
      explanation:
        'The algorithm needs to store each individual value in seen, but seen.add(values) attempts to add the whole list. Lists are unhashable, causing a TypeError. Change it to seen.add(value) so later values can be checked against earlier ones.',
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
      bugs: [5],
      explanation:
        'Clearing the entire set when a duplicate appears discards values that may still belong to the longest unique contiguous segment. For example, [1, 2, 1, 3] has a longest unique contiguous segment [2, 1, 3] of length 3, but this algorithm reports only 2. Use a sliding window that removes only the values before the repeated item.',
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
    /*
     * Hints are a digestibility aid for easy and medium ONLY, by design:
     * hard and extreme must never show one, even if a hint is ever authored
     * there by mistake. The gate keeps that promise structural.
     */
    hint:
      difficulty === 'easy' || difficulty === 'medium'
        ? question.hint
        : undefined,
    explanation: question.explanation,
  }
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
      explanation: 'Start with x = 1. Iteration 1: x becomes 2. Iteration 2: x becomes 4. Iteration 3: x doubles to 8, then subtracts 1 to become 7. Iteration 4: x doubles to 14, then subtracts 1 to become 13. The final value is 13.',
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
      explanation: 'Start with x = 1. First iteration: add 1 to get 2; x stays 2. Second iteration: add 2 to get 4; since 4 > 3, subtract 2 to get 2. Third iteration: add 3 to get 5; since 5 > 3, subtract 2 to get 3. The final value is 3.',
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


function makeBooleanPayload(
  difficulty: Difficulty,
  language: CodingLanguage = 'python',
): BooleanPayload {
  type BooleanQuestion = {
    expression: string
    answer: boolean
    explanation: string
  }

  const level = DIFFICULTY_LEVEL[difficulty]
  const isJava = language === 'java'

  const questions: BooleanQuestion[][] = isJava
    ? [
        [
          {
            expression: '4 > 2 && 2 > 0',
            answer: true,
            explanation: 'Both comparisons are true: 4 > 2 and 2 > 0. With &&, both sides must be true.',
          },
          {
            expression: '3 == 5',
            answer: false,
            explanation: '3 is not equal to 5, so the comparison evaluates to false.',
          },
          {
            expression: '6 >= 6',
            answer: true,
            explanation: 'The >= operator means greater than or equal to. Since both values are 6, the result is true.',
          },
          {
            expression: '8 < 3',
            answer: false,
            explanation: '8 is greater than 3, not less than 3. The comparison is false.',
          },
          {
            expression: '!(2 > 5)',
            answer: true,
            explanation: '2 > 5 is false. The ! operator reverses false to true.',
          },
        ],
        [
          {
            expression: '!(7 < 4) || 4 == 0',
            answer: true,
            explanation: '7 < 4 is false, so !(false) is true. With ||, either true side makes the whole expression true.',
          },
          {
            expression: '5 > 2 && 3 < 1',
            answer: false,
            explanation: '5 > 2 is true, but 3 < 1 is false. The && operator requires both sides to be true.',
          },
          {
            expression: '!(6 == 6) || 2 < 4',
            answer: true,
            explanation: '6 == 6 is true, so its negation is false. But 2 < 4 is true, making false || true evaluate to true.',
          },
          {
            expression: '9 <= 9 && 1 != 1',
            answer: false,
            explanation: '9 <= 9 is true, but 1 != 1 is false because the values are equal. The entire && expression is false.',
          },
          {
            expression: '!(3 > 8) && 4 >= 4',
            answer: true,
            explanation: '3 > 8 is false, so its negation is true. 4 >= 4 is also true, making true && true evaluate to true.',
          },
        ],
        [
          {
            expression: '(8 > 3 && 2 < 5) || 7 == 0',
            answer: true,
            explanation: 'Both comparisons in parentheses are true, so the grouped && expression is true. The || expression is therefore true.',
          },
          {
            expression: '!(4 < 9 || 2 == 3)',
            answer: false,
            explanation: '4 < 9 is true, so the || expression is true. Negating true produces false.',
          },
          {
            expression: '(6 != 6 || 3 < 7) && 5 > 2',
            answer: true,
            explanation: '6 != 6 is false, but 3 < 7 is true, making the grouped || expression true. 5 > 2 is also true.',
          },
          {
            expression: '(9 < 2 && 4 > 1) || (3 == 3 && 8 < 5)',
            answer: false,
            explanation: 'The first && group is false because 9 < 2 is false. The second is false because 8 < 5 is false. False || false is false.',
          },
          {
            expression: '!(5 > 2 && 1 > 4)',
            answer: true,
            explanation: '5 > 2 is true, but 1 > 4 is false. Their && group is false, and negating it produces true.',
          },
        ],
        [
          {
            expression: '!(true && false) && (true || false)',
            answer: true,
            explanation: 'true && false is false, so its negation is true. true || false is true. The final expression is true && true.',
          },
          {
            expression: '(5 > 2 || 1 > 9) && !(4 == 4)',
            answer: false,
            explanation: 'The first group is true because 5 > 2. But 4 == 4 is true, so its negation is false. True && false is false.',
          },
          {
            expression: '!(3 < 8 && !(2 > 6))',
            answer: false,
            explanation: '3 < 8 is true. 2 > 6 is false, so its negation is true. The inner && is true, and the outer ! makes it false.',
          },
          {
            expression: '(true || false) && (false || true)',
            answer: true,
            explanation: 'Each parenthesized || expression evaluates to true. The final expression is true && true.',
          },
          {
            expression: '!(false || (4 < 2)) || (7 == 7 && 1 > 3)',
            answer: true,
            explanation: '4 < 2 is false, so false || false is false and its negation is true. The final || is true regardless of the right group.',
          },
        ],
      ]
    : [
        [
          {
            expression: '4 > 2 and 2 > 0',
            answer: true,
            explanation: 'Both comparisons are true: 4 > 2 and 2 > 0. With and, both sides must be true.',
          },
          {
            expression: '3 == 5',
            answer: false,
            explanation: '3 is not equal to 5, so the comparison evaluates to False.',
          },
          {
            expression: '6 >= 6',
            answer: true,
            explanation: 'The >= operator means greater than or equal to. Since both values are 6, the result is True.',
          },
          {
            expression: '8 < 3',
            answer: false,
            explanation: '8 is greater than 3, not less than 3. The comparison is False.',
          },
          {
            expression: 'not (2 > 5)',
            answer: true,
            explanation: '2 > 5 is False. The not operator reverses False to True.',
          },
        ],
        [
          {
            expression: 'not (7 < 4) or 4 == 0',
            answer: true,
            explanation: '7 < 4 is False, so not False is True. With or, either True side makes the whole expression True.',
          },
          {
            expression: '5 > 2 and 3 < 1',
            answer: false,
            explanation: '5 > 2 is True, but 3 < 1 is False. The and operator requires both sides to be True.',
          },
          {
            expression: 'not (6 == 6) or 2 < 4',
            answer: true,
            explanation: '6 == 6 is True, so its negation is False. But 2 < 4 is True, making False or True evaluate to True.',
          },
          {
            expression: '9 <= 9 and 1 != 1',
            answer: false,
            explanation: '9 <= 9 is True, but 1 != 1 is False because the values are equal. The entire and expression is False.',
          },
          {
            expression: 'not (3 > 8) and 4 >= 4',
            answer: true,
            explanation: '3 > 8 is False, so its negation is True. 4 >= 4 is also True, making True and True evaluate to True.',
          },
        ],
        [
          {
            expression: '(8 > 3 and 2 < 5) or 7 == 0',
            answer: true,
            explanation: 'Both comparisons in parentheses are True, so the grouped and expression is True. The or expression is therefore True.',
          },
          {
            expression: 'not (4 < 9 or 2 == 3)',
            answer: false,
            explanation: '4 < 9 is True, so the or expression is True. Negating True produces False.',
          },
          {
            expression: '(6 != 6 or 3 < 7) and 5 > 2',
            answer: true,
            explanation: '6 != 6 is False, but 3 < 7 is True, making the grouped or expression True. 5 > 2 is also True.',
          },
          {
            expression: '(9 < 2 and 4 > 1) or (3 == 3 and 8 < 5)',
            answer: false,
            explanation: 'The first and group is False because 9 < 2 is False. The second is False because 8 < 5 is False. False or False is False.',
          },
          {
            expression: 'not (5 > 2 and 1 > 4)',
            answer: true,
            explanation: '5 > 2 is True, but 1 > 4 is False. Their and group is False, and negating it produces True.',
          },
        ],
        [
          {
            expression: 'not (True and False) and (True or False)',
            answer: true,
            explanation: 'True and False is False, so its negation is True. True or False is True. The final expression is True and True.',
          },
          {
            expression: '(5 > 2 or 1 > 9) and not (4 == 4)',
            answer: false,
            explanation: 'The first group is True because 5 > 2. But 4 == 4 is True, so its negation is False. True and False is False.',
          },
          {
            expression: 'not (3 < 8 and not (2 > 6))',
            answer: false,
            explanation: '3 < 8 is True. 2 > 6 is False, so its negation is True. The inner and is True, and the outer not makes it False.',
          },
          {
            expression: '(True or False) and (False or True)',
            answer: true,
            explanation: 'Each parenthesized or expression evaluates to True. The final expression is True and True.',
          },
          {
            expression: 'not (False or (4 < 2)) or (7 == 7 and 1 > 3)',
            answer: true,
            explanation: '4 < 2 is False, so False or False is False and its negation is True. The final or is True regardless of the right group.',
          },
        ],
      ]

  const pool = questions[level - 1]
  const question = pool[Math.floor(Math.random() * pool.length)]
  const correctLabel = isJava
    ? (question.answer ? 'true' : 'false')
    : (question.answer ? 'True' : 'False')

  const options = shuffle(
    isJava
      ? [correctLabel, '0', question.answer ? 'false' : 'true', 'Error']
      : [correctLabel, '0', question.answer ? 'False' : 'True', 'Error'],
  )

  return {
    expression: question.expression,
    options,
    correctIndex: options.indexOf(correctLabel),
    explanation: question.explanation,
  }
}



function makeLoopPayload(
  difficulty: Difficulty,
  serial = 0,
  language: CodingLanguage = 'python',
): LoopPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const java = language === 'java'

  type LoopQuestion = {
    python: string
    java: string
    answer: number
    explanation: string
  }

  const bank: LoopQuestion[][] = [
    // EASY: Basic loop tracing and accumulation
    [
      {
        python: 'total = 0\nfor i in range(3):\n    total += 2\nprint(total)',
        java: 'int total = 0;\nfor (int i = 0; i < 3; i++) {\n    total += 2;\n}\nSystem.out.println(total);',
        answer: 6,
        explanation: 'The loop runs 3 times and adds 2 each time: 0 → 2 → 4 → 6. The final value is 6.',
      },
      {
        python: 'x = 5\nfor i in range(2):\n    x += 3\nprint(x)',
        java: 'int x = 5;\nfor (int i = 0; i < 2; i++) {\n    x += 3;\n}\nSystem.out.println(x);',
        answer: 11,
        explanation: 'Start at 5. The two iterations add 3 each: 5 → 8 → 11.',
      },
      {
        python: 'count = 1\nfor i in range(4):\n    count += 1\nprint(count)',
        java: 'int count = 1;\nfor (int i = 0; i < 4; i++) {\n    count++;\n}\nSystem.out.println(count);',
        answer: 5,
        explanation: 'Count starts at 1 and increases once in each of 4 iterations: 1 → 2 → 3 → 4 → 5.',
      },
      {
        python: 'total = 1\nfor i in range(3):\n    total += i\nprint(total)',
        java: 'int total = 1;\nfor (int i = 0; i < 3; i++) {\n    total += i;\n}\nSystem.out.println(total);',
        answer: 4,
        explanation: 'The loop values are 0, 1, and 2. Add them to the starting total: 1 + 0 + 1 + 2 = 4.',
      },
      {
        python: 'x = 10\nfor i in range(3):\n    x -= 2\nprint(x)',
        java: 'int x = 10;\nfor (int i = 0; i < 3; i++) {\n    x -= 2;\n}\nSystem.out.println(x);',
        answer: 4,
        explanation: 'Subtract 2 three times: 10 → 8 → 6 → 4.',
      },
      {
        python: 'product = 1\nfor i in range(1, 4):\n    product *= i\nprint(product)',
        java: 'int product = 1;\nfor (int i = 1; i < 4; i++) {\n    product *= i;\n}\nSystem.out.println(product);',
        answer: 6,
        explanation: 'The loop multiplies by 1, then 2, then 3: 1 × 1 × 2 × 3 = 6.',
      },
      {
        python: 'total = 0\nfor i in range(1, 5):\n    total += 1\nprint(total)',
        java: 'int total = 0;\nfor (int i = 1; i < 5; i++) {\n    total += 1;\n}\nSystem.out.println(total);',
        answer: 4,
        explanation: 'The loop values are 1, 2, 3, and 4. Each iteration adds 1, so total becomes 4.',
      },
      {
        python: 'x = 2\nfor i in range(3):\n    x *= 2\nprint(x)',
        java: 'int x = 2;\nfor (int i = 0; i < 3; i++) {\n    x *= 2;\n}\nSystem.out.println(x);',
        answer: 16,
        explanation: 'Multiply by 2 in every iteration: 2 → 4 → 8 → 16.',
      },
    ],

    // MEDIUM: Ranges, accumulation, and conditions
    [
      {
        python: 'x = 1\nfor i in range(1, 5):\n    x += i\nprint(x)',
        java: 'int x = 1;\nfor (int i = 1; i < 5; i++) {\n    x += i;\n}\nSystem.out.println(x);',
        answer: 11,
        explanation: 'The loop adds 1 + 2 + 3 + 4 to the starting value 1. The result is 11.',
      },
      {
        python: 'total = 0\nfor i in range(2, 6):\n    total += i\nprint(total)',
        java: 'int total = 0;\nfor (int i = 2; i < 6; i++) {\n    total += i;\n}\nSystem.out.println(total);',
        answer: 14,
        explanation: 'The values are 2, 3, 4, and 5. Their sum is 2 + 3 + 4 + 5 = 14.',
      },
      {
        python: 'x = 10\nfor i in range(3):\n    x -= 2\nprint(x)',
        java: 'int x = 10;\nfor (int i = 0; i < 3; i++) {\n    x -= 2;\n}\nSystem.out.println(x);',
        answer: 4,
        explanation: 'Each of the 3 iterations subtracts 2: 10 → 8 → 6 → 4.',
      },
      {
        python: 'total = 1\nfor i in range(1, 4):\n    total *= i\nprint(total)',
        java: 'int total = 1;\nfor (int i = 1; i < 4; i++) {\n    total *= i;\n}\nSystem.out.println(total);',
        answer: 6,
        explanation: 'Multiply the accumulator by 1, 2, and 3 in sequence: 1 → 1 → 2 → 6.',
      },
      {
        python: 'total = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        total += i\nprint(total)',
        java: 'int total = 0;\nfor (int i = 1; i < 6; i++) {\n    if (i % 2 == 0) {\n        total += i;\n    }\n}\nSystem.out.println(total);',
        answer: 6,
        explanation: 'Only even values are added. From 1 through 5, those values are 2 and 4, giving 2 + 4 = 6.',
      },
      {
        python: 'count = 0\nfor i in range(6):\n    if i > 2:\n        count += 1\nprint(count)',
        java: 'int count = 0;\nfor (int i = 0; i < 6; i++) {\n    if (i > 2) {\n        count++;\n    }\n}\nSystem.out.println(count);',
        answer: 3,
        explanation: 'The loop visits 0 through 5. Only 3, 4, and 5 satisfy i > 2, so count becomes 3.',
      },
      {
        python: 'total = 0\nfor i in range(3):\n    total += i * 2\nprint(total)',
        java: 'int total = 0;\nfor (int i = 0; i < 3; i++) {\n    total += i * 2;\n}\nSystem.out.println(total);',
        answer: 6,
        explanation: 'The loop adds 0 × 2, 1 × 2, and 2 × 2: 0 + 2 + 4 = 6.',
      },
      {
        python: 'x = 3\nfor i in range(1, 4):\n    x += i * 2\nprint(x)',
        java: 'int x = 3;\nfor (int i = 1; i < 4; i++) {\n    x += i * 2;\n}\nSystem.out.println(x);',
        answer: 15,
        explanation: 'Add 2, then 4, then 6 to the starting value 3: 3 → 5 → 9 → 15.',
      },
    ],

    // HARD: Nested loops and changing conditions
    [
      {
        python: 'total = 0\nfor i in range(2, 8):\n    if i % 2 == 0:\n        total += i\n    else:\n        total -= 1\nprint(total)',
        java: 'int total = 0;\nfor (int i = 2; i < 8; i++) {\n    if (i % 2 == 0) {\n        total += i;\n    } else {\n        total -= 1;\n    }\n}\nSystem.out.println(total);',
        answer: 9,
        explanation: 'Values 2, 4, and 6 add themselves; values 3, 5, and 7 subtract 1. The result is 2 − 1 + 4 − 1 + 6 − 1 = 9.',
      },
      {
        python: 'value = 2\nfor i in range(4):\n    if i % 2 == 0:\n        value += 3\n    else:\n        value *= 2\nprint(value)',
        java: 'int value = 2;\nfor (int i = 0; i < 4; i++) {\n    if (i % 2 == 0) {\n        value += 3;\n    } else {\n        value *= 2;\n    }\n}\nSystem.out.println(value);',
        answer: 26,
        explanation: 'For i = 0, add 3: 2 → 5. For i = 1, double: 5 → 10. Then add 3: 13. Finally double: 26.',
      },
      {
        python: 'total = 0\nfor i in range(3):\n    for j in range(2):\n        total += i + j\nprint(total)',
        java: 'int total = 0;\nfor (int i = 0; i < 3; i++) {\n    for (int j = 0; j < 2; j++) {\n        total += i + j;\n    }\n}\nSystem.out.println(total);',
        answer: 9,
        explanation: 'For i = 0, add 0 + 1 = 1. For i = 1, add 1 + 2 = 3. For i = 2, add 2 + 3 = 5. Total: 1 + 3 + 5 = 9.',
      },
      {
        python: 'x = 5\nfor i in range(1, 5):\n    if x % 2 == 1:\n        x += i\n    else:\n        x -= 1\nprint(x)',
        java: 'int x = 5;\nfor (int i = 1; i < 5; i++) {\n    if (x % 2 == 1) {\n        x += i;\n    } else {\n        x -= 1;\n    }\n}\nSystem.out.println(x);',
        answer: 7,
        explanation: 'Trace each changing value: 5 + 1 = 6, then 6 − 1 = 5, then 5 + 3 = 8, then 8 − 1 = 7.',
      },
      {
        python: 'total = 0\nfor i in range(1, 4):\n    for j in range(i):\n        total += i\nprint(total)',
        java: 'int total = 0;\nfor (int i = 1; i < 4; i++) {\n    for (int j = 0; j < i; j++) {\n        total += i;\n    }\n}\nSystem.out.println(total);',
        answer: 14,
        explanation: 'When i = 1, add 1 once. When i = 2, add 2 twice. When i = 3, add 3 three times. Total: 1 + 4 + 9 = 14.',
      },
      {
        python: 'total = 0\nfor i in range(6):\n    if i % 2 == 0:\n        total += i\nprint(total)',
        java: 'int total = 0;\nfor (int i = 0; i < 6; i++) {\n    if (i % 2 == 0) {\n        total += i;\n    }\n}\nSystem.out.println(total);',
        answer: 6,
        explanation: 'The even values from 0 through 5 are 0, 2, and 4. Their sum is 0 + 2 + 4 = 6.',
      },
      {
        python: 'total = 1\nfor i in range(1, 5):\n    if i % 2 == 0:\n        total += i\n    else:\n        total -= 1\nprint(total)',
        java: 'int total = 1;\nfor (int i = 1; i < 5; i++) {\n    if (i % 2 == 0) {\n        total += i;\n    } else {\n        total -= 1;\n    }\n}\nSystem.out.println(total);',
        answer: 5,
        explanation: 'Start at 1. Subtract 1 for i = 1, add 2 for i = 2, subtract 1 for i = 3, and add 4 for i = 4. The final total is 5.',
      },
      {
        python: 'total = 0\nfor i in range(1, 4):\n    for j in range(1, 3):\n        total += i * j\nprint(total)',
        java: 'int total = 0;\nfor (int i = 1; i < 4; i++) {\n    for (int j = 1; j < 3; j++) {\n        total += i * j;\n    }\n}\nSystem.out.println(total);',
        answer: 18,
        explanation: 'For each i, the inner loop adds i × 1 and i × 2. The subtotals are 3, 6, and 9. Their sum is 18.',
      },
    ],

    // EXTREME: Nested loops, modulo, and multiple branches
    [
      {
        python: 'total = 1\nfor i in range(1, 5):\n    for j in range(i):\n        if (i + j) % 2 == 0:\n            total += j\n        else:\n            total -= 1\nprint(total)',
        java: 'int total = 1;\nfor (int i = 1; i < 5; i++) {\n    for (int j = 0; j < i; j++) {\n        if ((i + j) % 2 == 0) {\n            total += j;\n        } else {\n            total -= 1;\n        }\n    }\n}\nSystem.out.println(total);',
        answer: 2,
        explanation: 'Start at 1. For i = 1, subtract 1 to get 0. For i = 2, subtract 1, then add 1 to get 0. For i = 3, subtract 1, add 1, then subtract 1 to get -1. For i = 4, add 1, subtract 1, add 3, then subtract 1 to finish at 2.',
      },
      {
        python: 'hits = 0\nfor i in range(4):\n    for j in range(3):\n        if (i + j) % 2 == 0:\n            hits += 1\nprint(hits)',
        java: 'int hits = 0;\nfor (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n        if ((i + j) % 2 == 0) {\n            hits++;\n        }\n    }\n}\nSystem.out.println(hits);',
        answer: 6,
        explanation: 'Count the pairs where i + j is even. Each of the four rows contributes 2, 1, 2, and 1 matching pairs respectively. The total is 6.',
      },
      {
        python: 'score = 0\nfor i in range(1, 5):\n    for j in range(i):\n        if j == 0:\n            score += i\n        elif i % 2 == 0:\n            score += j\n        else:\n            score -= 1\nprint(score)',
        java: 'int score = 0;\nfor (int i = 1; i < 5; i++) {\n    for (int j = 0; j < i; j++) {\n        if (j == 0) {\n            score += i;\n        } else if (i % 2 == 0) {\n            score += j;\n        } else {\n            score -= 1;\n        }\n    }\n}\nSystem.out.println(score);',
        answer: 15,
        explanation: 'For i = 1, the subtotal is 1. For i = 2, add 2 and 1. For i = 3, add 3 and subtract 1 twice. For i = 4, add 4 + 1 + 2 + 3. The final score is 15.',
      },
      {
        python: 'value = 0\nfor i in range(5):\n    for j in range(i + 1):\n        if (i * j) % 3 == 0:\n            value += 2\n        else:\n            value -= 1\nprint(value)',
        java: 'int value = 0;\nfor (int i = 0; i < 5; i++) {\n    for (int j = 0; j < i + 1; j++) {\n        if ((i * j) % 3 == 0) {\n            value += 2;\n        } else {\n            value -= 1;\n        }\n    }\n}\nSystem.out.println(value);',
        answer: 16,
        explanation: 'For i = 0, the subtotal is 2. For i = 1, it is 1. For i = 2, it is 6. For i = 3, it is 3. For i = 4, it is 4. The final value is 16.',
      },
      {
        python: 'total = 0\nfor i in range(1, 5):\n    for j in range(1, i + 1):\n        total += (i + j) % 3\nprint(total)',
        java: 'int total = 0;\nfor (int i = 1; i < 5; i++) {\n    for (int j = 1; j <= i; j++) {\n        total += (i + j) % 3;\n    }\n}\nSystem.out.println(total);',
        answer: 12,
        explanation: 'For i = 1, the subtotal is 2. For i = 2, it is 3. For i = 3, it is 3. For i = 4, it is 4. The final total is 12.',
      },
      {
        python: 'score = 0\nfor i in range(4):\n    for j in range(3):\n        if i == j:\n            score += i\n        else:\n            score += 1\nprint(score)',
        java: 'int score = 0;\nfor (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n        if (i == j) {\n            score += i;\n        } else {\n            score += 1;\n        }\n    }\n}\nSystem.out.println(score);',
        answer: 12,
        explanation: 'For i = 0, the row contributes 2. For i = 1 it contributes 3; for i = 2 it contributes 4; for i = 3 it contributes 3. The final score is 12.',
      },
      {
        python: 'total = 1\nfor i in range(1, 4):\n    for j in range(i + 1):\n        if (i + j) % 2 == 0:\n            total += i\n        else:\n            total -= j\nprint(total)',
        java: 'int total = 1;\nfor (int i = 1; i < 4; i++) {\n    for (int j = 0; j <= i; j++) {\n        if ((i + j) % 2 == 0) {\n            total += i;\n        } else {\n            total -= j;\n        }\n    }\n}\nSystem.out.println(total);',
        answer: 9,
        explanation: 'For i = 1 the total ends at 2. For i = 2 it ends at 5. For i = 3 it ends at 9. The condition is checked on every inner iteration.',
      },
      {
        python: 'value = 1\nfor i in range(1, 4):\n    for j in range(1, 3):\n        if i + j > 3:\n            value += i * j\n        else:\n            value *= 2\nprint(value)',
        java: 'int value = 1;\nfor (int i = 1; i < 4; i++) {\n    for (int j = 1; j < 3; j++) {\n        if (i + j > 3) {\n            value += i * j;\n        } else {\n            value *= 2;\n        }\n    }\n}\nSystem.out.println(value);',
        answer: 21,
        explanation: 'Start at 1. For i = 1, double twice to get 4. For i = 2, double to 8, then add 4 to get 12. For i = 3, add 3 and then 6. The final value is 21.',
      },
    ],
  ]

  const questions = bank[level - 1]
  const variant = drawVariant(`loop-${difficulty}`, questions.length)
  const q = questions[variant]

  const options = shuffle([
    String(q.answer),
    String(q.answer + 1),
    String(q.answer - 1),
    String(q.answer + 3),
  ])

  return {
    code: java ? q.java : q.python,
    options,
    correctIndex: options.indexOf(String(q.answer)),
    explanation: q.explanation,
  }
}


function makeFunctionPayload(
  difficulty: Difficulty,
  serial = 0,
  language: CodingLanguage = 'python',
): FunctionPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const java = language === 'java'

  type FunctionQuestion = {
    py: string
    java: string
    answer: number
    explanation: string
  }

  const bank: FunctionQuestion[][] = [
    // EASY: Parameters, return values, and basic arithmetic
    [
      {
        py: 'def double(x):\n    return x * 2\n\nprint(double(4))',
        java: 'static int doubleValue(int x) {\n    return x * 2;\n}\n\nSystem.out.println(doubleValue(4));',
        answer: 8,
        explanation: 'double(4) substitutes 4 for x and returns 4 × 2 = 8.',
      },
      {
        py: 'def add_one(x):\n    return x + 1\n\nprint(add_one(7))',
        java: 'static int addOne(int x) {\n    return x + 1;\n}\n\nSystem.out.println(addOne(7));',
        answer: 8,
        explanation: 'The argument 7 becomes x. The function returns 7 + 1 = 8.',
      },
      {
        py: 'def triple(x):\n    return x * 3\n\nprint(triple(3))',
        java: 'static int triple(int x) {\n    return x * 3;\n}\n\nSystem.out.println(triple(3));',
        answer: 9,
        explanation: 'triple(3) multiplies the input by 3: 3 × 3 = 9.',
      },
      {
        py: 'def subtract(x):\n    return x - 2\n\nprint(subtract(9))',
        java: 'static int subtract(int x) {\n    return x - 2;\n}\n\nSystem.out.println(subtract(9));',
        answer: 7,
        explanation: 'The function subtracts 2 from its argument: 9 − 2 = 7.',
      },
      {
        py: 'def square(x):\n    return x * x\n\nprint(square(5))',
        java: 'static int square(int x) {\n    return x * x;\n}\n\nSystem.out.println(square(5));',
        answer: 25,
        explanation: 'The function multiplies the input by itself: 5 × 5 = 25.',
      },
      {
        py: 'def difference(a, b):\n    return a - b\n\nprint(difference(10, 4))',
        java: 'static int difference(int a, int b) {\n    return a - b;\n}\n\nSystem.out.println(difference(10, 4));',
        answer: 6,
        explanation: 'The arguments are a = 10 and b = 4. The function returns 10 − 4 = 6.',
      },
      {
        py: 'def remainder(x):\n    return x % 3\n\nprint(remainder(8))',
        java: 'static int remainder(int x) {\n    return x % 3;\n}\n\nSystem.out.println(remainder(8));',
        answer: 2,
        explanation: 'The remainder when 8 is divided by 3 is 2, so the function returns 2.',
      },
      {
        py: 'def combine(a, b):\n    return a + b * 2\n\nprint(combine(3, 4))',
        java: 'static int combine(int a, int b) {\n    return a + b * 2;\n}\n\nSystem.out.println(combine(3, 4));',
        answer: 11,
        explanation: 'Multiplication comes first: 4 × 2 = 8. Then add 3, giving 11.',
      },
    ],

    // MEDIUM: Multiple parameters, intermediate results, and calls
    [
      {
        py: 'def transform(x):\n    return x * 2 + 3\n\nprint(transform(5))',
        java: 'static int transform(int x) {\n    return x * 2 + 3;\n}\n\nSystem.out.println(transform(5));',
        answer: 13,
        explanation: 'Double 5 to get 10, then add 3. The result is 13.',
      },
      {
        py: 'def add(a, b):\n    return a + b\n\nprint(add(4, 7) * 2)',
        java: 'static int add(int a, int b) {\n    return a + b;\n}\n\nSystem.out.println(add(4, 7) * 2);',
        answer: 22,
        explanation: 'add(4, 7) returns 11. The calling expression then multiplies 11 by 2, giving 22.',
      },
      {
        py: 'def change(x):\n    x -= 2\n    return x * 3\n\nprint(change(6))',
        java: 'static int change(int x) {\n    x -= 2;\n    return x * 3;\n}\n\nSystem.out.println(change(6));',
        answer: 12,
        explanation: 'The local variable changes from 6 to 4. The function returns 4 × 3 = 12.',
      },
      {
        py: 'def power(x):\n    return x * x\n\nprint(power(5) - 4)',
        java: 'static int power(int x) {\n    return x * x;\n}\n\nSystem.out.println(power(5) - 4);',
        answer: 21,
        explanation: 'power(5) returns 25. The calling expression subtracts 4, producing 21.',
      },
      {
        py: 'def calculate(a, b):\n    return (a + b) * 2\n\nprint(calculate(3, 6))',
        java: 'static int calculate(int a, int b) {\n    return (a + b) * 2;\n}\n\nSystem.out.println(calculate(3, 6));',
        answer: 18,
        explanation: 'First add 3 + 6 = 9. Then multiply the sum by 2 to get 18.',
      },
      {
        py: 'def adjust(x):\n    return x - 3\n\nprint(adjust(adjust(10)))',
        java: 'static int adjust(int x) {\n    return x - 3;\n}\n\nSystem.out.println(adjust(adjust(10)));',
        answer: 4,
        explanation: 'The inner call returns 10 − 3 = 7. The outer call then returns 7 − 3 = 4.',
      },
      {
        py: 'def mix(a, b):\n    return a * 2 + b\n\nprint(mix(4, 3))',
        java: 'static int mix(int a, int b) {\n    return a * 2 + b;\n}\n\nSystem.out.println(mix(4, 3));',
        answer: 11,
        explanation: 'Multiply a by 2: 4 × 2 = 8. Add b = 3 to get 11.',
      },
      {
        py: 'def halve(x):\n    return x // 2\n\nprint(halve(18) + halve(10))',
        java: 'static int halve(int x) {\n    return x / 2;\n}\n\nSystem.out.println(halve(18) + halve(10));',
        answer: 14,
        explanation: 'halve(18) returns 9 and halve(10) returns 5. Their sum is 14.',
      },
    ],

    // HARD: Conditions, loops, and nested calls
    [
      {
        py: 'def step(x):\n    if x > 5:\n        return x - 2\n    return x + 4\n\nprint(step(step(8)))',
        java: 'static int step(int x) {\n    if (x > 5) {\n        return x - 2;\n    }\n    return x + 4;\n}\n\nSystem.out.println(step(step(8)));',
        answer: 4,
        explanation: 'step(8) returns 6. The outer call receives 6, which is greater than 5, and returns 6 − 2 = 4.',
      },
      {
        py: 'def update(x):\n    if x % 2 == 0:\n        return x // 2\n    return x + 3\n\nprint(update(update(9)))',
        java: 'static int update(int x) {\n    if (x % 2 == 0) {\n        return x / 2;\n    }\n    return x + 3;\n}\n\nSystem.out.println(update(update(9)));',
        answer: 6,
        explanation: '9 is odd, so update(9) returns 12. Since 12 is even, update(12) returns 12 / 2 = 6.',
      },
      {
        py: 'def calc(x):\n    total = 0\n    for i in range(x):\n        if i % 2 == 0:\n            total += i\n    return total\n\nprint(calc(6))',
        java: 'static int calc(int x) {\n    int total = 0;\n    for (int i = 0; i < x; i++) {\n        if (i % 2 == 0) {\n            total += i;\n        }\n    }\n    return total;\n}\n\nSystem.out.println(calc(6));',
        answer: 6,
        explanation: 'The even values below 6 are 0, 2, and 4. Their sum is 0 + 2 + 4 = 6.',
      },
      {
        py: 'def adjust(x):\n    for i in range(3):\n        x += i\n    return x\n\nprint(adjust(4) + adjust(2))',
        java: 'static int adjust(int x) {\n    for (int i = 0; i < 3; i++) {\n        x += i;\n    }\n    return x;\n}\n\nSystem.out.println(adjust(4) + adjust(2));',
        answer: 12,
        explanation: 'Each call adds 0 + 1 + 2 = 3. The calls return 7 and 5, whose sum is 12.',
      },
      {
        py: 'def compute(x):\n    if x < 5:\n        return x * 2\n    return x - 1\n\nprint(compute(3) + compute(7))',
        java: 'static int compute(int x) {\n    if (x < 5) {\n        return x * 2;\n    }\n    return x - 1;\n}\n\nSystem.out.println(compute(3) + compute(7));',
        answer: 12,
        explanation: 'compute(3) returns 6 because 3 < 5. compute(7) returns 6 because 7 is not less than 5, so it returns 7 - 1 = 6. The sum is 6 + 6 = 12.',
      },
      {
        py: 'def sum_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total\n\nprint(sum_to(4))',
        java: 'static int sumTo(int n) {\n    int total = 0;\n    for (int i = 1; i <= n; i++) {\n        total += i;\n    }\n    return total;\n}\n\nSystem.out.println(sumTo(4));',
        answer: 10,
        explanation: 'The loop adds 1 + 2 + 3 + 4, producing 10.',
      },
      {
        py: 'def outer(x):\n    return x + 2\n\ndef inner(x):\n    return outer(x * 3)\n\nprint(inner(4))',
        java: 'static int outer(int x) {\n    return x + 2;\n}\n\nstatic int inner(int x) {\n    return outer(x * 3);\n}\n\nSystem.out.println(inner(4));',
        answer: 14,
        explanation: 'inner(4) passes 4 × 3 = 12 to outer. outer(12) returns 12 + 2 = 14.',
      },
      {
        py: 'def count_down(x):\n    total = 0\n    while x > 1:\n        total += x\n        x -= 2\n    return total\n\nprint(count_down(6))',
        java: 'static int countDown(int x) {\n    int total = 0;\n    while (x > 1) {\n        total += x;\n        x -= 2;\n    }\n    return total;\n}\n\nSystem.out.println(countDown(6));',
        answer: 12,
        explanation: 'The loop adds 6, then 4, then 2. When x becomes 0 the condition fails. The total is 12.',
      },
    ],

    // EXTREME: Recursion, arrays, and multiple stages of computation
    [
      {
        py: 'def transform(x):\n    if x % 2 == 0:\n        x //= 2\n    else:\n        x = x * 3 + 1\n    return x + 2\n\nprint(transform(transform(10)))',
        java: 'static int transform(int x) {\n    if (x % 2 == 0) {\n        x /= 2;\n    } else {\n        x = x * 3 + 1;\n    }\n    return x + 2;\n}\n\nSystem.out.println(transform(transform(10)));',
        answer: 24,
        explanation: 'transform(10) halves 10 to 5, then adds 2, returning 7. transform(7) computes 7 × 3 + 1 = 22, then adds 2, returning 24.',
      },
      {
        py: 'def fold(n):\n    if n <= 1:\n        return 1\n    return n + fold(n - 2)\n\nprint(fold(7))',
        java: 'static int fold(int n) {\n    if (n <= 1) {\n        return 1;\n    }\n    return n + fold(n - 2);\n}\n\nSystem.out.println(fold(7));',
        answer: 16,
        explanation: 'The calls produce 7 + 5 + 3 + fold(1). The base case returns 1, so the total is 7 + 5 + 3 + 1 = 16.',
      },
      {
        py: 'def score(values):\n    total = 0\n    for i, value in enumerate(values):\n        if i % 2 == 0:\n            total += value * 2\n        else:\n            total -= value\n    return total\n\nprint(score([2, 3, 4, 5]))',
        java: 'static int score(int[] values) {\n    int total = 0;\n    for (int i = 0; i < values.length; i++) {\n        int value = values[i];\n        if (i % 2 == 0) {\n            total += value * 2;\n        } else {\n            total -= value;\n        }\n    }\n    return total;\n}\n\nSystem.out.println(score(new int[]{2, 3, 4, 5}));',
        answer: 4,
        explanation: 'Indexes 0 and 2 add double their values: 4 + 8. Indexes 1 and 3 subtract 3 and 5. The result is 4 + 8 − 3 − 5 = 4.',
      },
      {
        py: 'def mystery(n):\n    if n <= 0:\n        return 0\n    return n + mystery(n - 3)\n\nprint(mystery(10))',
        java: 'static int mystery(int n) {\n    if (n <= 0) {\n        return 0;\n    }\n    return n + mystery(n - 3);\n}\n\nSystem.out.println(mystery(10));',
        answer: 22,
        explanation: 'The recursive arguments are 10, 7, 4, 1, and 0. The return values add to 10 + 7 + 4 + 1 + 0 = 22.',
      },
      {
        py: 'def combine(n):\n    if n <= 1:\n        return n\n    return combine(n - 1) + combine(n - 2)\n\nprint(combine(5))',
        java: 'static int combine(int n) {\n    if (n <= 1) {\n        return n;\n    }\n    return combine(n - 1) + combine(n - 2);\n}\n\nSystem.out.println(combine(5));',
        answer: 5,
        explanation: 'The function follows the Fibonacci recurrence: combine(5) = combine(4) + combine(3) = 3 + 2 = 5.',
      },
      {
        py: 'def process(values):\n    result = 0\n    for value in values:\n        if value > 3:\n            result += value - 1\n        else:\n            result += value * 2\n    return result\n\nprint(process([2, 4, 3, 6]))',
        java: 'static int process(int[] values) {\n    int result = 0;\n    for (int value : values) {\n        if (value > 3) {\n            result += value - 1;\n        } else {\n            result += value * 2;\n        }\n    }\n    return result;\n}\n\nSystem.out.println(process(new int[]{2, 4, 3, 6}));',
        answer: 18,
        explanation: 'For 2, add 4; for 4, add 3; for 3, add 6; for 6, add 5. The total is 4 + 3 + 6 + 5 = 18.',
      },
      {
        py: 'def calc(n):\n    total = 0\n    for i in range(1, n + 1):\n        if i % 2 == 0:\n            total += i * i\n        else:\n            total -= i\n    return total\n\nprint(calc(4))',
        java: 'static int calc(int n) {\n    int total = 0;\n    for (int i = 1; i <= n; i++) {\n        if (i % 2 == 0) {\n            total += i * i;\n        } else {\n            total -= i;\n        }\n    }\n    return total;\n}\n\nSystem.out.println(calc(4));',
        answer: 16,
        explanation: 'For i = 1 subtract 1; for i = 2 add 4; for i = 3 subtract 3; for i = 4 add 16. The total is −1 + 4 − 3 + 16 = 16.',
      },
      {
        py: 'def outer(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i * i\n    return total\n\nprint(outer(3) - outer(2))',
        java: 'static int outer(int n) {\n    int total = 0;\n    for (int i = 1; i <= n; i++) {\n        total += i * i;\n    }\n    return total;\n}\n\nSystem.out.println(outer(3) - outer(2));',
        answer: 9,
        explanation: 'outer(3) returns 1 + 4 + 9 = 14. outer(2) returns 1 + 4 = 5. The difference is 14 − 5 = 9.',
      },
    ],
  ]

  const questions = bank[level - 1]
  const variant = drawVariant(`function-${difficulty}`, questions.length)
  const q = questions[variant]

  const options = shuffle(
    [...new Set([q.answer, q.answer + 1, q.answer - 1, q.answer + 3])].map(String),
  )

  return {
    code: java ? q.java : q.py,
    options,
    correctIndex: options.indexOf(String(q.answer)),
    explanation: q.explanation,
  }
}



function makeComplexityPayload(
  difficulty: Difficulty,
  language: CodingLanguage = 'python',
): ComplexityPayload {
  const level = DIFFICULTY_LEVEL[difficulty]
  const java = language === 'java'

  type ComplexityQuestion = {
    python: string
    java: string
    answer: string
    explanation: string
    options: string[]
  }

  const bank: ComplexityQuestion[][] = [
    // EASY: Constant-time operations
    [
      {
        python: 'x = values[0]\nprint(x)',
        java: 'int x = values[0];\nSystem.out.println(x);',
        answer: 'O(1)',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
        explanation: 'Accessing one known array index takes constant time. The operation does not scan the array, so its time complexity is O(1).',
      },
      {
        python: 'a = 10\nb = 20\nprint(a + b)',
        java: 'int a = 10;\nint b = 20;\nSystem.out.println(a + b);',
        answer: 'O(1)',
        options: ['O(n)', 'O(1)', 'O(n²)', 'O(log n)'],
        explanation: 'The code performs a fixed number of assignments and one addition. Its operation count does not grow with n, so it is O(1).',
      },
      {
        python: 'for i in range(5):\n    print(i)',
        java: 'for (int i = 0; i < 5; i++) {\n    System.out.println(i);\n}',
        answer: 'O(1)',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
        explanation: 'The loop always executes exactly five times, regardless of n. A fixed number of operations is O(1).',
      },
      {
        python: 'if ready:\n    print("go")\nelse:\n    print("wait")',
        java: 'if (ready) {\n    System.out.println("go");\n} else {\n    System.out.println("wait");\n}',
        answer: 'O(1)',
        options: ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'],
        explanation: 'Only one of the two branches executes, and each branch performs a fixed amount of work. The complexity is O(1).',
      },
      {
        python: 'x = values[2]\ny = values[4]\nprint(x + y)',
        java: 'int x = values[2];\nint y = values[4];\nSystem.out.println(x + y);',
        answer: 'O(1)',
        options: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'],
        explanation: 'Both array accesses use fixed indices. There are only a constant number of operations, so the complexity is O(1).',
      },
      {
        python: 'count = 0\ncount += 1\ncount += 1\nprint(count)',
        java: 'int count = 0;\ncount++;\ncount++;\nSystem.out.println(count);',
        answer: 'O(1)',
        options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
        explanation: 'The counter is updated exactly twice. The work stays constant as the input size changes, so it is O(1).',
      },
    ],

    // MEDIUM: Linear-time operations
    [
      {
        python: 'for i in range(n):\n    print(i)',
        java: 'for (int i = 0; i < n; i++) {\n    System.out.println(i);\n}',
        answer: 'O(n)',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
        explanation: 'The loop executes n times and performs constant work per iteration. Total work grows proportionally to n: O(n).',
      },
      {
        python: 'for i in range(n):\n    print(i)\nfor j in range(n):\n    print(j)',
        java: 'for (int i = 0; i < n; i++) {\n    System.out.println(i);\n}\nfor (int j = 0; j < n; j++) {\n    System.out.println(j);\n}',
        answer: 'O(n)',
        options: ['O(n²)', 'O(log n)', 'O(n)', 'O(1)'],
        explanation: 'The two loops run sequentially, not nested. They perform n + n = 2n operations. Dropping the constant factor gives O(n).',
      },
      {
        python: 'for i in range(n // 2):\n    print(i)',
        java: 'for (int i = 0; i < n / 2; i++) {\n    System.out.println(i);\n}',
        answer: 'O(n)',
        options: ['O(log n)', 'O(1)', 'O(n²)', 'O(n)'],
        explanation: 'The loop runs about n/2 times. Big O ignores constant factors, so O(n/2) simplifies to O(n).',
      },
      {
        python: 'for i in range(n):\n    for j in range(4):\n        print(i, j)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < 4; j++) {\n        System.out.println(i + " " + j);\n    }\n}',
        answer: 'O(n)',
        options: ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'],
        explanation: 'The outer loop runs n times, but the inner loop always runs four times. Total work is 4n, which simplifies to O(n).',
      },
      {
        python: 'i = 0\nwhile i < n:\n    print(i)\n    i += 1',
        java: 'int i = 0;\nwhile (i < n) {\n    System.out.println(i);\n    i++;\n}',
        answer: 'O(n)',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        explanation: 'The counter increases by one until it reaches n, producing about n iterations. The complexity is O(n).',
      },
      {
        python: 'total = 0\nfor value in values:\n    total += value\nprint(total)',
        java: 'int total = 0;\nfor (int value : values) {\n    total += value;\n}\nSystem.out.println(total);',
        answer: 'O(n)',
        options: ['O(n²)', 'O(log n)', 'O(1)', 'O(n)'],
        explanation: 'The loop visits every element once. For an array of n elements, it performs n constant-time updates: O(n).',
      },
    ],

    // HARD: Nested loops and logarithmic growth
    [
      {
        python: 'for i in range(n):\n    for j in range(n):\n        print(i, j)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n        System.out.println(i + " " + j);\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n)', 'O(n²)', 'O(n³)', 'O(log n)'],
        explanation: 'The outer loop runs n times and the inner loop runs n times for each outer iteration. There are n × n = n² iterations.',
      },
      {
        python: 'for i in range(n):\n    for j in range(i, n):\n        print(i, j)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = i; j < n; j++) {\n        System.out.println(i + " " + j);\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(n³)'],
        explanation: 'The inner loop runs n, n−1, n−2, and so on. The total is a triangular sum proportional to n², so the complexity is O(n²).',
      },
      {
        python: 'for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2',
        java: 'for (int i = 0; i < n; i++) {\n    int j = 1;\n    while (j < n) {\n        j *= 2;\n    }\n}',
        answer: 'O(n log n)',
        options: ['O(n²)', 'O(log n)', 'O(n log n)', 'O(n)'],
        explanation: 'For each of n outer iterations, j doubles until it reaches n. Doubling takes O(log n) iterations, giving O(n log n) total.',
      },
      {
        python: 'for i in range(n):\n    for j in range(n // 2):\n        print(i, j)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n / 2; j++) {\n        System.out.println(i + " " + j);\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
        explanation: 'There are n outer iterations and about n/2 inner iterations per outer iteration. Their product is n²/2, which simplifies to O(n²).',
      },
      {
        python: 'i = 1\nwhile i < n:\n    i *= 2',
        java: 'int i = 1;\nwhile (i < n) {\n    i *= 2;\n}',
        answer: 'O(log n)',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
        explanation: 'The counter doubles each iteration: 1, 2, 4, 8, and so on. It takes about log₂(n) iterations to reach n.',
      },
      {
        python: 'for i in range(n):\n    print(i)\nfor j in range(n):\n    for k in range(n):\n        print(j, k)',
        java: 'for (int i = 0; i < n; i++) {\n    System.out.println(i);\n}\nfor (int j = 0; j < n; j++) {\n    for (int k = 0; k < n; k++) {\n        System.out.println(j + " " + k);\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n)', 'O(n²)', 'O(n³)', 'O(log n)'],
        explanation: 'The first loop costs O(n). The nested loops cost O(n²). Sequential costs add, and the dominant term is O(n²).',
      },
    ],

    // EXTREME: Mixed growth rates and three nested loops
    [
      {
        python: 'for i in range(n):\n    for j in range(n):\n        for k in range(n):\n            print(i, j, k)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n        for (int k = 0; k < n; k++) {\n            System.out.println(i + " " + j + " " + k);\n        }\n    }\n}',
        answer: 'O(n³)',
        options: ['O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n log n)'],
        explanation: 'Each of the three nested loops runs n times. The total is n × n × n = n³ iterations, so the complexity is O(n³).',
      },
      {
        python: 'i = 1\nwhile i < n:\n    i *= 2',
        java: 'int i = 1;\nwhile (i < n) {\n    i *= 2;\n}',
        answer: 'O(log n)',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
        explanation: 'The counter doubles each iteration. Reaching n takes about log₂(n) steps, so the time complexity is O(log n).',
      },
      {
        python: 'for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2',
        java: 'for (int i = 0; i < n; i++) {\n    int j = 1;\n    while (j < n) {\n        j *= 2;\n    }\n}',
        answer: 'O(n log n)',
        options: ['O(n²)', 'O(n)', 'O(n log n)', 'O(log n)'],
        explanation: 'The outer loop runs n times. Each time, the inner loop doubles j and takes O(log n) steps. Total work is O(n log n).',
      },
      {
        python: 'for i in range(n):\n    for j in range(i, n):\n        for k in range(2):\n            print(i, j, k)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = i; j < n; j++) {\n        for (int k = 0; k < 2; k++) {\n            System.out.println(i + " " + j + " " + k);\n        }\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n³)', 'O(n log n)', 'O(n²)', 'O(n)'],
        explanation: 'The inner k loop always runs twice, which is constant work. The i and j loops form a triangular sum proportional to n², so the total is O(n²).',
      },
      {
        python: 'low = 0\nhigh = n - 1\nwhile low <= high:\n    mid = (low + high) // 2\n    if values[mid] == target:\n        break\n    elif values[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1',
        java: 'int low = 0;\nint high = n - 1;\nwhile (low <= high) {\n    int mid = (low + high) / 2;\n    if (values[mid] == target) {\n        break;\n    } else if (values[mid] < target) {\n        low = mid + 1;\n    } else {\n        high = mid - 1;\n    }\n}',
        answer: 'O(log n)',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
        explanation: 'This is binary search, assuming values is sorted. Each iteration discards about half the remaining range, so the number of iterations is O(log n).',
      },
      {
        python: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(n))',
        java: 'static int fib(int n) {\n    if (n <= 1) {\n        return n;\n    }\n    return fib(n - 1) + fib(n - 2);\n}\n\nSystem.out.println(fib(n));',
        answer: 'O(2ⁿ)',
        options: ['O(n)', 'O(n²)', 'O(log n)', 'O(2ⁿ)'],
        explanation: 'The naive recursive Fibonacci function makes two recursive calls for most non-base cases, causing its recursion tree to grow exponentially. Its time complexity is O(φⁿ), where φ ≈ 1.618; O(2ⁿ) is a valid but looser upper bound.',

      },
      {
        python: 'for i in range(n):\n    for j in range(n):\n        print(i, j)\nfor k in range(n):\n    print(k)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n        System.out.println(i + " " + j);\n    }\n}\nfor (int k = 0; k < n; k++) {\n    System.out.println(k);\n}',
        answer: 'O(n²)',
        options: ['O(n)', 'O(n²)', 'O(n³)', 'O(n log n)'],
        explanation: 'The nested loops perform n² operations, and the final loop performs n more. The total is n² + n, whose dominant term gives O(n²).',
      },
      {
        python: 'for i in range(n):\n    for j in range(n):\n        for k in range(5):\n            print(i, j, k)',
        java: 'for (int i = 0; i < n; i++) {\n    for (int j = 0; j < n; j++) {\n        for (int k = 0; k < 5; k++) {\n            System.out.println(i + " " + j + " " + k);\n        }\n    }\n}',
        answer: 'O(n²)',
        options: ['O(n³)', 'O(n²)', 'O(n)', 'O(n log n)'],
        explanation: 'The innermost loop runs exactly five times, so it contributes only a constant factor. The two n-sized loops produce 5n² operations, simplifying to O(n²).',
      },
    ],
  ]

  const questions = bank[level - 1]
  const question = questions[Math.floor(Math.random() * questions.length)]
  const options = shuffle([...question.options])

  return {
    code: java ? question.java : question.python,
    options,
    correctIndex: options.indexOf(question.answer),
    explanation: question.explanation,
  }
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

/*
 * Family ("kind") pools used for round rotation, keyed by difficulty level.
 * Future content packs (Java, OOP vocabulary, ...) plug in here.
 *
 * In Java mode the fully-authored Python question banks (bug-hunt and
 * quick-choice) are withheld until real Java banks exist: their questions
 * are about Python-specific bugs/details that can not be translated.
 */
export function familiesForDifficulty(difficulty: Difficulty, language: CodingLanguage = 'python'): string[] {
  const level = { easy: 1, medium: 2, hard: 3, extreme: 4 }[difficulty]

  const families =
    level === 1
      ? ['bubble', 'choice', 'match', 'dodge', 'boolean', 'loop', 'build', 'loop-count','vocabulary']
      : level === 2
        ? ['bubble', 'bug', 'match', 'build', 'dodge', 'boolean', 'loop', 'function', 'loop-count','vocabulary']
        : level === 3
          ? ['bug', 'build', 'choice', 'match', 'dodge', 'boolean', 'loop', 'function', 'complexity', 'loop-count', 'algorithm','vocabulary']
          : ['bug', 'build', 'choice', 'match', 'bubble', 'dodge', 'boolean', 'loop', 'function', 'complexity', 'loop-count', 'algorithm','vocabulary']

  if (language === 'python') return families

  return families.filter((family) => family !== 'bug' && family !== 'choice' )
}

/*
 * Microgame ids are `${familyToken}-...`, but the tokens are not the same as
 * the display kinds ('code-build' games carry a 'build-...' id and
 * 'quick-choice' games a 'choice-...' id), and 'loop-count-...' starts with
 * the same characters as 'loop-...'. Longest-prefix matching normalizes
 * every id into the same token space used by familiesForDifficulty.
 */
const ID_FAMILY_PREFIXES = [
  'loop-count',
  'algorithm',
  'complexity',
  'function',
  'boolean',
  'bubble',
  'dodge',
  'match',
  'choice',
  'build',
  'bug',
  'loop',
]

export function familyFromMicrogameId(id: string): string {
  for (const prefix of ID_FAMILY_PREFIXES) {
    if (id.startsWith(`${prefix}-`)) return prefix
  }

  return id.split('-')[0] ?? id
}

/**
 * Shuffle-bag draws for template generators.
 *
 * Every variant is drawn once before the bag reshuffles, so the same
 * template can never repeat until its siblings have all been played.
 * Bags are keyed by generator + difficulty.
 */
const variantBags = new Map<string, number[]>()
const lastVariantDrawn = new Map<string, number>()

function drawVariant(slot: string, variantCount: number): number {
  let bag = variantBags.get(slot)

  if (!bag || bag.length === 0) {
    bag = shuffle(
      Array.from({ length: variantCount }, (_, index) => index),
    )

    /*
     * The next draw pops from the END of the bag (Array.pop), so guard
     * bag[bag.length - 1]: a freshly shuffled bag must not start its
     * new cycle with exactly the variant drawn at the end of the last
     * one, or consecutive draws would repeat across the boundary.
     */
    const last = lastVariantDrawn.get(slot)

    if (bag.length > 1 && bag[bag.length - 1] === last) {
      const swapIndex = Math.floor(Math.random() * (bag.length - 1))
      ;[bag[bag.length - 1], bag[swapIndex]] = [bag[swapIndex], bag[bag.length - 1]]
    }

    variantBags.set(slot, bag)
  }

  const drawn = bag.pop() ?? 0

  lastVariantDrawn.set(slot, drawn)

  return drawn
}

export function generateMicrogame(difficulty: Difficulty, serial = 0, forcedFamily?: 'bubble' | 'choice' | 'match' | 'dodge' | 'boolean' | 'loop' | 'function' | 'complexity' | 'bug' | 'build' | 'loop-count' | 'algorithm' | 'vocabulary', language: CodingLanguage = 'python'): MicrogameDefinition {
  const level = { easy: 1, medium: 2, hard: 3, extreme: 4 }[difficulty]
  const families = familiesForDifficulty(difficulty, language)

  const family = forcedFamily ?? pick(families)

  if (family === 'vocabulary') {
  const payload = makeVocabularyPayload(difficulty)

  return {
    id: uniqueId(`vocabulary-${serial}`),
    kind: 'quick-choice',
    mechanic: 'predict',
    name: 'CODE VOCABULARY',
    description: 'Learn the language of programming.',
    objective: payload.question,
    controls: [
      { input: 'cross', label: 'Answer 1' },
      { input: 'circle', label: 'Answer 2' },
      { input: 'square', label: 'Answer 3' },
      { input: 'triangle', label: 'Answer 4' },
    ],
    difficulty,
    timeLimit: timeLimitFor(difficulty),
    payload,
  }
}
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
    const payload = makeLoopCountPayload(difficulty, language)
        return { id: uniqueId(`loop-count-${serial}`), kind: 'loop-count', mechanic: 'trace', name: 'LOOP COUNT', description: 'Work out how many times the loop runs.', objective: 'Set your answer with □ and ○, then press ✕ to lock it in. Your number stays hidden until you lock in.', controls: [...controls['loop-count']], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }


  if (family === 'boolean') {
    const payload = makeBooleanPayload(difficulty, language)
    return { id: uniqueId(`boolean-${serial}`), kind: 'boolean-blitz', mechanic: 'predict', name: 'BOOLEAN BLITZ', description: 'Crack the logic before the signal flips.',       objective: 'Decide whether the expression evaluates to true or false.', controls: [...controls.boolean], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'loop') {
    const payload = makeLoopPayload(difficulty, serial, language)
    return { id: uniqueId(`loop-${serial}`), kind: 'loop-lab', mechanic: 'trace', name: 'LOOP LAB', description: 'Trace every iteration before the counter hits zero.', objective: difficulty === 'easy' ? 'Predict the final value printed by the loop.' : 'Trace the loop carefully and predict the result.', controls: [...controls.loop], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'function') {
    const payload = makeFunctionPayload(difficulty, serial, language)
    return { id: uniqueId(`function-${serial}`), kind: 'function-forge', mechanic: 'predict', name: 'FUNCTION FORGE', description: 'Send the input through the function machine.', objective: 'Predict the function output.', controls: [...controls.function], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'algorithm') {
    const payload = makeAlgorithmArenaPayload(difficulty)
    return { id: uniqueId(`algorithm-${serial}`), kind: 'algorithm-arena', mechanic: 'algorithm', name: 'ALGORITHM ARENA', description: 'Race through the maze by choosing the movement program that gets your robot closer to the crown.', objective: 'Choose one of four movement programs. Execute it, move through the maze, and reach the crown before the other player.', controls: [...controls.choice], difficulty, timeLimit: payload.raceSeconds, payload }
  }

  if (family === 'complexity') {
    const payload = makeComplexityPayload(difficulty, language)
    return { id: uniqueId(`complexity-${serial}`), kind: 'complexity-crash', mechanic: 'algorithm', name: 'COMPLEXITY CRASH', description: 'Spot the growth rate before the code explodes.', objective: 'Identify the time complexity.', controls: [...controls.complexity], difficulty, timeLimit: timeLimitFor(difficulty), payload }
  }

  if (family === 'dodge') {
    const payload = makeDodgePayload(difficulty, language)
    return { id: uniqueId(`dodge-${serial}`), kind: 'dodge-code', mechanic: 'dodge', name: 'LANE LOGIC', description: 'Read the condition, dodge the crash, and lock the safe lane.', objective: difficulty === 'easy' ? 'Use the code to choose the safe lane.' : 'Evaluate every branch in order and choose the safe lane.', controls: [...controls.dodge], difficulty, timeLimit: timeLimitFor(difficulty), payload }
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
    const payload = makeBuildPayload(difficulty, language)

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
    const payload = makeBubblePayload(difficulty, serial, language)
    return {
      id: uniqueId(`bubble-${serial}`),
      kind: 'bubble-blitz',
      mechanic: 'catch',
      name: 'BUBBLE BLITZ',
      description: 'Pop the answer before it escapes!',
      objective: payload.prompt,
      controls: [...controls.bubble],
      difficulty,
      timeLimit: timeLimitFor(difficulty),
      payload,
    }
  }

  if (family === 'match') {
    const payload = makeMatchPayload(difficulty, language)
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
