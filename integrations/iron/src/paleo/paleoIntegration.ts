import { PALEO_SPECIES_IDS, getPaleoSpecies, isPaleoSpeciesId, type PaleoSpeciesId } from '../../shared/paleo/species';
import type { CybertronCharacterId } from '../forge/forgeCharacters';

/** Species identity is owned by the shared atlas, not a second Iron catalogue. */
export function paleoSpeciesForCharacter(characterId: string): PaleoSpeciesId | undefined {
  return PALEO_SPECIES_IDS.find(id => getPaleoSpecies(id)?.ironCharacterId === characterId);
}

export function initialForgeCharacter(search: string): CybertronCharacterId {
  const requested = new URLSearchParams(search).get('character');
  const species = requested ? paleoSpeciesForCharacter(requested) : undefined;
  return species ? getPaleoSpecies(species)!.ironCharacterId as CybertronCharacterId : 'optimus';
}

export function initialPaleoSpecies(search: string): PaleoSpeciesId {
  const requested = new URLSearchParams(search).get('species');
  return isPaleoSpeciesId(requested) ? requested : 'tyrannosaurus';
}

export function paleoReviewHref(species: PaleoSpeciesId): string {
  return `?${new URLSearchParams({ mode: 'iron', ironView: 'paleo', species, autostart: '1' })}`;
}

export function forgeCharacterHref(species: PaleoSpeciesId): string {
  const character = getPaleoSpecies(species)?.ironCharacterId;
  return character ? `?${new URLSearchParams({ mode: 'iron', character, autostart: '1' })}` : '?mode=iron';
}

export interface PaleoAppearanceState {
  requested: boolean;
  supported: boolean;
  progress: number;
  transforming: boolean;
  combat: boolean;
  performing: boolean;
  inspecting: boolean;
}

/** Only the free, stable animal form may use the cosmetic rig. Damage and transformation
 * always show the conserved mechanical parts that actually drive those systems. */
export function shouldShowPaleoAppearance(state: PaleoAppearanceState): boolean {
  return state.requested && state.supported && Number.isFinite(state.progress) &&
    state.progress <= 0.001 && state.progress >= 0 && !state.transforming &&
    !state.combat && !state.performing && !state.inspecting;
}

/** An explicitly configured counterpart URL; never invent a production deployment. */
export function earthPaleoHref(base: string | undefined, species: PaleoSpeciesId): string | null {
  if (!base?.trim()) return null;
  try {
    const url = new URL(base, typeof location === 'undefined' ? 'http://localhost/' : location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    url.searchParams.set('species', species);
    url.searchParams.set('view', 'paleo');
    return url.href;
  } catch { return null; }
}
