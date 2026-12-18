
const sb=supabase.createClient(SUPABASE_CONFIG.url,SUPABASE_CONFIG.key);
const COMPANIES=[{id:'48f0eb3d-22ff-4506-9d9c-b6dd4455946b',name:'Radiadores Moura'},{id:'f3cd9d20-a341-41fe-87fe-c0726a19b65b',name:'Radiadores Moura Marmeleiro'}];
let company=null,orders=[],clients=[],catalog=[],editing=null,period='all';
const $=id=>document.getElementById(id),today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};

// Bloco de notas separado por empresa, no navegador e na nuvem.
window.homeNotesStorageKey = function (companyId) {
  return 'radiadoresMouraHomeNotes:' + String(companyId || 'sem-empresa');
};
window.loadHomeNotesFromCloud = async function () {
  const box = document.getElementById('localHomeNotes');
  const status = document.getElementById('localHomeNotesStatus');
  if (!box || !company) return;
  const companyId = company.id;
  const key = window.homeNotesStorageKey(companyId);
  const userResult = await sb.auth.getUser();
  const user = userResult.data && userResult.data.user;
  if (userResult.error || !user) { if (status) status.textContent = 'Entre para sincronizar'; return; }
  if (status) status.textContent = 'Carregando da nuvem...';
  const result = await sb.from('home_notes').select('content').eq('user_id', user.id).eq('company_id', companyId).maybeSingle();
  if (company?.id !== companyId) return;
  if (result.error) { if (status) status.textContent = 'Erro ao carregar da nuvem'; console.error('Notas na nuvem:', result.error); return; }
  if (result.data) {
    box.value = result.data.content || '';
    try { localStorage.setItem(key, box.value); } catch (_) {}
  } else {
    let local = '';
    try { local = localStorage.getItem(key) || ''; } catch (_) {}
    // Migra notas antigas apenas para a empresa aberta neste momento, nunca para todas.
    if (!local) {
      try {
        const legacy = localStorage.getItem('radiadoresMouraHomeNotes');
        if (legacy !== null) {
          local = legacy;
          localStorage.setItem(key, legacy);
          localStorage.removeItem('radiadoresMouraHomeNotes');
        }
      } catch (_) {}
    }
    box.value = local;
    if (local) { await window.saveHomeNotesToCloud(local); return; }
  }
  if (status) status.textContent = 'Sincronizado na nuvem';
};
window.saveHomeNotesToCloud = async function (content) {
  const status = document.getElementById('localHomeNotesStatus');
  if (!company) { if (status) status.textContent = 'Escolha uma empresa para sincronizar'; return; }
  const companyId = company.id;
  const key = window.homeNotesStorageKey(companyId);
  const userResult = await sb.auth.getUser();
  const user = userResult.data && userResult.data.user;
  if (userResult.error || !user) { if (status) status.textContent = 'Entre para sincronizar'; return; }
  try { localStorage.setItem(key, String(content || '')); } catch (_) {}
  const result = await sb.from('home_notes').upsert(
    { user_id: user.id, company_id: companyId, content: String(content || ''), updated_at: new Date().toISOString() },
    { onConflict: 'user_id,company_id' }
  );
  if (company?.id !== companyId) return;
  if (result.error) {
    if (status) status.textContent = 'Falha ao salvar na nuvem';
    console.error('Notas na nuvem:', result.error);
    return;
  }
  if (status) status.textContent = 'Salvo na nuvem';
};

function sanitizeDates(payload){if(!payload||typeof payload!=='object')return payload;const copy={...payload};for(const k of ['entry_date','exit_date']){if(Object.prototype.hasOwnProperty.call(copy,k)){const v=copy[k];copy[k]=(v===null||v===undefined||String(v).trim()==='')?null:String(v).trim()}}return copy;}
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(n)||0);const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));const slug=s=>String(s||'').replace(/\s+/g,'').replace('ç','c').replace('ã','a');
function toast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2500)}function cloud(t,ok=true){$('cloud').textContent=(ok?'● ':'⚠ ')+t;$('cloud').style.color=ok?'var(--green)':'#c43d3d'}function showAuth(){$('auth').classList.remove('hidden');$('app').classList.add('hidden')}
async function showApp(){$('auth').classList.add('hidden');$('app').classList.remove('hidden');renderCompanies();const saved=sessionStorage.getItem('companyId');const found=COMPANIES.find(x=>x.id===saved);if(found)chooseCompany(found);else $('companyModal').classList.remove('hidden')}
function renderCompanies(){$('companies').innerHTML=COMPANIES.map(c=>`<button class="companychoice" data-id="${c.id}"><b>${esc(c.name)}</b><small style="display:block;color:var(--muted);margin-top:4px">Abrir este banco</small></button>`).join('');$('companies').querySelectorAll('button').forEach(b=>b.onclick=()=>chooseCompany(COMPANIES.find(c=>c.id===b.dataset.id)))}
async function chooseCompany(c){if(!c)return;company=c;window.company=company;sessionStorage.setItem('companyId',c.id);$('companyPill').textContent='Banco: '+c.name;$('companyModal').classList.add('hidden');await loadData();if(typeof window.loadHomeNotesFromCloud==='function')await window.loadHomeNotesFromCloud()}$('switch').onclick=()=>$('companyModal').classList.remove('hidden');
$('login').onsubmit=async e=>{e.preventDefault();$('authmsg').textContent='Entrando...';const r=await sb.auth.signInWithPassword({email:$('email').value,password:$('pass').value});$('authmsg').textContent=r.error?'Erro: '+r.error.message:''};$('signup').onclick=async()=>{const r=await sb.auth.signUp({email:$('email').value,password:$('pass').value});$('authmsg').textContent=r.error?'Erro: '+r.error.message:'Conta criada. Confirme o e-mail.'};$('logout').onclick=()=>sb.auth.signOut();sb.auth.onAuthStateChange((e,s)=>{if(s)showApp();else showAuth()});
async function init(){const r=await sb.auth.getSession();$('entry').value=today();$('exit').value=today();if($('notDelivered'))$('notDelivered').checked=false;$('balanceDate').value=today();addRow();if(r.data.session)showApp();else showAuth()}
async function loadData(){if(!company)return;cloud('Sincronizando...');const [o,c,p]=await Promise.all([sb.from('orders').select('*,order_items(*)').eq('company_id',company.id).order('entry_date',{ascending:false}),sb.from('clients').select('*').eq('company_id',company.id).order('name'),sb.from('catalog_items').select('*').eq('company_id',company.id).order('description')]);if(o.error||c.error||p.error){cloud('Erro na nuvem',false);toast('Não foi possível carregar os dados desta empresa: '+(o.error?.message||c.error?.message||p.error?.message||''));return}orders=o.data||[];window.orders=orders;clients=c.data||[];window.clients=clients;catalog=p.data||[];cloud('Salvo na nuvem');renderAll()}
function parseMoney(v){let s=String(v||'').replace('R$','').replace(/\s/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Number(s)||0}
function clearEmptyTaxFields(root=document){root.querySelectorAll('.tax,.ft').forEach(input=>{if(input.value.trim()===''||Number(input.value)===0)input.value='';});}
function rowItems(){return [...document.querySelectorAll('.svc-row')].map(r=>({description:r.querySelector('.desc').value.trim(),sale_value:parseMoney(r.querySelector('.sale').value),cost_value:parseMoney(r.querySelector('.cost').value),tax_rate:Number(r.querySelector('.tax').value)||0,service_status:r.querySelector('.status').value})).filter(x=>x.description||x.sale_value||x.cost_value)}
function calc(){const a=rowItems(),sale=a.reduce((s,x)=>s+x.sale_value,0),cost=a.reduce((s,x)=>s+x.cost_value,0),tax=a.reduce((s,x)=>s+x.sale_value*x.tax_rate/100,0);$('saleTotal').textContent=money(sale);$('costTotal').textContent=money(cost);$('taxTotal').textContent=money(tax);$('profitTotal').textContent=money(sale-cost-tax);$('grand').textContent=money(sale)}
function addRow(item={}){const r=document.createElement('div');r.className='svc-row';r.innerHTML=`<input class="desc"  placeholder="Descrição serviço / produto" value="${esc(item.description||'')}"><input class="sale money" inputmode="decimal" placeholder="R$ 0,00" value="${item.sale_value?money(item.sale_value):''}"><input class="cost money" inputmode="decimal" placeholder="R$ 0,00" value="${item.cost_value?money(item.cost_value):''}"><input class="tax" type="number" min="0" step=".01" placeholder="%" value="${Number(item.tax_rate)>0?item.tax_rate:''}"><select class="status"><option>Liberado</option><option>Parado</option><option>Pronto</option><option>Pronto entregue</option></select><button type="button" class="btn">×</button>`;$('rows').appendChild(r);attachCatalogPicker(r.querySelector('.desc'));r.querySelector('.status').value=item.service_status||'Liberado';r.querySelector('button').onclick=()=>{r.remove();calc()};r.querySelectorAll('input,select').forEach(x=>x.oninput=calc);['sale','cost'].forEach(k=>{const x=r.querySelector('.'+k);x.onblur=()=>{const n=parseMoney(x.value);x.value=n?money(n):'';calc()}});calc()}
$('add').onclick=()=>addRow();function updateCatalog(){closeCatalogPicker()}
let catalogPicker=null,catalogPickerInput=null;
function closeCatalogPicker(){if(catalogPicker)catalogPicker.remove();catalogPicker=null;catalogPickerInput=null}
function attachCatalogPicker(input){
 if(!input||input.dataset.catalogPickerAttached)return;input.dataset.catalogPickerAttached='1';
 let activeCatalogIndex=-1;
 const getOptions=()=>catalogPicker?[...catalogPicker.querySelectorAll('button[data-catalog-select]')]:[];
 const highlight=(index)=>{
  const options=getOptions();if(!options.length){activeCatalogIndex=-1;return}
  activeCatalogIndex=Math.max(0,Math.min(index,options.length-1));
  options.forEach((button,i)=>{
   const active=i===activeCatalogIndex;
   button.style.background=active?'#dceaff':'transparent';
   button.style.outline=active?'2px solid #3478c8':'none';
   button.style.outlineOffset=active?'-2px':'';
   button.setAttribute('aria-selected',active?'true':'false');
  });
  const selected=options[activeCatalogIndex];
  input.setAttribute('aria-activedescendant',selected.id);
  selected.scrollIntoView({block:'nearest'});
 };
 const chooseActive=()=>{
  const options=getOptions(),selected=options[activeCatalogIndex];
  if(!selected)return false;
  selected.click();activeCatalogIndex=-1;input.removeAttribute('aria-activedescendant');return true;
 };
 const render=()=>{
  closeCatalogPicker();activeCatalogIndex=-1;input.removeAttribute('aria-activedescendant');
  const term=input.value.trim().toLocaleLowerCase('pt-BR');
  const usageCounts=new Map();
  (orders||[]).forEach(order=>(order.order_items||[]).forEach(orderItem=>{
   const key=String(orderItem.description||'').trim().toLocaleLowerCase('pt-BR');
   if(key)usageCounts.set(key,(usageCounts.get(key)||0)+1);
  }));
  const items=catalog
   .filter(x=>!term||String(x.description||'').toLocaleLowerCase('pt-BR').includes(term))
   .sort((a,b)=>{
    const aKey=String(a.description||'').trim().toLocaleLowerCase('pt-BR');
    const bKey=String(b.description||'').trim().toLocaleLowerCase('pt-BR');
    const usageDiff=(usageCounts.get(bKey)||0)-(usageCounts.get(aKey)||0);
    return usageDiff||String(a.description||'').localeCompare(String(b.description||''),'pt-BR');
   });
  if(!items.length)return;
  const rect=input.getBoundingClientRect(),panel=document.createElement('div');
  panel.setAttribute('role','listbox');panel.setAttribute('aria-label','Serviços e produtos disponíveis');
  panel.style.cssText='position:fixed;z-index:2147483647;isolation:isolate;left:'+Math.max(8,rect.left)+'px;top:'+Math.min(window.innerHeight-80,rect.bottom+3)+'px;width:'+Math.min(window.innerWidth-Math.max(8,rect.left)-8,Math.max(260,rect.width))+'px;max-height:min(360px,calc(100vh - '+(rect.bottom+16)+'px));overflow:auto;background:#fff;color:#14243a;border:1px solid #cbd5e1;border-radius:9px;box-shadow:0 12px 30px rgba(15,23,42,.22);padding:4px';
  items.forEach((item,index)=>{
   const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;padding:3px;border-bottom:1px solid #edf1f5';
   const choose=document.createElement('button');choose.type='button';choose.dataset.catalogSelect='1';choose.id='catalog-suggestion-'+index;choose.setAttribute('role','option');choose.setAttribute('aria-selected','false');choose.textContent=item.description;choose.style.cssText='flex:1;min-width:0;text-align:left;border:0;background:transparent;color:#14243a;padding:9px 7px;font:inherit;font-size:12px;cursor:pointer;overflow-wrap:anywhere';
   choose.addEventListener('pointerdown',e=>e.preventDefault());choose.addEventListener('click',()=>{input.value=item.description;input.dispatchEvent(new Event('input',{bubbles:true}));closeCatalogPicker();activeCatalogIndex=-1;input.removeAttribute('aria-activedescendant');input.focus()});
   const del=document.createElement('button');del.type='button';del.textContent='×';del.title='Excluir '+item.description;del.setAttribute('aria-label','Excluir '+item.description);del.style.cssText='flex:0 0 30px;width:30px;height:30px;border:1px solid #fecaca;border-radius:7px;background:#fff1f2;color:#b42318;font-size:20px;font-weight:800;line-height:1;cursor:pointer';
   del.addEventListener('pointerdown',e=>e.preventDefault());del.addEventListener('click',async()=>{
    if(!confirm('Excluir "'+item.description+'" da lista de serviços e produtos?\\n\\nOs lançamentos antigos não serão apagados.'))return;
    del.disabled=true;del.textContent='…';const result=await sb.from('catalog_items').delete().eq('id',item.id).eq('company_id',company.id);
    if(result.error){del.disabled=false;del.textContent='×';toast('Não foi possível excluir: '+result.error.message);return}
    catalog=catalog.filter(x=>String(x.id)!==String(item.id));closeCatalogPicker();activeCatalogIndex=-1;toast('Serviço removido do catálogo');input.focus();render();
   });
   row.append(choose,del);panel.appendChild(row);
  });
  document.body.appendChild(panel);catalogPicker=panel;catalogPickerInput=input;
 };
 input.addEventListener('focus',render);input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(catalogPicker){e.preventDefault();closeCatalogPicker();activeCatalogIndex=-1;input.removeAttribute('aria-activedescendant')}return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   const options=getOptions();if(!options.length)return;
   e.preventDefault();e.stopPropagation();
   const delta=e.key==='ArrowDown'?1:-1;
   highlight(activeCatalogIndex<0?(delta>0?0:options.length-1):Math.max(0,Math.min(options.length-1,activeCatalogIndex+delta)));
   return;
  }
  if(e.key==='Enter'&&catalogPicker){
   if(chooseActive()){e.preventDefault();e.stopPropagation()}
  }
 });
}

document.addEventListener('pointerdown',e=>{if(catalogPicker&&!catalogPicker.contains(e.target)&&e.target!==catalogPickerInput)closeCatalogPicker()});
window.addEventListener('resize',closeCatalogPicker);

let activeClientSuggestion=-1;
function clientSuggestionButtons(){return [...$('clientSug').querySelectorAll('button[data-id]')]}
function highlightClientSuggestion(index){
  const buttons=clientSuggestionButtons();
  if(!buttons.length){activeClientSuggestion=-1;return}
  activeClientSuggestion=Math.max(0,Math.min(index,buttons.length-1));
  buttons.forEach((b,i)=>{
    const active=i===activeClientSuggestion;
    b.classList.toggle('keyboard-active',active);
    b.setAttribute('aria-selected',active?'true':'false');
    b.style.background=active?'#dceaff':'';
    b.style.outline=active?'2px solid #3478c8':'';
    b.style.outlineOffset=active?'-2px':'';
  });
  $('clientInput').setAttribute('aria-activedescendant',buttons[activeClientSuggestion].id||(buttons[activeClientSuggestion].id='client-suggestion-'+activeClientSuggestion));
}
function chooseActiveClientSuggestion(){
  const buttons=clientSuggestionButtons();
  if(activeClientSuggestion<0||!buttons[activeClientSuggestion])return false;
  buttons[activeClientSuggestion].click();
  activeClientSuggestion=-1;
  $('clientInput').removeAttribute('aria-activedescendant');
  return true;
}
$('clientInput').oninput=()=>{
  activeClientSuggestion=-1;
  $('clientInput').removeAttribute('aria-activedescendant');
  const q=$('clientInput').value.toLowerCase().trim();
  if(!q){$('clientSug').classList.add('hidden');return}
  const a=clients.filter(c=>[c.name,c.reason_social,c.razao_social].some(v=>String(v||'').toLowerCase().includes(q))).slice(0,8);
  $('clientSug').innerHTML=a.map((c,i)=>'<button type="button" tabindex="-1" id="client-suggestion-'+i+'" data-id="'+c.id+'"><b>'+esc(c.name||'')+'</b><small style="display:block;color:var(--muted)">'+esc(c.reason_social||c.razao_social||'')+'</small><small style="display:block;color:var(--muted)">'+esc(c.phone||c.whatsapp||'')+'</small></button>').join('')||'<div style="padding:11px;color:var(--muted)">Nenhum cliente encontrado</div>';
  $('clientSug').classList.remove('hidden');
  $('clientSug').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const selected=clients.find(c=>c.id===b.dataset.id);
    if(selected){$('clientInput').value=String(selected.name||'').trim();$('clientInput').dataset.selectedClientId=selected.id;}
    $('clientSug').classList.add('hidden');
    activeClientSuggestion=-1;
    $('clientInput').removeAttribute('aria-activedescendant');
  });
};
$('clientInput').addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    const buttons=clientSuggestionButtons();
    if(!buttons.length)return;
    e.preventDefault();
    if($('clientSug').classList.contains('hidden'))$('clientSug').classList.remove('hidden');
    const next=activeClientSuggestion<0?(e.key==='ArrowDown'?0:buttons.length-1):activeClientSuggestion+(e.key==='ArrowDown'?1:-1);
    highlightClientSuggestion((next+buttons.length)%buttons.length);
  }else if(e.key==='Tab'&&!e.shiftKey&&!$('clientSug').classList.contains('hidden')){
    const buttons=clientSuggestionButtons();
    if(buttons.length){
      e.preventDefault();
      e.stopPropagation();
      if(activeClientSuggestion<0)highlightClientSuggestion(0);
      chooseActiveClientSuggestion();
      requestAnimationFrame(()=>{
        const form=$('order');
        const focusable=[...form.querySelectorAll('input:not([type="hidden"]),select,textarea,button,[tabindex]:not([tabindex="-1"])')]
          .filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
        const index=focusable.indexOf($('clientInput'));
        const next=focusable.slice(index+1).find(el=>el!==$('clientSug')&&!el.closest('#clientSug'));
        if(next)next.focus();
      });
    }
  }else if(e.key==='Enter'&&!$('clientSug').classList.contains('hidden')&&activeClientSuggestion>=0){
    e.preventDefault();
    chooseActiveClientSuggestion();
  }else if(e.key==='Escape'&&!$('clientSug').classList.contains('hidden')){
    e.preventDefault();
    $('clientSug').classList.add('hidden');
    activeClientSuggestion=-1;
    $('clientInput').removeAttribute('aria-activedescendant');
  }
});
document.addEventListener('click',e=>{if(!e.target.closest('.search')){$('clientSug').classList.add('hidden');activeClientSuggestion=-1;$('clientInput').removeAttribute('aria-activedescendant')}});

$('order').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'){if(e.target.id==='add'){e.preventDefault();addRow();requestAnimationFrame(()=>{const rows=document.querySelectorAll('#rows .svc-row');rows[rows.length-1]?.querySelector('.desc')?.focus()});return}e.preventDefault();const f=[...$('order').querySelectorAll('input,select,button')].filter(x=>!x.disabled);const i=f.indexOf(e.target);if(i>=0&&f[i+1])f[i+1].focus()}};
async function saveCatalog(a){for(const x of a){if(!x.description||catalog.some(c=>c.description.toLowerCase()===x.description.toLowerCase()))continue;const r=await sb.from('catalog_items').insert({company_id:company.id,description:x.description,type:'servico'}).select().single();if(!r.error&&r.data)catalog.unshift(r.data)}updateCatalog()}
$('order').onsubmit=async e=>{
  e.preventDefault();
  const printReceiptAfterSave=!!window.__printReceiptAfterSave;
  window.__printReceiptAfterSave=false;
  if(!company)return toast('Escolha a empresa primeiro');
  const a=rowItems();
  if(!a.length)return toast('Adicione pelo menos um serviço ou produto');
  cloud('Salvando...');

  /* Cadastro do cliente e lançamento são salvos na mesma rotina.
     Os dados da consulta CNPJ são persistidos antes de criar/atualizar a OS. */
  const clientName=$('clientInput').value.trim();
  const field=id=>(document.getElementById(id)?.value||'').trim();
  const clientFields=Object.fromEntries(Object.entries({
    reason_social:field('launchClientReasonSocial'),
    cpf_cnpj:field('launchClientCnpj'),
    phone:field('launchClientPhone'),
    email:field('launchClientEmail'),
    cep:field('launchClientCep'),
    address:field('launchClientAddress'),
    address_number:field('launchClientNumber'),
    neighborhood:field('launchClientNeighborhood'),
    complement:field('launchClientComplement'),
    city:field('launchClientCity'),
    uf:field('launchClientUf').toUpperCase()
  }).filter(([,v])=>v!==''));

  let c=null;
  try{
    if(clientName){
      const norm=v=>String(v||'').trim().toLocaleLowerCase('pt-BR');
      const digits=v=>String(v||'').replace(/\D/g,'');
      const selectedId=$('clientInput').dataset.selectedClientId||'';
      const cnpj=digits(clientFields.cpf_cnpj);
      c=clients.find(x=>selectedId&&String(x.id)===String(selectedId))
        ||clients.find(x=>[x.name,x.reason_social].some(v=>norm(v)===norm(clientName)));
      if(!c&&cnpj.length>=11)c=clients.find(x=>digits(x.cpf_cnpj)===cnpj)||null;

      if(!c&&cnpj.length>=11){
        const lookup=await sb.from('clients').select('*')
          .eq('company_id',company.id).eq('cpf_cnpj',clientFields.cpf_cnpj).limit(1);
        if(lookup.error)throw lookup.error;
        c=lookup.data?.[0]||null;
      }

      if(c){
        const updateData={...clientFields};
        if(!c.name)updateData.name=clientName;
        if(Object.keys(updateData).length){
          const saved=await sb.from('clients').update(updateData)
            .eq('id',c.id).eq('company_id',company.id).select().single();
          if(saved.error)throw saved.error;
          c=saved.data;
          const index=clients.findIndex(x=>String(x.id)===String(c.id));
          if(index>=0)clients[index]=c;else clients.unshift(c);
        }
      }else{
        const saved=await sb.from('clients').insert({
          company_id:company.id,name:clientName,...clientFields
        }).select().single();
        if(saved.error)throw saved.error;
        c=saved.data;
        clients.unshift(c);
      }
    }
  }catch(err){
    console.error('[Radiadores Moura] Falha ao salvar cadastro completo do cliente:',err);
    cloud('Erro ao salvar cliente',false);
    return toast('Cadastro do cliente não foi salvo. O lançamento não foi gravado. Detalhe: '+(err?.message||err));
  }

  const sale=a.reduce((s,x)=>s+x.sale_value,0);
  const cost=a.reduce((s,x)=>s+x.cost_value,0);
  const tax=a.reduce((s,x)=>s+x.sale_value*x.tax_rate/100,0);
  const payment=String($('payment').value||'').trim();
  const p=sanitizeDates({
    company_id:company.id,client_id:c?.id||null,
    entry_date:$('entry').value||null,
    exit_date:$('notDelivered')?.checked?null:($('exit').value||null),
    client_name:clientName,vehicle_make_model:$('vehicle').value.trim(),
    plate:$('plate').value.trim(),pedido:$('pedido').value.trim(),
    payment_status:payment||null,total_sale:sale,total_cost:cost,
    total_tax:tax,net_profit:sale-cost-tax,
    notes:$('orderNotes')?.value.trim()||''
  });
  let r=editing
    ?await sb.from('orders').update(p).eq('id',editing.id).select().single()
    :await sb.from('orders').insert(p).select().single();
  if(r.error){
    cloud('Erro ao salvar',false);
    return toast('Erro ao salvar lançamento: '+r.error.message);
  }
  if(editing){
    const dr=await sb.from('order_items').delete().eq('order_id',editing.id);
    if(dr.error){
      cloud('Erro ao salvar',false);
      return toast('Erro ao atualizar serviços: '+dr.error.message);
    }
  }
  const ir=await sb.from('order_items').insert(a.map(x=>({...x,order_id:r.data.id})));
  if(ir.error){
    cloud('Erro ao salvar',false);
    return toast('Lançamento salvo, mas os serviços falharam: '+ir.error.message);
  }
  const photoSave=await window.saveOrderPhotos?.(r.data.id);
  if(photoSave&&!photoSave.ok){
    editing=r.data;cloud('Lançamento salvo; fotos pendentes',false);
    return toast('A OS foi salva, mas houve falha nas fotos. Corrija o envio e salve novamente: '+photoSave.error);
  }
  await saveCatalog(a);
  editing=null;
  clearOrder();
  await loadData();
  toast('Lançamento salvo na nuvem');
  if(printReceiptAfterSave&&typeof window.printServiceReceipt==='function'){
    setTimeout(()=>window.printServiceReceipt(r.data.id),250);
  }
};
function clearOrder(){editing=null;$('clientInput').removeAttribute('data-selected-client-id');$('order').reset();$('entry').value=today();$('exit').value=today();if($('notDelivered')){$('notDelivered').checked=false;$('exit').disabled=false}$('rows').innerHTML='';addRow();$('payment').value='';if($('clientSug'))$('clientSug').classList.add('hidden');if($('orderNotes'))$('orderNotes').value='';if($('discountPercent'))$('discountPercent').value='';window.resetOrderPhotos?.();calc()}$('clear').onclick=clearOrder;
 $('notDelivered')?.addEventListener('change',()=>{if($('notDelivered').checked){$('exit').value='';$('exit').disabled=true}else{$('exit').disabled=false;$('exit').value=today()}});
const paymentFlag=()=>'';
function renderLaunches(){
  updateCatalog();
  const q=($('launchSearch').value||'').toLowerCase();
  const a=orders.filter(o=>(!window.calendarSelectedExitDate||o.exit_date===window.calendarSelectedExitDate)&&[o.client_name,o.vehicle_make_model,o.plate,...(o.order_items||[]).map(i=>i.description)].join(' ').toLowerCase().includes(q));
  $('count').textContent=a.length+' lançamento(s)';
  $('launchList').innerHTML=a.map(o=>{
    const st=(o.order_items||[])[0]?.service_status||'Liberado';
    const cl=slug(st);
    const payStatus=String(o.payment_status||'EM ABERTO').trim();
    const pc=payStatus==='FALTA ACERTAR'?'payment-falta-acertar':(payStatus==='EM ABERTO'?'payment-em-aberto':'');
    const gross=Number(o.total_sale||0);
    const net=Number(o.net_profit||0);
    const note=String(o.notes||'').trim();
    return `<article class="launch ${cl} ${pc}" data-id="${o.id}"><div class="ltop"><div><div class="lname">${esc(o.client_name||'Sem cliente')}</div><div class="meta">${o.entry_date||''} • Saída ${o.exit_date||''}${o.vehicle_make_model?' • '+esc(o.vehicle_make_model):''}${o.plate?' • '+esc(o.plate):''}</div></div><div class="launch-values"><b>${money(gross)}</b><span>${money(net)}</span><em>Líquido</em></div></div><div class="chips">${(o.order_items||[]).map(i=>`<span class="chip ${slug(i.service_status)}">${esc(i.description)} • ${esc(i.service_status)}</span>`).join('')}<span class="chip">${paymentFlag(o)}${esc(o.payment_status||'EM ABERTO')}</span></div>${note?`<div class="launch-observation-card"><span>⚠ Observação:</span> ${esc(note)}</div>`:''}</article>`
  }).join('')||'<div class="empty">Nenhum lançamento encontrado.</div>';
  $('launchList').querySelectorAll('.launch').forEach(x=>x.onclick=()=>editOrder(x.dataset.id));
}
$('launchSearch').oninput=renderLaunches;async function editOrder(id){const o=orders.find(x=>String(x.id)===String(id));if(!o)return;editing=o;if(o.client_id)$('clientInput').dataset.selectedClientId=o.client_id;else $('clientInput').removeAttribute('data-selected-client-id');$('entry').value=o.entry_date||'';$('exit').value=o.exit_date||'';if($('notDelivered')){$('notDelivered').checked=!o.exit_date;$('exit').disabled=!o.exit_date;}$('clientInput').value=o.client_name||'';$('vehicle').value=o.vehicle_make_model||'';$('plate').value=o.plate||'';$('pedido').value=o.pedido||'';$('payment').value=o.payment_status||'';$('orderNotes').value=o.notes||'';$('rows').innerHTML='';(o.order_items||[]).forEach(addRow);if(!o.order_items?.length)addRow();clearEmptyTaxFields($('rows'));requestAnimationFrame(()=>clearEmptyTaxFields($('rows')));window.loadOrderPhotos?.(id);scrollTo({top:0,behavior:'smooth'})}
function renderClients(){const q=($('clientSearch').value||'').toLowerCase();const a=clients.filter(c=>[c.name,c.reason_social,c.razao_social].some(v=>String(v||'').toLowerCase().includes(q)));$('clientGrid').innerHTML=a.map(c=>'<div class="client" data-id="'+c.id+'"><b>'+esc(c.name||'')+'</b><small>'+esc(c.reason_social||c.razao_social||'')+'</small><small>'+esc(c.phone||c.whatsapp||c.email||'Sem contato')+'</small><small>'+esc(c.city||'')+'</small></div>').join('')||'<div class="empty" style="grid-column:1/-1">Nenhum cliente cadastrado.</div>';$('clientGrid').querySelectorAll('.client').forEach(x=>x.onclick=()=>openClient(x.dataset.id))}$('clientSearch').oninput=renderClients;
function openClient(id=''){const c=clients.find(x=>x.id===id);$('clientTitle').textContent=c?'Editar cliente':'Novo cliente';$('clientId').value=c?.id||'';$('clientName').value=c?.name||'';$('clientReasonSocial').value=c?.reason_social||'';$('doc').value=c?.cpf_cnpj||'';$('phone').value=c?.phone||'';$('whatsapp').value=c?.whatsapp||'';$('mail').value=c?.email||'';$('address').value=c?.address||'';$('addressNumber').value=c?.address_number||'';$('neighborhood').value=c?.neighborhood||'';$('complement').value=c?.complement||'';$('clientCep').value=c?.cep||'';$('city').value=c?.city||'';$('uf').value=c?.uf||'';$('notes').value=c?.notes||'';$('clientModal').classList.remove('hidden')}$('newClient').onclick=()=>openClient();$('closeClient').onclick=$('cancelClient').onclick=()=>$('clientModal').classList.add('hidden');
$('clientForm').onsubmit=async e=>{e.preventDefault();const p={company_id:company.id,name:$('clientName').value.trim(),reason_social:$('clientReasonSocial').value.trim(),cpf_cnpj:$('doc').value.trim(),phone:$('phone').value.trim(),whatsapp:$('whatsapp').value.trim(),email:$('mail').value.trim(),address:$('address').value.trim(),address_number:$('addressNumber').value.trim(),neighborhood:$('neighborhood').value.trim(),complement:$('complement').value.trim(),cep:$('clientCep').value.trim(),city:$('city').value.trim(),uf:$('uf').value.trim().toUpperCase(),notes:$('notes').value.trim()},id=$('clientId').value,r=id?await sb.from('clients').update(p).eq('id',id).select().single():await sb.from('clients').insert(p).select().single();if(r.error)return toast(r.error.message);$('clientModal').classList.add('hidden');await loadData();toast('Cliente salvo')};
function balancePeriodBounds(){const refValue=$('balanceDate')?.value||today();const ref=new Date(refValue+'T00:00:00');if(period==='all')return [null,null];if(period==='custom'){const a=$('balanceStart')?.value||'',b=$('balanceEnd')?.value||'';return [a||null,b||null]}if(period==='day')return [refValue,refValue];if(period==='month'){const start=new Date(ref.getFullYear(),ref.getMonth(),1),end=new Date(ref.getFullYear(),ref.getMonth()+1,0);return [start.toISOString().slice(0,10),end.toISOString().slice(0,10)]}if(period==='year'){return [ref.getFullYear()+'-01-01',ref.getFullYear()+'-12-31']}const start=new Date(ref);const day=start.getDay()||7;start.setDate(start.getDate()-day+1);const end=new Date(start);end.setDate(start.getDate()+6);return [start.toISOString().slice(0,10),end.toISOString().slice(0,10)]}
function setupBalanceMonthFilter(){
  const yearSel=$('balanceMonthYear'),box=$('balanceMonths');if(!yearSel||!box)return;
  const ref=$('balanceDate')?.value||today(), currentYear=Number(String(ref).slice(0,4))||new Date().getFullYear();
  const years=[currentYear-2,currentYear-1,currentYear,currentYear+1,currentYear+2];
  yearSel.innerHTML=years.map(y=>'<option value="'+y+'"'+(y===currentYear?' selected':'')+'>'+y+'</option>').join('');
  const names=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  function draw(){
    const y=Number(yearSel.value);
    box.innerHTML=names.map((name,m)=>{
      const active=period==='month'&&String($('balanceDate')?.value||'').slice(0,7)===y+'-'+String(m+1).padStart(2,'0');
      return '<button type="button" class="btn month-choice'+(active?' active':'')+'" data-month="'+m+'">'+name+'</button>';
    }).join('');
    box.querySelectorAll('.month-choice').forEach(btn=>btn.addEventListener('click',()=>{
      const m=Number(btn.dataset.month),y=Number(yearSel.value);
      $('balanceDate').value=y+'-'+String(m+1).padStart(2,'0')+'-01';
      $('balanceStart').value='';$('balanceEnd').value='';
      period='month';
      document.querySelectorAll('.period').forEach(x=>x.classList.toggle('active',x.dataset.p==='month'));
      draw();renderBalance();
    }));
  }
  yearSel.addEventListener('change',draw);draw();
}
function inPeriod(o){const d=String(o?.exit_date||'').slice(0,10);if(!d)return false;const [a,b]=balancePeriodBounds();return (!a||d>=a)&&(!b||d<=b)}
function renderBalance(){renderAdvancedBalance();setupBalanceMonthFilter()}
function renderAll(){renderLaunches();renderClients();calc();renderBalance();window.renderCalendar?.()}$('balanceDate').onchange=renderBalance;document.querySelectorAll('.period').forEach(b=>b.onclick=()=>{document.querySelectorAll('.period').forEach(x=>x.classList.remove('active'));b.classList.add('active');period=b.dataset.p;renderBalance()});document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));$(b.dataset.view).classList.add('active');if(b.dataset.view==='balance')renderBalance()});init();


/* ===== Navegação por teclado: campos de lançamento/edição e seleção de cartões ===== */
(function installKeyboardNavigation(){
  const isField=el=>el&&el.matches?.('input,select,textarea')&&!el.disabled&&!el.readOnly&&el.offsetParent!==null;
  const formFields=form=>[...form.querySelectorAll('input,select,textarea')].filter(isField);
  const visibleCards=()=>[...document.querySelectorAll('#launchList .launch')].filter(x=>x.offsetParent!==null);
  let selectedCardId=null;
  let selectedCardDocumentTop=null;
  let selectedCardScrollFrame=0;

  function updateSelectedCardPin(){
    if(selectedCardScrollFrame)return;
    selectedCardScrollFrame=requestAnimationFrame(()=>{
      selectedCardScrollFrame=0;
      if(!selectedCardId||selectedCardDocumentTop===null)return;
      const card=visibleCards().find(x=>x.dataset.id===selectedCardId);
      if(!card)return;
      const header=document.querySelector('.top');
      const topLimit=(header?.getBoundingClientRect().bottom||0)+10;
      const shouldPin=window.scrollY+topLimit>=selectedCardDocumentTop;
      card.classList.toggle('scroll-pinned',shouldPin);
      const stickyTop=Math.max(8,topLimit);
      document.documentElement.style.setProperty('--selected-card-sticky-top',stickyTop+'px');
    });
  }
  window.addEventListener('scroll',updateSelectedCardPin,{passive:true});
  window.addEventListener('resize',updateSelectedCardPin);

  function keepSelectedCardVisible(card){
    if(!card)return;
    requestAnimationFrame(()=>{
      const header=document.querySelector('.top');
      const topLimit=(header?.getBoundingClientRect().bottom||0)+14;
      const bottomLimit=(window.innerHeight||document.documentElement.clientHeight)-14;
      const rect=card.getBoundingClientRect();
      let offset=0;
      if(rect.height>bottomLimit-topLimit){
        offset=rect.top-topLimit;
      }else if(rect.top<topLimit){
        offset=rect.top-topLimit;
      }else if(rect.bottom>bottomLimit){
        offset=rect.bottom-bottomLimit;
      }
      if(Math.abs(offset)>1)window.scrollBy({top:offset,behavior:'smooth'});
    });
  }

  function setSelectedCard(card,focus=true){
    const cards=visibleCards();
    cards.forEach(c=>{c.classList.remove('keyboard-selected','scroll-pinned');c.setAttribute('aria-selected','false')});
    if(!card){selectedCardId=null;selectedCardDocumentTop=null;return;}
    selectedCardId=card.dataset.id||null;
    card.classList.add('keyboard-selected');
    card.setAttribute('aria-selected','true');
    selectedCardDocumentTop=card.getBoundingClientRect().top+window.scrollY;
    updateSelectedCardPin();
    if(focus){
      card.focus({preventScroll:true});
      keepSelectedCardVisible(card);
    }
  }

  function selectCard(delta){
    const cards=visibleCards();
    if(!cards.length)return false;
    let i=cards.findIndex(c=>c.dataset.id===selectedCardId);
    if(i<0)i=delta>0?-1:cards.length;
    i=Math.max(0,Math.min(cards.length-1,i+delta));
    setSelectedCard(cards[i]);
    return true;
  }

  function nearestField(current,fields,key){
    const r=current.getBoundingClientRect();
    const cx=r.left+r.width/2,cy=r.top+r.height/2;
    const candidates=fields.filter(x=>x!==current).map(el=>{
      const q=el.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
      const dx=x-cx,dy=y-cy;
      let primary,secondary;
      if(key==='ArrowLeft'||key==='ArrowRight'){
        if(key==='ArrowLeft'&&dx>=-1)return null;
        if(key==='ArrowRight'&&dx<=1)return null;
        const vertical=Math.abs(dy);
        const horizontal=Math.abs(dx);
        primary=horizontal; secondary=vertical;
        const sameRow=(Math.max(r.top,q.top)<=Math.min(r.bottom,q.bottom)+8);
        return {el,score:(sameRow?0:500)+primary+secondary*3};
      }
      if(key==='ArrowUp'&&dy>=-1)return null;
      if(key==='ArrowDown'&&dy<=1)return null;
      const horizontal=Math.abs(dx),vertical=Math.abs(dy);
      primary=vertical; secondary=horizontal;
      const sameColumn=(Math.max(r.left,q.left)<=Math.min(r.right,q.right)+14);
      return {el,score:(sameColumn?0:500)+primary+secondary*3};
    }).filter(Boolean).sort((a,b)=>a.score-b.score);
    return candidates[0]?.el||null;
  }

  function moveField(current,key){
    const form=current.closest('#order,#fixEditForm');
    if(!form)return false;
    const fields=formFields(form);
    if(!fields.includes(current))return false;
    const next=nearestField(current,fields,key);
    if(!next)return false;
    next.focus();
    if(next.select && (next.tagName==='INPUT'||next.tagName==='TEXTAREA') && next.type!=='date' && next.type!=='checkbox')next.select();
    return true;
  }

  document.addEventListener('keydown',e=>{
    const key=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(key))return;
    const target=e.target;

    // Dentro dos formulários de Novo lançamento e Editar: as quatro setas navegam entre campos.
    if(target.closest?.('#order,#fixEditForm') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key) && isField(target)){
      if(moveField(target,key))e.preventDefault();
      return;
    }

    // Dentro da lista de lançamentos: ↑/↓ selecionam os cartões.
    const card=target.closest?.('#launchList .launch');
    if(card && (key==='ArrowUp'||key==='ArrowDown')){
      setSelectedCard(card,false);
      if(selectCard(key==='ArrowDown'?1:-1))e.preventDefault();
      return;
    }

    // Se a lista estiver focada, ↑/↓ começam a seleção pelo primeiro/último cartão.
    if((target===document.body||target===$('launchList')) && (key==='ArrowUp'||key==='ArrowDown')){
      if(selectCard(key==='ArrowDown'?1:-1))e.preventDefault();
    }

    // Enter no cartão selecionado abre a edição.
    if(card && key==='Enter' && !target.closest('button,input,select,textarea')){
      const id=card.dataset.id;
      if(id && typeof openFix==='function')openFix(id);
      else if(id && typeof editOrder==='function')editOrder(id);
      e.preventDefault();
    }
  });

  document.addEventListener('click',e=>{
    const card=e.target.closest?.('#launchList .launch');
    if(card)setSelectedCard(card,false);
  },true);

  const prepareCards=()=>document.querySelectorAll('#launchList .launch').forEach(card=>{
    card.tabIndex=0;
    card.setAttribute('role','option');
    card.setAttribute('aria-selected',card.classList.contains('keyboard-selected')?'true':'false');
  });
  const list=$('launchList');
  if(list){prepareCards();new MutationObserver(prepareCards).observe(list,{childList:true,subtree:true})}
})();

/* ===== Módulo de serviços e financeiro ===== */
const paymentColors={'EM ABERTO':'pending','FALTA ACERTAR':'falta-acertar','Dinheiro':'cash','Cartão':'card','Pix':'pix','Cheque':'check','Carteira':'wallet','Boleto':'boleto','Notinha':'notinha'};
function allServiceRows(){return orders.flatMap(o=>(o.order_items||[]).map(i=>({...i,order:o})))}
function renderAllServices(){
  const q=($('allServicesSearch')?.value||'').toLowerCase().trim();
  const pf=$('servicePaymentFilter')?.value||'';
  const sf=$('serviceStatusFilter')?.value||'';
  const normStatus=v=>{const s=String(v||'').trim().toLowerCase().replace(/\s+/g,' ');return s==='pronto/entregue'||s==='pronto entregue'?'pronto entregue':s};
  const shortDate=v=>{if(!v)return '—';const s=String(v).slice(0,10);const m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+m[1]:s};
  const matches=orders.filter(o=>{const items=o.order_items||[];const text=[o.client_name,o.vehicle_make_model,o.plate,o.pedido,o.numero_lancamento,...items.map(i=>i.description)].join(' ').toLowerCase();return (!q||text.includes(q))&&(!pf||(o.payment_status||'EM ABERTO')===pf)&&(!sf||items.some(i=>normStatus(i.service_status)===normStatus(sf)))});
  const groups=new Map();
  matches.forEach(o=>{const os=String(o.numero_lancamento||'').trim();const key=os?'os:'+os:'record:'+String(o.id);if(!groups.has(key))groups.set(key,{os,orders:[]});groups.get(key).orders.push(o)});
  const grouped=[...groups.values()].map(g=>{g.orders.sort((x,y)=>String(y.exit_date||'').localeCompare(String(x.exit_date||''))||String(y.entry_date||'').localeCompare(String(x.entry_date||'')));const dates=g.orders.map(o=>String(o.exit_date||'').trim()).filter(Boolean).sort().reverse();g.sortDate=dates[0]||'';g.sortEntry=g.orders.map(o=>String(o.entry_date||'')).sort().reverse()[0]||'';return g}).sort((x,y)=>x.sortDate!==y.sortDate?y.sortDate.localeCompare(x.sortDate):y.sortEntry.localeCompare(x.sortEntry));
  const dayKey=g=>{const d=String(g.sortDate||'').trim();return /^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(0,10):''};
  const dayLabel=d=>{if(!d)return 'Sem data';const p=d.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:d};
  let lastDay=null;
  const html=grouped.map(g=>{
    const day=dayKey(g),separator=day!==lastDay?'<div class="service-day-separator"><span>'+esc(dayLabel(day))+'</span></div>':'';lastDay=day;
    const gross=g.orders.reduce((n,o)=>n+Number(o.total_sale??(o.order_items||[]).reduce((z,i)=>z+Number(i.sale_value||0),0)),0);
    const net=g.orders.reduce((n,o)=>n+Number(o.net_profit??(o.order_items||[]).reduce((z,i)=>z+Number(i.sale_value||0)-Number(i.cost_value||0)-Number(i.freight_value||0)-Number(i.sale_value||0)*Number(i.tax_rate||0)/100,0)),0);
    const pays=[...new Set(g.orders.map(o=>String(o.payment_status||'EM ABERTO').trim()))];const pay=pays.length===1?pays[0]:'Pagamentos variados';
    const paymentClass=pays.some(p=>p.toUpperCase()==='FALTA ACERTAR')?'payment-falta-acertar':(pays.some(p=>p.toUpperCase()==='EM ABERTO')?'payment-em-aberto':'payment-paid');
    const clients=[...new Set(g.orders.map(o=>String(o.client_name||'Sem cliente').trim()))];
    const vehicles=[...new Set(g.orders.map(o=>[o.vehicle_make_model,o.plate].filter(Boolean).join(' • ')).filter(Boolean))];
    const entries=[...new Set(g.orders.map(o=>shortDate(o.entry_date)).filter(d=>d!=='—'))];const exits=[...new Set(g.orders.map(o=>o.exit_date?shortDate(o.exit_date):'Ainda não entregue'))];
    const ordersMarkup=g.orders.map(o=>{const items=o.order_items||[];const veh=[o.vehicle_make_model,o.plate].filter(Boolean).join(' • ');const note=String(o.notes||'').trim();return '<section class="service-os-record"><div class="service-os-record-head"><div class="service-os-record-client"><b>'+esc(o.client_name||'Sem cliente')+'</b>'+(veh?'<small>'+esc(veh)+'</small>':'')+'<small>Entrada '+esc(shortDate(o.entry_date))+' · '+esc(o.exit_date?'Saída '+shortDate(o.exit_date):'Serviço ainda não entregue')+'</small></div><span class="service-order-payment">'+esc(o.payment_status||'EM ABERTO')+'</span><button type="button" class="service-order-edit" data-edit="'+esc(o.id)+'">Editar</button></div><div class="service-order-items">'+items.map(i=>'<div class="service-order-item"><span class="service-order-description">'+esc(i.description||'Sem descrição')+'</span><span class="service-order-item-sale">'+money(i.sale_value)+'</span><button type="button" class="service-copy-item" data-copy-description="'+esc(i.description||'Sem descrição')+'" data-copy-value="'+esc(money(i.sale_value))+'" title="Copiar descrição e valor final" style="padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#334155;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap">Copiar</button><span class="status-badge status-'+slug(i.service_status||'Pronto entregue')+'">'+esc(i.service_status||'Pronto entregue')+'</span></div>').join('')+'</div>'+(note?'<div class="service-order-note"><b>Observação:</b> '+esc(note)+'</div>':'')+'</section>'}).join('');
    return separator+'<article class="service-order-card '+paymentClass+'"><div class="service-order-top"><div class="service-order-date"><div class="service-order-dates"><span>Ordem de serviço</span><b>'+(g.os?'OS '+esc(g.os):'Sem número de OS')+'</b><span>'+g.orders.length+' lançamento(s)</span></div></div><div class="service-order-main"><b class="service-order-client">'+esc(clients.join(' / '))+'</b>'+(vehicles.length?'<small>'+esc(vehicles.join(' / '))+'</small>':'')+'<small>Entrada: '+esc(entries.join(', ')||'—')+' · Saída: '+esc(exits.join(', ')||'—')+'</small></div><div class="service-order-totals"><span>Venda total <b>'+money(gross)+'</b></span><span>Lucro líquido <b>'+money(net)+'</b></span></div></div><div class="service-os-records">'+ordersMarkup+'</div></article>';
  }).join('');
  $('allServicesList').innerHTML=html||'<div class="empty">Nenhum serviço encontrado.</div>';
  $('allServicesList').querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const id=b.dataset.edit;if(typeof openFix==='function')openFix(id);else if(typeof editOrder==='function')editOrder(id)}));
  $('allServicesList').querySelectorAll('.service-copy-item').forEach(button=>button.addEventListener('click',async e=>{
    e.preventDefault();e.stopPropagation();
    const copied=String(button.dataset.copyDescription||'')+' - '+String(button.dataset.copyValue||'');
    try{
      if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(copied);
      else {
        const field=document.createElement('textarea');field.value=copied;field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();
        const ok=document.execCommand('copy');field.remove();if(!ok)throw new Error('Cópia indisponível');
      }
      if(typeof toast==='function')toast('Descrição e valor copiados.');
    }catch(error){if(typeof toast==='function')toast('Não foi possível copiar.');else alert('Não foi possível copiar.');}
  }));
}
function balancePeriodOrders(){return orders.filter(inPeriod)}
function balancePeriodServices(includeHidden=false){
  const [startDate,endDate]=balancePeriodBounds();
  if(typeof window.calculateFinancialPeriod!=='function')return [];
  return window.calculateFinancialPeriod(orders,startDate,endDate,includeHidden).rows;
}
function renderAdvancedBalance(){
  const [startDate,endDate]=balancePeriodBounds();
  const visibleCalc=window.calculateFinancialPeriod(orders,startDate,endDate,false);
  const realCalc=window.calculateFinancialPeriod(orders,startDate,endDate,true);
  const rows=visibleCalc.rows,realRows=realCalc.rows;
  const sale=visibleCalc.totals.gross,discount=visibleCalc.totals.discounts;
  const cost=visibleCalc.totals.cost,freight=visibleCalc.totals.freight,tax=visibleCalc.totals.tax;
  const profit=visibleCalc.totals.profit,margin=visibleCalc.totals.margin;
  const realSale=realCalc.totals.gross,realProfit=realCalc.totals.profit;
  const hiddenRows=realRows.filter(r=>r.order.exclude_from_balance);
  const hiddenSale=hiddenRows.reduce((s,r)=>s+r.sale,0);
  const hiddenProfit=hiddenRows.reduce((s,r)=>s+(r.profit||0),0);
  const summary=$('realBalanceSummary');
  if(summary){ const isAdmin=typeof window.__adminMode==='function'&&window.__adminMode(); if(!isAdmin){summary.classList.add('hidden');summary.innerHTML='';} else {summary.classList.remove('hidden'); summary.innerHTML='<div style="margin-bottom:12px"><h3 style="margin:0">Resumo financeiro</h3><p style="margin:4px 0 0;color:var(--muted);font-size:13px">Comparação do período selecionado, com e sem os serviços ocultados pelo Administrador.</p></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"><div style="padding:14px;border:1px solid var(--line);border-radius:12px"><small>💰 Valor real — todos os serviços</small><b style="display:block;font-size:22px;margin-top:5px">'+money(realSale)+'</b><span style="font-size:12px;color:var(--muted)">Lucro líquido: '+money(realProfit)+' • '+realRows.length+' serviços</span></div><div style="padding:14px;border:1px solid var(--line);border-radius:12px"><small>📊 Após retirar os ocultados</small><b style="display:block;font-size:22px;margin-top:5px">'+money(sale)+'</b><span style="font-size:12px;color:var(--muted)">Lucro líquido: '+money(profit)+' • '+rows.length+' serviços</span></div><div style="padding:12px;border:1px dashed var(--line);border-radius:12px"><small>Valor retirado</small><b style="display:block;margin-top:4px">'+money(hiddenSale)+'</b></div><div style="padding:12px;border:1px dashed var(--line);border-radius:12px"><small>Lucro retirado</small><b style="display:block;margin-top:4px">'+money(hiddenProfit)+'</b></div></div>'; } }
  const uniqueOrders=[...new Set(rows.map(r=>r.order.id))];
  const moneyCards=[['Valor bruto',sale],['Descontos',discount],['Custo',cost],['Frete',freight],['Imposto',tax],['Lucro líquido',profit],['Margem líquida',margin,null,true],['Serviços',rows.length,null,true],['Lançamentos',uniqueOrders.length,null,true]];
  $('balanceCards').innerHTML=moneyCards.map(([label,value,,isInfo])=>`<div class="bcard"><small>${label}</small><b>${isInfo&&label==='Margem líquida'?Number(value).toFixed(1)+'%':isInfo&&label!=='Margem líquida'?Number(value)||0:money(value)}</b></div>`).join('');

  const payments={};
  rows.forEach(r=>{const p=r.order.payment_status||'EM ABERTO';payments[p]=(payments[p]||0)+r.sale});
  $('paymentBreakdown').innerHTML=Object.entries(payments).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="payment-row"><span>${esc(k)}</span><b>${money(v)}</b></div>`).join('')||'<div class="empty">Sem pagamentos no período.</div>';

  const costPct=sale?cost/sale*100:0,freightPct=sale?freight/sale*100:0,taxPct=sale?tax/sale*100:0;
  $('profitManagement').innerHTML=`<div class="profit-grid"><div><small>Valor bruto</small><b>${money(sale)}</b></div><div><small>(−) Custo</small><b>${money(cost)}</b></div><div><small>(−) Frete</small><b>${money(freight)}</b></div><div><small>(−) Imposto</small><b>${money(tax)}</b></div><div><small>(=) Lucro líquido</small><b>${money(profit)}</b></div><div><small>Margem líquida</small><b>${margin.toFixed(1)}%</b></div></div><p style="margin:12px 0 0;color:var(--muted);font-size:13px">Cálculo pelos serviços dos lançamentos cuja <b>data de saída</b> está dentro do período selecionado.</p><p style="margin:6px 0 0;color:var(--muted);font-size:13px">Custos: ${costPct.toFixed(1)}% • Fretes: ${freightPct.toFixed(1)}% • Impostos: ${taxPct.toFixed(1)}% do valor bruto.</p>`;

  const counts={};
  rows.forEach(r=>{const st=r.item.service_status||'Sem situação';counts[st]=(counts[st]||0)+1});
  const max=Math.max(1,...Object.values(counts));
  $('breakdown').innerHTML=Object.entries(counts).map(([k,v])=>`<div class="break-row"><b>${esc(k)}</b><div class="bar"><i style="width:${v/max*100}%"></i></div><span>${v}</span></div>`).join('')||'<div class="empty">Nenhum serviço com data de saída no período.</div>';
}

const _oldRenderAll=renderAll;renderAll=function(){_oldRenderAll();renderAllServices();renderAdvancedBalance()};
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view==='services')renderAllServices();if(b.dataset.view==='balance')renderAdvancedBalance()}));
['allServicesSearch','servicePaymentFilter','serviceStatusFilter'].forEach(id=>$(id)?.addEventListener('input',renderAllServices));$('servicePaymentFilter')?.addEventListener('change',renderAllServices);$('serviceStatusFilter')?.addEventListener('change',renderAllServices);$('balanceDate')?.addEventListener('change',renderAdvancedBalance);document.querySelectorAll('.period').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.p;renderAdvancedBalance()}));$('applyCustomBalance')?.addEventListener('click',()=>{period='custom';document.querySelectorAll('.period').forEach(x=>x.classList.remove('active'));renderAdvancedBalance()});

/* Etapa 13: lógica anteriormente concentrada em supabase-config.js */
// Correcoes da lista de lancamentos: editar, excluir, asterisco preto e opcoes atualizadas.
window.paymentFlag='';

document.addEventListener('DOMContentLoaded',()=>{

  document.body.insertAdjacentHTML('beforeend',`<div id="orderFixModal" class="modal hidden"><div class="modalbox" style="width:min(900px,100%)"><div class="modalhead"><h2>Editar lançamento</h2><button class="btn" id="fixClose">×</button></div><form id="fixEditForm"><div class="order-edit-grid"><div class="field g4"><label>Entrada</label><input id="fixEntry" type="date" required></div><div class="field g4"><label>Saída</label><input id="fixExit" type="date"><label class="date-pending"><input id="fixNotDelivered" type="checkbox"> NÃO ENTREGUE</label></div><div class="field g4"><label>Nome do cliente</label><input id="fixClient" required></div><div class="field g4"><label>Marca e modelo</label><input id="fixVehicle"></div><div class="field g4"><label>Placa</label><input id="fixPlate"></div><div class="field g4"><label>Número do pedido</label><input id="fixPedido"></div><div class="field g4"><label>Forma de pagamento</label><select id="fixPayment"><option value="EM ABERTO">EM ABERTO</option><option>Dinheiro</option><option>Cartão</option><option>Pix</option><option>Cheque</option><option>Carteira</option><option>Boleto</option><option>Notinha</option><option value="FALTA ACERTAR">FALTA ACERTAR</option></select></div><div class="g12"><div class="sectiontitle"><h3>Serviços e produtos</h3></div><div class="edit-services"><div class="edit-svc-head"><span>Descrição</span><span>Venda</span><span>Custo</span><span>Alíquota</span><span>Situação</span><span></span></div><div id="fixRows"></div></div><button type="button" class="btn" id="fixAdd">＋ Adicionar serviço / produto</button></div></div><div class="field g12 order-notes-field"><label>Observações</label><textarea id="fixNotes" placeholder="Ex.: peça com avaria, cliente solicitou retorno, detalhes importantes..."></textarea></div><div class="edit-totals"><div class="edit-total"><small>Venda total</small><b id="fixSale">R$ 0,00</b></div><div class="edit-total"><small>Custo total</small><b id="fixCost">R$ 0,00</b></div><div class="edit-total"><small>Imposto</small><b id="fixTax">R$ 0,00</b></div><div class="edit-total"><small>Lucro líquido</small><b id="fixProfit">R$ 0,00</b></div></div><div class="foot" style="justify-content:space-between"><button type="button" class="btn" id="fixDelete" style="color:#b42318;border-color:#f0c9c5">Excluir lançamento</button><div style="display:flex;gap:8px"><button type="button" class="btn" id="fixCancel">Cancelar</button><button class="btn primary">Salvar alterações</button></div></div></form></div></div>`);

  const pay=$('payment');
  if(pay && ![...pay.options].some(o=>o.value==='Boleto')) pay.insertAdjacentHTML('beforeend','<option value="Boleto">Boleto</option>');
  const rows=$('rows');
  function normalizeStatus(s,v){if(!s)return;s.innerHTML='<option value="Pronto entregue">Pronto/Entregue</option><option value="Liberado">Liberado</option><option value="Parado">Parado</option><option value="Pronto">Pronto</option>';s.value=v||'Pronto entregue'}
  if(rows) rows.querySelectorAll('.status').forEach(s=>normalizeStatus(s,s.value));
  if(typeof addRow==='function'){
    const oldAddRow=addRow;
    addRow=function(item={}){oldAddRow({...item,service_status:item.service_status||'Pronto entregue'});const r=$('rows')?.lastElementChild;normalizeStatus(r?.querySelector('.status'),item.service_status||'Pronto entregue')};
  }

  let currentId=null;
  const editRows=()=>[...document.querySelectorAll('#fixRows .edit-svc-row')].map(r=>({description:r.querySelector('.fd').value.trim(),sale_value:parseMoney(r.querySelector('.fs').value),cost_value:parseMoney(r.querySelector('.fc').value),tax_rate:Number(r.querySelector('.ft').value)||0,service_status:r.querySelector('.fst').value})).filter(x=>x.description||x.sale_value||x.cost_value);
  const calcFix=()=>{const a=editRows(),s=a.reduce((t,x)=>t+x.sale_value,0),c=a.reduce((t,x)=>t+x.cost_value,0),tx=a.reduce((t,x)=>t+x.sale_value*x.tax_rate/100,0);$('fixSale').textContent=money(s);$('fixCost').textContent=money(c);$('fixTax').textContent=money(tx);$('fixProfit').textContent=money(s-c-tx)};
  function addFixRow(item={}){const r=document.createElement('div');r.className='edit-svc-row';r.innerHTML=`<input class="fd"  placeholder="Descrição" value="${esc(item.description||'')}"><input class="fs" inputmode="decimal" placeholder="R$ 0,00" value="${item.sale_value?money(item.sale_value):''}"><input class="fc" inputmode="decimal" placeholder="R$ 0,00" value="${item.cost_value?money(item.cost_value):''}"><input class="ft" type="number" min="0" step=".01" placeholder="%" value="${Number(item.tax_rate)>0?item.tax_rate:''}"><select class="fst"><option value="Pronto entregue">Pronto/Entregue</option><option>Liberado</option><option>Parado</option><option>Pronto</option></select><button type="button" class="btn">×</button>`;$('fixRows').appendChild(r);attachCatalogPicker(r.querySelector('.fd'));r.querySelector('.fst').value=item.service_status||'Pronto entregue';r.querySelector('button').onclick=()=>{r.remove();calcFix()};r.querySelectorAll('input,select').forEach(x=>x.oninput=calcFix);['fs','fc'].forEach(k=>{r.querySelector('.'+k).onblur=e=>{const n=parseMoney(e.target.value);e.target.value=n?money(n):'';calcFix()}});calcFix()}
  function closeFix(){$('orderFixModal').classList.add('hidden');currentId=null}
  function openFix(id){const o=orders.find(x=>x.id===id);if(!o)return;currentId=id;$('fixEntry').value=o.entry_date||today();$('fixExit').value=o.exit_date||'';if($('fixNotDelivered'))$('fixNotDelivered').checked=!o.exit_date;$('fixClient').value=o.client_name||'';$('fixVehicle').value=o.vehicle_make_model||'';$('fixPlate').value=o.plate||'';$('fixPedido').value=o.pedido||'';$('fixPayment').value=o.payment_status||'EM ABERTO';if($('fixNotes'))$('fixNotes').value=o.notes||'';if($('fixNotDelivered')){ $('fixNotDelivered').checked=!o.exit_date; $('fixExit').disabled=!o.exit_date; }$('fixRows').innerHTML='';(o.order_items||[]).forEach(addFixRow);if(!o.order_items?.length)addFixRow();clearEmptyTaxFields($('fixRows'));requestAnimationFrame(()=>clearEmptyTaxFields($('fixRows')));$('orderFixModal').classList.remove('hidden');calcFix()}
  $('fixClose').onclick=closeFix;$('fixCancel').onclick=closeFix;$('fixAdd').onclick=()=>addFixRow();

  async function removeOrder(id){const o=orders.find(x=>x.id===id);if(!o)return;if(!confirm('Excluir este lançamento? Esta ação não pode ser desfeita.'))return;cloud('Excluindo...');try{await window.deleteAllOrderPhotos?.(id)}catch(photoError){cloud('Erro ao excluir fotos',false);return toast('Não foi possível excluir as fotos da OS: '+photoError.message)}const r=await sb.from('orders').delete().eq('id',id);if(r.error){cloud('Erro ao excluir',false);return toast(r.error.message)}closeFix();await loadData();toast('Lançamento excluído')}
  $('fixNotDelivered')?.addEventListener('change',()=>{if($('fixNotDelivered').checked){$('fixExit').value='';$('fixExit').disabled=true}else{$('fixExit').disabled=false;$('fixExit').value=today()}});
  $('fixDelete').onclick=()=>{if(currentId)removeOrder(currentId)};
  renderLaunches=function(){
    updateCatalog();
    const q=($('launchSearch').value||'').toLowerCase();
    const a=orders.filter(o=>[o.client_name,o.vehicle_make_model,o.plate,o.pedido,o.numero_lancamento,...(o.order_items||[]).map(i=>i.description)].join(' ').toLowerCase().includes(q));
    $('count').textContent=a.length+' lançamento(s)';
    // Regra aprovada: sem data de saída primeiro; depois agrupado por data de saída, mais recente para mais antiga.
    const dateKey=o=>{const v=String(o?.exit_date||'').trim();return /^\d{4}-\d{2}-\d{2}/.test(v)?v.slice(0,10):''};
    const fullDate=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${m[1]}`:'Sem data'};
    const shortDate=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${String(m[1]).slice(-2)}`:'—'};
    const sorted=[...a].sort((x,y)=>{
      const dx=dateKey(x),dy=dateKey(y);
      if(!dx&&!dy)return String(y.entry_date||'').localeCompare(String(x.entry_date||''));
      if(!dx)return -1;
      if(!dy)return 1;
      if(dx!==dy)return dy.localeCompare(dx);
      return String(y.entry_date||'').localeCompare(String(x.entry_date||''));
    });
    let lastDay=null;
    const cards=sorted.map(o=>{
      const day=dateKey(o),sep=day!==lastDay?`<div class="launch-day-separator"><span>${fullDate(day)}</span></div>`:'';lastDay=day;
      const first=(o.order_items||[])[0];
      const st=first?.service_status||'Pronto entregue';
      const cl=slug(st);
      const payStatus=String(o.payment_status||'EM ABERTO').trim().toUpperCase();
      const paymentClass=payStatus==='FALTA ACERTAR'?'payment-falta-acertar':(payStatus==='EM ABERTO'?'payment-em-aberto':'');
      const gross=Number(o.total_sale||0),net=Number(o.net_profit||0),note=String(o.notes||'').trim();
      const vehicle=String(o.vehicle_make_model||'').trim();
      const plate=String(o.plate||'').trim();
      const pedido=String(o.pedido||'').trim();
      const entry=shortDate(o.entry_date);
      const exit=shortDate(o.exit_date);
      const os=String(o.numero_lancamento||'').trim();
      const vehicleLine=[vehicle,plate].filter(Boolean).join(' • ');
      const dateLine=o.exit_date?'Saída':'Serviço ainda não entregue';
      const card=`<article class="launch ${cl} ${paymentClass}" data-id="${o.id}">
        <div class="launch-card-top">
          <div class="launch-card-left">
            ${pedido?`<div class="launch-pedido"><span>Pedido</span> <b>${esc(pedido)}</b></div>`:''}
            <div class="launch-dates"><span>Ent. <b>${esc(entry)}</b></span><span>${esc(dateLine)} <b>${o.exit_date?esc(exit):''}</b></span></div>
          </div>
          <div class="launch-card-center">
            <div class="launch-os">${os?`OS ${esc(os)}`:'OS —'}</div>
            <div class="lname">${esc(o.client_name||'Sem cliente')}</div>
            ${vehicleLine?`<div class="launch-vehicle-highlight">${esc(vehicleLine)}</div>`:''}
          </div>
          <div class="launch-actions">
            <div class="launch-values"><b>${money(gross)}</b><span>${money(net)}</span><em>Líquido</em></div>
            <button type="button" class="launch-action" data-edit="${o.id}">Editar</button>
            <button type="button" class="launch-action delete" data-delete="${o.id}">Excluir</button>
          </div>
        </div>
        <div class="chips services-under-client"><span class="chip ${paymentClass}">${esc(o.payment_status||'EM ABERTO')}</span></div>
        <div class="launch-services">${(o.order_items||[]).map(i=>`<div class="service-line status-${slug(i.service_status||'Pronto entregue')}"><span><b>${esc(i.description)}</b> • ${money(i.sale_value)}</span><span class="service-status">${esc(i.service_status||'Pronto entregue')}</span></div>`).join('')}</div>
        ${note?`<div class="launch-observation-card"><span>⚠ Observação:</span> ${esc(note)}</div>`:''}
      </article>`;
      return sep+card;
    }).join('');
    $('launchList').innerHTML=cards||'<div class="empty">Nenhum lançamento encontrado.</div>';
    $('launchList').querySelectorAll('[data-edit]').forEach(b=>b.onclick=e=>{e.stopPropagation();openFix(b.dataset.edit)});
    $('launchList').querySelectorAll('[data-delete]').forEach(b=>b.onclick=e=>{e.stopPropagation();removeOrder(b.dataset.delete)});
    $('launchList').querySelectorAll('.launch').forEach(x=>x.onclick=e=>{if(e.target.closest('[data-edit],[data-delete]'))return;openFix(x.dataset.id)});
  };
  if($('launchSearch'))$('launchSearch').oninput=renderLaunches;
  setTimeout(()=>{try{renderLaunches()}catch(e){console.error(e)}},50);
});

// Clientes em formato de lista, com edição pelo nome e exclusão confirmada.
document.addEventListener('DOMContentLoaded',()=>{


  async function removeClient(id){
    const c=clients.find(x=>x.id===id);
    if(!c||!company)return;
    if(!confirm(`Excluir o cliente "${c.name}"? Os lançamentos já registrados serão mantidos.`))return;
    cloud('Excluindo cliente...');
    const r=await sb.from('clients').delete().eq('id',id).eq('company_id',company.id).select('id').single();
    if(r.error){cloud('Erro ao excluir',false);return toast('Não foi possível excluir o cliente: '+r.error.message)}
    clients=clients.filter(x=>x.id!==id);
    renderClients();
    cloud('Salvo na nuvem');
    toast('Cliente excluído');
  }

  renderClients=function(){
    const q=($('clientSearch').value||'').toLowerCase().trim();
    const a=clients.filter(c=>[c.name,c.phone,c.whatsapp,c.email,c.city].join(' ').toLowerCase().includes(q));
    $('clientGrid').innerHTML=a.map(c=>{
      const contact=c.phone||c.whatsapp||c.email||'Sem contato';
      const location=[c.city,c.uf].filter(Boolean).join(' / ');
      return `<article class="client" data-id="${c.id}"><div class="client-details"><button type="button" class="client-name" data-edit-client="${c.id}" title="Editar cliente">${esc(c.name)}</button><span class="client-meta">${esc(contact)}${location?' • '+esc(location):''}</span></div><div class="client-card-actions"><button type="button" class="client-billing-btn" data-billing-client="${c.id}">Gerar cobrança PDF</button><button type="button" class="client-delete" data-delete-client="${c.id}">Excluir</button></div></article>`;
    }).join('')||'<div class="empty">Nenhum cliente cadastrado.</div>';
    $('clientGrid').querySelectorAll('[data-edit-client]').forEach(b=>b.onclick=()=>openClient(b.dataset.editClient));
    $('clientGrid').querySelectorAll('[data-delete-client]').forEach(b=>b.onclick=()=>removeClient(b.dataset.deleteClient));
  };
  $('clientSearch').oninput=renderClients;
  setTimeout(()=>{try{renderClients()}catch(e){console.error(e)}},75);
});

// Layout dedicado para navegador de celular: navegação inferior, campos maiores, cartões compactos e sem rolagem horizontal da página.
document.addEventListener('DOMContentLoaded',()=>{

});

/* ESC limpa a pesquisa da lista de lançamentos. */
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented)return;
  const search=document.getElementById('launchSearch');
  if(!search||!search.value)return;
  search.value='';
  if(typeof renderLaunches==='function')renderLaunches();
  e.preventDefault();
});
