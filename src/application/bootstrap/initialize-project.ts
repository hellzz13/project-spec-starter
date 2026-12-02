import {
  PROJECT_SPECIFICATION_SCHEMA_VERSION,
  type ProjectSpecification,
} from "../../domain/project-specification.ts";
import type { ProfileResourceReader } from "../../ports/profile-resource-reader.ts";
import type { QuestionPrompter } from "../../ports/question-prompter.ts";
import type { TemplateRenderer } from "../../ports/template-renderer.ts";
import { parseAnswers } from "../answers/parse-answers.ts";
import type { RenderedDocument } from "../documents/render-profile-documents.ts";
import { createDocumentModel } from "../documents/create-document-model.ts";
import { renderProfileDocuments } from "../documents/render-profile-documents.ts";
import { runInterview } from "../interview/run-interview.ts";
import { loadProfile, type LoadedProfile } from "../profiles/load-profile.ts";
import { Languages, type Language } from "../../domain/language.ts";

export interface InitializeProjectOptions {
  readonly manifestPath: string;
  readonly reader: ProfileResourceReader;
  readonly prompter: QuestionPrompter;
  readonly renderer: TemplateRenderer;
  readonly language?: Language;
}

export interface InitializedProject {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly specification: ProjectSpecification;
  readonly documents: readonly RenderedDocument[];
}

export async function initializeProject(
  options: InitializeProjectOptions,
): Promise<InitializedProject> {
  const { manifestPath, reader, prompter, renderer } = options;
  const loadedProfile = await loadProfile({ manifestPath, reader });
  assertProfileLanguage(loadedProfile, options.language);
  const answers = await runInterview({
    questionModules: loadedProfile.questionModules,
    defaults: loadedProfile.profile.defaults,
    schemaVersion: PROJECT_SPECIFICATION_SCHEMA_VERSION,
    prompter,
  });
  return renderInitializedProject({ answers, loadedProfile, renderer });
}

export async function initializeProjectFromAnswers(options: {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly manifestPath: string;
  readonly reader: ProfileResourceReader;
  readonly renderer: TemplateRenderer;
  readonly language?: Language;
}): Promise<InitializedProject> {
  const { answers, manifestPath, reader, renderer } = options;
  const loadedProfile = await loadProfile({ manifestPath, reader });
  assertProfileLanguage(loadedProfile, options.language);

  return renderInitializedProject({ answers, loadedProfile, renderer });
}

function assertProfileLanguage(
  loadedProfile: LoadedProfile,
  requestedLanguage: Language | undefined,
): void {
  const languageWasRequested = requestedLanguage !== undefined;
  const profileLanguage =
    loadedProfile.profile.language ?? Languages.PORTUGUESE;
  const languageDoesNotMatch =
    languageWasRequested && requestedLanguage !== profileLanguage;

  if (languageDoesNotMatch) {
    throw new Error(
      `The selected profile uses ${profileLanguage}; the requested language is ${requestedLanguage}.`,
    );
  }
}

function renderInitializedProject(options: {
  readonly answers: Readonly<Record<string, unknown>>;
  readonly loadedProfile: LoadedProfile;
  readonly renderer: TemplateRenderer;
}): InitializedProject {
  const { answers, loadedProfile, renderer } = options;
  const specification = parseAnswers(answers);
  const model = createDocumentModel(specification);
  const documents = renderProfileDocuments({
    conditionSource: answers,
    loadedProfile,
    model,
    renderer,
  });

  return { answers, specification, documents };
}
