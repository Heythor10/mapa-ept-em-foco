import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';

// Only the client directory is uploaded; server bundles and secrets stay out.
let source;
for (const directory of ['dist/client', '.output/public', '.output/client']) {
  try {
    await access(`${directory}/index.html`);
    source = directory;
    break;
  } catch {}
}
if (!source) throw new Error('Nenhum index.html estático foi gerado. Verifique a etapa de prerender.');
await rm('dist-pages', { recursive: true, force: true });
await mkdir('dist-pages', { recursive: true });
await cp(source, 'dist-pages', { recursive: true });
await writeFile('dist-pages/.nojekyll', '');
console.log(`Painel estático pronto em dist-pages (origem: ${source}).`);
