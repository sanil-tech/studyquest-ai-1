import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { transform } from 'esbuild';

test('Selesaikan retains one accessible recap across 3D and fallback views',async()=>{
 const source=await readFile(new URL('../src/components/lesson/SukatanStoryHero.jsx',import.meta.url),'utf8');
 const input=source.replace('from "react"', 'from '+JSON.stringify(import.meta.resolve('react')))
  .replace(/^import portrait from .*?;$/m,'const portrait="/suku.jpg";');
 const {code}=await transform(input,{loader:'jsx',format:'esm'});
 const {default:Hero}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
 const draftChoices=[{object:'Tali A',measure:'5 klip'},{object:'Beg D',measure:'3 kiub'},{object:'Jag B',measure:'4 cawan'}];
 const scene={url:'/mission-preview.webp',alt:'Misi di pondok'};
 const render=props=>renderToStaticMarkup(React.createElement(Hero,{kind:'selesaikan-sukatan',...props}));
 const art=render({ending:true,draftChoices,scene});
 const fallback=render({ending:true,draftChoices});
 assert.match(art,/mission-preview\.webp/);
 assert.match(fallback,/data-sukatan-story-layout/);
 for(const mark of [art,fallback]){
  assert.equal((mark.match(/aria-label="Pilihan dalam Cuba"/g)||[]).length,1);
  for(const {object,measure} of draftChoices)assert.equal(mark.split(object+': '+measure).length,2);
 }
 assert.doesNotMatch(render({draftChoices,scene}),/Pilihan dalam Cuba/);
 assert.doesNotMatch(render({ending:true,scene}),/Pilihan dalam Cuba/);
});
