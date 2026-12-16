/* ---------- render ---------- */
function render(){mypApply();if(S.view!=='set'){S.setOpen=null;S.onbArm=0}   // пункт 35: вийшов з Налаштувань — розділи знову закриті
 applyLook();wakeSync();tabs();$('#app').innerHTML={home:vHome,train:vTrain,stats:vStats,hist:vHist,lib:vLib,dev:vDev,set:vSet}[S.view]();if(S.view==='stats')requestAnimationFrame(drawProg);if(S.view==='train')calSync()}

