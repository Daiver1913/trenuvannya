/* ---------- render ---------- */
function render(){LVC=null;mypApply();if(S.view!=='set')S.setOpen=null;if(S.view!=='nal')S.nalOpen=null;if(S.view!=='gen'&&S.view!=='nal')S.onbArm=0;if(S.view!=='rmd')S.rmDel=null;   // пункт 35: вийшов з Налаштувань — розділи знову закриті
 applyLook();wakeSync();tabs();$('#app').innerHTML={home:vHome,train:vTrain,stats:vStats,hist:vHist,lib:vLib,dev:vDev,set:vSet,gen:vGen,nal:vNal,rmd:vRmd,bkp:vBkp,faq:vFaq,about:vAbout}[S.view]();if(S.view==='stats')requestAnimationFrame(drawProg);if(S.view==='train')calSync()}

