import { confirm } from "@inquirer/prompts";
import { Languages, type Language } from "../../domain/language.ts";

type ConfirmationPrompt = (options: {
  readonly message: string;
  readonly default: boolean;
}) => Promise<boolean>;

export async function confirmGeneration(options: {
  readonly count: number;
  readonly destination: string;
  readonly prompt?: ConfirmationPrompt;
  readonly language?: Language;
}): Promise<boolean> {
  const prompt = options.prompt ?? confirm;
  const isEnglish = options.language === Languages.ENGLISH;

  try {
    return await prompt({
      message: isEnglish
        ? `Create ${options.count} documents in ${options.destination} according to the reviewed plan?`
        : `Criar ${options.count} documentos em ${options.destination} conforme o plano apresentado?`,
      default: false,
    });
  } catch (error) {
    const promptWasCancelled =
      error instanceof Error && error.name === "ExitPromptError";

    if (promptWasCancelled) {
      throw new Error(
        isEnglish
          ? "Generation cancelled. No files were written."
          : "Geração cancelada. Nenhum arquivo foi escrito.",
        {
          cause: error,
        },
      );
    }

    throw error;
  }
}
