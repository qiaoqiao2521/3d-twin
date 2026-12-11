import { getCharacterBlueprints, type FullForgePartBlueprint } from '../forge/forgeAssembly514';
import { FORGE_CHARACTER_ROSTER, type CybertronCharacterId } from '../forge/forgeCharacters';
import {
  findInspectionNode, validateInspectionSnapshot,
  type InspectionNode, type SceneInspectionSnapshot,
} from '../../../../src/shared/inspection/sceneInspection';

export const IRON_PROVENANCE = Object.freeze({
  kind: 'virtual' as const, geometry: 'procedural' as const, physicalTwin: false as const,
});

export const ironPartId = (characterId: string, sourceId: number) => `iron:${characterId}:part:${sourceId}`;

/** IDs identify source blueprint parts within a revision, never GPU instance order or a CAD BOM. */
export function buildIronInspection(
  characterId: CybertronCharacterId,
  revision: string | null,
  blueprints: readonly FullForgePartBlueprint[] = getCharacterBlueprints(characterId),
): SceneInspectionSnapshot {
  const character = FORGE_CHARACTER_ROSTER.find(item => item.id === characterId);
  if (!character) throw new Error('Unknown iron character');
  const objectId = `iron:${characterId}`;
  const nodes: InspectionNode[] = [{
    id: objectId, parentId: null, name: `${character.name} · 程序形体`, kind: 'assembly',
  }];
  const groups = [...new Set(blueprints.map(part => part.group))];
  for (const group of groups) nodes.push({
    id: `${objectId}:group:${group}`, parentId: objectId,
    name: `${group} · 蓝图分组`, kind: 'assembly',
  });
  for (const part of blueprints) nodes.push({
    id: ironPartId(characterId, part.id), parentId: `${objectId}:group:${part.group}`,
    name: part.name, kind: 'part',
  });
  const snapshot: SceneInspectionSnapshot = {
    schemaVersion: 1, objectId,
    source: {
      project: 'iron', revision, geometry: 'procedural', reality: 'virtual', lengthUnit: 'unknown',
      state: 'procedural-animation', physicalEvidence: 'none',
    }, nodes,
  };
  const check = validateInspectionSnapshot(snapshot);
  if (!check.valid) throw new Error(`Invalid iron structure: ${check.issues.map(item => item.code).join(', ')}`);
  return snapshot;
}

export function resolveIronPart(snapshot: SceneInspectionSnapshot, id: string): number | null {
  const node = findInspectionNode(snapshot, id);
  if (!node || node.kind !== 'part') return null;
  const prefix = `${snapshot.objectId}:part:`;
  if (!id.startsWith(prefix)) return null;
  const sourceId = id.slice(prefix.length);
  return /^(0|[1-9][0-9]*)$/.test(sourceId) && Number.isSafeInteger(Number(sourceId)) ? Number(sourceId) : null;
}
