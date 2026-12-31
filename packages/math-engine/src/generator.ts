import { createRng, pickOne, randInt } from "./prng";
import {
  ALL_OPERATIONS,
  OPERATION_META,
  type Difficulty,
  type MathQuestion,
  type Operation,
} from "./types";

function generateSingle(
  rng: () => number,
  operation: Operation,
  difficulty: Difficulty,
  index: number,
  seed: string
): MathQuestion {
  let prompt = "";
  let answer = 0;

  switch (operation) {
    case "add": {
      if (difficulty === "foundation") {
        const a = randInt(rng, 24, 189);
        const b = randInt(rng, 18, 149);
        prompt = `${a} + ${b}`;
        answer = a + b;
      } else if (difficulty === "exam") {
        const a = randInt(rng, 145, 899);
        const b = randInt(rng, 125, 799);
        prompt = `${a} + ${b}`;
        answer = a + b;
      } else {
        const a = randInt(rng, 420, 2850);
        const b = randInt(rng, 315, 1980);
        const c = randInt(rng, 85, 460);
        prompt = `${a} + ${b} + ${c}`;
        answer = a + b + c;
      }
      break;
    }
    case "sub": {
      if (difficulty === "foundation") {
        const b = randInt(rng, 22, 165);
        const answerVal = randInt(rng, 28, 220);
        const a = b + answerVal;
        prompt = `${a} − ${b}`;
        answer = answerVal;
      } else if (difficulty === "exam") {
        const b = randInt(rng, 138, 689);
        const a = b + randInt(rng, 145, 742);
        prompt = `${a} − ${b}`;
        answer = a - b;
      } else {
        const b = randInt(rng, 456, 1890);
        const a = b + randInt(rng, 389, 2145);
        prompt = `${a} − ${b}`;
        answer = a - b;
      }
      break;
    }
    case "mul": {
      if (difficulty === "foundation") {
        const a = randInt(rng, 12, 28);
        const b = randInt(rng, 6, 14);
        prompt = `${a} × ${b}`;
        answer = a * b;
      } else if (difficulty === "exam") {
        const a = randInt(rng, 14, 49);
        const b = randInt(rng, 11, 27);
        prompt = `${a} × ${b}`;
        answer = a * b;
      } else {
        const a = randInt(rng, 24, 96);
        const b = randInt(rng, 13, 39);
        prompt = `${a} × ${b}`;
        answer = a * b;
      }
      break;
    }
    case "div": {
      if (difficulty === "foundation") {
        const divisor = randInt(rng, 4, 14);
        const quotient = randInt(rng, 8, 32);
        prompt = `${divisor * quotient} ÷ ${divisor}`;
        answer = quotient;
      } else if (difficulty === "exam") {
        const divisor = randInt(rng, 8, 24);
        const quotient = randInt(rng, 12, 48);
        prompt = `${divisor * quotient} ÷ ${divisor}`;
        answer = quotient;
      } else {
        const divisor = randInt(rng, 13, 37);
        const quotient = randInt(rng, 19, 64);
        prompt = `${divisor * quotient} ÷ ${divisor}`;
        answer = quotient;
      }
      break;
    }
    case "sqrt": {
      // Exact perfect squares common in SSC/IBPS speed math
      let root = 25;
      if (difficulty === "foundation") {
        root = randInt(rng, 11, 35);
      } else if (difficulty === "exam") {
        root = randInt(rng, 21, 68);
      } else {
        root = randInt(rng, 32, 99);
      }
      prompt = `√${root * root}`;
      answer = root;
      break;
    }
  }

  return {
    id: `${seed}-q${index + 1}`,
    index,
    operation,
    prompt,
    answer,
    difficulty,
    targetSec: OPERATION_META[operation].targetSec,
  };
}

export function generateQuestionSet(options: {
  seed: string;
  count: number;
  operations: readonly Operation[];
  difficulty: Difficulty;
}): MathQuestion[] {
  const ops = options.operations.length > 0 ? options.operations : ALL_OPERATIONS;
  const rng = createRng(options.seed);
  const questions: MathQuestion[] = [];
  let prevPrompt = "";

  for (let i = 0; i < options.count; i++) {
    const op = i < ops.length ? ops[i] ?? pickOne(rng, ops) : pickOne(rng, ops);
    let q = generateSingle(rng, op, options.difficulty, i, options.seed);
    let guard = 0;
    while (q.prompt === prevPrompt && guard < 4) {
      q = generateSingle(rng, op, options.difficulty, i, options.seed);
      guard++;
    }
    prevPrompt = q.prompt;
    questions.push(q);
  }

  return questions;
}

