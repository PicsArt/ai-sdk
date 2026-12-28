import assert from 'node:assert';
import { installCatalog } from '../../src/core/active-catalog.ts';
import { resolveModelRef } from '../../src/core/model-ref.ts';
import { getModel } from '../../src/core/model-registry.ts';
import { encodeDeepLinkPayload, decodeDeepLinkPayload } from '../../src/core/deeplink/index.ts';
import { makeModel } from './helpers/fixture-catalog.ts';

installCatalog([
  makeModel({ id: 'seedance-2.0-video-edit', name: 'Seedance 2.0 Edit', mode: 'video', inputType: 'v2v', modelId: 'dreamina-seedance' }),
  makeModel({ id: 'seedance-2.0', name: 'Seedance 2.0', mode: 'video', inputType: 't2v', modelId: 'dreamina-seedance' }),
  makeModel({ id: 'wan-2.7-t2v', name: 'Wan 2.7', mode: 'video', inputType: 't2v' }),
  makeModel({ id: 'wan-2.7-i2v', name: 'Wan 2.7 I2V', mode: 'video', inputType: 'i2v' }),
  makeModel({ id: 'veo-3.1', name: 'Veo 3.1', mode: 'video', inputType: 't2v' }),
  makeModel({ id: 'luma-ray-2', name: 'Ray 2', mode: 'video', inputType: 't2v' }),
]);
const id = (ref: string, inputType?: Parameters<typeof resolveModelRef>[1]) => resolveModelRef(ref, inputType)?.id;

assert.strictEqual(id('seedance-2.0'), 'seedance-2.0');
assert.strictEqual(id('seedance_2_0'), 'seedance-2.0', 'separators do not matter');
assert.strictEqual(id('veo-3.1-generate-preview'), 'veo-3.1', 'vendor preview id');
assert.strictEqual(id('ray_2'), 'luma-ray-2');
assert.strictEqual(id('wan2.7', 'i2v'), 'wan-2.7-i2v');
assert.strictEqual(id('wan2.7'), 'wan-2.7-t2v');
assert.strictEqual(id('dreamina_seedance'), 'seedance-2.0', 'a shared vendor id prefers t2v');
assert.strictEqual(id('dreamina_seedance', 'v2v'), 'seedance-2.0-video-edit');
for (const unknown of ['', ' ', 'comicme', 'constructor', 'Digital painting']) assert.strictEqual(id(unknown), undefined, unknown);

// The exact lookup that generation uses must not become fuzzy.
assert.strictEqual(getModel('seedance_2_0'), undefined);

const old = decodeDeepLinkPayload(encodeDeepLinkPayload('seedance_2_0', { prompt: 'a cat' }));
assert.strictEqual(old?.modelId, 'seedance-2.0');
assert.strictEqual(old?.modelKnown, true);
assert.deepStrictEqual(old?.warnings, []);
const image = decodeDeepLinkPayload(encodeDeepLinkPayload('wan2.7', { imageUrls: ['https://cdn.picsart.com/a.jpg'] }));
assert.strictEqual(image?.modelId, 'wan-2.7-i2v');
const unknown = decodeDeepLinkPayload(encodeDeepLinkPayload('nope', { prompt: 'a cat' }));
assert.strictEqual(unknown?.modelId, 'nope');
assert.strictEqual(unknown?.modelKnown, false);
// An exact vendor id keeps decoding as it did.
assert.strictEqual(decodeDeepLinkPayload(encodeDeepLinkPayload('dreamina-seedance', {}))?.modelId, 'dreamina-seedance');

console.log('model-ref: ok');
