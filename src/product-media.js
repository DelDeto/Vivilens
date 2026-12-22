import media from '../catalog/product_media_display.json' with {type:'json'};
const clearSkyPreview = [
  {id:'clear-sky-draft-01',position:1,image_url:'/media-preview/clear-sky-blue/01-cover.webp',alt_text:'Clear Sky Blue – 01 Ảnh đại diện sản phẩm'},
  {id:'clear-sky-draft-03',position:3,image_url:'/media-preview/clear-sky-blue/03-model.webp',alt_text:'Clear Sky Blue – 03 Lens trên mắt người mẫu'},
  {id:'clear-sky-draft-04',position:4,image_url:'/media-preview/clear-sky-blue/04-eye-detail.webp',alt_text:'Clear Sky Blue – 04 Ảnh cận mắt theo mẫu tham chiếu'},
];
export function productMediaGroups(product,images=[]){
 const policy=media[product?.slug];
 const all=[...images].sort((a,b)=>(a.position||0)-(b.position||0));
 // Preview only: keep existing gallery in the secondary album. Do not merge incomplete set.
 if(product?.slug==='clear-sky-blue')return {primary:clearSkyPreview,other:all};
 if(!policy)return {primary:all,other:[]};
 const extras=new Set(policy.other),primary=all.filter(i=>!extras.has(i.image_url)),other=all.filter(i=>extras.has(i.image_url));
 return {primary,other};
}