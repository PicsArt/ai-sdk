// ── Model references as other apps wrote them ────────────────────────
// Posts, feeds and old links name a model in many spellings (`seedance_2_0`,
// `wan2.7`, a vendor's preview id). This is the one place that maps them to the
// catalog. Lookups that start or price a generation stay exact on purpose.

import type { InputType, ModelDefinition } from './types.ts';
import { activeModels } from './active-catalog.ts';
import { findModel } from './model-registry.ts';

/** Spellings that differ from the catalog by more than separators. Keys are normalized. */
const ALIASES: Record<string, string> = {
  ray2: 'luma-ray-2',
  rayflash2: 'luma-ray-flash-2',
  veo31generatepreview: 'veo-3.1',
  veo31generate001: 'veo-3.1',
  veo31fastgeneratepreview: 'veo-3.1-fast',
  veo31fastgenerate001: 'veo-3.1-fast',
  h3max: 'minimax-h3-max',
  h3maxturbo: 'minimax-h3-max-turbo',
  wan30: 'wan-3.0-video',
};

/** One name for several models that differ by input. Keys are normalized. */
const FAMILIES: Record<string, string[]> = {
  wan27: ['wan-2.7-t2v', 'wan-2.7-i2v', 'wan-2.7-r2v', 'wan-2.7-video-edit'],
  v6: ['pixverse-v6', 'pixverse-v6-image'],
};

const normalize = (ref: string): string => ref.toLowerCase().replace(/[-_.\s]/g, '');

/**
 * Find the catalog model a stored reference means, or undefined.
 * `inputType` picks between models that share one name (`wan2.7` for `i2v`).
 */
export function resolveModelRef(ref: string, inputType?: InputType): ModelDefinition | undefined {
  const target = normalize(ref);
  if (!target) return undefined;

  const models = activeModels();
  const byId = (id: string) => models.find((model) => model.id === id);
  const pick = (found: ModelDefinition[]) =>
    found.find((model) => model.inputType === inputType)
    ?? found.find((model) => model.inputType === 't2v')
    ?? found[0];

  const exact = byId(ref.trim());
  if (exact) return exact;

  const alias = Object.hasOwn(ALIASES, target) ? byId(ALIASES[target]) : undefined;
  if (alias) return alias;

  const family = Object.hasOwn(FAMILIES, target) ? FAMILIES[target] : [];
  return models.find((model) => normalize(model.id) === target)
    ?? pick(models.filter((model) => model.modelId && normalize(model.modelId) === target))
    ?? pick(models.filter((model) => family.includes(model.id)))
    ?? findModel(ref);
}
