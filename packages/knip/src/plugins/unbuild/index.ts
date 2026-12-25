import type { Plugin, PluginOptions, ResolveFromAST } from '../../types/config.ts';
import { getStaticConfig } from '../../typescript/ast-helpers.ts';
import { arrayify } from '../../util/array.ts';
import { prependDirToPattern } from '../../util/glob.ts';
import { toEntry, toEntryPath } from '../../util/input.ts';
import type { UnbuildConfig, UnbuildEntry } from './types.ts';

// https://github.com/unjs/unbuild#unbuild

const title = 'unbuild';

const enablers = ['unbuild'];

const config = ['build.config.{js,cjs,mjs,ts,mts,cts,json}'];

const inputOptions = { production: true, allowIncludeExports: true };

// The mkdist builder takes a directory, and is the default for an input with a trailing slash
// https://github.com/unjs/unbuild/blob/v3.6.1/src/build.ts
const getEntryInputs = (entry: string | UnbuildEntry, dir: string) => {
  const { input, builder, pattern, globOptions }: UnbuildEntry = typeof entry === 'string' ? { input: entry } : entry;
  const isMkdist = builder ? builder === 'mkdist' : input.endsWith('/');
  if (builder === 'copy') return [toEntry(input, inputOptions)];
  if (!isMkdist) return [toEntryPath(input, { ...inputOptions, dir })];
  const patterns = arrayify(pattern ?? '**').map(pattern => prependDirToPattern(input, pattern));
  for (const ignore of arrayify(globOptions?.ignore)) patterns.push(prependDirToPattern(input, `!${ignore}`));
  return patterns.map(id => toEntry(id, inputOptions));
};

const resolveConfig = (config: UnbuildConfig, { cwd }: PluginOptions) => {
  return [config]
    .flat()
    .map(obj => obj.entries)
    .flatMap(entries => entries?.flatMap(entry => getEntryInputs(entry, cwd)) ?? []);
};

const defineBuildConfig = { module: 'unbuild', name: 'defineBuildConfig' };

const hasEntryLists = (config: UnbuildConfig) =>
  [config].flat().every(({ entries }) => entries === undefined || Array.isArray(entries));

const resolveFromAST: ResolveFromAST = (program, options) => {
  const config: UnbuildConfig | undefined = getStaticConfig(
    program,
    { entries: { input: true, builder: true, pattern: true, globOptions: { ignore: true } } },
    defineBuildConfig
  );
  if (!config || !hasEntryLists(config)) return { isLoadConfig: true };
  return { inputs: resolveConfig(config, options), isLoadConfig: false };
};

const plugin: Plugin = {
  title,
  enablers,
  config,
  resolveConfig,
  resolveFromAST,
};

export default plugin;
