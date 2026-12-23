/* Small feedback and acoustic envelope on the same clock as the exercise. */
window.PiankePractice=(()=>{
  function breath() {
    const n=Math.max(...PiankeContent.breathStages.map(s=>s.seconds));
    return '<div class="breath-copy"><p class="visually-hidden" id="phaseLabel" role="status" aria-atomic="true"></p>'+
      '<h2 id="breathTitle">准备</h2><p id="breathWay">自然呼吸</p>'+
      '<div class="breath-dots" aria-hidden="true">'+('<i hidden></i>'.repeat(n))+'</div>'+
      '<p class="visually-hidden" id="phaseHint">高音鼻吸，长音屏息，低音口呼。</p></div>';
  }
  function breathTime(s,step){
    const {stage,key,local}=step;
    const second=Math.floor(local);
    if(s.second===second && s.breathKey===key)return;
    if(s.breathKey!==key){
      s.breathKey=key;
      $('#session').dataset.breathPhase=stage.id;
      $('#breathTitle').textContent=stage.title;
      $('#breathWay').textContent=stage.way;
      $('#phaseLabel').textContent=stage.action+' · '+stage.seconds+' 秒';
    }
    s.second=second;
    $$('.breath-dots i').forEach((dot,i)=>{
      dot.hidden=i>=stage.seconds;
      dot.classList.toggle('filled',i<second);
      dot.classList.toggle('current',i===second);
    });
  }
  const pearl='<div class="pearl"></div>';
  function focus(){return '<div class="pearl-track" aria-hidden="true"><div class="focus-halo"><i></i><i></i><i></i></div>'+pearl+'</div><div class="quiet-title"><h2 id="phase">让目光轻轻停留</h2><p id="guidance">正常眨眼，不必盯紧。</p></div>';}
  function rest(){return '<div class="pearl-track resting" aria-hidden="true"><div class="gaze-route"><i></i><i></i><i></i></div>'+pearl+'<svg class="eye-lid" viewBox="0 0 100 65"><path d="M7 23 Q50 65 93 23 M17 31 L8 40 M32 39 L26 49 M50 44 L50 56 M68 39 L74 49 M83 31 L92 40"/></svg></div><div class="quiet-title"><h2 id="phase">自然地，完整眨几次眼</h2><p id="guidance">不用用力，保持自己的舒服节奏</p></div>';}
  function direct(part){
    const el=$('.pearl-track');el.dataset.step=part.id;
    el.classList.toggle('vertical',part.y!==0||['center-up','center-down'].includes(part.id));
    el.style.setProperty('--gx',part.x);el.style.setProperty('--gy',part.y);
  }
  function sound(){return '<canvas class="overtone" aria-hidden="true"></canvas><div class="quiet-title"><h2>听一听，下一声</h2><p>可以闭眼，不需要数拍。</p></div>';}
  function drawSound(s,e,reduced){
    const c=s.surface||(s.surface=$('.overtone'));if(!c)return;
    const size=c.clientWidth*8192+c.clientHeight,dusk=prefs.theme==='dusk';
    const tick=reduced?0:Math.floor(e*30);
    if(s.waveFrame===tick&&s.drawSize===size)return;
    s.waveFrame=tick;
    if(s.drawSize!==size){
      s.drawSize=size;const density=Math.min(2,window.devicePixelRatio||1);
      c.width=Math.min(3200,Math.round(c.clientWidth*density));c.height=Math.round(c.clientHeight*density);
    }
    const w=c.width,h=c.height,ctx=c.getContext('2d');if(!w||!h||!ctx)return;
    ctx.clearRect(0,0,w,h);
    const grade=ctx.createLinearGradient(0,0,w,0);
    const colors=dusk?['#789cc2','#56c6da','#d2f4ff','#d8c1f6','#91adf5']:['#6292bf','#207994','#32689a','#7d6caa','#53629f'];
    colors.forEach((color,i)=>grade.addColorStop(i/4,color));
    const age=reduced?1:e%5;
    const life=(1-Math.exp(-age*5.2))*Math.exp(-age*.81)*Math.max(0,Math.min(1,4.95-age));
    const cycles=Math.PI*4;
    ctx.lineWidth=Math.min(1.8,Math.max(1,w/1960));ctx.strokeStyle=grade;
    for(let i=0;i<35;i++){
      let row=i/34-.5;ctx.beginPath();
      ctx.globalAlpha=(dusk ? .36 : .32)*(.46+.96*life)*(.68+.54*Math.abs(row));
      for(let p=0;p<=190;p++){
        let x=p/190;
        let envelope=.23+.81*Math.sin(Math.PI*x);
        let carrier=Math.sin(x*cycles-1.9*age+.6*row)*Math.cos(1.92*x+.55*row+age*.42-1.68);
        let harmonic=Math.sin(10*x+.22*age+6*row)*Math.cos(2.63*x-1.14*age)*.23;
        let y=h*(.5+life*envelope*(.99*carrier*row+harmonic*.44));
        if(p===0)ctx.moveTo(0,y);else ctx.lineTo(w*x,y);
      }
      ctx.stroke();
    }
  }
  function focusTime(s,e,reduced){
    const age=e%35;
    let f=reduced||age>=5?0:Math.round(Math.sin(Math.PI*age/5)**2*60);
    if(s.halo===f)return;s.halo=f;
    $('.focus-halo').style.opacity=(.7+.28*f/60).toFixed(3);
  }
  function cover(id){
    if(id==='eye')return PiankePortrait.view('brow',true);
    if(id==='focus')return '<div class="focus-halo"><i></i><i></i><i></i></div>'+pearl;
    if(id==='combo')return '<div class="cover-gaze"><i></i>'+pearl+'</div>';
    if(id==='schulte')return '<div class="cover-board">'+[7,12,1,14,3,9,16,5,11,6,4,13,15,2,10,8].map(n=>'<i>'+n+'</i>').join('')+'</div>';
    if(id==='search')return '<div class="cover-search">'+['circle blue','diamond teal','square rose','circle blue','diamond gold','square gold','circle teal','diamond blue','circle rose','square teal','circle rose','square blue','diamond teal','circle gold','diamond rose'].map(v=>'<i class="shape '+v+'"></i>').join('')+'</div>';
    if(id==='sound')return `<svg class="cover-wave" viewBox="0 0 340 150">${Array.from({length:25},(_,i)=>`<path d="M-5 75C70 ${24+i*3.8} 74 ${122-4*i} 153 75S249 ${8+i*5.6} 349 75"/>`).join('')}</svg>`;
    return '';
  }
  return Object.freeze({cover,breath,breathTime,focus,focusTime,sound,drawSound,rest,direct});
})();
