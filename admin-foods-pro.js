(()=>{
const g=id=>document.getElementById(id),X=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),F=n=>Number(n||0).toLocaleString('fa-AF');
const parseV=t=>t.split(/\n/).map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.lastIndexOf('=');if(i<1)return null;const n=l.slice(0,i).trim(),p=Number(l.slice(i+1).replace(/[,٬\s]/g,'').replace(/[۰-۹٠-٩]/g,d=>'۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d)%10));return n&&p>0?{name:n,price:p}:null}).filter(Boolean);
const hint=e=>/column|schema cache|variants/i.test(e.message||'')?'ابتدا فایل SQL را در Supabase اجرا کنید. ('+e.message+')':e.message;
let cats=[],map=new Map();
const upd=async(id,d)=>{const r=await sb.from('foods').update(d).eq('id',id).select('id');if(r.error){alert('❌ '+hint(r.error));return false}if(!r.data||!r.data.length){alert('❌ ذخیره نشد؛ دسترسی ندارید. دوباره وارد مدیریت شوید.');return false}return true};
const sync=id=>{const c=g('adminFoodCategoryFilter');if(c&&id)c.value=String(id)};
function row(f,cm){
 const out=f.stock_status==='soldout',V=Array.isArray(f.variants)&&f.variants.length?f.variants:null;
 const opts=cats.filter(c=>c.active!==false||c.id===f.category_id).map(c=>'<option value="'+c.id+'"'+(Number(c.id)===Number(f.category_id)?' selected':'')+'>'+X(c.name)+'</option>').join('');
 return '<div class="item row" data-id="'+f.id+'" style="flex-wrap:wrap;gap:8px;'+(f.active?'':'opacity:.55')+'"><div style="width:64px;flex:0 0 64px;height:56px;border-radius:10px;overflow:hidden;background:#f3f5f8;border:1px solid #e5e8ed;display:flex;align-items:center;justify-content:center">'+(f.image_url?'<img src="'+X(f.image_url)+'" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">':'<span class="muted">بدون عکس</span>')+'</div>'
 +'<div style="flex:1;min-width:180px"><b>'+X(f.name)+'</b> — '+(V?V.map(v=>X(v.name)+' '+F(v.price)).join(' | '):F(f.price)+' افغانی')+'<div class="muted">دسته: '+X(cm.get(Number(f.category_id))||'بدون دسته')+(f.daily?' | غذای روز':'')+(f.active?'':' | ⛔ در منو نیست')+'</div></div>'
 +'<div style="display:flex;gap:6px;flex-wrap:wrap;width:100%;align-items:center"><button class="btn '+(out?'danger':'ok')+'" data-a="stock">'+(out?'🔴 موجود نیست':'🟢 موجود')+'</button><button class="btn '+(f.active?'ok':'')+'" data-a="active">'+(f.active?'✅ فعال (در منو)':'⛔ خاموش (مخفی)')+'</button><select data-sel style="padding:8px;border-radius:8px">'+opts+'</select><button class="btn gold" data-a="move">انتقال</button><button class="btn gold" data-a="extra">💲 سایزها و قیمت‌ها</button><button class="btn gold" data-a="edit">✏️ ویرایش</button><button class="btn danger" data-a="del">حذف</button></div></div>'}
async function load(){
 const L=g('foodList');L.innerHTML='<p class="muted">⏳ در حال نمایش غذاها...</p>';
 const [fr,cr]=await Promise.all([sb.from('foods').select('*').order('id',{ascending:false}),sb.from('categories').select('id,name,active,sort_order').order('sort_order')]);
 if(fr.error){L.innerHTML='<p>'+X(fr.error.message)+'</p>';return}
 cats=cr.data||[];const cm=new Map(cats.map(c=>[Number(c.id),c.name]));const cf=(g('adminFoodCategoryFilter')||{}).value||'';
 const all=fr.data||[];map=new Map(all.map(f=>[f.id,f]));
 L.innerHTML=all.filter(f=>!cf||String(f.category_id)===cf).map(f=>row(f,cm)).join('')||'<p class="muted">غذایی در این دسته نیست.</p>'}
window.loadFoods=load;
window.addFood=async function(){
 const V=parseV(g('fvariants').value);if(g('fvariants').value.trim()&&!V.length)return m('foodMsg','❌ فرمت سایزها درست نیست. هر خط: نام=قیمت','#b52b2b');
 let v={name:g('fn').value.trim(),price:Number(g('fp').value||0),category_id:Number(g('fc').value),description:g('fd').value.trim()||null,stock_status:g('fs').value,daily:g('fdaily').checked,active:true};
 if(V.length){v.price=Math.min(...V.map(x=>x.price));v.variants=V}
 if(!v.name||!v.price||!v.category_id)return m('foodMsg','❌ نام، قیمت (یا سایزها) و دسته را کامل کنید.','#b52b2b');
 try{v.image_url=await upload(g('food_file').files[0]);const r=await sb.from('foods').insert(v);if(r.error)throw r.error;
  ['fn','fp','fd','fvariants'].forEach(i=>g(i).value='');g('food_file').value='';g('fdaily').checked=false;sync(v.category_id);m('foodMsg','✅ غذا ثبت شد. همین دسته در پایین نمایش داده می‌شود.','#197a4b');await load()}catch(e){m('foodMsg','❌ '+hint(e),'#b52b2b')}};
const grid=document.querySelector('#foods .grid');
if(grid&&!g('fvariants'))grid.insertAdjacentHTML('beforeend','<div class="field"><label>سایزها و قیمت‌ها (اختیاری — هر خط: نام=قیمت)</label><textarea id="fvariants" rows="3" placeholder="یک‌نفره=250&#10;دونفره=450&#10;خانواده=750"></textarea></div>');
g('fc').addEventListener('change',()=>{sync(g('fc').value);load()});
document.body.insertAdjacentHTML('beforeend','<div id="xBox" class="editBox hide"><div class="editCard"><button type="button" class="editClose" id="xClose" aria-label="بستن">×</button><h3 id="xTitle">💲 سایزها و قیمت‌ها</h3><input id="xId" type="hidden"><div class="field"><label>هر خط: نام=قیمت (خالی = بدون سایز)</label><textarea id="xv" rows="5"></textarea></div><div class="row"><button class="btn gold" id="xSave">💾 ذخیره</button><button class="btn" id="xCancel">انصراف</button></div></div></div>');
const close=()=>g('xBox').classList.add('hide');g('xClose').onclick=g('xCancel').onclick=close;
g('xSave').onclick=async()=>{const id=Number(g('xId').value);if(!map.get(id))return;const raw=g('xv').value.trim(),V=parseV(raw);if(raw&&!V.length)return alert('فرمت سایزها درست نیست. هر خط: نام=قیمت');
 let d={variants:V.length?V:null};if(V.length)d.price=Math.min(...V.map(v=>v.price));if(await upd(id,d)){close();await load()}};
g('foodList').addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const rw=b.closest('[data-id]'),id=Number(rw.dataset.id),f=map.get(id),a=b.dataset.a;if(!f)return;
 if(a==='stock'){if(await upd(id,{stock_status:f.stock_status==='soldout'?'available':'soldout'}))load()}
 else if(a==='active'){if(await upd(id,{active:!f.active}))load()}
 else if(a==='move'){const to=Number(rw.querySelector('[data-sel]').value);if(to===Number(f.category_id))return alert('این غذا همین الان در همین دسته است.');if(await upd(id,{category_id:to})){m('foodMsg','✅ «'+f.name+'» منتقل شد به: '+(cats.find(c=>Number(c.id)===to)||{}).name,'#197a4b');load()}}
 else if(a==='extra'){g('xId').value=id;g('xTitle').textContent='💲 سایزها و قیمت‌ها — '+f.name;g('xv').value=(Array.isArray(f.variants)?f.variants:[]).map(v=>v.name+'='+v.price).join('\n');g('xBox').classList.remove('hide')}
 else if(a==='edit')window.editFood(id);
 else if(a==='del')window.delFood(id)});
})();
