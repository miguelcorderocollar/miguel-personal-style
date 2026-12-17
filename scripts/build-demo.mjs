// Dependency-free static build for Vercel. The installable skill stays canonical.
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const assets=path.join(root,'skills/mikelon-design-system/assets');
const output=path.join(root,'public');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await cp(assets,path.join(output,'assets'),{recursive:true});
const source=await readFile(path.join(assets,'examples/design-system.html'),'utf8');
// The original page lives inside assets/examples. Its parent paths point to assets.
// Rebase only quoted parent asset paths when serving that page at the site root.
const rebase=text=>text.replace(/(["'])\.\.\//g,'$1/assets/');
// The demo's address, for the picture and title that show when the link is shared.
const site='https://miguel-personal-style.vercel.app';
const share=`  <link rel="canonical" href="${site}/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${site}/">
  <meta property="og:title" content="Miguel Cordero Collar / Design system">
  <meta property="og:description" content="Small details. Distinct character. Type, colour, components and everything drawn in dots.">
  <meta property="og:image" content="${site}/assets/examples/social.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
`;
const html=rebase(source).replace('</head>',share+'</head>');
if(!html.includes('og:image'))throw new Error('The showcase has no </head> to carry the share tags.');
await writeFile(path.join(output,'index.html'),html);
// Vercel serves 404.html for any address that does not exist.
await writeFile(path.join(output,'404.html'),rebase(await readFile(path.join(assets,'examples/not-found.html'),'utf8')));
console.log('Built public/index.html, public/404.html and their local assets.');
