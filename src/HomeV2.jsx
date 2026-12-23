import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Camera,Heart} from 'lucide-react';
import {moodCollections} from './marketing';
import './home-v2.css';
import upcoming from './upcoming-preview.json';
const showUpcoming=import.meta.env.VITE_VIVILENS_UPCOMING_PREVIEW==='true';

const photo=(slug,role='01')=>'/media-preview/products/'+slug+'/'+role+'.webp';
// Each crop is centered on the actual iris; rotation only levels the eye,
 // not the pigment. The original photos and color values remain untouched.
const shades=[
 ['Brown','Nâu','coffee-brown',168,68.3,63.9,-8],
 ['Gray','Xám','fairy-gray',108,51,48,-1],
 ['Pink','Hồng','racy-pink',120,52.8,62.4,-3],
 ['Blue','Xanh dương','clear-sky-blue',113,48.2,49.1,9],
 ['Green','Xanh lá','frozen-green',150,63.8,52.8,-7],
 ['Black','Đen','baby-black',129,57,58.6,-4],
 ['Violet','Tím','vampire-violet',137,40.7,64.8,7],
 ['Other','Phối màu','racy-angel',131,41.7,47.5,-7]
];
const curated=['milk-tea-brown','creamy-pink','fairy-gray','clear-sky-blue'];
const moodImages={everyday:'milk-tea-brown',kbeauty:'creamy-pink',occasion:'fairy-gray',statement:'clear-sky-blue'};
const sample=photo('milk-tea-brown');
const simulationSlug='clear-sky-blue';

function Photo({slug,role='01',name,priority=false,...props}){
 return <img src={photo(slug,role)} alt={name||slug.replaceAll('-',' ')} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} decoding="async" {...props}/>;
}

function NewCollection({products,renderItem}){
 const [expanded,setExpanded]=useState(false);
 const heading=useRef(null);
 const items=upcoming.map(item=>products.find(p=>p.slug===item.slug)).filter(Boolean);
 function toggle(){if(expanded){setExpanded(false);heading.current?.scrollIntoView({block:'start'});}else setExpanded(true);}
 return <section className="v2-section v2-upcoming" aria-labelledby="v2-upcoming-title">
  <div className="v2-section-heading" ref={heading}><h2 id="v2-upcoming-title">Sắc lens <em>mới.</em></h2></div>
  <div id="v2-upcoming-grid" className="products-grid">
   {(expanded?items:items.slice(0,8)).map(renderItem)}
  </div>
  <button className="v2-upcoming-toggle v2-primary" aria-expanded={expanded} aria-controls="v2-upcoming-grid" onClick={toggle}>{expanded?'Thu gọn bộ sưu tập':'Xem tất cả 48 mẫu'} <ArrowRight size={16}/></button>
 </section>
}

// Only use the existing renderer on an actual source image. No simulated
// image is displayed until detection returns two eyes successfully.
function VirtualMirror({onTryOn}){
 const canvas=useRef(null),image=useRef(null),vision=useRef(null),mounted=useRef(true);
 const [status,setStatus]=useState('idle');
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;vision.current?.close()}},[]);
 async function simulate(){
  if(status==='busy'||status==='ready')return;
  setStatus('busy');
  try{
   const [{createVision},{drawTryOn,colorTexture},{profileFor}]=await Promise.all([import('./tryon/vision'),import('./tryon/render'),import('./tryon/profiles')]);
   const source=image.current;if(!mounted.current||!source) return;
   await source.decode();
   if(!mounted.current)return;
   const detector=createVision();vision.current=detector;
   await detector.ready;
   const result=await detector.detect(await createImageBitmap(source),false);
   if(!mounted.current)return;
   if(result.eyes.length!==2||result.count!==1)throw Error('EYES');
   const target=canvas.current;target.width=source.naturalWidth;target.height=source.naturalHeight;
   drawTryOn(target,source,result.eyes,colorTexture(profileFor(simulationSlug)),{strength:.75});
   setStatus('ready');
  }catch{if(mounted.current)setStatus('error')}
  finally{vision.current?.close();vision.current=null}
 }
 return <section className="v2-mirror" aria-labelledby="v2-mirror-title">
  <div className="v2-mirror-visual">
   <div className="v2-mirror-image"><img ref={image} src={sample} alt="Ảnh mẫu gốc Milk Tea Brown" loading="lazy" decoding="async"/><span>Ảnh gốc</span>
   <canvas ref={canvas} className={status==='ready'?'v2-mirror-canvas':'v2-mirror-canvas is-hidden'} aria-label="Ảnh mẫu mô phỏng Clear Sky Blue"/></div>
   {status==='ready'&&<span className="v2-mirror-after">Mô phỏng Clear Sky Blue</span>}
   {status==='ready'&&<button className="v2-mirror-reset" onClick={()=>setStatus('idle')}>Xem lại ảnh gốc</button>}
  </div>
  <div className="v2-mirror-copy"><h2 id="v2-mirror-title">Virtual <em>Mirror.</em></h2><p>Thử sắc lens khác ngay trên ảnh của bạn, so sánh với ảnh gốc và chọn màu hợp phong cách.</p>
   <button className="v2-primary" onClick={onTryOn}><Camera size={18}/> Thử lens online <ArrowRight size={17}/></button>
   <button className="v2-textlink" disabled={status==='busy'||status==='ready'} onClick={simulate}>{status==='busy'?'Đang tạo mô phỏng…':status==='ready'?'Đã tạo mô phỏng':'Xem thử trên ảnh mẫu'} <ArrowRight size={15}/></button>
   {status==='error'&&<p role="status" className="v2-note">Chưa nhận diện được mắt ảnh mẫu. Bạn có thể dùng phòng thử lens để chọn ảnh hoặc chỉnh vị trí mắt.</p>}
   <p className="v2-note">Ảnh mẫu đã đeo lens. Mô phỏng tông màu tham khảo; màu, vân lens và độ giãn thực tế có thể khác.</p>
  </div>
 </section>
}

export function HomeV2({products,loading,renderItem,onCatalog,onColor,onCollection,onQuiz,onTryOn,onProduct}){
 const picks=curated.map(slug=>products.find(p=>p.slug===slug)).filter(Boolean);
 const cards=[...picks,...products.filter(p=>!picks.includes(p))].slice(0,4);
 return <main className="vivi-v2-home">
  <section className="v2-hero">
   <div className="v2-hero-copy"><p className="v2-kicker">YOUR EYES, YOUR MOOD.</p><h1>Mắt xinh,<br/><em>đúng mood.</em></h1><p>Khám phá một sắc mắt mới cho mỗi phiên bản của bạn.</p>
    <div className="v2-hero-actions"><button className="v2-primary" onClick={onCatalog}>Khám phá bộ sưu tập <ArrowRight size={17}/></button><button className="v2-textlink" onClick={onTryOn}>Thử lens online <ArrowRight size={16}/></button></div>
   </div>
   <button className="v2-hero-photo" onClick={()=>onProduct('milk-tea-brown')} aria-label="Khám phá Milk Tea Brown"><Photo slug="milk-tea-brown" name="Chân dung người mẫu đeo Milk Tea Brown" priority/><span>Milk Tea Brown <ArrowRight size={15}/></span></button>
  </section>
  {showUpcoming&&<NewCollection products={products} renderItem={renderItem}/>}
  <section className="v2-section v2-shade-section" aria-labelledby="v2-shades"><div className="v2-section-heading"><h2 id="v2-shades">Chọn sắc mắt của bạn</h2><button className="v2-textlink" onClick={onCatalog}>Tất cả màu <ArrowRight size={15}/></button></div>
   <div className="v2-shades">{shades.filter(([color])=>!products.length||products.some(p=>p.color===color)).map(([color,label,slug,zoom,x,y,rotation])=><button key={color} onClick={()=>onColor(color)} className="v2-shade" data-color={color} aria-label={label}><div className="v2-shade-photo"><Photo slug={slug} role="04" name={'Ảnh lens '+label} style={{width:zoom+'%',transformOrigin:x+'% '+y+'%',transform:'translate(-'+x+'%,-'+y+'%) rotate('+rotation+'deg)'}}/></div><span>{label}<ArrowRight size={15}/></span></button>)}</div>
  </section>
  <section className="v2-section v2-favorites" id="vivi-edit"><div className="v2-section-heading"><h2>Vivi’s Favorites</h2><button className="v2-textlink" onClick={onCatalog}>Xem tất cả <ArrowRight size={15}/></button></div>
   <div className="products-grid">{cards.map(renderItem)}</div>{loading&&<p role="status">Đang tải sản phẩm…</p>}
  </section>
  <VirtualMirror onTryOn={onTryOn}/>
  <section className="v2-section v2-mood"><div className="v2-section-heading"><h2>Shop by Mood</h2><button className="v2-textlink" onClick={onQuiz}>Tìm lens của bạn <ArrowRight size={15}/></button></div>
   <div className="v2-mood-grid">{moodCollections.map(c=><button className="v2-mood-card" key={c.id} onClick={()=>onCollection(c.id)}><Photo slug={moodImages[c.id]} name={c.product}/><span><strong>{c.title}</strong><small>{c.label}</small><ArrowRight size={18}/></span></button>)}</div>
  </section>
  <section className="v2-story v2-section" id="ve-vivilens"><div><p className="v2-kicker">VIVILENS</p><h2>Một chút màu.<br/><em>Rất nhiều bạn.</em></h2></div><div><p>Khám phá sắc lens qua ảnh thật, chọn màu theo phong cách và độ riêng cho từng mắt. Một hộp luôn gồm đúng 2 chiếc lens.</p><button className="v2-textlink" onClick={onCatalog}>Khám phá bộ sưu tập <ArrowRight size={15}/></button><p className="v2-note">Luôn sử dụng và chăm sóc lens theo hướng dẫn phù hợp.</p></div></section>
 </main>
}
