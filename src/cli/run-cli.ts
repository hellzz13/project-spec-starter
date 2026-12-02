import {
  GenerationTargetStatuses,
  type GenerationPlan,
} from "../domain/generation-plan.ts";
import {
  ProjectNatures,
  type ProjectSpecification,
} from "../domain/project-specification.ts";
import { formatHelp } from "./help.ts";
import { Languages, isLanguage, type Language } from "../domain/language.ts";
import {
  GenerationWriteError,
  GenerationWriteErrorCodes,
  type GenerationWriteErrorCode,
} from "../ports/generation-writer.ts";

export interface CliOutput {
  error(message: string): void;
  log(message: string): void;
}

export interface RunCliOptions {
  confirmGeneration?: (
    plan: GenerationPlan,
    language: Language,
  ) => Promise<boolean>;
  writeGeneration?: (plan: GenerationPlan) => Promise<void>;
  initialize?: (options: {
    readonly answersPath: string | undefined;
    readonly profilePath: string | undefined;
    readonly overridesPath: string | undefined;
    readonly language: Language;
  }) => Promise<{
    readonly plan: GenerationPlan;
    readonly specification: ProjectSpecification;
  }>;
  output: CliOutput;
  version: string;
}

export async function runCli(
  arguments_: readonly string[],
  {
    initialize,
    confirmGeneration,
    writeGeneration,
    output,
    version,
  }: RunCliOptions,
): Promise<number> {
  const [command] = arguments_;
  const isHelpRequested =
    command === undefined || command === "--help" || command === "-h";

  if (isHelpRequested) {
    output.log(formatHelp());
    return 0;
  }

  const isInitRequested = command === "init";

  if (isInitRequested) {
    const requestedOptions = arguments_.slice(1);
    const parsedOptions = parseInitOptions(requestedOptions);
    const optionsAreInvalid = !parsedOptions.ok;

    if (optionsAreInvalid) {
      output.error(parsedOptions.message);
      return 1;
    }

    const { answersPath, profilePath, overridesPath, dryRun, yes, language } =
      parsedOptions;
    const isEnglish = language === Languages.ENGLISH;

    const initializeIsMissing = initialize === undefined;

    if (initializeIsMissing) {
      output.error("The init command is not available in this build.");
      return 1;
    }

    let result: Awaited<ReturnType<NonNullable<typeof initialize>>>;

    try {
      result = await initialize({
        answersPath,
        profilePath,
        overridesPath,
        language,
      });
    } catch (error) {
      output.error(
        `${isEnglish ? "Could not initialize the project" : "Não foi possível iniciar o projeto"}: ${getErrorMessage(error, language)}`,
      );
      return 1;
    }
    printSpecificationReview({
      output,
      specification: result.specification,
      language,
    });
    output.log(
      isEnglish
        ? "\nGeneration plan (no files have been written):"
        : "\nPlano de geração (nenhum arquivo foi escrito):",
    );

    for (const item of result.plan.items) {
      const targetIsConflicting =
        item.status === GenerationTargetStatuses.CONFLICT;
      const statusLabel = targetIsConflicting
        ? ConflictLabels[language]
        : NewLabels[language];
      output.log(`  [${statusLabel}] ${item.output}`);
    }

    const { available, conflict, total } = result.plan.summary;
    output.log(
      isEnglish
        ? `\n${total} documents: ${available} new, ${conflict} conflicts.`
        : `\n${total} documentos: ${available} novos, ${conflict} conflitos.`,
    );
    if (dryRun) {
      return 0;
    }

    const hasConflictingTargets = result.plan.items.some(isConflictingTarget);

    if (hasConflictingTargets) {
      output.error(
        isEnglish
          ? "Generation blocked by conflicts. Preserve existing files and choose an empty directory."
          : "Geração bloqueada por conflitos. Preserve os arquivos existentes e escolha um diretório livre.",
      );
      return 1;
    }

    const confirmationIsRequired = !yes;
    const writerIsUnavailable = writeGeneration === undefined;
    const confirmationIsUnavailable =
      confirmationIsRequired && confirmGeneration === undefined;

    if (writerIsUnavailable || confirmationIsUnavailable) {
      output.error(
        isEnglish
          ? "Writing is unavailable in this build. Use --dry-run."
          : "A escrita não está disponível neste build. Use --dry-run.",
      );
      return 1;
    }

    try {
      const generationIsApproved = confirmationIsRequired
        ? ((await confirmGeneration?.(result.plan, language)) ?? false)
        : true;

      if (!generationIsApproved) {
        output.log(
          isEnglish
            ? "Generation cancelled. No files were written."
            : "Geração cancelada. Nenhum arquivo foi escrito.",
        );
        return 0;
      }

      await writeGeneration(result.plan);
      output.log(
        isEnglish
          ? `Generation complete: ${total} documents created.`
          : `Geração concluída: ${total} documentos criados.`,
      );
      return 0;
    } catch (error) {
      output.error(
        `${isEnglish ? "Could not generate the documents" : "Não foi possível gerar os documentos"}: ${getErrorMessage(error, language)}`,
      );
      return 1;
    }
  }

  const isVersionRequested = command === "--version" || command === "-v";

  if (isVersionRequested) {
    output.log(version);
    return 0;
  }

  output.error(`Unknown command: ${command}`);
  output.error(
    "Run project-spec-starter --help to see the available commands.",
  );
  return 1;
}

function isConflictingTarget(item: GenerationPlan["items"][number]): boolean {
  return item.status === GenerationTargetStatuses.CONFLICT;
}

const ConflictLabels = {
  [Languages.PORTUGUESE]: "conflito",
  [Languages.ENGLISH]: "conflict",
} satisfies Record<Language, string>;

const NewLabels = {
  [Languages.PORTUGUESE]: "novo",
  [Languages.ENGLISH]: "new",
} satisfies Record<Language, string>;

type ParsedInitOptions =
  | {
      readonly ok: true;
      readonly answersPath: string | undefined;
      readonly profilePath: string | undefined;
      readonly overridesPath: string | undefined;
      readonly dryRun: boolean;
      readonly yes: boolean;
      readonly language: Language;
    }
  | { readonly ok: false; readonly message: string };

function parseInitOptions(arguments_: readonly string[]): ParsedInitOptions {
  const requestedLanguageIndex = arguments_.indexOf("--language");
  const requestedLanguage =
    requestedLanguageIndex >= 0
      ? arguments_[requestedLanguageIndex + 1]
      : undefined;
  const languageForErrors = isLanguage(requestedLanguage)
    ? requestedLanguage
    : Languages.PORTUGUESE;
  const errorsAreEnglish = languageForErrors === Languages.ENGLISH;
  let answersPath: string | undefined;
  let profilePath: string | undefined;
  let overridesPath: string | undefined;
  let dryRun = false;
  let yes = false;
  let language: Language = Languages.PORTUGUESE;
  let languageWasProvided = false;
  let index = 0;

  let hasMoreOptions = index < arguments_.length;

  while (hasMoreOptions) {
    const option = arguments_[index];
    const isDryRunOption = option === "--dry-run";
    const isYesOption = option === "--yes";
    const isAnswersOption = option === "--answers";
    const isProfileOption = option === "--profile";
    const isOverridesOption = option === "--overrides";
    const isLanguageOption = option === "--language";

    if (isLanguageOption) {
      const requestedLanguage = arguments_[index + 1];
      const languageIsInvalid = !isLanguage(requestedLanguage);
      if (languageWasProvided || languageIsInvalid) {
        return {
          ok: false,
          message: 'Use --language once with "pt-BR" or "en".',
        };
      }
      language = requestedLanguage;
      languageWasProvided = true;
      index += 2;
      hasMoreOptions = index < arguments_.length;
      continue;
    }

    if (isDryRunOption) {
      dryRun = true;
      index += 1;
      hasMoreOptions = index < arguments_.length;
      continue;
    }

    if (isYesOption) {
      yes = true;
      index += 1;
      hasMoreOptions = index < arguments_.length;
      continue;
    }

    if (isAnswersOption) {
      const answerOptionWasRepeated = answersPath !== undefined;
      const nextArgument = arguments_[index + 1];
      const pathIsMissing =
        nextArgument === undefined || nextArgument.startsWith("--");

      if (answerOptionWasRepeated || pathIsMissing) {
        return {
          ok: false,
          message: errorsAreEnglish
            ? "Provide one file after --answers."
            : "Informe um único arquivo após --answers.",
        };
      }

      answersPath = nextArgument;
      index += 2;
      hasMoreOptions = index < arguments_.length;
      continue;
    }

    const isPathOption = isProfileOption || isOverridesOption;

    if (isPathOption) {
      const nextArgument = arguments_[index + 1];
      const pathIsMissing =
        nextArgument === undefined || nextArgument.startsWith("--");
      const optionWasRepeated = isProfileOption
        ? profilePath !== undefined
        : overridesPath !== undefined;

      if (pathIsMissing || optionWasRepeated) {
        return {
          ok: false,
          message: errorsAreEnglish
            ? `Provide one path after ${option}.`
            : `Informe um único caminho após ${option}.`,
        };
      }

      if (isProfileOption) {
        profilePath = nextArgument;
      } else {
        overridesPath = nextArgument;
      }
      index += 2;
      hasMoreOptions = index < arguments_.length;
      continue;
    }

    return { ok: false, message: `Unknown option for init: ${option}` };
  }

  const hasAnswersPath = answersPath !== undefined;
  const nonInteractiveModeIsMissing = hasAnswersPath && !dryRun && !yes;
  const yesHasNoAnswers = yes && !hasAnswersPath;
  const modesConflict = dryRun && yes;

  if (nonInteractiveModeIsMissing) {
    return {
      ok: false,
      message: errorsAreEnglish
        ? "Use --dry-run to review or --yes to generate without interaction."
        : "Use --dry-run para revisar ou --yes para gerar sem interação.",
    };
  }

  if (yesHasNoAnswers || modesConflict) {
    return {
      ok: false,
      message: errorsAreEnglish
        ? "--yes requires --answers and cannot be combined with --dry-run."
        : "--yes exige --answers e não combina com --dry-run.",
    };
  }

  return {
    ok: true,
    answersPath,
    profilePath,
    overridesPath,
    dryRun,
    yes,
    language,
  };
}

function printSpecificationReview(options: {
  readonly output: CliOutput;
  readonly specification: ProjectSpecification;
  readonly language: Language;
}): void {
  const { output, specification, language } = options;
  const isEnglish = language === Languages.ENGLISH;
  const natureIsCustom = specification.nature.kind === ProjectNatures.CUSTOM;
  const nature = natureIsCustom
    ? specification.nature.description
    : specification.nature.kind;
  const capabilities = specification.capabilities.join(", ");
  const hasNoCapabilities = capabilities.length === 0;
  const emptyCapabilities = isEnglish ? "none" : "nenhuma";
  const capabilityReview = hasNoCapabilities ? emptyCapabilities : capabilities;
  const agentSupportIsEnabled = specification.agentSupport;
  const enabledLabel = isEnglish ? "yes" : "sim";
  const disabledLabel = isEnglish ? "no" : "não";
  const agentSupport = agentSupportIsEnabled ? enabledLabel : disabledLabel;

  output.log(
    isEnglish
      ? "\nReview the main answers:"
      : "\nRevise as respostas principais:",
  );
  output.log(`  ${isEnglish ? "Project" : "Projeto"}: ${specification.name}`);
  output.log(
    `  ${isEnglish ? "Organization" : "Organização"}: ${specification.organization.kind}`,
  );
  output.log(`  ${isEnglish ? "Type" : "Natureza"}: ${nature}`);
  output.log(
    `  ${isEnglish ? "Capabilities" : "Capacidades"}: ${capabilityReview}`,
  );
  output.log(
    `  ${isEnglish ? "Agent support" : "Suporte a agentes"}: ${agentSupport}`,
  );
}

function getErrorMessage(error: unknown, language: Language): string {
  const isGenerationWriteError = error instanceof GenerationWriteError;
  const isEnglish = language === Languages.ENGLISH;

  if (isGenerationWriteError) {
    const messages: Record<GenerationWriteErrorCode, string> = {
      [GenerationWriteErrorCodes.FILE_CONFLICT]:
        "Conflito de arquivos. Nenhum arquivo existente foi sobrescrito.",
      [GenerationWriteErrorCodes.WRITE_FAILED]:
        "Falha de escrita. Os arquivos criados foram removidos.",
      [GenerationWriteErrorCodes.ROLLBACK_INCOMPLETE]:
        "Recuperação incompleta. Revise manualmente os caminhos indicados antes de tentar novamente.",
    };
    const englishMessages: Record<GenerationWriteErrorCode, string> = {
      [GenerationWriteErrorCodes.FILE_CONFLICT]:
        "File conflict. Existing files were preserved.",
      [GenerationWriteErrorCodes.WRITE_FAILED]:
        "Write failed. Created files were removed.",
      [GenerationWriteErrorCodes.ROLLBACK_INCOMPLETE]:
        "Incomplete recovery. Review the listed paths before retrying.",
    };
    return isEnglish
      ? `${englishMessages[error.code]} Paths: ${error.paths.join(", ")}`
      : `${messages[error.code]} Caminhos: ${error.paths.join(", ")}`;
  }

  const errorHasMessage = error instanceof Error;

  const unknownError = isEnglish ? "unexpected error." : "erro inesperado.";
  return errorHasMessage ? error.message : unknownError;
}
