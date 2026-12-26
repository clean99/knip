import assert from 'node:assert/strict';
import test from 'node:test';
import { main } from '../../src/index.ts';
import baseCounters from '../helpers/baseCounters.ts';
import { createOptions } from '../helpers/create-options.ts';
import { resolve } from '../helpers/resolve.ts';

const cwd = resolve('fixtures/plugins/metro-react-native');

test('Find dependencies with the Metro plugin', async () => {
  const options = await createOptions({ cwd });
  const { issues, counters } = await main(options);

  assert(!('preview/metro.preview.config.js' in issues.files));
  assert(!('config/metro.serve.config.js' in issues.files));
  assert(issues.dependencies['package.json']['react']);
  assert(!issues.dependencies['package.json']['react-native']);
  assert(!issues.dependencies['package.json']['metro-minify-esbuild']);
  assert(!issues.dependencies['package.json']['react-native-svg-transformer']);

  assert.deepEqual(counters, {
    ...baseCounters,
    dependencies: 1,
    processed: 4,
    total: 4,
  });
});
