export interface Selection {
  selectedOption: string;
  timeSpent: number;
  isMarkedForReview: boolean;
}
interface Answer {
  p_question_id: string;
  p_selected_options: string[] | null;
  p_numerical_answer: number | null;
}
type Reply = { data: unknown; error: unknown };
type Validate = (answers: Answer[]) => Promise<Reply>;

function selection(id: string, selected: string): Answer {
  const numeric = selected.startsWith('NUM:');
  const raw = selected.slice(4).trim();
  if (numeric && (!raw || !Number.isFinite(Number(raw)))) throw Error('Invalid numerical response');
  return {
    p_question_id: id,
    p_selected_options: numeric ? null : selected.split(',').map(s => s.trim()),
    p_numerical_answer: numeric ? Number(raw) : null,
  };
}

function checkedKey(answer: Answer, value: unknown) {
  if (!value || typeof value !== 'object') throw Error('Missing validation');
  const key = value as Record<string, unknown>;
  if (key.error || typeof key.is_correct !== 'boolean') throw Error('Unconfirmed response');
  const correctOption = answer.p_numerical_answer !== null
    ? (typeof key.numerical_answer === 'number' && Number.isFinite(key.numerical_answer) ? String(key.numerical_answer) : '')
    : Array.isArray(key.correct_options) && key.correct_options.length
      ? key.correct_options.join(',')
      : typeof key.correct_option === 'string' ? key.correct_option : '';
  if (!correctOption.trim() || (answer.p_selected_options && !/^[A-D](?:\s*,\s*[A-D])*$/i.test(correctOption.trim()))) {
    throw Error('Invalid answer key');
  }
  return { isCorrect: key.is_correct, correctOption };
}

export async function evaluateTest(
  questions: { id: string; subject?: string | null }[],
  responses: Record<string, Selection>,
  validate: Validate,
  pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)),
) {
  const pending = questions.flatMap(q => responses[q.id]?.selectedOption
    ? [selection(q.id, responses[q.id].selectedOption)] : []);
  const verified = new Map<string, ReturnType<typeof checkedKey>>();
  if (pending.length) {
    for (let attempt = 0; ; attempt++) {
      try {
        const { data, error } = await validate(pending);
        if (error || !Array.isArray(data) || data.length !== pending.length) throw Error('Incomplete evaluation');
        for (const [i, answer] of pending.entries()) {
          if (data[i]?.id !== answer.p_question_id) throw Error('Mismatched answer');
          verified.set(answer.p_question_id, checkedKey(answer, data[i].key));
        }
        break;
      } catch (error) {
        if (attempt >= 2) throw error;
        await pause(500 * (2 ** attempt));
      }
    }
  }
  return questions.map(q => {
    const response = responses[q.id];
    const key = verified.get(q.id);
    if (response?.selectedOption && !key) throw Error('Evaluation pending');
    return {
      questionId: q.id, subject: q.subject ?? null, selectedOption: response?.selectedOption || '',
      correctOption: key?.correctOption ?? '', isCorrect: key?.isCorrect ?? false,
      timeSpent: response?.timeSpent || 0, isMarkedForReview: response?.isMarkedForReview || false,
    };
  });
}

// Older deployments may not yet have the batch migration. Use the same
// server-side validator with bounded concurrency only when the RPC is absent.
export function validationClient(
  batch: Validate, single: (answer: Answer) => Promise<Reply>,
): Validate {
  let legacy = false;
  return async answers => {
    if (!legacy) {
      const reply = await batch(answers);
      if ((reply.error as { code?: string } | null)?.code !== 'PGRST202') return reply;
      legacy = true;
    }
    const data = [];
    for (let i = 0; i < answers.length; i += 6) {
      const group = await Promise.all(answers.slice(i, i + 6).map(async answer => {
        const reply = await single(answer);
        if (reply.error) throw reply.error;
        return { id: answer.p_question_id, key: reply.data };
      }));
      data.push(...group);
    }
    return { data, error: null };
  };
}
