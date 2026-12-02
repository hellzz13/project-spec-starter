import { checkbox, confirm, input, number, select } from "@inquirer/prompts";
import {
  QuestionTypes,
  type AllowedQuestionDecisionState,
  type Question,
  type QuestionOption,
  type QuestionType,
} from "../../domain/question-module.ts";
import {
  InterviewAnswerKinds,
  type InterviewAnswer,
  type QuestionPrompter,
} from "../../ports/question-prompter.ts";
import { Languages, type Language } from "../../domain/language.ts";

export const PromptAdapterErrorCodes = {
  INTERVIEW_CANCELLED: "INTERVIEW_CANCELLED",
  INVALID_QUESTION_RESPONSE: "INVALID_QUESTION_RESPONSE",
  INVALID_QUESTION_TYPE: "INVALID_QUESTION_TYPE",
} as const;

export type PromptAdapterErrorCode =
  (typeof PromptAdapterErrorCodes)[keyof typeof PromptAdapterErrorCodes];

export class PromptAdapterError extends Error {
  readonly code: PromptAdapterErrorCode;
  readonly questionId: string;

  constructor(options: {
    readonly code: PromptAdapterErrorCode;
    readonly questionId: string;
    readonly message: string;
  }) {
    super(options.message);
    this.name = "PromptAdapterError";
    this.code = options.code;
    this.questionId = options.questionId;
  }
}

export interface InquirerInputConfig {
  readonly default?: string;
  readonly message: string;
  readonly required?: boolean;
  readonly validate?: (value: string) => boolean | string;
}

export interface InquirerSelectChoice {
  readonly name: string;
  readonly value: string;
}

export interface InquirerSelectConfig {
  readonly message: string;
  readonly choices: readonly InquirerSelectChoice[];
}

export interface InquirerCheckboxConfig {
  readonly message: string;
  readonly choices: readonly InquirerSelectChoice[];
  readonly required?: boolean;
}

export interface InquirerConfirmConfig {
  readonly message: string;
}

export interface InquirerNumberConfig {
  readonly message: string;
  readonly min: number;
  readonly required: boolean;
  readonly validate: (value: number | undefined) => boolean | string;
}

export interface InquirerPromptFunctions {
  readonly input: (config: InquirerInputConfig) => Promise<string>;
  readonly select: (config: InquirerSelectConfig) => Promise<string>;
  readonly checkbox: (
    config: InquirerCheckboxConfig,
  ) => Promise<readonly string[]>;
  readonly confirm: (config: InquirerConfirmConfig) => Promise<boolean>;
  readonly number: (
    config: InquirerNumberConfig,
  ) => Promise<number | undefined>;
}

const DefaultInquirerPrompts: InquirerPromptFunctions = {
  input,
  select,
  checkbox,
  confirm,
  number,
};

const PromptChoiceValues = {
  ANSWER_NOW: "__project_spec_answer_now__",
  OTHER: "__project_spec_other__",
} as const;

const DecisionLabels: Record<AllowedQuestionDecisionState, string> = {
  pending: "Deixar para decidir depois",
  "not-applicable": "Não se aplica",
};

const EnglishDecisionLabels: Record<AllowedQuestionDecisionState, string> = {
  pending: "Decide later",
  "not-applicable": "Not applicable",
};

interface PromptLabels {
  readonly answerNow: string;
  readonly responseSuffix: string;
  readonly requiredAnswer: string;
  readonly other: string;
  readonly customValues: string;
  readonly requiredCustomValue: string;
  readonly countSuffix: string;
  readonly invalidDecision: (id: string) => string;
  readonly invalidType: (id: string) => string;
  readonly minimumCount: (count: number) => string;
  readonly decisionLabels: Record<AllowedQuestionDecisionState, string>;
}

const PromptLabelsByLanguage: Record<Language, PromptLabels> = {
  [Languages.PORTUGUESE]: {
    answerNow: "Responder agora",
    responseSuffix: "como deseja responder?",
    requiredAnswer: "Informe uma resposta antes de continuar.",
    other: "Outro",
    customValues: "Informe os outros valores separados por vírgula.",
    requiredCustomValue: "Informe ao menos um valor personalizado.",
    countSuffix: "quantos itens deseja cadastrar?",
    invalidDecision: (id) =>
      `A pergunta "${id}" recebeu uma decisão não permitida.`,
    invalidType: (id) =>
      `A pergunta "${id}" tem um tipo incompatível com seu adaptador.`,
    minimumCount: (count) =>
      `Informe um número inteiro igual ou maior que ${count}.`,
    decisionLabels: DecisionLabels,
  },
  [Languages.ENGLISH]: {
    answerNow: "Answer now",
    responseSuffix: "how would you like to answer?",
    requiredAnswer: "Enter an answer before continuing.",
    other: "Other",
    customValues: "Enter other values separated by commas.",
    requiredCustomValue: "Enter at least one custom value.",
    countSuffix: "how many items would you like to add?",
    invalidDecision: (id) => `Question "${id}" received a disallowed decision.`,
    invalidType: (id) =>
      `Question "${id}" has an unsupported type for this adapter.`,
    minimumCount: (count) =>
      `Enter an integer greater than or equal to ${count}.`,
    decisionLabels: EnglishDecisionLabels,
  },
};

type HandlerOptions = {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly question: Question;
  readonly prompts: InquirerPromptFunctions;
  readonly labels: PromptLabels;
};

type QuestionHandler = (options: HandlerOptions) => Promise<InterviewAnswer>;

const QuestionHandlers = {
  [QuestionTypes.TEXT]: askTextQuestion,
  [QuestionTypes.SELECT]: askSelectQuestion,
  [QuestionTypes.MULTI_SELECT]: askMultiSelectQuestion,
  [QuestionTypes.BOOLEAN]: askBooleanQuestion,
  [QuestionTypes.REPEATABLE_GROUP]: askRepeatableGroupQuestion,
} satisfies Record<QuestionType, QuestionHandler>;

export class InquirerQuestionPrompter implements QuestionPrompter {
  private readonly prompts: InquirerPromptFunctions;
  private readonly language: Language;

  constructor(
    prompts: InquirerPromptFunctions = DefaultInquirerPrompts,
    language: Language = Languages.PORTUGUESE,
  ) {
    this.prompts = prompts;
    this.language = language;
  }

  async askQuestion(options: {
    readonly question: Question;
    readonly answers: Readonly<Record<string, unknown>>;
  }): Promise<InterviewAnswer> {
    const questionHandler = QuestionHandlers[options.question.type];

    try {
      return await questionHandler({
        answers: options.answers,
        question: options.question,
        prompts: this.prompts,
        labels: PromptLabelsByLanguage[this.language],
      });
    } catch (error) {
      const isPromptCancellation =
        error instanceof Error && error.name === "ExitPromptError";

      if (!isPromptCancellation) {
        throw error;
      }

      throw new PromptAdapterError({
        code: PromptAdapterErrorCodes.INTERVIEW_CANCELLED,
        questionId: options.question.id,
        message:
          this.language === Languages.ENGLISH
            ? `Interview cancelled at question "${options.question.id}".`
            : `Entrevista cancelada na pergunta "${options.question.id}".`,
      });
    }
  }
}

function askTextQuestion(options: HandlerOptions): Promise<InterviewAnswer> {
  const questionIsNotText = options.question.type !== QuestionTypes.TEXT;

  if (questionIsNotText) {
    throw createInvalidQuestionTypeError(options.question, options.labels);
  }

  const question = options.question;
  const questionDoesNotAllowDecisions =
    question.allowedDecisionStates === undefined;

  if (questionDoesNotAllowDecisions) {
    return askTextAnswer({
      answers: options.answers,
      question,
      prompts: options.prompts,
      labels: options.labels,
    });
  }

  return askTextOrDecision({
    answers: options.answers,
    question,
    prompts: options.prompts,
    labels: options.labels,
  });
}

async function askTextOrDecision(options: {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly question: Extract<
    Question,
    { readonly type: typeof QuestionTypes.TEXT }
  >;
  readonly prompts: InquirerPromptFunctions;
  readonly labels: PromptLabels;
}): Promise<InterviewAnswer> {
  const { question, prompts, labels } = options;
  const allowedDecisionStates = question.allowedDecisionStates ?? [];
  const decisionChoices = allowedDecisionStates.map((state) => ({
    name: labels.decisionLabels[state],
    value: state,
  }));
  const selectedResponse = await prompts.select({
    message: `${question.prompt} — ${labels.responseSuffix}`,
    choices: [
      { name: labels.answerNow, value: PromptChoiceValues.ANSWER_NOW },
      ...decisionChoices,
    ],
  });
  const userChoseToAnswerNow =
    selectedResponse === PromptChoiceValues.ANSWER_NOW;

  if (userChoseToAnswerNow) {
    return askTextAnswer({
      answers: options.answers,
      question,
      prompts,
      labels,
    });
  }

  const selectedDecisionState = allowedDecisionStates.find(
    (state) => state === selectedResponse,
  );
  const selectedDecisionStateIsNotAllowed = selectedDecisionState === undefined;

  if (selectedDecisionStateIsNotAllowed) {
    throw new PromptAdapterError({
      code: PromptAdapterErrorCodes.INVALID_QUESTION_RESPONSE,
      questionId: question.id,
      message: labels.invalidDecision(question.id),
    });
  }

  return {
    kind: InterviewAnswerKinds.DECISION,
    state: selectedDecisionState,
  };
}

async function askTextAnswer(options: {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly question: Extract<
    Question,
    { readonly type: typeof QuestionTypes.TEXT }
  >;
  readonly prompts: InquirerPromptFunctions;
  readonly labels: PromptLabels;
}): Promise<InterviewAnswer> {
  const { question, prompts } = options;
  const currentValue = readTargetValue(options.answers, question.target);
  const currentValueIsString = typeof currentValue === "string";
  const defaultValue = currentValueIsString ? currentValue : undefined;
  const defaultConfig =
    defaultValue === undefined ? {} : { default: defaultValue };
  const answer = await prompts.input({
    ...defaultConfig,
    message: question.prompt,
    required: question.required,
    validate: (value) => {
      const answerIsNonEmpty = value.trim().length > 0;
      const answerIsValid = !question.required || answerIsNonEmpty;

      return answerIsValid || options.labels.requiredAnswer;
    },
  });

  return { kind: InterviewAnswerKinds.ANSWER, value: answer };
}

function readTargetValue(
  source: Readonly<Record<string, unknown>>,
  target: string,
): unknown {
  const targetSegments = target.split(".");
  let currentValue: unknown = source;

  for (const targetSegment of targetSegments) {
    if (!isRecord(currentValue)) {
      return undefined;
    }

    currentValue = currentValue[targetSegment];
  }

  return currentValue;
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  const valueIsObject = typeof value === "object" && value !== null;
  const valueIsNotArray = !Array.isArray(value);

  return valueIsObject && valueIsNotArray;
}

async function askSelectQuestion(
  options: HandlerOptions,
): Promise<InterviewAnswer> {
  const questionIsNotSelect = options.question.type !== QuestionTypes.SELECT;

  if (questionIsNotSelect) {
    throw createInvalidQuestionTypeError(options.question, options.labels);
  }

  const question = options.question;
  const selectedValue = await options.prompts.select({
    message: question.prompt,
    choices: question.options.map(toPromptChoice),
  });

  return { kind: InterviewAnswerKinds.ANSWER, value: selectedValue };
}

async function askMultiSelectQuestion(
  options: HandlerOptions,
): Promise<InterviewAnswer> {
  const questionIsNotMultiSelect =
    options.question.type !== QuestionTypes.MULTI_SELECT;

  if (questionIsNotMultiSelect) {
    throw createInvalidQuestionTypeError(options.question, options.labels);
  }

  const question = options.question;
  const customValuesAreAllowed = question.allowCustomValues;
  const customValue = customValuesAreAllowed
    ? createCustomValueSentinel(question.options)
    : undefined;
  const choices = question.options.map(toPromptChoice);
  const customValueExists = customValue !== undefined;
  const choicesWithCustomValue = customValueExists
    ? [...choices, { name: options.labels.other, value: customValue }]
    : choices;
  const selectedValues = await options.prompts.checkbox({
    message: question.prompt,
    choices: choicesWithCustomValue,
    required: question.required,
  });
  const customValueWasSelected =
    customValueExists && selectedValues.includes(customValue);
  const declaredValues = customValueWasSelected
    ? selectedValues.filter((value) => value !== customValue)
    : [...selectedValues];

  const customValueWasNotSelected = !customValueWasSelected;

  if (customValueWasNotSelected) {
    return {
      kind: InterviewAnswerKinds.ANSWER,
      value: uniqueValues(declaredValues),
    };
  }

  const customValuesAreRequired =
    question.required && declaredValues.length === 0;
  const customInput = await options.prompts.input({
    message: options.labels.customValues,
    required: customValuesAreRequired,
    validate: (value) => {
      const customValues = parseCustomValues(value);
      const hasRequiredCustomValue =
        !customValuesAreRequired || customValues.length > 0;

      return hasRequiredCustomValue || options.labels.requiredCustomValue;
    },
  });
  const customValues = parseCustomValues(customInput);

  return {
    kind: InterviewAnswerKinds.ANSWER,
    value: uniqueValues([...declaredValues, ...customValues]),
  };
}

async function askBooleanQuestion(
  options: HandlerOptions,
): Promise<InterviewAnswer> {
  const questionIsNotBoolean = options.question.type !== QuestionTypes.BOOLEAN;

  if (questionIsNotBoolean) {
    throw createInvalidQuestionTypeError(options.question, options.labels);
  }

  const question = options.question;
  const answer = await options.prompts.confirm({ message: question.prompt });

  return { kind: InterviewAnswerKinds.ANSWER, value: answer };
}

async function askRepeatableGroupQuestion(
  options: HandlerOptions,
): Promise<InterviewAnswer> {
  const questionIsNotRepeatableGroup =
    options.question.type !== QuestionTypes.REPEATABLE_GROUP;

  if (questionIsNotRepeatableGroup) {
    throw createInvalidQuestionTypeError(options.question, options.labels);
  }

  const question = options.question;
  const requiredGroupNeedsAtLeastOneItem = question.required;
  const minimumCount = requiredGroupNeedsAtLeastOneItem ? 1 : 0;
  const count = await options.prompts.number({
    message: `${question.prompt} — ${options.labels.countSuffix}`,
    min: minimumCount,
    required: question.required,
    validate: (value) => {
      const countIsDefined = value !== undefined;
      const countIsInteger = !countIsDefined || Number.isInteger(value);
      const countMeetsMinimum = !countIsDefined || value >= minimumCount;
      const countIsValid = countIsInteger && countMeetsMinimum;

      return countIsValid || options.labels.minimumCount(minimumCount);
    },
  });
  const resolvedCount = count ?? 0;
  const groupItems = Array.from({ length: resolvedCount }, () => ({}));

  return { kind: InterviewAnswerKinds.GROUP, items: groupItems };
}

function toPromptChoice(option: QuestionOption): InquirerSelectChoice {
  return { name: option.label, value: option.value };
}

function createCustomValueSentinel(options: readonly QuestionOption[]): string {
  const declaredValues = new Set(options.map(({ value }) => value));
  let candidate: string = PromptChoiceValues.OTHER;
  let candidateCollides = declaredValues.has(candidate);

  while (candidateCollides) {
    candidate = `${candidate}_`;
    candidateCollides = declaredValues.has(candidate);
  }

  return candidate;
}

function parseCustomValues(value: string): string[] {
  return value
    .split(",")
    .map((customValue) => customValue.trim())
    .filter((customValue) => customValue.length > 0);
}

function uniqueValues(values: readonly string[]): string[] {
  return [...new Set(values)];
}

function createInvalidQuestionTypeError(
  question: Question,
  labels: PromptLabels,
): PromptAdapterError {
  return new PromptAdapterError({
    code: PromptAdapterErrorCodes.INVALID_QUESTION_TYPE,
    questionId: question.id,
    message: labels.invalidType(question.id),
  });
}
