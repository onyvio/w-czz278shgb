import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const css = fs.readFileSync(path.join(rootDir, 'src/styles.css'), 'utf8');
const touchIconBytes = fs.readFileSync(path.join(rootDir, 'public/icons/apple-touch-icon-180.png'));
const touchIconDataUri = `data:image/png;base64,${touchIconBytes.toString('base64')}`;

const jsOrder = [
  'src/utils/iosPlatform.js',
  'src/data/worksheets.js',
  'src/exporters/documentModel.js',
  'src/exporters/docxExporter.js',
  'src/exporters/pdfExporter.js',
  'src/components/worksheetPreview.js',
  'src/components/promptWizard.js',
  'src/app.js'
];

function stripModuleSyntax(code) {
  let out = code.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  out = out.replace(/^export\s+(?=(const|let|var|function|class|async\s+function)\s)/gm, '');
  return out.trim();
}

const bundledJs = [
  '(function () {',
  "  'use strict';",
  ...jsOrder.map((rel) => {
    const raw = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    return `\n// ===== ${rel} =====\n${stripModuleSyntax(raw)}\n`;
  }),
  '})();'
].join('\n');

const safeBundledJs = bundledJs.replace(/<\/script>/gi, '<\\/script>');

function buildHtml({ includePwaLinks }) {
  const iconTags = includePwaLinks
    ? `  <link rel="manifest" href="./manifest.webmanifest" />
  <link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon-180.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png" />`
    : `  <link rel="apple-touch-icon" sizes="180x180" href="${touchIconDataUri}" />
  <link rel="icon" type="image/png" sizes="180x180" href="${touchIconDataUri}" />`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />
  <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#F6F3EC" />
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#15181C" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Mind Over Mood" />
  <meta name="format-detection" content="telephone=no" />
${iconTags}
  <title>Mind Over Mood — Local CBT Worksheet Studio</title>
  <meta name="description" content="Private local CBT worksheet tool." />
  <style>
${css}
  </style>
</head>
<body>
  <div id="app-root"></div>
  <script>
${safeBundledJs}
  </script>
</body>
</html>
`;
}

const distDir = path.join(rootDir, 'dist');
const distIconsDir = path.join(distDir, 'icons');
fs.mkdirSync(distIconsDir, { recursive: true });

// 1. Standalone single-file offline HTML (zero external references, embedded base64 PNG touch icon)
const standaloneHtml = buildHtml({ includePwaLinks: false });
const outStandalonePath = path.join(distDir, 'mind-over-mood-worksheets.html');
fs.writeFileSync(outStandalonePath, standaloneHtml, 'utf8');

// 2. Installable Offline-First PWA in both dist/ and docs/ (GitHub Pages source)
const pwaHtml = buildHtml({ includePwaLinks: true });
for (const outDir of [distDir, path.join(rootDir, 'docs')]) {
  const iconsOut = path.join(outDir, 'icons');
  fs.mkdirSync(iconsOut, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), pwaHtml, 'utf8');
  fs.writeFileSync(path.join(outDir, 'mind-over-mood-worksheets.html'), standaloneHtml, 'utf8');
  fs.copyFileSync(path.join(rootDir, 'public/manifest.webmanifest'), path.join(outDir, 'manifest.webmanifest'));
  fs.copyFileSync(path.join(rootDir, 'public/sw.js'), path.join(outDir, 'sw.js'));
  for (const fname of fs.readdirSync(path.join(rootDir, 'public/icons'))) {
    fs.copyFileSync(path.join(rootDir, 'public/icons', fname), path.join(iconsOut, fname));
  }
}
fs.writeFileSync(path.join(rootDir, 'docs', '.nojekyll'), '', 'utf8');
fs.writeFileSync(path.join(rootDir, 'docs', 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');

// Temp file for syntax checking
fs.writeFileSync(path.join(distDir, '.bundle-check.js'), bundledJs, 'utf8');

console.log(`Built standalone offline HTML: ${outStandalonePath} (${(Buffer.byteLength(standaloneHtml) / 1024).toFixed(1)} KB)`);
console.log(`Built installable offline PWA in: ${distDir}/ and docs/ (GitHub Pages ready)`);
