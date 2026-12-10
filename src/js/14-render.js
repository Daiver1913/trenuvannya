/* ---------- render ---------- */
function render(){applyLook();wakeSync();tabs();$('#app').innerHTML={train:vTrain,stats:vStats,hist:vHist,lib:vLib,dev:vDev,set:vSet}[S.view]();if(S.view==='stats')requestAnimationFrame(drawProg);if(S.view==='train')calSync()}

