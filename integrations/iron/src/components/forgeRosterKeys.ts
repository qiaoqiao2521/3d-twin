/** The role picker owns native keyboard interaction, independently of game shortcuts. */
export function isForgeRosterKeyTarget(target: unknown): boolean {
  if (typeof target !== 'object' || target === null || !('closest' in target)) return false;
  const node = target as { closest?: (selector: string) => unknown };
  return typeof node.closest === 'function' && Boolean(node.closest('[data-forge-roster-keys]'));
}
