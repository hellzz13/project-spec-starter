import {
  DecisionStates,
  type Decision,
  type DecisionState,
} from "../../domain/decision.ts";
import {
  ProjectNatures,
  ProjectOrganizationKinds,
  type ProjectNature,
  type ProjectNatureKind,
  type ProjectOrganizationKind,
} from "../../domain/project-specification.ts";
import type { DocumentModel } from "../../ports/document-model.ts";
import type { TemplateRenderer } from "../../ports/template-renderer.ts";
import { Languages, type Language } from "../../domain/language.ts";

type DecisionWithoutValueState = Exclude<
  DecisionState,
  typeof DecisionStates.DEFINED
>;

const DecisionLabels = {
  [DecisionStates.PENDING]: "Decisão pendente",
  [DecisionStates.NOT_APPLICABLE]: "Não se aplica",
} satisfies Record<DecisionWithoutValueState, string>;

const EnglishDecisionLabels = {
  [DecisionStates.PENDING]: "Pending decision",
  [DecisionStates.NOT_APPLICABLE]: "Not applicable",
} satisfies Record<DecisionWithoutValueState, string>;

const NatureLabels = {
  [ProjectNatures.FRONTEND]: "Frontend",
  [ProjectNatures.BACKEND]: "Backend",
  [ProjectNatures.FULL_STACK]: "Full-stack",
  [ProjectNatures.LIBRARY]: "Biblioteca",
  [ProjectNatures.CLI]: "CLI",
  [ProjectNatures.WORKER]: "Worker",
  [ProjectNatures.INFRASTRUCTURE]: "Infraestrutura",
  [ProjectNatures.MOBILE]: "Mobile",
} satisfies Record<ProjectNatureKind, string>;

const EnglishNatureLabels = {
  [ProjectNatures.FRONTEND]: "Frontend",
  [ProjectNatures.BACKEND]: "Backend",
  [ProjectNatures.FULL_STACK]: "Full stack",
  [ProjectNatures.LIBRARY]: "Library",
  [ProjectNatures.CLI]: "CLI",
  [ProjectNatures.WORKER]: "Worker",
  [ProjectNatures.INFRASTRUCTURE]: "Infrastructure",
  [ProjectNatures.MOBILE]: "Mobile",
} satisfies Record<ProjectNatureKind, string>;

const OrganizationLabels = {
  [ProjectOrganizationKinds.SINGLE_APP]: "Aplicação única",
  [ProjectOrganizationKinds.MONOREPO]: "Monorepo",
} satisfies Record<ProjectOrganizationKind, string>;

const EnglishOrganizationLabels = {
  [ProjectOrganizationKinds.SINGLE_APP]: "Single application",
  [ProjectOrganizationKinds.MONOREPO]: "Monorepo",
} satisfies Record<ProjectOrganizationKind, string>;

export function renderProjectTemplate(options: {
  readonly model: DocumentModel;
  readonly renderer: TemplateRenderer;
  readonly template: string;
  readonly language?: Language | undefined;
}): string {
  const { model, renderer, template } = options;
  const language = options.language ?? Languages.PORTUGUESE;
  const isEnglish = language === Languages.ENGLISH;
  const hasAgentSupport = model.project.agentSupport;
  const organization = isEnglish
    ? EnglishOrganizationLabels[model.project.organizationKind]
    : OrganizationLabels[model.project.organizationKind];
  const nature = formatNature(model.project.nature, language);
  const enabledLabel = isEnglish ? "Enabled" : "Habilitado";
  const disabledLabel = isEnglish ? "Disabled" : "Desabilitado";
  const agentSupport = hasAgentSupport ? enabledLabel : disabledLabel;
  const nodeRuntimeIsEnabled = model.runtime?.node.enabled === true;
  const nodeVersion = nodeRuntimeIsEnabled ? model.runtime.node.version : "";
  const values = {
    NODE_VERSION: nodeVersion,
    PROJECT_NAME: model.project.name,
    PROJECT_SUMMARY: formatDecision(model.project.summary, language),
    PROJECT_ORGANIZATION: organization,
    PROJECT_NATURE: nature,
    AGENT_SUPPORT: agentSupport,
    PROJECT_STRUCTURE_ROWS: renderProjectStructure({
      agentSupport,
      nature,
      organization,
      language,
    }),
    PROJECT_CAPABILITIES: renderList(
      model.project.capabilities,
      isEnglish
        ? "No capabilities declared initially."
        : "Nenhuma capacidade declarada inicialmente.",
    ),
    PROJECT_UNITS: renderUnits(model.project.units, language),
  } satisfies Record<string, string>;

  return renderer.render({ template, values });
}

function formatDecision(
  decision: Decision<string>,
  language: Language,
): string {
  const isDefinedDecision = decision.state === DecisionStates.DEFINED;

  if (isDefinedDecision) {
    return decision.value;
  }

  const isEnglish = language === Languages.ENGLISH;
  return isEnglish
    ? EnglishDecisionLabels[decision.state]
    : DecisionLabels[decision.state];
}

function formatNature(nature: ProjectNature, language: Language): string {
  const isCustomNature = nature.kind === ProjectNatures.CUSTOM;
  if (isCustomNature) {
    return nature.description;
  }

  const isEnglish = language === Languages.ENGLISH;
  return isEnglish
    ? EnglishNatureLabels[nature.kind]
    : NatureLabels[nature.kind];
}

function renderList(items: readonly string[], emptyMessage: string): string {
  const hasNoItems = items.length === 0;

  return hasNoItems
    ? emptyMessage
    : items.map((item) => `- ${escapeListItem(item)}`).join("\n");
}

function renderProjectStructure(values: {
  readonly agentSupport: string;
  readonly nature: string;
  readonly organization: string;
  readonly language: Language;
}): string {
  const isEnglish = values.language === Languages.ENGLISH;
  const organizationRow = `| ${isEnglish ? "Organization" : "Organização"} | ${escapeTableCell(values.organization)} |`;
  const natureRow = `| ${isEnglish ? "Type" : "Natureza"} | ${escapeTableCell(values.nature)} |`;
  const agentSupportRow = `| ${isEnglish ? "Agent support" : "Suporte a agentes"} | ${escapeTableCell(values.agentSupport)} |`;

  return [organizationRow, natureRow, agentSupportRow].join("\n");
}

function renderUnits(
  units: DocumentModel["project"]["units"],
  language: Language,
): string {
  const hasNoUnits = units.length === 0;

  if (hasNoUnits) {
    return "";
  }
  const isEnglish = language === Languages.ENGLISH;

  const renderUnit = (
    unit: DocumentModel["project"]["units"][number],
  ): string => {
    const hasNoCapabilities = unit.capabilities.length === 0;
    const emptyCapabilities = isEnglish ? "None declared" : "Nenhuma declarada";
    const capabilities = hasNoCapabilities
      ? emptyCapabilities
      : unit.capabilities.join(", ");
    const unitRow = `| ${escapeTableCell(unit.name)} | ${escapeTableCell(formatDecision(unit.path, language))} | ${escapeTableCell(formatNature(unit.nature, language))} | ${escapeTableCell(capabilities)} |`;

    return unitRow;
  };
  const rows = units.map(renderUnit);
  const renderedRows = rows.join("\n");

  return isEnglish
    ? `## Monorepo units

| Unit | Path | Type | Capabilities |
| --- | --- | --- | --- |
${renderedRows}

`
    : `## Unidades do monorepo

| Unidade | Caminho | Natureza | Capacidades |
| --- | --- | --- | --- |
${renderedRows}

`;
}

function escapeListItem(value: string): string {
  return value.replace(/\r?\n/gu, " ");
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/gu, "\\|").replace(/\r?\n/gu, "<br>");
}
