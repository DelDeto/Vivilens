import media from '../catalog/product_media_display.json' with {type:'json'};
import draft from '../catalog/product_media_import_draft.json' with {type:'json'};
const imported = Object.fromEntries(draft.filter(p=>p.existing&&p.photos.length).map(p=>[p.slug,p.photos]));
export function productMediaGroups(product,images=[],{draftView=false}={}){
 const policy=media[product?.slug];
 const all=[...images].sort((a,b)=>(a.position||0)-(b.position||0));
 const selected=imported[product?.slug];
 // Draft review only: old media stays accessible and DB rows remain untouched.
 if(draftView&&selected)return {primary:selected,other:all};
 if(!policy)return {primary:all,other:[]};
 const extras=new Set(policy.other),primary=all.filter(i=>!extras.has(i.image_url)),other=all.filter(i=>extras.has(i.image_url));
 return {primary,other};
}
