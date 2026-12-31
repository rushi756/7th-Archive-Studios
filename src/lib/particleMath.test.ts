import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBust, buildEyes, section, BUST_LIFT } from './particleMath';

test('bust section proportions define head, narrower neck, and wider shoulders', () => {
  const headMid = section(0.55);
  const neck = section(0.0);
  const shoulders = section(-0.75);

  assert.ok(headMid.rx > 0.34 && headMid.rx < 0.42, 'head half-width should match bust proportions');
  assert.ok(neck.rx < headMid.rx, 'neck should be narrower than head');
  assert.ok(shoulders.rx > headMid.rx * 2, 'shoulders should flare wider than head');
});

test('buildBust is deterministic and produces unit normals', () => {
  const a = buildBust(120);
  const b = buildBust(120);
  assert.deepEqual(a.pos, b.pos);
  assert.deepEqual(a.nor, b.nor);

  for (let i = 0; i < 120; i++) {
    const nx = a.nor[i * 3];
    const ny = a.nor[i * 3 + 1];
    const nz = a.nor[i * 3 + 2];
    const len = Math.hypot(nx, ny, nz);
    assert.ok(Math.abs(len - 1) < 1e-4, `normal ${i} must be unit length`);
    const y = a.pos[i * 3 + 1];
    assert.ok(y >= -1.1 + BUST_LIFT - 0.01 && y <= 1.0 + BUST_LIFT + 0.01);
  }
});

test('buildEyes places particles symmetrically across left and right eye slits', () => {
  const eyes = buildEyes(20);
  let leftCount = 0;
  let rightCount = 0;
  for (let i = 0; i < 20; i++) {
    const x = eyes.pos[i * 3];
    const z = eyes.pos[i * 3 + 2];
    if (x < 0) leftCount++;
    if (x > 0) rightCount++;
    assert.ok(z > 0.25, 'eyes must sit on the front surface of the head');
  }
  assert.equal(leftCount, 10);
  assert.equal(rightCount, 10);
});
