import type { NativePaleoSpeciesId } from '../../shared/paleo/fieldRecords';
import type { CybertronCharacterId } from '../forge/forgeCharacters';

export interface NativeStructureBinding {
  speciesId: NativePaleoSpeciesId;
  characterId: CybertronCharacterId;
  partName: string;
  label: string;
}

/** Authored comparisons to existing, conserved Iron parts, not biological homologies. */
export const NATIVE_STRUCTURE_BINDINGS: Record<string, NativeStructureBinding> = {
  'edmont-bill': { speciesId: 'edmontosaurus', characterId: 'j_parasaurolophus', partName: 'ParasaurSplitterArm_80', label: '副栉龙 · 喙颌模块' },
  'edmont-feet': { speciesId: 'edmontosaurus', characterId: 'j_parasaurolophus', partName: 'ShinGreaveGuard_Parasaur_560', label: '副栉龙 · 后足承重底面' },
  'edmont-midline': { speciesId: 'edmontosaurus', characterId: 'j_parasaurolophus', partName: 'ParasaurTuningWing_120', label: '副栉龙 · 分节尾架' },
  'struth-head': { speciesId: 'struthiomimus', characterId: 'j_velociraptor', partName: 'RaptorHeadChest_348', label: '迅猛龙 · 上颌壳体' },
  'struth-hands': { speciesId: 'struthiomimus', characterId: 'j_velociraptor', partName: 'RaptorShinobiArm_464', label: '迅猛龙 · 前肢指端' },
  'struth-feathers': { speciesId: 'struthiomimus', characterId: 'j_velociraptor', partName: 'RaptorLeanWaist_240', label: '迅猛龙 · 躯干外壳（表面类比）' },
  'albert-head': { speciesId: 'albertosaurus', characterId: 'grimlock', partName: 'RexUpperSkullCannon_162', label: '钢锁 · 头颅壳体' },
  'albert-hands': { speciesId: 'albertosaurus', characterId: 'grimlock', partName: 'RexTinyForeclaw_36', label: '钢锁 · 短前爪指端' },
  'albert-feet': { speciesId: 'albertosaurus', characterId: 'grimlock', partName: 'RexReverseJointLeg_416', label: '钢锁 · 后足趾端' },
  'albert-skin': { speciesId: 'albertosaurus', characterId: 'grimlock', partName: 'RexTyrantGildedTorso_264', label: '钢锁 · 躯干外壳（表面类比）' },
};

export function resolveNativeStructurePart<T extends { id: number; name: string }>(
  featureId: string, characterId: string, parts: readonly T[],
): (NativeStructureBinding & { partId: number }) | null {
  const binding = NATIVE_STRUCTURE_BINDINGS[featureId];
  if (!binding || binding.characterId !== characterId) return null;
  const matches = parts.filter(part => part.name === binding.partName);
  return matches.length === 1 ? { ...binding, partId: matches[0].id } : null;
}
