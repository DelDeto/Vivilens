import fs from 'node:fs/promises';
import path from 'node:path';
import {socialMetadata,renderSocialHead,SITE_ORIGIN,escapeHtml} from '../src/social.js';
import {renderSeoDocument} from '../src/seo-render.js';
import {seoCollections,seoGuides} from '../src/seo-content.js';
const root=path.resolve(import.meta.dirname,'..'),dist=path.join(root,'dist');
const base=await fs.readFile(path.join(dist,'index.html'),'utf8');
const products=JSON.parse(await fs.readFile(path.join(root,'catalog/seo_catalog.json'),'utf8'));
async function write(file,options){const output=path.join(dist,file);await fs.mkdir(path.dirname(output),{recursive:true});await fs.writeFile(output,renderSeoDocument(base,{...options,products}))}
await write('index.html',{page:'home',path:'/'});
await fs.writeFile(path.join(dist,'__app-shell.html'),renderSocialHead(base,socialMetadata('account',null,SITE_ORIGIN,'/__app-shell')));
for(const [page,file] of [['catalog','shop'],['account','account'],['admin','admin'],['checkout','checkout'],['journal','notes'],['tryon','try-on'],['notfound','404']])await write(file+'.html',{page,path:'/'+file});
for(const topic of ['contact','shipping','returns','lens-care','privacy'])await write('help/'+topic+'.html',{page:'help',path:'/help/'+topic});
for(const collection of seoCollections)await write('collections/'+collection.slug+'.html',{page:'collection',path:'/collections/'+collection.slug});
for(const guide of seoGuides)await write('notes/'+guide.slug+'.html',{page:'guide',path:'/notes/'+guide.slug});
for(const product of products){
 if(!/^[a-z0-9-]{1,128}$/.test(product.slug))throw new Error('Invalid product slug');
 await write('products/'+product.slug+'.html',{page:'detail',product,path:'/products/'+product.slug});
}
const urls=['/','/shop','/notes','/try-on',...['contact','shipping','returns','lens-care','privacy'].map(p=>'/help/'+p),...seoCollections.map(c=>'/collections/'+c.slug),...seoGuides.map(g=>'/notes/'+g.slug),...products.map(p=>'/products/'+p.slug)];
const images=products.map(p=>'<url><loc>'+escapeHtml(SITE_ORIGIN+'/products/'+p.slug)+'</loc>'+p.images.map(i=>'<image:image><image:loc>'+escapeHtml(i.image_url)+'</image:loc><image:title>'+escapeHtml(p.name+' — ảnh sản phẩm VIVILENS')+'</image:title></image:image>').join('')+'</url>').join('');
await fs.writeFile(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+escapeHtml(SITE_ORIGIN+p)+'</loc></url>').join('')+'</urlset>');
await fs.writeFile(path.join(dist,'sitemap-images.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+images+'</urlset>');
await fs.writeFile(path.join(dist,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nDisallow: /order/\nDisallow: /__app-shell\nSitemap: '+SITE_ORIGIN+'/sitemap.xml\nSitemap: '+SITE_ORIGIN+'/sitemap-images.xml\n');
console.log('SEO HTML: '+products.length+' products, '+seoCollections.length+' collections, '+seoGuides.length+' guides; '+urls.length+' sitemap URLs. Offers require live edge data.');


// The 48 unapproved products remain in the repository for review only.
// Keep their preview page and photo files out of every production build.
await fs.rm(path.join(dist,'media-preview','index.html'),{force:true});
const draftMedia=JSON.parse(await fs.readFile(path.join(root,'catalog/product_media_import_draft.json'),'utf8'));
for(const item of draftMedia.filter(p=>!p.existing)){
 if(!/^[a-z0-9-]{1,128}$/.test(item.slug))throw new Error('Invalid draft product slug');
 const directory=path.join(dist,'media-preview','products',item.slug);
 if(process.env.VITE_VIVILENS_UPCOMING_PREVIEW!=='true')await fs.rm(directory,{recursive:true,force:true});
 else for(const file of await fs.readdir(directory).catch(e=>e.code==='ENOENT'?[]:Promise.reject(e))){
  if(!file.endsWith('.webp'))continue;
  const filepath=path.join(directory,file);
  // Strip EXIF/XMP chunks without re-encoding or changing ICC color profiles.
  const b=await fs.readFile(filepath);
  if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP '+file);
  const chunks=[];let removed=false;
  for(let offset=12;offset+8<=b.length;){
   const tag=b.toString('ascii',offset,offset+4),size=b.readUInt32LE(offset+4),end=offset+8+size+(size%2);
   if(end>b.length)throw Error('Invalid WebP chunk '+file);
   if(tag==='EXIF'||tag==='XMP ')removed=true;
   else {const chunk=Buffer.from(b.subarray(offset,end));if(tag==='VP8X')chunk[8]&=~0x0c;chunks.push(chunk);}
   offset=end;
  }
  if(removed){const header=Buffer.from(b.subarray(0,12)),body=Buffer.concat(chunks);header.writeUInt32LE(body.length+4,4);await fs.writeFile(filepath,Buffer.concat([header,body]));}
 }
}
