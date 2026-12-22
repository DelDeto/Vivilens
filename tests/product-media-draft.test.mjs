import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import imported from '../catalog/product_media_import_draft.json' with {type:'json'};
import {productMediaGroups} from '../src/product-media.js';
test('draft import keeps roles, uses real bundled assets and preserves previous images',()=>{
 assert.equal(imported.length,147);assert.equal(new Set(imported.map(p=>p.slug)).size,147);
 assert.equal(imported.reduce((n,p)=>n+p.photos.length,0),493);
 for(const p of imported){assert.ok(p.photos.length<=5);assert.equal(new Set(p.photos.map(x=>x.role)).size,p.photos.length);assert.ok(p.photos.every((x,i)=>x.position===x.role&&(!i||x.role>p.photos[i-1].role)&&existsSync(new URL('../public'+x.image_url,import.meta.url))));
 if(p.existing&&p.photos.length){const old=[{id:'old',position:1,image_url:'old-photo'}];const result=productMediaGroups(p,old,{draftView:true});assert.equal(result.primary[0].role,1);assert.equal(result.other[0].image_url,'old-photo');}}
});
