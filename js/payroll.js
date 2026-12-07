(function(){
'use strict';
const ROOT='payrollApp', MAIN='48f0eb3d-22ff-4506-9d9c-b6dd4455946b';
const UNITS=[{id:'f3cd9d20-a341-41fe-87fe-c0726a19b65b',name:'Radiadores Moura Marmeleiro'},{id:MAIN,name:'Radiadores Moura'}];
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(n)||0);
const num=v=>{if(typeof v==='number')return v;const s=String(v??'').trim().replace(/R\$|\s/g,'');return Number(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)||0};
const dateNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const moneyInput=(id,label,value=0)=>'<label>'+label+'<input type="number" step="0.01" min="0" id="'+id+'" value="'+Number(value||0)+'"></label>';
let state=null,history=[];
function defaults(period=dateNow()){return {competence:period,rate:4,employees:[
{name:'RODRIGO DE MOURA',fixed:1000,extraLabel:'FIN MON',extraInstallment:25,extraTotal:48,extra:0,loanInstallment:26,loanTotal:46,deductions:[{label:'VIVO',value:0},{label:'PARCELA FINANCIAMENTO',value:0}]},
{name:'RAFAEL DE MOURA',fixed:500,extraLabel:'',extra:0,deductions:[]}
],shared:[{label:'VANDEL',value:0},{label:'RODRIGO',value:0},{label:'RAFAEL',value:0}],electricityDivisor:3};}
function getEl(id){return document.getElementById(id)}
function renderShell(){
 const root=getEl(ROOT);if(!root)return;
 root.innerHTML=`
 <div class="payroll-grid">
  <div class="payroll-card"><h3>Competência e participação</h3><div class="payroll-fields">
   <label>Mês de referência<input type="month" id="payMonth" value="${state.competence}"></label>
   <label>Percentual de participação (%)<input type="number" id="payRate" min="0" max="100" step=".1" value="${state.rate}"></label>
  </div><p class="payroll-note">O percentual é aplicado individualmente ao lucro líquido somado das duas empresas, conforme a planilha original.</p>
   <div id="payProfitSummary"></div>
  </div>
  <div class="payroll-card"><h3>Despesas compartilhadas — COPEL</h3><div class="payroll-fields payroll-lights">
   ${state.shared.map((x,i)=>moneyInput('shared'+i,x.label,x.value)).join('')}
   <div class="payroll-note">Total dividido automaticamente por 3. A parcela de 1/3 é descontada do pagamento de cada funcionário.</div>
  </div><p class="payroll-note">A participação de cada funcionário é calculada pelo total das despesas compartilhadas dividido pelo divisor, mantendo a regra da planilha enviada.</p>
  </div>
 </div>
 <div class="payroll-grid">
 ${state.employees.map((e,i)=>`<div class="payroll-card payroll-employee" data-employee="${i}"><h3>${e.name}</h3><div class="payroll-fields">
  ${moneyInput('fixed'+i,'Valor mensal fixo (R$)',e.fixed)}
  ${i===0?'<label>Parcela do financiamento pessoal<input type="number" min="1" step="1" id="loanInstallment" value="'+(e.loanInstallment??26)+'"></label><label>Etapa fixa<input value="/'+(e.loanTotal??46)+'" disabled></label>':''}
  ${moneyInput('extra'+i,'Valor recebido para financiamento da empresa (R$)',e.extra)}
  ${i===0?'<label>FIN MON — parcela atual<input type="number" min="1" step="1" id="extraInstallment" value="'+(e.extraInstallment??25)+'"></label><label>Etapa fixa<input value="/'+(e.extraTotal??48)+'" disabled></label>':''}
  ${e.deductions.map((d,j)=>moneyInput('ded'+i+'_'+j,j===1&&i===0?'Desconto parcela financiamento (R$)':d.label,d.value)).join('')}
 </div><div id="employeeSummary${i}"></div></div>`).join('')}
 </div>
 <div class="payroll-card"><h3>Fechamento</h3><div id="payrollTotals"></div><div class="payroll-actions">
 <button class="payroll-primary" id="paySave">Salvar fechamento</button><button class="payroll-secondary" id="payExcel">Exportar Excel (.xlsx)</button><button class="payroll-secondary" id="payRefresh">Atualizar lucros das empresas</button>
 </div><p class="payroll-note" id="payStatus">Os dados são salvos no aplicativo e podem ser exportados para o computador.</p></div>
 <div class="payroll-card"><h3>Histórico de fechamentos</h3><div class="payroll-history" id="payHistory">Carregando...</div></div>`;
 bind();refreshProfits();loadHistory();
}
function readState(){
 state.competence=getEl('payMonth').value||dateNow();state.rate=num(getEl('payRate').value);
 state.electricityDivisor=3;
 state.shared.forEach((x,i)=>{x.value=num(getEl('shared'+i).value)});
 state.employees.forEach((e,i)=>{
  e.fixed=num(getEl('fixed'+i).value);
  e.extra=num(getEl('extra'+i).value);
  if(i===0){e.loanInstallment=Math.max(1,Math.floor(num(getEl('loanInstallment').value)||1));e.extraInstallment=Math.max(1,Math.floor(num(getEl('extraInstallment').value)||1));e.extraLabel='FIN MON';}
  e.deductions.forEach((d,j)=>d.value=num(getEl('ded'+i+'_'+j).value));
 });
}
function calculate(){
 const profit=state.profits||{units:[],total:0};
 const commission=profit.total*state.rate/100;
 const sharedTotal=state.shared.reduce((s,x)=>s+x.value,0);
 const share=sharedTotal/3;
 const employees=state.employees.map((e,i)=>{
  const fixed=e.fixed,earnings=fixed+commission+e.extra;
  const deductions=e.deductions.reduce((s,x)=>s+x.value,0)+share;
  return {...e,fixedTotal:fixed,commission,sharedShare:share,earnings,deductions,total:earnings-deductions};
 });
 return {profit,commission,sharedTotal,share,employees};
}
function drawSummary(){
 const c=calculate(),p=getEl('payProfitSummary');
 p.innerHTML='<div class="payroll-total"><span>Lucro líquido — Moura Marmeleiro</span><b>'+brl(c.profit.units?.[0]?.profit)+'</b></div><div class="payroll-total"><span>Lucro líquido — Radiadores Moura</span><b>'+brl(c.profit.units?.[1]?.profit)+'</b></div><div class="payroll-total"><span>Lucro líquido somado</span><b>'+brl(c.profit.total)+'</b></div><div class="payroll-total"><span>Comissão de '+state.rate+'% para cada funcionário</span><b>'+brl(c.commission)+'</b></div>';
 c.employees.forEach((e,i)=>{getEl('employeeSummary'+i).innerHTML='<div class="payroll-total"><span>Salário ('+e.quinzenas+' × '+brl(e.fixed)+')</span><b>'+brl(e.fixedTotal)+'</b></div><div class="payroll-total"><span>Participação nos lucros</span><b>'+brl(e.commission)+'</b></div><div class="payroll-total"><span>Despesas e descontos</span><b>− '+brl(e.deductions)+'</b></div><div class="payroll-total"><span>Valor líquido</span><b class="payroll-result">'+brl(e.total)+'</b></div>'});
 getEl('payrollTotals').innerHTML='<table class="payroll-table"><thead><tr><th>Funcionário</th><th>Valor líquido</th></tr></thead><tbody>'+c.employees.map(e=>'<tr><td>'+e.name+'</td><td>'+brl(e.total)+'</td></tr>').join('')+'</tbody></table><div class="payroll-total"><span>Total dos pagamentos</span><b class="payroll-result">'+brl(c.employees.reduce((s,e)=>s+e.total,0))+'</b></div>';
}
async function refreshProfits(){
 const status=getEl('payStatus');if(status)status.textContent='Consultando o lucro dos dois bancos...';
 try{
  const [a,b]=await Promise.all(UNITS.map(async u=>{
   const {data,error}=await sb.from('orders').select('*,order_items(*)').eq('company_id',u.id);
   if(error)throw error;
   const [y,m]=state.competence.split('-');const start=y+'-'+m+'-01';const end=new Date(Number(y),Number(m),0).toISOString().slice(0,10);
   const result=window.calculateFinancialPeriod(data||[],start,end,false);
   return {id:u.id,name:u.name,profit:result.totals.profit,launches:result.totals.launches,services:result.totals.services};
  }));
  state.profits={units:[a,b],total:a.profit+b.profit};drawSummary();if(status)status.textContent='Lucros atualizados a partir dos lançamentos com data de saída no mês selecionado.';
 }catch(e){console.error(e);if(status)status.textContent='Não foi possível consultar os dois bancos: '+(e.message||e); }
}
async function save(){
 readState();if(!state.profits)await refreshProfits();const c=calculate();const payload={...state,calculation:c,saved_at:new Date().toISOString()};
 const status=getEl('payStatus');status.textContent='Salvando...';
 const {error}=await sb.from('payroll_closings').upsert({company_id:MAIN,competence:state.competence,payload,updated_at:new Date().toISOString()},{onConflict:'company_id,competence'});
 if(error){status.textContent='Erro ao salvar: '+error.message;return}
 status.textContent='Fechamento salvo no histórico do aplicativo.';await loadHistory();
}
async function loadHistory(){
 const box=getEl('payHistory');if(!box)return;
 const {data,error}=await sb.from('payroll_closings').select('id,competence,updated_at,payload').eq('company_id',MAIN).order('competence',{ascending:false}).limit(24);
 if(error){box.textContent='Não foi possível carregar o histórico: '+error.message;return}
 history=data||[];box.innerHTML=history.length?'<table class="payroll-table"><tbody>'+history.map(x=>'<tr><td>'+x.competence+'</td><td>'+new Date(x.updated_at).toLocaleDateString('pt-BR')+'</td><td><button data-load="'+x.id+'">Abrir</button></td></tr>').join('')+'</tbody></table>':'Nenhum fechamento salvo ainda.';
 box.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{const item=history.find(x=>x.id===b.dataset.load);if(!item)return;state={...defaults(item.competence),...item.payload};renderShell();});
}
function bind(){
 const ids=['payMonth','payRate','loanInstallment','extraInstallment',...state.shared.map((_,i)=>'shared'+i),...state.employees.flatMap((e,i)=>['fixed'+i,'extra'+i,'extraLabel'+i,...e.deductions.map((d,j)=>'ded'+i+'_'+j)])];
 ids.forEach(id=>getEl(id)?.addEventListener('input',()=>{readState();drawSummary()}));
 getEl('payMonth').onchange=async()=>{
  const month=getEl('payMonth').value||dateNow();
  const status=getEl('payStatus');
  if(status)status.textContent='Carregando os valores de '+month+'...';
  try{
   const {data,error}=await sb.from('payroll_closings').select('payload').eq('company_id',MAIN).eq('competence',month).maybeSingle();
   if(error)throw error;
   if(data?.payload){
    state={...defaults(month),...data.payload,competence:month,profits:null};
    state.employees=(state.employees||defaults(month).employees).map((e,i)=>{const a=String(e.extraLabel||'FIN MON 25/48').match(/(\\d+)\\/(\\d+)/);const b=String(e.deductions?.[1]?.label||'PARCELA 26/46').match(/(\\d+)\\/(\\d+)/);return {...e,fixed:(e.quinzenas!==undefined?num(e.fixed)*num(e.quinzenas):num(e.fixed)),quinzenas:undefined,extraLabel:'FIN MON',extraInstallment:e.extraInstallment??(a?Number(a[1]):25),extraTotal:e.extraTotal??(a?Number(a[2]):48),loanInstallment:e.loanInstallment??(b?Number(b[1]):26),loanTotal:e.loanTotal??(b?Number(b[2]):46)};});
    renderShell();
    const st=getEl('payStatus');if(st)st.textContent='Fechamento salvo de '+month+' recuperado. Atualizando automaticamente os lucros das duas empresas...';
   }else{
    state=defaults(month);
    renderShell();
    const st=getEl('payStatus');if(st)st.textContent='Não há fechamento salvo para '+month+'. Valores iniciais carregados; consultando automaticamente os lucros das duas empresas...';
   }
  }catch(e){
   console.error(e);
   state={...state,competence:month,profits:null};
   renderShell();
   const st=getEl('payStatus');if(st)st.textContent='Não foi possível recuperar o fechamento salvo: '+e.message+'. Os lucros serão consultados novamente.';
  }
 };
 getEl('paySave').onclick=save;
 getEl('payRefresh').onclick=()=>{readState();refreshProfits()};
 getEl('payExcel').onclick=exportExcel;
}
function setCell(ws,cell,value){ws.getCell(cell).value=value;}
async function exportExcel(){
 readState();if(!state.profits)await refreshProfits();const status=getEl('payStatus');const btn=getEl('payExcel');btn.disabled=true;status.textContent='Montando a planilha e os comprovantes...';
 try{
  if(!window.ExcelJS)throw new Error('Biblioteca de Excel não carregou. Atualize a página e tente novamente.');
  const c=calculate(),wb=new ExcelJS.Workbook();wb.creator='Radiadores Moura';wb.subject='Fechamento de pagamentos';wb.created=new Date();
  const ws=wb.addWorksheet('Plan1');wb.addWorksheet('Plan2');wb.addWorksheet('Plan3');
  ws.columns=[{width:1},{width:10.14},{width:13.28},{width:4},{width:13.86},{width:12},{width:14.43},{width:14.43},{width:19.57},{width:3},{width:3}];
  const navy='173B67',blue='DCE7F3',green='E2F0E9',line='AAB8C8';
  function cell(addr,value,opts={}){const x=ws.getCell(addr);x.value=value;if(opts.bold)x.font={bold:true,color:{argb:opts.color||'FF172B46'},size:opts.size||11};if(opts.fill)x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+opts.fill}};if(opts.money)x.numFmt='R$ #,##0.00';if(opts.center)x.alignment={horizontal:'center',vertical:'middle'};if(opts.border)x.border={bottom:{style:'thin',color:{argb:'FF'+line}}};return x;}
  function merge(range,value){ws.mergeCells(range);ws.getCell(range.split(':')[0]).value=value;}
  function heading(row,name){cell('B'+row,name,{bold:true,size:12});cell('E'+row,'VALOR MENSAL: '+brl(state.employees[row===4?0:1].fixed)+' + '+state.rate+'% LL',{bold:true,size:10});ws.getRow(row).height=24;}
  const e0=c.employees[0],e1=c.employees[1],m=state.competence.split('-'),period='01/'+m[1]+'/'+m[0]+' á '+new Date(+m[0],+m[1],0).getDate()+'/'+m[1]+'/'+m[0];
  heading(4,'RODRIGO DE MOURA');merge('B6:E6','Valor mensal fixo');cell('I6',e0.fixed,{money:true});merge('B7:E7','Proporcional de '+period);
  cell('B8','Faturamento Líquido Radiadores Moura Marmeleiro');cell('I8',c.profit.units[0].profit,{money:true});
  cell('B9','Faturamento Líquido Radiadores Moura');cell('I9',c.profit.units[1].profit,{money:true});
  merge('B11:C11','COPEL');merge('E11:F11','Descontos');cell('H11','Total:',{bold:true});cell('I11',c.profit.total,{money:true,bold:true});
  state.shared.forEach((x,i)=>{cell('B'+(12+i),x.label);cell('C'+(12+i),x.value,{money:true})});
  cell('B15','TOTAL',{bold:true});cell('C15',c.sharedTotal,{money:true,bold:true});cell('C16','/ 3');cell('C17',c.share,{money:true,bold:true});
  const d0=e0.deductions;d0.forEach((d,i)=>{cell('E'+(12+i),i===1?'PARCELA '+e0.loanInstallment+'/'+e0.loanTotal:d.label);cell('F'+(12+i),d.value,{money:true})});
  cell('E14','COPEL / RATEIO');cell('F14',c.share,{money:true});cell('F15',d0.reduce((s,x)=>s+x.value,0)+c.share,{money:true,bold:true});
  cell('H12','x '+state.rate+'%',{bold:true});cell('I12',c.commission,{money:true,bold:true});
  cell('H15','+');cell('I14',e0.fixed,{money:true});cell('I15',c.commission,{money:true});cell('H16',e0.extraLabel+' '+e0.extraInstallment+'/'+e0.extraTotal);cell('I16',e0.extra,{money:true});cell('H18','Total:',{bold:true});cell('I18',e0.earnings,{money:true,bold:true});cell('H20','TOTAL',{bold:true});cell('I20',e0.total,{money:true,bold:true,fill:green});
  merge('D24:H24','RADIADORES MOURA');merge('D25:H25','COMPROVANTE DE PAGAMENTO');ws.getCell('D24').font={bold:true,size:15,color:{argb:'FF'+navy}};ws.getCell('D25').font={bold:true,size:12};ws.getCell('D25').alignment={horizontal:'center'};
  heading(27,'RAFAEL DE MOURA');merge('B29:E29','Valor mensal fixo');cell('I29',e1.fixed,{money:true});merge('B30:E30','Proporcional de '+period);
  cell('B31','Faturamento Líquido Radiadores Moura Marmeleiro');cell('I31',c.profit.units[0].profit,{money:true});cell('B32','Faturamento Líquido Radiadores Moura');cell('I32',c.profit.units[1].profit,{money:true});
  merge('B34:C34','COPEL');merge('E34:F34','Descontos');cell('H34','Total:',{bold:true});cell('I34',c.profit.total,{money:true,bold:true});
  state.shared.forEach((x,i)=>{cell('B'+(35+i),x.label);cell('C'+(35+i),x.value,{money:true})});
  cell('B38','TOTAL',{bold:true});cell('C38',c.sharedTotal,{money:true,bold:true});cell('C39','/ 3');cell('C40',c.share,{money:true,bold:true});
  cell('E35','COPEL / RATEIO');cell('F35',c.share,{money:true});cell('F36',c.share,{money:true,bold:true});
  cell('H35','x '+state.rate+'%',{bold:true});cell('I35',c.commission,{money:true,bold:true});cell('H38','+');cell('I37',e1.fixed,{money:true});cell('I38',c.commission,{money:true});cell('H39','Total:',{bold:true});cell('I39',e1.earnings,{money:true,bold:true});cell('H41','TOTAL',{bold:true});cell('I41',e1.total,{money:true,bold:true,fill:green});
  // Preserve the original sheet's compact, printable two-receipt layout.
  // Os cabeçalhos já estão mesclados na função heading().
  [4,11,15,18,20,24,25,27,34,38,39,41].forEach(r=>ws.getRow(r).height=20);
  ws.getColumn(9).alignment={horizontal:'right'};
  ws.pageSetup={paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:1};ws.pageMargins={left:.25,right:.25,top:.35,bottom:.35,header:.1,footer:.1};ws.pageSetup.printArea='B4:I41';
  const buf=await wb.xlsx.writeBuffer();const blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Pagamentos_'+state.competence+'.xlsx';a.click();URL.revokeObjectURL(url);
  status.textContent='Planilha Excel gerada com os dois comprovantes. Confira os valores antes de efetuar os pagamentos.';
 }catch(e){console.error(e);status.textContent='Erro ao gerar Excel: '+e.message}
 finally{btn.disabled=false}
}
async function init(){state=defaults();renderShell()}
document.addEventListener('DOMContentLoaded',()=>{const nav=document.querySelector('.nav[data-view="payments"]');nav?.addEventListener('click',()=>{if(!state)init()})});
window.openPayrollTab=()=>{if(!state)init()};
})();