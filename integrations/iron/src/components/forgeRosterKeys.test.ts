import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isForgeRosterKeyTarget } from './forgeRosterKeys';

test('roster controls and descendants keep native Space, Tab and text navigation', () => {
  for (const id of ['toggle button', 'dock button', 'child icon', 'select']) {
    const ancestor = { id };
    assert.equal(isForgeRosterKeyTarget({closest(selector: string) {
      assert.equal(selector, '[data-forge-roster-keys]');
      return ancestor;
    }}), true);
  }
  assert.equal(isForgeRosterKeyTarget({closest: () => null}), false);
  assert.equal(isForgeRosterKeyTarget(null), false);
});
