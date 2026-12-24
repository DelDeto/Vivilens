import baseSlugs from '../../catalog/tryon_index.json' with {type:'json'};
import newProfiles from '../../catalog/tryon_new_profiles.json' with {type:'json'};
const tryOnSlugs=[...baseSlugs,...newProfiles.map(p=>p.slug)];
const supported=new Set(tryOnSlugs);
export {tryOnSlugs};
export const supportsTryOn=slug=>supported.has(slug);
export const tryOnPath=slug=>'/try-on'+(supportsTryOn(slug)?'?lens='+encodeURIComponent(slug):'');
