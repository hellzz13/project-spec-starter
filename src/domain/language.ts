export const Languages = {
  PORTUGUESE: "pt-BR",
  ENGLISH: "en",
} as const;

export type Language = (typeof Languages)[keyof typeof Languages];

export function isLanguage(value: unknown): value is Language {
  return Object.values(Languages).some((language) => language === value);
}
