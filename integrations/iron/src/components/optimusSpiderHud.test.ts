import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement, type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CybertronForgeHud } from './CybertronForgeHud';

type HudProps = ComponentProps<typeof CybertronForgeHud>;
const noop = () => {};

function renderPreview(characterId: 'optimus' | 'spider') {
  const props: HudProps = {
    rosterOpen: false,
    rosterHost: null,
    onRosterOpenChange: noop,
    engineVersion: 'cybertron_forge_514',
    onChangeEngineVersion: noop,
    characterId,
    onChangeCharacter: noop,
    cannonPitchDeg: 0,
    cannonYawDeg: 0,
    onChangeCannonAim: noop,
    hudHidden: false,
    muted: true,
    speedMultiplier: 1,
    xrayGroup: null,
    activeCameraPreset: 'hero_low',
    cameraLockTarget: false,
    flightMode: false,
    flightSkyTheme: null,
    combatMode: false,
    combatHud: null,
    tacticalScannerEnabled: false,
    showcaseActive: false,
    introActive: false,
    labOpen: false,
    lockToastText: null,
    probeTooltipRef: { current: null },
    telemetryRefs: {
      current: { scrubberInput: null, progressReadout: null, speedReadout: null, phaseReadout: null },
    },
    forgeHandleRef: { current: null },
    onChangeSpeedMultiplier: noop,
    onToggleCameraLockTarget: noop,
    onToggleFlightMode: noop,
    onSelectFlightSkyTheme: noop,
    onTriggerFlightBoost: noop,
    onToggleCombatMode: noop,
    onCycleCombatTarget: noop,
    onSelectCombatTargetPart: noop,
    onFireLockedIonCannon: noop,
    onTriggerCombatGuard: noop,
    onTriggerCombatOverdrive: noop,
    onResetCombatEncounter: noop,
    onToggleTacticalScanner: noop,
    onToggleLabOpen: noop,
    onToggleMute: noop,
    onToggleHudHidden: noop,
  };
  return renderToStaticMarkup(createElement(CybertronForgeHud, props));
}

// Inspect the component's rendered HTML, without a browser or a second DOM test framework.
function renderedButtons(html: string) {
  return [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map((match) => ({
    attrs: new Map([...match[1].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)]
      .map((attribute) => [attribute[1], attribute[2] ?? ''])),
    text: match[2].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
  }));
}

for (const [role, tactical, ultimate] of [
  ['optimus', '破甲横扫', '矩阵终结'],
  ['spider', '蛛网束缚', '八矛终结'],
] as const) {
  test(`${role}: preview HUD enables touch movement without L and identifies R / T`, () => {
    const html = renderPreview(role);
    const buttons = renderedButtons(html);
    for (const label of ['保持前进', '保持后退']) {
      const matches = buttons.filter((button) => button.attrs.get('aria-label') === label);
      assert.equal(matches.length, 1, `${role}: one touch control for ${label}`);
      assert.equal(matches[0].attrs.has('disabled'), false, `${role}: ${label} must work with flightMode=false`);
    }
    for (const [testId, label] of [
      ['char-tactical-skill-btn', `${tactical} (R)`],
      ['char-ultimate-skill-btn', `${ultimate} (T)`],
    ]) {
      const matches = buttons.filter((button) => button.attrs.get('data-testid') === testId);
      assert.equal(matches.length, 1, `${role}: one ${testId}`);
      assert.equal(matches[0].text, label);
      assert.equal(matches[0].attrs.has('disabled'), false, `${role}: empty-scene skill preview remains available`);
    }
    // This must be visible text content, not merely a title / tooltip attribute.
    const text = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
    assert.match(text, /演出预览 · 无敌机 \/ 不计伤害/);
  });
}
