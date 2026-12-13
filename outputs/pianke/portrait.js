/* The head and its landmarks stay fixed. Pre-rendered hand geometry and the
   recorded narration share the active practice clock in eye-guide.js. */
window.PiankePortrait=(()=>{
  'use strict';
  const poses={
    brow:   ['按揉攒竹穴','两侧眉头','拇指轻揉','跟着节拍轻揉','拇指指腹轻轻画圈，其他手指自然抵在前额。',[[44.5,33.9],[55.5,33.9]],1.98,34],
    inner:  ['按压睛明穴','鼻根两旁','食指轻按','轻按，再放松','食指靠近鼻根两旁，轻轻上下按压，不压眼球。',[[45.7,44.3],[54.3,44.3]],2.17,44],
    cheek:  ['按揉四白穴','眼眶下方','食指轻揉','用食指轻揉','手指放松，轻贴面颊。不向上顶压眼球。',[[36.7,51.1],[63.3,51.1]],1.85,51],
    temple: ['按揉太阳穴','眉梢后方','再沿眉骨轻刮','轻揉两侧太阳穴','拇指轻贴眉梢后方的凹陷处，随节拍慢慢画圈。',[[23.3,37.7],[76.7,37.7]],1.48,41],
    neck:   ['按揉风池穴','后脑下方','双手自然抱头','拇指小幅轻揉','双手自然抱头，轻揉后脑两侧。放松颈部，不用力深压。',[[41.5,65.2],[58.5,65.2]],1.8,65.6],
    ear:    ['揉捏耳垂','耳垂正中','脚趾同步抓地','轻捏耳垂','两边一起轻捏。双脚落地，脚趾跟着节拍轻抓、放松。',[[40.5,51.3]],1.53,51.3]
  };
  const section=i=>'第'+'一二三四五六'[i-1]+'节';
  const toes=()=>`<svg class="guide-toes" viewBox="0 0 100 70" fill="currentColor" aria-hidden="true">${[1,-1].map(s=>`<g transform="translate(50 0) scale(${s} 1)">
    <path d="M-31 51C-32 42-41 33-37 24S-15 16-11 22C-6 32-16 32-15 48S-12 65-21 65Q-31 64-31 51"/>
    <g class="toe-pads"><ellipse rx="5.8" ry="7.4" cx="-11" cy="10"/><ellipse rx="4" ry="5" cx="-22.4" cy="9"/><circle r="3.65" cx="-32" cy="11.5"/><circle r="3" cx="-39" cy="16.5"/><circle r="2.7" cx="-42.5" cy="23.5"/></g></g>`).join('')}</svg>`;
  const dots=list=>list.map(([x,y])=>`<i class="pulse-dot" style="left:${x}%;top:${y}%"><i></i></i>`).join('');
  const baseName=id=>id==='neck'?'nape':id==='ear'?'profile':'face';
  function view(id,small=false){
    const pos=poses[id],still=baseName(id);
    return `<div class="portrait-object view-${id} ${small?'portrait-crop':''}" style="--crop:${pos[6]};--cy:${pos[7]}%;--cx:${id==='ear'?41:50}%">
      <div class="portrait-layer portrait-${still}">${dots(pos[5])}</div>
      ${small?'':'<canvas class="pose-active" width="1" height="1" aria-hidden="true"></canvas>'}
    </div>`;
  }
  function chooser(root,m){
    root.innerHTML=`<div class="eye-programme">
      <div class="eye-about">六节动作 <i>·</i> 每节四个八拍 <i>·</i> 讲解后倒数 2 秒</div>
      <ol class="eye-sections">${PiankeEyeGuide.sections.map(t=>{
      const p=poses[t.id];
      return `<li><div class="eye-photo" aria-hidden="true">${view(t.id,true)}${t.id==='ear'?toes():''}</div>
        <div class="eye-info"><small>${section(t.number)}</small><h2>${p[0]}</h2><p>${p[1]}<span class="second-hint"><br>${p[2]}</span></p></div></li>`;
    }).join('')}</ol>
      <div class="eye-footer">
        <div class="eye-choices"><label>${icon('listen')}人声引导<input class="guide-toggle" role="switch" type="checkbox" id="startVoice" ${prefs.voice?'checked':''}></label>
          <details class="eye-sound"><summary>${icon('speaker')}<span>声音</span></summary><div><label>练习声音<select id="startSound"><option value="on">开启</option><option value="off">静音</option></select></label>
            <label>音量<input id="startVolume" type="range" min="0" max="100" value="${prefs.volume}"></label></div></details>
        </div>
        <div class="eye-caution">先清洁双手，动作轻柔，不压眼球。眼睛红肿或皮肤破损时请跳过。<br>
          <button class="eye-source">动作示意与来源 ↗</button></div>
        <button class="primary" id="startBtn">${icon('play')}开始眼保健操</button>
      </div></div>`;
    const more=root.querySelector('details');
    root.querySelector('.eye-source').onclick=()=>{
      more.open=false;
      dialog(`<h2 id="dialogTitle">动作示意与来源</h2><p>先看蓝色定位点，再跟随手的动作。头部示意由 AI 辅助制作，手势由三维模型渲染，尚未经过专业人员复核。保持轻柔，任何不适都可以停下来。</p>
        <p>每节跟随四个八拍。第四节前四拍轻揉，后四拍沿上方眉骨从内向外两次。</p>
        <p><a href="assets/eye-guide-sources.md" target="_blank" rel="noopener">查看本地说明 ↗</a></p>`);
    };
    root.querySelector('#startBtn').onclick=()=>{
      more.open=false;
      beginPractice(m,{voice:$('#startVoice').checked,sound:$('#startSound').value==='on',volume:+$('#startVolume').value,opening:false});
    };
    more.addEventListener('focusout',e=>{if(e.relatedTarget&&!more.contains(e.relatedTarget))more.open=false;});
  }
  // All animation is sampled against the exercise clock. There is no second
  // timer, no playback-rate change, and no moving landmark on the head plate.
  const fps=24;
  const sheetsFor=id=>id==='temple'?['temple','lead','sweep','reset','release']:id==='cheek'?['locate','cheek']:[id];
  function poseAt(id,s,fixed,explained){
    if(s.practicing){
      const tick=Math.floor(s.practice*fps+1e-6)%(8*fps);
      if(id!=='temple')return [id,fixed?0:tick%fps];
      if(fixed)return tick<96?[id,0]:['sweep',tick%48<24?0:31];
      if(tick<72)return ['temple',tick%24];
      if(tick<96)return ['lead',tick-72];
      const phase=(tick-96)%48;
      if(phase<32)return ['sweep',phase];
      return [tick<144?'reset':'release',phase-32];
    }
    const fold=u=>['locate',fixed?(u<.5?0:23):Math.min(23,Math.max(0,Math.floor(u*24)))];
    if(s.phase==='explanation'){
      const at=s.spokenLocal??s.local;
      if(at<1.08)return null;
      // Y04 "收回中指" follows the pause at 6.40 s in the bundled local recording.
      if(id==='cheek')return fold((at-6.38)/.96);
      // Show how the thumb stays anchored before asking for the two real passes.
      if(id==='temple'&&!fixed&&at>=5.4&&at<8.4){
        const i=Math.floor((at-5.4)*fps);
        return i<24?['lead',i]:i<56?['sweep',i-24]:['release',i-56];
      }
      return [id,0];
    }
    if(s.phase==='countdown'){
      if(!explained&&s.local<.52)return null;
      if(id==='cheek'&&!explained)return fold((s.local-.96)/.88);
      return [id,0];
    }
    return null;
  }
  function posePlayer(el,id){
    const canvas=el.querySelector('.pose-active');
    const ctx=canvas.getContext('2d');
    const maps=window.PiankeHandMaps;
    const cache=new Map();
    let requested=null,presented=null,disposed=false,explained=false;
    function locator(status){
      el.classList.remove('show-hands');
      if(canvas.dataset.status!==status)canvas.dataset.status=status;
      if(presented!==null){
        delete canvas.dataset.pose;
        delete canvas.dataset.frame;
        presented=null;
      }
    }
    function paint(){
      if(disposed)return;
      if(!requested)return locator('location');
      const [name,i]=requested;
      const key=name+'-'+i;
      if(key===presented)return;
      const m=maps?.[name],page=m?.sheets[Math.floor(i/m.per)];
      const image=cache.get(page);
      if(!ctx||!m||!image||image.failed)return locator('fallback');
      if(!image.ready)return locator('loading');
      const g=m.gutter,index=i%m.per;
      const sx=(index%m.cols)*(m.w+2*g)+g,sy=Math.floor(index/m.cols)*(m.h+2*g)+g;
      if(sx+m.w>image.naturalWidth||sy+m.h>image.naturalHeight)return locator('fallback');
      if(canvas.width!==m.size)canvas.width=canvas.height=m.size;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,m.size,m.size);
      const draw=()=>ctx.drawImage(image,sx,sy,m.w,m.h,m.x,m.y,m.w,m.h);
      draw();
      if(m.paired){
        ctx.setTransform(-1,0,0,1,m.size,0);
        draw();
      }
      canvas.dataset.pose=name;
      canvas.dataset.frame=String(i);
      canvas.dataset.status='ready';
      el.classList.add('show-hands');
      presented=key;
    }
    // Decode only the current section. Never keep a previous lesson on screen.
    for(const name of sheetsFor(id)){
      for(const file of maps?.[name]?.sheets||[]){
        const image=new Image();
        cache.set(file,image);
        image.decoding='async';
        image.onload=()=>{image.ready=true;paint();};
        image.onerror=()=>{image.failed=true;paint();};
        image.src='assets/guide/poses/'+file;
      }
    }
    return {
      update(s,fixed){
        if(s.paused&&s.phase==='explanation')return;
        if(s.phase==='explanation')explained=(s.spokenLocal??s.local)>=(id==='cheek'?7.32:1.08);
        requested=poseAt(id,s,fixed,explained);
        paint();
      },
      close(){
        disposed=true;
        for(const img of cache.values())img.onload=img.onerror=null;
        cache.clear();
        canvas.width=canvas.height=1;
      }
    };
  }

  let host,stage,shot,previous,player;
  function render({state}){
    const t=state.step,n=t.number||0,id=t.id;
    const head=`<div class="portrait-header"><span>${icon('eye')}眼保健操</span><div>${n?'第 '+n+' 节 / 共 6 节':'完整六节'}<div class="portrait-chapters" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i class="${i===n-1?'active':i<n?'done':''}"></i>`).join('')}</div></div></div>`;
    if(!n)return `<div class="portrait-scene opening-portrait">${head}<div class="portrait-intro"><div class="intro-gaze">${icon('eye')}</div><h2>${t.title}</h2><p>${t.instructions[0]}</p></div></div>`;
    return `<div class="portrait-scene eye-${id}" data-section="${n}">${head}
      <div class="portrait-main">
       <div class="portrait-media" aria-hidden="true">${view(id)}${id==='ear'?`<div class="portrait-feet">${toes()}<span>脚趾轻抓</span></div>`:''}</div>
       <div class="portrait-info">
        <div class="portrait-copy" aria-live="polite"><small></small><h2></h2><p></p></div>
        <div class="portrait-timing">
          <div class="portrait-wait"><b></b><div>准备开始<small>听到节拍，再轻轻跟上</small></div></div>
          <div class="portrait-pacer">
            <div class="beat-summary"><span></span><span>共 4 个八拍</span></div>
            <div class="portrait-beats" aria-label="节拍">${Array.from({length:8},(_,i)=>`<i>${i+1}</i>`).join('')}</div>
            ${id==='temple'?'<div class="beat-keys"><b>轻揉四拍</b><b>向外轻刮</b><b>再刮一次</b></div>':''}
          </div>
        </div>
       </div>
      </div></div>`;
  }
  function mount(container,options){
    destroy();host=typeof container==='string'?document.querySelector(container):container;
    if(!host)return false;
    update(options);return true;
  }
  function update({state:s,reducedMotion=false}){
    if(!host||!s)return s;
    const t=s.step,id=t.id;
    if(stage!==id){
      player?.close();
      host.innerHTML=render({state:s});stage=id;
      shot=host.firstElementChild;previous=null;
      player=t.number?posePlayer(shot,id):null;
    }
    if(!t.number)return s;
    const get=sel=>shot.querySelector(sel),field=(sel,text)=>{const el=get(sel);if(el.textContent!==text)el.textContent=text;};
    const p=poses[id],active=s.practicing;
    const label=[s.phase,s.sweep,s.set,s.beat,s.countdown,s.narration].join(':');
    if(label!==previous){
      previous=label;shot.dataset.phase=s.phase;shot.dataset.sweep=String(s.sweep);
      field('.portrait-copy small',section(t.number)+'　'+(active?p[0]:'位置与手势'));
      field('h2',s.sweep?'沿眉骨向外轻刮':active?p[3]:p[0]);
      field('p',s.sweep?'拇指停住，用食指第二指节内侧沿眉骨向外轻刮。':active?p[4]:t.instruction);
      if(s.phase==='countdown')field('.portrait-wait b',String(s.countdown));
      if(active){
        field('.beat-summary span','第 '+s.set+' 个八拍');
        shot.querySelectorAll('.portrait-beats i').forEach((el,i)=>{
          el.classList.toggle('current',i+1===s.beat);el.classList.toggle('past',i+1<s.beat);
        });
        shot.querySelectorAll('.beat-keys b').forEach((el,i)=>el.classList.toggle('now',i===(s.beat<=4?0:s.beat<=6?1:2)));
      }
    }
    const fixed=reducedMotion||document.documentElement.classList.contains('pianke-reduce-motion');
    player.update(s,fixed);
    if(id==='ear'){
      const press=active&&!fixed?(1-Math.cos(s.beatFraction*2*Math.PI))*.5:0;
      shot.style.setProperty('--press',press.toFixed(3));
    }
    return s;
  }
  function destroy(){player?.close();host?.replaceChildren();host=stage=shot=previous=player=null;}
  return Object.freeze({chooser,view,render,mount,update,destroy});
})();
