/* EDITOR POPUP REAL — Todos os Serviços
   Reutiliza o formulário oficial #order. Não duplica IDs e não altera o Supabase. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  let popup=null, originalParent=null, originalNext=null, originalParentDisplay='', originalClearText=null, originalClearOnclick=null, opened=false, currentOrderId=null, creating=false;
  function css(){
    if($('service-edit-popup-css'))return;
    const s=document.createElement('style');s.id='service-edit-popup-css';s.textContent=`
      html.service-edit-popup-html,body.service-edit-popup-open{overflow:hidden!important}
      #serviceEditOverlay{position:fixed!important;inset:0!important;z-index:2147483000!important;background:rgba(0,0,0,.62)!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:14px!important}
      #serviceEditOverlay.hidden{display:none!important}
      #serviceEditBox{position:relative!important;width:min(1100px,97vw)!important;max-height:95vh!important;overflow:auto!important;background:#fff!important;border-radius:16px!important;box-shadow:0 24px 80px rgba(0,0,0,.4)!important;padding:18px!important}
/* Editor compacto: prioriza visualizar os campos e ações sem rolagem no caso comum. */
      #serviceEditBox{display:flex!important;flex-direction:column!important;width:min(1186px,96vw)!important;height:90vh!important;max-height:90vh!important;overflow:hidden!important;padding:12px 16px!important}
      #serviceEditHeader{position:relative!important;top:auto!important;flex:0 0 auto!important;margin:0 0 7px!important;padding:0 0 7px!important}
      #serviceEditBox>#order{display:flex!important;flex:1 1 auto!important;min-height:0!important;flex-direction:column!important;gap:5px!important;overflow-y:auto!important;overflow-x:hidden!important}
      #serviceEditBox>#order>.grid{display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:6px!important;flex:0 0 auto!important}
      #serviceEditBox #order .field{gap:3px!important;min-width:0!important}
      #serviceEditBox #order .field label{font-size:10px!important;line-height:1.1!important}
      #serviceEditBox #order input,#serviceEditBox #order select{min-height:32px!important;height:32px!important;padding:5px 8px!important;font-size:12px!important;box-sizing:border-box!important}
      #serviceEditBox #order .section{min-width:0!important}
      #serviceEditBox #order .sectiontitle{margin:0 0 4px!important}
      #serviceEditBox #order .sectiontitle h3{font-size:13px!important;margin:0!important}
      #serviceEditBox #order .sectiontitle span{font-size:10px!important}
      #serviceEditBox #order .services{max-height:190px!important;overflow:auto!important}
      #serviceEditBox #order .svc-head{padding:5px 7px!important}
      #serviceEditBox #order .svc-row{padding:5px 7px!important;gap:5px!important}
      #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:30px!important;min-height:30px!important;padding:4px 6px!important;font-size:11px!important}
      #serviceEditBox #order #add{padding:6px 10px!important;margin-top:4px!important;font-size:11px!important}
      #serviceEditBox #order .order-notes-field{min-height:0!important}
      #serviceEditBox #order .order-notes-field textarea{height:100px!important;min-height:100px!important;max-height:180px!important;padding:8px 10px!important;font-size:12px!important;line-height:1.4!important;resize:vertical!important}
      #serviceEditBox #order>.field.g12{gap:3px!important}
      #serviceEditBox #order #discountPercent{max-width:180px!important}
      #serviceEditBox #order .totals{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin:0!important}
      #serviceEditBox #order .metric{padding:6px 9px!important;min-width:0!important}
      #serviceEditBox #order .metric small{font-size:10px!important}
      #serviceEditBox #order .metric b{font-size:14px!important}
      #serviceEditBox #order .grand{font-size:17px!important;margin:0!important;padding:2px 0!important}
      /* Resumo financeiro: três indicadores à esquerda e lucro em destaque à direita. */
      #serviceEditBox #order .totals{grid-template-columns:repeat(3,minmax(0,1fr)) minmax(220px,1.35fr)!important;align-items:stretch!important}
      #serviceEditBox #order .totals .metric:last-child{display:flex!important;flex-direction:column!important;justify-content:center!important;padding:10px 16px!important;background:linear-gradient(135deg,#e8f1ff 0%,#d7e7ff 100%)!important;border:2px solid #3478c8!important;border-radius:12px!important;box-shadow:0 4px 14px rgba(23,75,145,.18)!important}
      #serviceEditBox #order .totals .metric:last-child small{font-size:11px!important;font-weight:900!important;color:#174b86!important;text-transform:uppercase!important;letter-spacing:.35px!important}
      #serviceEditBox #order .totals .metric:last-child b{font-size:23px!important;line-height:1.2!important;font-weight:950!important;color:#103e75!important;margin-top:7px!important;white-space:nowrap!important}
      @media(max-width:700px){
        #serviceEditBox #order .totals{grid-template-columns:repeat(2,minmax(0,1fr))!important}
        #serviceEditBox #order .totals .metric:last-child{grid-column:1/-1!important}
        #serviceEditBox #order .totals .metric:last-child b{font-size:21px!important}
      }
      #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;z-index:30!important;display:flex!important;justify-content:flex-end!important;gap:8px!important;margin-top:auto!important;padding:7px 0 0!important;background:#fff!important;border-top:1px solid #e5e7eb!important;flex:0 0 auto!important}
      @media(max-height:780px) and (min-width:701px){
        #serviceEditBox{height:98vh!important;max-height:98vh!important;padding:8px 12px!important}
        #serviceEditBox #order>.grid{gap:4px!important}
        #serviceEditBox #order .services{max-height:145px!important}
        #serviceEditBox #order .order-notes-field textarea{height:80px!important;min-height:80px!important}
      }
      @media(max-width:700px){
        #serviceEditBox{height:98vh!important;max-height:98vh!important;overflow:auto!important;padding:9px!important}
        #serviceEditBox>#order{overflow-y:auto!important;overflow-x:hidden!important}
        #serviceEditBox #order>.grid{grid-template-columns:repeat(6,minmax(0,1fr))!important}
        #serviceEditBox #order .g8{grid-column:span 6!important}
        #serviceEditBox #order .g3,#serviceEditBox #order .g2{grid-column:span 3!important}
        #serviceEditBox #order .totals{grid-template-columns:repeat(2,minmax(0,1fr))!important}
        #serviceEditBox #order .foot{position:sticky!important;bottom:0!important}
      }
      #serviceEditHeader{position:sticky!important;top:-18px!important;z-index:20!important;display:flex!important;align-items:center!important;justify-content:space-between!important;background:#fff!important;color:#172033!important;padding:3px 0 12px!important;margin-bottom:14px!important;border-bottom:1px solid #e5e7eb!important}
      #serviceEditTitle{margin:0!important;font-size:22px!important;color:#172033!important}
      #serviceEditHeaderActions{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important}
      #serviceEditPrintReceipt{border:0!important;border-radius:9px!important;padding:9px 14px!important;background:#173b67!important;color:#fff!important;font-weight:800!important;cursor:pointer!important}
      #serviceEditCopySummary{border:0!important;border-radius:9px!important;padding:9px 14px!important;background:#0f766e!important;color:#fff!important;font-weight:800!important;cursor:pointer!important}
      #serviceEditCopySummary:hover{background:#0b625c!important}
      #serviceEditClose{border:0!important;border-radius:9px!important;padding:9px 14px!important;background:#eee!important;color:#172033!important;font-weight:800!important;cursor:pointer!important}
      #serviceEditBox>#order{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;width:100%!important;max-width:none!important;margin:0!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important}
      #allServicesList .service-actions-v2{display:flex!important;justify-content:flex-end!important;gap:8px!important;margin-top:10px!important}
      #allServicesList .service-edit-btn{border:0!important;border-radius:9px!important;padding:8px 13px!important;background:#172033!important;color:#fff!important;font-weight:800!important;cursor:pointer!important}
      @media(max-width:700px){#serviceEditOverlay{padding:5px!important}#serviceEditBox{width:100%!important;max-height:99vh!important;padding:11px!important;border-radius:12px!important}#serviceEditTitle{font-size:19px!important}}

      /* AJUSTE DESKTOP 1 TELA — formulário compacto e sem corte lateral. */
      @media(min-width:701px){
        #serviceEditOverlay{padding:10px!important;align-items:center!important}
        #serviceEditBox{width:min(1540px,calc(100vw - 28px))!important;height:calc(100dvh - 28px)!important;max-height:calc(100dvh - 28px)!important;padding:9px 14px!important;overflow:hidden!important}
        #serviceEditHeader{padding:0 0 6px!important;margin:0 0 5px!important;min-height:34px!important}
        #serviceEditTitle{font-size:19px!important}
        #serviceEditBox>#order{display:flex!important;flex-direction:column!important;gap:3px!important;overflow-x:hidden!important;overflow-y:auto!important;min-height:0!important}
        #serviceEditBox #order>.grid{gap:4px!important;row-gap:4px!important}
        #serviceEditBox #order .field{gap:2px!important;margin:0!important}
        #serviceEditBox #order .field label{font-size:9px!important;line-height:1.05!important}
        #serviceEditBox #order input,#serviceEditBox #order select{height:29px!important;min-height:29px!important;padding:3px 7px!important;font-size:11px!important}
        #serviceEditBox #order .date-pending{font-size:9px!important;white-space:nowrap!important}
        #serviceEditBox #order .section{margin-top:0!important}
        #serviceEditBox #order .sectiontitle{margin:0 0 3px!important}
        #serviceEditBox #order .sectiontitle h3{font-size:12px!important}
        #serviceEditBox #order .sectiontitle span{font-size:9px!important}
        #serviceEditBox #order .services{width:100%!important;max-height:126px!important;overflow-x:hidden!important;overflow-y:auto!important}
        #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{min-width:0!important;width:100%!important;grid-template-columns:minmax(0,2.5fr) minmax(82px,.95fr) minmax(82px,.95fr) minmax(72px,.75fr) minmax(118px,1.15fr) 28px!important;gap:5px!important}
        #serviceEditBox #order .svc-head{padding:4px 6px!important;font-size:9px!important}
        #serviceEditBox #order .svc-row{padding:4px 6px!important}
        #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:27px!important;min-height:27px!important;padding:3px 5px!important;font-size:10px!important}
        #serviceEditBox #order #add{padding:5px 8px!important;margin-top:3px!important;font-size:10px!important}
        #serviceEditBox #order .order-notes-field textarea{height:54px!important;min-height:54px!important;max-height:70px!important;padding:6px 8px!important;font-size:11px!important}
        #serviceEditBox #order #discountPercent{max-width:135px!important}
        #serviceEditBox #order .totals{gap:5px!important;margin:0!important}
        #serviceEditBox #order .metric{padding:5px 8px!important}
        #serviceEditBox #order .metric small{font-size:9px!important}
        #serviceEditBox #order .metric b{font-size:13px!important;margin-top:2px!important}
        #serviceEditBox #order .totals .metric:last-child{padding:6px 12px!important}
        #serviceEditBox #order .totals .metric:last-child small{font-size:9px!important}
        #serviceEditBox #order .totals .metric:last-child b{font-size:19px!important;margin-top:3px!important}
        #serviceEditBox #order .grand{font-size:15px!important;padding:0!important;margin:0!important}
        #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;margin-top:auto!important;padding:5px 0 2px!important;min-height:43px!important}
        #serviceEditBox #order .foot .btn{min-height:34px!important;padding:6px 12px!important;font-size:11px!important}
      }
      @media(min-width:701px) and (max-height:850px){
        #serviceEditBox{height:calc(100dvh - 16px)!important;max-height:calc(100dvh - 16px)!important;padding:6px 10px!important}
        #serviceEditBox #order .services{max-height:96px!important}
        #serviceEditBox #order .order-notes-field textarea{height:42px!important;min-height:42px!important}
        #serviceEditBox #order .totals .metric:last-child b{font-size:17px!important}
      }

      /* AJUSTE FINAL — aproveitar a área vazia e exibir todas as linhas de serviço. */
      @media(min-width:701px){
        #serviceEditBox{height:calc(100dvh - 24px)!important;max-height:calc(100dvh - 24px)!important;padding:8px 12px!important}
        #serviceEditHeader{margin-bottom:3px!important;padding-bottom:4px!important;min-height:32px!important}
        #serviceEditBox>#order{gap:2px!important;overflow-y:auto!important;overflow-x:hidden!important}
        #serviceEditBox #order>.grid{gap:3px!important;row-gap:3px!important}
        #serviceEditBox #order .field{gap:1px!important}
        #serviceEditBox #order .field label{font-size:8.5px!important;line-height:1!important}
        #serviceEditBox #order input,#serviceEditBox #order select{height:27px!important;min-height:27px!important;padding:2px 6px!important;font-size:10px!important}
        #serviceEditBox #order .services{max-height:none!important;height:auto!important;overflow:visible!important}
        #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{
          min-width:0!important;width:100%!important;
          grid-template-columns:minmax(0,3fr) minmax(90px,1.05fr) minmax(90px,1.05fr) minmax(75px,.85fr) minmax(150px,1.45fr) 30px!important;
          gap:5px!important
        }
        #serviceEditBox #order .svc-head{padding:4px 6px!important;font-size:8px!important;line-height:1.1!important}
        #serviceEditBox #order .svc-row{padding:3px 6px!important;min-height:32px!important}
        #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:25px!important;min-height:25px!important;padding:2px 5px!important;font-size:9px!important}
        #serviceEditBox #order #add{padding:4px 8px!important;margin-top:2px!important;font-size:9px!important;min-height:25px!important}
        #serviceEditBox #order .order-notes-field textarea{height:42px!important;min-height:42px!important;max-height:48px!important;padding:5px 7px!important;font-size:10px!important;line-height:1.2!important}
        #serviceEditBox #order #discountPercent{height:26px!important;min-height:26px!important;max-width:115px!important}
        #serviceEditBox #order .totals{gap:4px!important;margin:0!important}
        #serviceEditBox #order .metric{padding:4px 7px!important}
        #serviceEditBox #order .metric small{font-size:8px!important}
        #serviceEditBox #order .metric b{font-size:12px!important;margin-top:1px!important}
        #serviceEditBox #order .totals .metric:last-child{padding:4px 10px!important}
        #serviceEditBox #order .totals .metric:last-child small{font-size:8px!important}
        #serviceEditBox #order .totals .metric:last-child b{font-size:16px!important;margin-top:1px!important}
        #serviceEditBox #order .grand{font-size:13px!important;line-height:1.1!important;margin:0!important;padding:0!important}
        #serviceEditBox #order .foot{margin-top:3px!important;padding:4px 0 1px!important;min-height:36px!important}
        #serviceEditBox #order .foot .btn{min-height:30px!important;padding:4px 10px!important;font-size:10px!important}
      }
      @media(min-width:701px) and (max-height:850px){
        #serviceEditBox{height:calc(100dvh - 14px)!important;max-height:calc(100dvh - 14px)!important}
        #serviceEditBox #order .order-notes-field textarea{height:36px!important;min-height:36px!important;max-height:40px!important}
      }

      /* CORREÇÃO DEFINITIVA DO LAYOUT: o formulário ocupa a janela e a tabela não cria scroll próprio. */
      @media(min-width:701px){
        #serviceEditBox{height:calc(100dvh - 20px)!important;max-height:calc(100dvh - 20px)!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
        #serviceEditBox>#order{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;gap:3px!important;margin:0!important}
        #serviceEditBox>#order>.grid{display:grid!important;flex:0 0 auto!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:3px!important;row-gap:3px!important}
        #serviceEditBox #order .services{display:block!important;width:100%!important;height:auto!important;max-height:none!important;min-height:0!important;overflow:visible!important}
        #serviceEditBox #order #rows{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important}
        #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{min-width:0!important;width:100%!important;grid-template-columns:minmax(0,3fr) minmax(78px,1fr) minmax(78px,1fr) minmax(65px,.8fr) minmax(125px,1.3fr) 28px!important;gap:4px!important;box-sizing:border-box!important}
        #serviceEditBox #order .svc-row{min-height:29px!important;padding:2px 5px!important}
        #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:26px!important;min-height:26px!important;padding:2px 5px!important;font-size:10px!important}
        #serviceEditBox #order .order-notes-field textarea{height:45px!important;min-height:45px!important;max-height:55px!important}
        #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;flex:0 0 auto!important;margin-top:auto!important;background:#fff!important}
      }

      /* REFINO VISUAL: popup proporcional, campos compactos e colunas numéricas alinhadas. */
      #serviceEditOverlay{padding:16px!important;align-items:center!important;justify-content:center!important}
      #serviceEditBox{
        width:min(1120px,94vw)!important;
        height:auto!important;
        max-height:88vh!important;
        min-height:0!important;
        padding:12px 14px!important;
        overflow:hidden!important;
        border-radius:14px!important;
      }
      #serviceEditHeader{flex:0 0 auto!important;margin:0 0 8px!important;padding:0 0 7px!important}
      #serviceEditTitle{font-size:19px!important}
      #serviceEditBox>#order{
        display:flex!important;flex:0 1 auto!important;flex-direction:column!important;
        min-height:0!important;max-height:calc(88vh - 78px)!important;
        overflow-y:auto!important;overflow-x:hidden!important;gap:5px!important;
      }
      #serviceEditBox #order>.grid{gap:5px!important;row-gap:5px!important}
      #serviceEditBox #order .field{gap:2px!important;margin:0!important;min-width:0!important}
      #serviceEditBox #order .field label{font-size:9px!important;line-height:1.05!important}
      #serviceEditBox #order input,#serviceEditBox #order select{
        height:30px!important;min-height:30px!important;padding:4px 7px!important;
        font-size:11px!important;min-width:0!important;
      }
      #serviceEditBox #order .sectiontitle{margin:0 0 4px!important}
      #serviceEditBox #order .sectiontitle h3{font-size:12px!important}
      #serviceEditBox #order .sectiontitle span{font-size:9px!important}
      #serviceEditBox #order .services{width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important}
      #serviceEditBox #order #rows{height:auto!important;max-height:none!important;overflow:visible!important}
      #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{
        display:grid!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;
        grid-template-columns:minmax(0,2.15fr) minmax(92px,.9fr) minmax(92px,.9fr) minmax(78px,.75fr) minmax(95px,.85fr) minmax(125px,1.1fr) 28px!important;
        gap:6px!important;align-items:center!important;
      }
      #serviceEditBox #order .svc-head{padding:6px 7px!important;font-size:9px!important;line-height:1.1!important}
      #serviceEditBox #order .svc-row{padding:4px 7px!important;min-height:34px!important}
      #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{
        width:100%!important;height:29px!important;min-height:29px!important;
        padding:4px 6px!important;font-size:10px!important;box-sizing:border-box!important;
      }
      #serviceEditBox #order .svc-row .sale,
      #serviceEditBox #order .svc-row .cost,
      #serviceEditBox #order .svc-row .freight,
      #serviceEditBox #order .svc-row .tax,
      #serviceEditBox #order .svc-row input[type="number"]{text-align:right!important;font-variant-numeric:tabular-nums!important}
      #serviceEditBox #order #add{padding:6px 9px!important;font-size:10px!important;margin-top:4px!important}
      #serviceEditBox #order .order-notes-field textarea{height:54px!important;min-height:54px!important;max-height:70px!important;padding:7px 9px!important;font-size:11px!important}
      #serviceEditBox #order #discountPercent{max-width:120px!important}
      #serviceEditBox #order .totals{gap:6px!important;margin:2px 0 0!important}
      #serviceEditBox #order .metric{padding:7px 9px!important}
      #serviceEditBox #order .metric small{font-size:9px!important}
      #serviceEditBox #order .metric b{font-size:13px!important;margin-top:3px!important}
      #serviceEditBox #order .totals .metric:last-child{padding:7px 11px!important}
      #serviceEditBox #order .totals .metric:last-child b{font-size:18px!important}
      #serviceEditBox #order .grand{font-size:14px!important;margin:0!important}
      #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;flex:0 0 auto!important;margin-top:5px!important;padding:7px 0 2px!important;background:#fff!important}
      #serviceEditBox #order .foot .btn{min-height:34px!important;padding:6px 12px!important;font-size:11px!important}
      @media(max-width:700px){
        #serviceEditBox{width:96vw!important;max-height:94vh!important;padding:9px!important}
        #serviceEditBox>#order{max-height:calc(94vh - 70px)!important}
        #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{
          grid-template-columns:minmax(0,1.7fr) minmax(65px,.8fr) minmax(65px,.8fr) minmax(60px,.7fr) minmax(90px,1fr) 25px!important;
        }
      }


      /* Fechamento das linhas do cadastro: cada fileira soma 12 colunas. */
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-phone-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-email-field{grid-column:span 3!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-cep-field{grid-column:span 1!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-address-field{grid-column:span 6!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-number-field{grid-column:span 1!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-neighborhood-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-complement-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-city-field{grid-column:span 6!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-uf-field{grid-column:span 1!important}
      /* AJUSTE FINO FINAL: janela menor e largura proporcional a cada informação. */
      #serviceEditOverlay{padding:14px!important}
      #serviceEditBox{
        width:min(980px,92vw)!important;
        height:auto!important;
        max-height:86vh!important;
        min-height:0!important;
        padding:11px 13px!important;
        overflow:hidden!important;
      }
      #serviceEditHeader{margin:0 0 6px!important;padding:0 0 6px!important;min-height:30px!important}
      #serviceEditTitle{font-size:18px!important}
      #serviceEditHeaderActions{gap:6px!important}
      #serviceEditPrintReceipt,#serviceEditCopySummary,#serviceEditClose{padding:7px 10px!important;font-size:11px!important}
      #serviceEditBox>#order{
        display:flex!important;flex:0 1 auto!important;flex-direction:column!important;
        width:100%!important;height:auto!important;min-height:0!important;
        max-height:calc(86vh - 58px)!important;overflow-y:auto!important;overflow-x:hidden!important;
        gap:4px!important;margin:0!important;
      }
      #serviceEditBox #order>.grid{
        display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;
        gap:4px!important;row-gap:4px!important;
      }
      #serviceEditBox #order .field{gap:2px!important;margin:0!important;min-width:0!important}
      #serviceEditBox #order .field label{font-size:8.5px!important;line-height:1!important}
      #serviceEditBox #order input,#serviceEditBox #order select{
        height:28px!important;min-height:28px!important;padding:3px 6px!important;
        font-size:10.5px!important;box-sizing:border-box!important;min-width:0!important;
      }
      /* Linha do veículo: placa e pedido recebem menos espaço que marca/modelo. */
      #serviceEditBox #order .field:has(#vehicle){grid-column:span 4!important}
      #serviceEditBox #order .field:has(#plate){grid-column:span 2!important}
      #serviceEditBox #order .field:has(#pedido){grid-column:span 2!important}
      #serviceEditBox #order .field:has(#payment){grid-column:span 4!important}
      /* Dados do cliente: telefone, CEP, número e UF ocupam só o necessário. */
      #serviceEditBox #order #launchClientDetails{padding:7px 9px!important;margin-top:1px!important}
      #serviceEditBox #order #launchClientDetails .client-launch-title{font-size:11px!important;margin-bottom:5px!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid{gap:4px 6px!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-phone-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-email-field{grid-column:span 4!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-cep-field{grid-column:span 1!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-address-field{grid-column:span 3!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-number-field{grid-column:span 1!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-neighborhood-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-complement-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-city-field{grid-column:span 2!important}
      #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-uf-field{grid-column:span 1!important}
      #serviceEditBox #order #launchClientDetails .cnpj-lookup-wrap .cnpj-lookup-btn{min-height:28px!important;padding:4px 7px!important;font-size:9px!important}
      /* Serviços: descrição mais curta; colunas financeiras compactas e alinhadas. */
      #serviceEditBox #order .sectiontitle{margin:0 0 3px!important}
      #serviceEditBox #order .sectiontitle h3{font-size:11px!important}
      #serviceEditBox #order .sectiontitle span{font-size:8px!important}
      #serviceEditBox #order .services{height:auto!important;max-height:none!important;overflow:visible!important}
      #serviceEditBox #order #rows{height:auto!important;max-height:none!important;overflow:visible!important}
      #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{
        display:grid!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;
        grid-template-columns:minmax(0,2.1fr) minmax(76px,.82fr) minmax(76px,.82fr) minmax(58px,.58fr) minmax(55px,.55fr) minmax(112px,1.12fr) 24px!important;
        gap:4px!important;align-items:center!important;
      }
      #serviceEditBox #order .svc-head{padding:5px 6px!important;font-size:8px!important;line-height:1.05!important}
      #serviceEditBox #order .svc-row{padding:3px 6px!important;min-height:30px!important}
      #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{
        width:100%!important;height:26px!important;min-height:26px!important;
        padding:2px 5px!important;font-size:9.5px!important;box-sizing:border-box!important;
      }
      #serviceEditBox #order .svc-row input[type="number"],
      #serviceEditBox #order .svc-row .sale,
      #serviceEditBox #order .svc-row .cost,
      #serviceEditBox #order .svc-row .freight,
      #serviceEditBox #order .svc-row .tax{text-align:right!important;font-variant-numeric:tabular-nums!important}
      #serviceEditBox #order #add{padding:5px 8px!important;margin-top:3px!important;font-size:9px!important}
      #serviceEditBox #order .order-notes-field textarea{height:42px!important;min-height:42px!important;max-height:50px!important;padding:5px 7px!important;font-size:10px!important}
      #serviceEditBox #order #discountPercent{max-width:95px!important}
      #serviceEditBox #order .totals{gap:5px!important;margin:1px 0 0!important}
      #serviceEditBox #order .metric{padding:5px 7px!important}
      #serviceEditBox #order .metric small{font-size:8px!important}
      #serviceEditBox #order .metric b{font-size:12px!important;margin-top:2px!important}
      #serviceEditBox #order .totals .metric:last-child{padding:5px 9px!important}
      #serviceEditBox #order .totals .metric:last-child small{font-size:8px!important}
      #serviceEditBox #order .totals .metric:last-child b{font-size:16px!important;margin-top:2px!important}
      #serviceEditBox #order .grand{font-size:12px!important;margin:0!important;padding:0!important}
      #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;flex:0 0 auto!important;margin-top:3px!important;padding:5px 0 0!important;background:#fff!important}
      #serviceEditBox #order .foot .btn{min-height:30px!important;padding:5px 10px!important;font-size:10px!important}
      @media(max-width:700px){
        #serviceEditBox{width:96vw!important;max-height:94vh!important;padding:8px!important}
        #serviceEditBox>#order{max-height:calc(94vh - 55px)!important}
        #serviceEditBox #order .field:has(#vehicle),
        #serviceEditBox #order .field:has(#plate),
        #serviceEditBox #order .field:has(#pedido),
        #serviceEditBox #order .field:has(#payment){grid-column:span 3!important}
        #serviceEditBox #order #launchClientDetails .client-launch-grid>.field{grid-column:span 3!important}
        #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-reason-field,
        #serviceEditBox #order #launchClientDetails .client-launch-grid>.client-cnpj-field{grid-column:span 6!important}
      }

      /* AUMENTO SOLICITADO: cerca de 15% maior, mantendo proporções compactas. */
      #serviceEditOverlay{padding:12px!important}
      #serviceEditBox{
        width:min(1127px,96vw)!important;
        max-height:95vh!important;
        padding:13px 15px!important;
      }
      #serviceEditHeader{margin:0 0 7px!important;padding:0 0 7px!important}
      #serviceEditTitle{font-size:19px!important}
      #serviceEditPrintReceipt,#serviceEditCopySummary,#serviceEditClose{padding:8px 11px!important;font-size:11.5px!important}
      #serviceEditBox>#order{max-height:calc(95vh - 62px)!important;gap:5px!important}
      #serviceEditBox #order input,#serviceEditBox #order select{height:30px!important;min-height:30px!important;font-size:11px!important;padding:4px 7px!important}
      #serviceEditBox #order .svc-head{padding:6px 7px!important;font-size:8.5px!important}
      #serviceEditBox #order .svc-row{min-height:33px!important;padding:4px 7px!important}
      #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:28px!important;min-height:28px!important;font-size:10px!important;padding:3px 6px!important}
      #serviceEditBox #order .order-notes-field textarea{height:47px!important;min-height:47px!important;max-height:58px!important;font-size:10.5px!important}
      #serviceEditBox #order .metric{padding:6px 8px!important}
      #serviceEditBox #order .metric b{font-size:12.5px!important}
      #serviceEditBox #order .totals .metric:last-child b{font-size:17px!important}
      #serviceEditBox #order .foot .btn{min-height:32px!important;padding:6px 11px!important;font-size:10.5px!important}
      @media(max-width:700px){
        #serviceEditBox{width:96vw!important;max-height:95vh!important;padding:9px!important}
        #serviceEditBox>#order{max-height:calc(95vh - 58px)!important}
      }

      /* Ajuste 10% maior + colunas da linha de serviço alinhadas. */
      #serviceEditOverlay{padding:10px!important}
      #serviceEditBox{width:min(1240px,97vw)!important;max-height:96vh!important;padding:14px 16px!important}
      #serviceEditBox>#order{max-height:calc(96vh - 66px)!important}
      #serviceEditBox #order .svc-head,
      #serviceEditBox #order .svc-row{
        display:grid!important;
        grid-template-columns:minmax(0,2.55fr) minmax(92px,.95fr) minmax(92px,.95fr) minmax(72px,.72fr) minmax(72px,.72fr) minmax(132px,1.2fr) 28px!important;
        gap:5px!important;
        align-items:center!important;
        width:100%!important;
        min-width:0!important;
        box-sizing:border-box!important;
      }
      #serviceEditBox #order .svc-head>*{min-width:0!important}
      #serviceEditBox #order .svc-row>*{min-width:0!important;width:100%!important;box-sizing:border-box!important}
      #serviceEditBox #order .svc-row .tax{display:block!important;visibility:visible!important;opacity:1!important;text-align:right!important}
      #serviceEditBox #order .svc-row .status{display:block!important;visibility:visible!important;opacity:1!important}
      #serviceEditBox #order .svc-row>button{width:28px!important;min-width:28px!important}
      #serviceEditBox #order .svc-head{font-size:8.5px!important}
      #serviceEditBox #order .svc-row input,#serviceEditBox #order .svc-row select{height:29px!important;min-height:29px!important}
      @media(max-width:700px){
        #serviceEditBox{width:97vw!important;max-height:96vh!important;padding:9px!important}
        #serviceEditBox>#order{max-height:calc(96vh - 60px)!important}
        #serviceEditBox #order .svc-head,#serviceEditBox #order .svc-row{grid-template-columns:minmax(0,1.8fr) minmax(66px,.8fr) minmax(66px,.8fr) minmax(55px,.65fr) minmax(55px,.65fr) minmax(90px,1fr) 24px!important}
      }

      /* Rótulos completos dos cinco campos de preço/status. */
      #serviceEditBox #order .svc-head{
        grid-template-columns:minmax(0,2.25fr) minmax(95px,1fr) minmax(95px,1fr) minmax(82px,.86fr) minmax(92px,.96fr) minmax(132px,1.18fr) 28px!important;
        font-size:8px!important;line-height:1.15!important;
      }
      #serviceEditBox #order .svc-row{
        grid-template-columns:minmax(0,2.25fr) minmax(95px,1fr) minmax(95px,1fr) minmax(82px,.86fr) minmax(92px,.96fr) minmax(132px,1.18fr) 28px!important;
      }

      /* Ordem fixa: descrição, venda, custo, frete, alíquota, situação, remover. */
      #serviceEditBox #order .svc-head,
      #serviceEditBox #order .svc-row{
        grid-template-columns:minmax(0,2.45fr) minmax(90px,.95fr) minmax(90px,.95fr) minmax(82px,.82fr) minmax(82px,.82fr) minmax(132px,1.2fr) 28px!important;
        gap:5px!important;align-items:center!important;min-width:0!important;width:100%!important;
      }
      #serviceEditBox #order .svc-head .freight-head{display:block!important;visibility:visible!important}
      #serviceEditBox #order .svc-row .freight{display:block!important;visibility:visible!important;width:100%!important;min-width:0!important;text-align:right!important}
      /* iOS modal: formulário rolável e rodapé sem sobreposição. */
      @media(max-width:700px){
        #serviceEditOverlay{position:fixed!important;inset:0!important;display:flex!important;align-items:flex-end!important;justify-content:center!important;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)!important;overflow:hidden!important}
        #serviceEditOverlay #serviceEditBox{display:flex!important;flex-direction:column!important;width:100%!important;max-width:100%!important;height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 8px)!important;max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 8px)!important;min-height:0!important;overflow:hidden!important;padding:10px 12px calc(8px + env(safe-area-inset-bottom))!important;border-radius:18px 18px 0 0!important}
        #serviceEditOverlay #serviceEditHeader{position:relative!important;top:auto!important;z-index:10!important;flex:0 0 auto!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;margin:0 0 8px!important;padding:0 0 8px!important;background:#fff!important}
        #serviceEditOverlay #serviceEditTitle{flex:1 1 100%!important;font-size:19px!important;line-height:1.2!important}
        #serviceEditOverlay #serviceEditHeaderActions{display:flex!important;flex-wrap:wrap!important;gap:6px!important;width:100%!important}
        #serviceEditOverlay #serviceEditHeaderActions>*{flex:1 1 90px!important;min-width:0!important;min-height:40px!important;padding:7px 8px!important;font-size:12px!important}
        #serviceEditOverlay #serviceEditBox>#order{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;max-height:none!important;height:auto!important;overflow-y:auto!important;overflow-x:hidden!important;padding:0 1px 12px!important;gap:8px!important;-webkit-overflow-scrolling:touch!important}
        #serviceEditOverlay #serviceEditBox>#order>.grid{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:7px!important;flex:0 0 auto!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox>#order>.grid>[class*="g"]{min-width:0!important;grid-column:span 3!important;width:auto!important}
        #serviceEditOverlay #serviceEditBox>#order>.grid>.g8,#serviceEditOverlay #serviceEditBox>#order>.grid>.g12,#serviceEditOverlay #serviceEditBox>#order>.grid>.section{grid-column:1/-1!important}
        #serviceEditOverlay #serviceEditBox #order .field{display:flex!important;flex-direction:column!important;gap:4px!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox #order .field label{font-size:12px!important;line-height:1.2!important}
        #serviceEditOverlay #serviceEditBox #order input,#serviceEditOverlay #serviceEditBox #order select{box-sizing:border-box!important;width:100%!important;min-width:0!important;height:42px!important;min-height:42px!important;max-height:48px!important;padding:8px 10px!important;font-size:16px!important;line-height:1.2!important}
        #serviceEditOverlay #serviceEditBox #order input[type="checkbox"]{width:22px!important;height:22px!important;min-height:22px!important;max-height:22px!important;flex:0 0 22px!important}
        #serviceEditOverlay #serviceEditBox #order .services{max-height:none!important;overflow:visible!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox #order .svc-head{display:none!important}
        #serviceEditOverlay #serviceEditBox #order .svc-row{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;padding:10px!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox #order .svc-mobile-field{display:flex!important;flex-direction:column!important;gap:4px!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox #order .svc-mobile-field::before{content:attr(data-label)!important;font-size:11px!important;font-weight:800!important;line-height:1.2!important;color:var(--muted)!important}
        #serviceEditOverlay #serviceEditBox #order .svc-mobile-field[data-field="description"],#serviceEditOverlay #serviceEditBox #order .svc-mobile-field[data-field="status"]{grid-column:1/-1!important}
        #serviceEditOverlay #serviceEditBox #order .svc-row input,#serviceEditOverlay #serviceEditBox #order .svc-row select{height:40px!important;min-height:40px!important;max-height:44px!important;font-size:16px!important;padding:7px 8px!important}
        #serviceEditOverlay #serviceEditBox #order .svc-row>button{grid-column:1/-1!important;width:100%!important;min-height:40px!important}
        #serviceEditOverlay #serviceEditBox #order .totals{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;min-width:0!important}
        #serviceEditOverlay #serviceEditBox #order .totals .metric:last-child{grid-column:1/-1!important}
        #serviceEditOverlay #serviceEditBox #order .order-notes-field textarea{width:100%!important;height:76px!important;min-height:76px!important;max-height:120px!important;box-sizing:border-box!important;font-size:16px!important}
        #serviceEditOverlay #serviceEditBox #order .foot{position:sticky!important;bottom:0!important;z-index:15!important;display:flex!important;flex-wrap:wrap!important;gap:8px!important;flex:0 0 auto!important;margin-top:8px!important;padding:10px 0 calc(5px + env(safe-area-inset-bottom))!important;background:#fff!important;border-top:1px solid #e5e7eb!important}
        #serviceEditOverlay #serviceEditBox #order .foot .btn{flex:1 1 120px!important;width:auto!important;min-height:46px!important;height:auto!important;padding:10px 12px!important;font-size:14px!important}
      }
    `;document.head.appendChild(s);
  }
  function ensurePopup(){
    if(popup)return;css();popup=document.createElement('div');popup.id='serviceEditOverlay';popup.className='hidden';
    popup.innerHTML='<div id="serviceEditBox" role="dialog" aria-modal="true"><div id="serviceEditHeader"><h2 id="serviceEditTitle">Editar lançamento</h2><div id="serviceEditHeaderActions"><button type="button" id="serviceEditCopySummary">Copiar resumo</button><button type="button" id="serviceEditPrintReceipt">Imprimir</button><button type="button" id="serviceEditClose">Fechar ×</button></div></div></div>';
    document.body.appendChild(popup);popup.style.display='none';popup.setAttribute('aria-hidden','true');
    $('serviceEditClose').onclick=function(e){e.preventDefault();e.stopPropagation();close()};
    $('serviceEditCopySummary').addEventListener('click',async function(e){
      e.preventDefault();e.stopPropagation();
      const moneyValue=value=>{
        const raw=String(value??'').trim();
        if(!raw)return 0;
        const normalized=raw.replace(/R\$\s?/g,'').replace(/\./g,'').replace(',','.');
        const n=Number(normalized);
        return Number.isFinite(n)?n:0;
      };
      const brl=value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
      const client=String($('clientInput')?.value||'').trim();
      const vehicle=String($('vehicle')?.value||'').trim();
      const plate=String($('plate')?.value||'').trim();
      const order=(window.orders||[]).find(x=>String(x.id)===String(currentOrderId));
      const os=order?.numero_lancamento!=null&&String(order.numero_lancamento).trim()?String(order.numero_lancamento).trim():'';
      const formatDate=value=>{
        const raw=String(value||'').trim();
        if(!raw)return '';
        // Datas de campos HTML date chegam como AAAA-MM-DD.
        const parts=raw.split('-');
        if(parts.length===3&&parts[0].length===4&&parts[1].length===2&&parts[2].length===2){
          return parts[2]+'/'+parts[1]+'/'+parts[0];
        }
        return raw;
      };
      // No resumo copiado, mostrar somente a data de saída do serviço.
      const deliveryDate=formatDate($('exit')?.value);
      const items=[...document.querySelectorAll('#rows .svc-row')].map(row=>({
        description:String(row.querySelector('.desc')?.value||'').trim(),
        sale:moneyValue(row.querySelector('.sale')?.value)
      })).filter(item=>item.description||item.sale);
      const total=items.reduce((sum,item)=>sum+item.sale,0);
      const lines=[];
      if(os)lines.push('*OS: '+os+'*');
      if(client)lines.push('*CLIENTE:* '+client);
      if(deliveryDate)lines.push('*DATA DE SAÍDA:* '+deliveryDate);
      if(vehicle)lines.push('*VEÍCULO:* '+vehicle);
      if(plate)lines.push('*PLACA:* '+plate);
      lines.push('','*SERVIÇOS REALIZADOS*');
      items.forEach((item,index)=>lines.push((index+1)+'. '+(item.description||'Serviço')+' — '+brl(item.sale)));
      lines.push('','────────────────────','*VALOR TOTAL: '+brl(total)+'*');
      const summary=lines.join('\n');
      try{
        if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(summary);
        else{
          const area=document.createElement('textarea');area.value=summary;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();
          const copied=document.execCommand('copy');area.remove();if(!copied)throw new Error('Não foi possível acessar a área de transferência');
        }
        const button=$('serviceEditCopySummary'),previous=button.textContent;button.textContent='Copiado!';
        if(typeof window.toast==='function')window.toast('Resumo copiado. Cole no WhatsApp ou e-mail.');
        setTimeout(()=>{if(button.isConnected)button.textContent=previous},1800);
      }catch(error){
        console.error('[Radiadores Moura] Erro ao copiar resumo:',error);
        alert('Não foi possível copiar automaticamente. Verifique a permissão da área de transferência.');
      }
    });
    $('serviceEditPrintReceipt').addEventListener('click',function(e){
      e.preventDefault();
      e.stopPropagation();
      const orderId=currentOrderId;
      if(!orderId){
        alert('Não foi possível identificar o lançamento aberto. Feche e abra o lançamento novamente.');
        return;
      }
      if(typeof window.printServiceReceipt!=='function'){
        alert('O módulo de impressão não foi carregado. Atualize o aplicativo com Ctrl + F5 e tente novamente.');
        console.error('[Radiadores Moura] printServiceReceipt não está disponível.');
        return;
      }
      try{
        const result=window.printServiceReceipt(orderId);
        if(result&&typeof result.catch==='function')result.catch(error=>{
          console.error('[Radiadores Moura] Erro ao iniciar impressão:',error);
          alert('Ocorreu um erro ao abrir a impressão. Consulte o console para detalhes.');
        });
      }catch(error){
        console.error('[Radiadores Moura] Erro ao iniciar impressão:',error);
        alert('Não foi possível iniciar a impressão: '+(error?.message||error));
      }
    });
    // Clique fora do formulário não fecha o popup; use Fechar ou Cancelar.
  }
  function close(){
    if(!opened)return;const form=$('order');
    if(form&&originalParent){if(originalNext&&originalNext.parentNode===originalParent)originalParent.insertBefore(form,originalNext);else originalParent.appendChild(form)}
    if(popup){popup.classList.add('hidden');popup.style.display='none';popup.setAttribute('aria-hidden','true')}window.__serviceEditCurrentOrderId=null;document.documentElement.classList.remove('service-edit-popup-html');document.body.classList.remove('service-edit-popup-open');opened=false;if(originalParent)originalParent.style.display=originalParentDisplay;if($('clear')&&originalClearText!==null){$('clear').textContent=originalClearText;$('clear').onclick=originalClearOnclick;}originalParent=null;originalNext=null;currentOrderId=null;creating=false;$('serviceEditPrintReceipt')?.classList.remove('hidden');
  }
  function configureDeliveryControl(){
    const checkbox=$('notDelivered'),exit=$('exit');
    if(!checkbox||!exit)return;
    const label=checkbox.closest('label');
    if(label){
      const textNode=[...label.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
      if(textNode)textNode.textContent=' NÃO ENTREGUE';
      else if(!label.textContent.includes('NÃO ENTREGUE'))label.appendChild(document.createTextNode(' NÃO ENTREGUE'));
    }
    if(checkbox.dataset.autoExitDateBound!=='1'){
      checkbox.dataset.autoExitDateBound='1';
      checkbox.addEventListener('change',()=>{
        if(checkbox.checked){exit.value='';exit.disabled=true;}
        else{
          exit.disabled=false;
          const d=new Date(),local=new Date(d.getTime()-d.getTimezoneOffset()*60000);
          exit.value=local.toISOString().slice(0,10);
        }
      });
    }
    exit.disabled=checkbox.checked;
  }
  function openNew(){
    const form=$('order');if(!form||opened)return;ensurePopup();creating=true;currentOrderId=null;
    originalParent=form.parentNode;originalNext=form.nextSibling;originalParentDisplay=originalParent?.style.display||'';const clearButton=$('clear');if(clearButton&&originalClearText===null){originalClearText=clearButton.textContent;originalClearOnclick=clearButton.onclick;}
    if(typeof window.clearOrder==='function')window.clearOrder();else $('clear')?.click();
    // Ao abrir um novo lançamento, entrada e saída começam com a data local de hoje.
    const now=new Date(),todayLocal=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    $('entry').value=todayLocal;$('exit').value=todayLocal;
    const deliveryCheckbox=$('notDelivered');if(deliveryCheckbox)deliveryCheckbox.checked=false;
    $('exit').disabled=false;
    $('serviceEditBox').appendChild(form);popup.classList.remove('hidden');popup.style.display='flex';popup.setAttribute('aria-hidden','false');document.documentElement.classList.add('service-edit-popup-html');document.body.classList.add('service-edit-popup-open');opened=true;
    $('serviceEditTitle').textContent='Novo lançamento de serviço';$('serviceEditPrintReceipt')?.classList.add('hidden');$('serviceEditCopySummary')?.classList.add('hidden');
    const save=form.querySelector('button[type="submit"]');if(save)save.textContent='Salvar lançamento';
    const clear=$('clear');if(clear){clear.textContent='Cancelar';clear.onclick=e=>{e.preventDefault();e.stopPropagation();close()}}
    setTimeout(()=>$('clientInput')?.focus(),50);
  }
  function clearZeroTaxFields(root){
    if(!root)return;
    root.querySelectorAll('.tax,.ft').forEach(input=>{
      if(String(input.value??'').trim()===''||Number(input.value)===0)input.value='';
    });
  }
  function open(id){
    if(!id)return;const edit=window.editOrder,form=$('order');if(typeof edit!=='function'||!form)return;const matchedOrder=(window.orders||[]).find(x=>String(x.id)===String(id));if(!matchedOrder){if(typeof window.toast==='function')window.toast('Não encontrei os dados deste lançamento. Atualize a lista e tente novamente.');else alert('Não encontrei os dados deste lançamento. Atualize a lista e tente novamente.');return;}ensurePopup();creating=false;currentOrderId=String(matchedOrder.id);
    originalParent=form.parentNode;originalNext=form.nextSibling;window.__serviceEditCurrentOrderId=String(matchedOrder.id);$('serviceEditBox').appendChild(form);popup.classList.remove('hidden');popup.style.display='flex';popup.setAttribute('aria-hidden','false');document.documentElement.classList.add('service-edit-popup-html');document.body.classList.add('service-edit-popup-open');opened=true;
    const nativeScrollTo=window.scrollTo;window.scrollTo=function(){};try{edit(matchedOrder.id);configureDeliveryControl();clearZeroTaxFields(form);requestAnimationFrame(()=>clearZeroTaxFields(form));setTimeout(()=>clearZeroTaxFields(form),25);setTimeout(()=>clearZeroTaxFields(form),120);setTimeout(()=>clearZeroTaxFields(form),350);setTimeout(()=>clearZeroTaxFields(form),750)}finally{window.scrollTo=nativeScrollTo}
    const o=(window.orders||[]).find(x=>String(x.id)===String(id));$('serviceEditTitle').textContent=o?.numero_lancamento!=null?'Editar lançamento #'+o.numero_lancamento:'Editar lançamento';$('serviceEditCopySummary')?.classList.remove('hidden');
    const save=form.querySelector('button[type="submit"]');if(save)save.textContent='Salvar alterações';
    const clear=$('clear');if(clear){if(clear.dataset.popupOriginalText==null)clear.dataset.popupOriginalText=clear.textContent;clear.textContent='Cancelar';clear.onclick=e=>{e.preventDefault();e.stopPropagation();close()}}
    setTimeout(()=>$('clientInput')?.focus(),50);
  }
  function serviceRowsForDisplay(){
    if(typeof window.allServiceRows!=='function')return [];
    const q=($('allServicesSearch')?.value||'').toLowerCase().trim(),pf=$('servicePaymentFilter')?.value||'',sf=$('serviceStatusFilter')?.value||'';
    return window.allServiceRows().filter(x=>{const text=[x.order?.client_name,x.order?.pedido,x.description,x.order?.vehicle_make_model,x.order?.plate].join(' ').toLowerCase();return(!q||text.includes(q))&&(!pf||(x.order?.payment_status||'EM ABERTO')===pf)&&(!sf||x.service_status===sf)}).sort((a,b)=>String(b.order?.exit_date||'').localeCompare(String(a.order?.exit_date||'')));
  }
  function decorate(){
    const list=$('allServicesList');if(!list)return;
    const data=serviceRowsForDisplay();
    list.querySelectorAll('.service-card').forEach((card,index)=>{
      const item=data[index];const id=card.dataset.orderId||card.dataset.id||item?.order?.id;if(!id)return;
      card.dataset.orderId=id;
      if(card.querySelector('.service-edit-btn'))return;
      const actions=document.createElement('div');actions.className='service-actions-v2';actions.innerHTML='<button type="button" class="service-edit-btn">Editar</button>';actions.querySelector('button').dataset.edit=id;card.appendChild(actions);
    });
  }
  function bind(){
    if(document.documentElement.dataset.servicePopupBound==='1')return;document.documentElement.dataset.servicePopupBound='1';
    const side=document.querySelector('.side');
    if(side&&!$('launchNewService')){const b=document.createElement('button');b.type='button';b.id='launchNewService';b.className='btn primary';b.textContent='＋ Novo lançamento';b.style.width='100%';b.style.margin='0 0 16px';b.addEventListener('click',openNew);side.insertBefore(b,side.firstChild);}
    const toast=$('toast');if(toast){new MutationObserver(()=>{if(opened&&toast.textContent.includes('Lançamento salvo na nuvem'))close()}).observe(toast,{childList:true,subtree:true,characterData:true});}
    // Fechamento por delegação: funciona também com toque no Safari/iOS.
    document.addEventListener('click',function(e){
      const closeButton=e.target.closest?.('#serviceEditClose');
      if(!closeButton)return;
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();close();
    },true);
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();close();}
    },true);
    document.addEventListener('click',function(e){
      const btn=e.target.closest?.('#allServicesList .service-edit-btn,#allServicesList .edit-all-service,#allServicesList [data-edit]');if(!btn)return;const list=$('allServicesList');if(!list||!list.contains(btn))return;
      const card=btn.closest('.service-card,.grouped-service,.service-order-group,[data-order-id],[data-id]');const id=btn.dataset.edit||btn.dataset.orderId||btn.dataset.id||card?.dataset.orderId||card?.dataset.id;if(!id)return;
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open(id);
    },true);
    const list=$('allServicesList');if(list){decorate();new MutationObserver(()=>requestAnimationFrame(decorate)).observe(list,{childList:true,subtree:true})}
    document.addEventListener('input',()=>requestAnimationFrame(decorate),true);document.addEventListener('change',()=>requestAnimationFrame(decorate),true);
  }
  // Captura o clique no botão de impressão mesmo se outro script interceptar eventos.
  document.addEventListener('click',function(e){
    const button=e.target.closest?.('#serviceEditPrintReceipt');
    if(!button)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    const id=window.__serviceEditCurrentOrderId;
    if(!id){alert('Não foi possível identificar o lançamento. Feche e abra novamente.');return;}
    if(typeof window.printServiceReceipt!=='function'){
      alert('O módulo de impressão não carregou. Recarregue a página com Ctrl + Shift + R.');
      console.error('[Radiadores Moura] Módulo service-receipt-print.js ausente.');
      return;
    }
    Promise.resolve(window.printServiceReceipt(id)).catch(err=>{
      console.error('[Radiadores Moura] Falha na impressão:',err);
      alert('Erro ao abrir impressão: '+(err?.message||err));
    });
  },true);
  window.openServiceEditPopup=open;window.openServiceNewPopup=openNew;window.closeServiceEditPopup=close;window.openFix=open;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{css();bind()},{once:true});else{css();bind()}
})();