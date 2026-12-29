// node tools/monstar/build.mjs : MonStar 폴더(../MonStar)가 옆에 있을 때 assets/monstar.js를 다시 만듭니다.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), play = path.resolve(here, '../../../MonStar/prototypes/play');
const { build } = createRequire(play + '/')('esbuild');
await build({
  entryPoints: [here + '/entry.js'], outfile: path.resolve(here, '../../assets/monstar.js'), bundle: true, format: 'esm', minify: true, charset: 'utf8',
  plugins: [{ name: 'three', setup: b => b.onResolve({ filter: /^three$/ }, () => ({ path: './three.module.min.js', external: true })) }],
});
