/* Guided imagery. Original stills with optional, locally rendered films.
   Narration is always a local recording, never synthesized by the device. */
window.PiankeJourneys = (() => {
  'use strict';
  const stories=[
    ['train','云上列车','车厢里的晨光，慢慢落在你的手背上。','wind','M02',
      '可以闭上眼睛。想象你坐在窗边，列车正穿过云海。','窗外的云慢慢往后退，晨光落在你的手背上。'],
    ['garden','听雨花房','坐进藤椅，听雨落在玻璃顶上。','rain','none',
      '想象你走进一间花房。雨点轻轻落在玻璃上。','听着雨声，让柔软的椅背托住你。'],
    ['whale','星海鲸游','小船停在湖心，一头鲸游过星空。','lake','M04',
      '想象你坐在一艘小船里。湖面上，映着星光。','抬头看，一头鲸正缓缓游过星空。'],
    ['forest','林间小径','沿着有光的石阶，听见远处的水声。','stream','M01',
      '可以闭上眼睛。想象一处安静的林间。','柔和的光透过树叶，远处有平静的水。']
  ].map(([id,title,desc,scene,music,one,two])=>Object.freeze({
    id,title,desc,scene,music,film:'assets/guide/'+id+'.mp4',src:id==='forest'?'assets/forest.jpg':'assets/guide/'+id+'.png',
    lines:[one,two,'你可以在这里，什么都不用做。','不必抓住思绪，给它一点经过的空间。','再安静地停留一会儿。']
  }));
  const story=id=>stories.find(t=>t.id===id)||stories[0];
  const has=text=>Boolean(window.PIANKE_VOICE_RECORDINGS?.[text]?.src);
  const mixed=stories.some(t=>!t.lines.every(has));
  const sceneOptions=PiankeContent.scenes.map(c=>[c.id,c.name]).concat([['none','无环境声']]);
  const scoreOptions=PiankeContent.music.map(c=>[c.id,c.id==='none'?'无配乐':c.name.split(' · ').pop()]);
  const options=list=>list.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
  let picker=null, sample=null, world=null, away=false;
  const prefersStill=()=>reduceQuery.matches||document.documentElement.classList.contains('pianke-reduce-motion');
  function suspend(){stop();PiankeSpaces.release(picker);}
  function resume(){
    if(!picker||away||session||document.hidden||!$('#overlay').hidden||!picker.stage.isConnected||picker.stage.closest('[hidden]'))return;
    PiankeSpaces.playback(picker,true);
  }
  function syncPlayback(){
    if(world&&session)PiankeSpaces.playback(world,session.ready&&!session.paused&&!document.hidden);
  }
  function mark(){
    picker?.mark();
    if(world)$('#sceneMotion').textContent=world.moving?'切到静画':'播放动态';
  }
  function setMotion(moving,persist=true){
    if(persist){prefs.journeyMotion=moving;savePrefs();}
    for(const view of [world,picker]){
      if(!view)continue;
      view.moving=moving;view.failed=false;
      if(!moving)PiankeSpaces.release(view);
    }
    mark();
    if(moving){if(world)syncPlayback();else resume();}
  }
  function toggleMotion(){if(world){setMotion(!world.moving);showControls();}}
  function endSession(){PiankeSpaces.release(world);world=null;}
  const sampleVoice=window.PiankeFixedVoice?.create({recordings:window.PIANKE_VOICE_RECORDINGS,
    onActivity:active=>sample?.bed?.setDucking(active)});
  function stop(){
    if(!sample)return;
    clearTimeout(sample.timer);
    sampleVoice?.stop();sample.bed?.stop({immediate:true});sample=null;
    if(picker)picker.indicate(false);
  }
  function dispose(){suspend();picker=null;}
  function audition(){
    if(sample){stop();return;}
    if(session||!picker)return;
    const data=picker.read();
    if(!data.sound||!data.volume){toast('开启声音并调高音量，就可以试听了');return;}
    const t=story(data.story);
    const line=data.voice&&t.lines.find(has);
    if(!line&&(!data.backgroundLevel||(data.scene==='none'&&data.music==='none'))){
      toast('选一种声音再试听');return;
    }
    const now=sample={};
    now.bed=PiankeSpaces.mix(data,()=>{if(now===sample){stop();toast('这段声音暂时无法播放');}});
    if(now!==sample)return;
    picker.indicate(true);
    if(line)sampleVoice.play(line,{volume:data.volume/100,onfinish:reason=>{
      if(reason==='error'&&now===sample)toast('引导录音暂时无法播放');
    }});
    now.timer=setTimeout(()=>{if(now===sample)stop();},12000);
  }
  function open(root){
    dispose();
    root.innerHTML=`<div class="space-picker journey-picker">
      <div class="space-collection">
        <div class="space-preview">
          <div class="space-stage"></div>
          <div class="space-modes" role="group" aria-label="画面效果"><button data-move="yes">动态</button><button data-move="no">静画</button></div>
          <div class="space-name" aria-live="polite"><strong></strong><span></span></div>
        </div>
        <div class="space-reel" role="group" aria-label="选择一个故事">${stories.map(t=>`<button data-story="${t.id}" aria-pressed="false"><img src="${t.src}" alt=""><b>${t.title}</b></button>`).join('')}</div>
      </div>
      <div class="space-controls">
        <div class="space-heading"><h2>引导与声音</h2><button class="space-audition" aria-pressed="false">${icon('listen')}<span>试听</span></button></div>
        <div class="journey-mix">
          <label>人声引导<input role="switch" type="checkbox" class="guide-toggle" id="startVoice" ${prefs.voice?'checked':''}></label>
          <label>环境声<select class="space-ambience">${options(sceneOptions)}</select></label>
          <label>配乐<select class="space-music">${options(scoreOptions)}</select></label>
          <div class="space-slider">
            <button class="space-sound" aria-label="静音" aria-pressed="false">${icon('speaker')}</button>
            <input type="range" aria-label="音量" min="0" max="100" class="space-volume" id="startVolume" value="${prefs.volume}"><output>${prefs.volume}%</output>
          </div>
          <p class="guide-availability" aria-live="polite"></p>
        </div>
        <div class="space-time"><span>停留时长</span>
          <div role="group" aria-label="停留时长">${[5,10].map(t=>`<button data-duration="${t}" aria-pressed="${duration===t}">${t} 分钟</button>`).join('')}</div>
        </div>
        <button class="space-go" id="startBtn">${icon('play')}进入想象</button>
      </div></div>`;
    const q=sel=>root.querySelector(sel),all=sel=>[...root.querySelectorAll(sel)];
    const voice=q('#startVoice'),amb=q('.space-ambience'),music=q('.space-music'),volume=q('#startVolume');
    const mute=q('.space-sound'),listen=q('.space-audition'),note=q('.guide-availability');
    const p=picker={t:null,stage:q('.space-stage'),moving:!prefersStill()&&prefs.journeyMotion!==false,
      onMotionError:mark,
      mark:()=>all('[data-move]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.move==='yes')===p.moving))),
      read:()=>({
      story:p.t.id,sound:mute.getAttribute('aria-pressed')!=='true',voice:voice.checked,
      scene:amb.value,music:music.value,opening:false,volume:+volume.value,backgroundLevel:prefs.backgroundLevel
    }),indicate:on=>{
      listen.setAttribute('aria-pressed',String(on));q('.space-audition span').textContent=on?'停止':'试听';
    }};
    function message(){
      note.textContent=!voice.checked?'仅显示引导字幕。':!p.t.lines.every(has)?'前两句仅有字幕，后三句可听原声。试听为共用引导。':'Marin · AI 录制，原速播放';
      if(!p.read().sound)note.textContent='已静音，仍可跟随字幕。';
    }
    function change(){
      message();if(sample){stop();audition();}
    }
    function select(t){
      if(p.t===t)return;
      p.t=t;
      PiankeSpaces.display(p,t);
      p.mark();resume();
      q('.space-name strong').textContent=t.title;
      q('.space-name span').textContent=t.desc;
      all('[data-story]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.story===t.id)));
      amb.value=t.scene;music.value=t.music;change();
    }
    p.select=select;
    all('[data-move]').forEach(b=>b.onclick=()=>setMotion(b.dataset.move==='yes'));
    all('[data-story]').forEach(b=>b.onclick=()=>select(story(b.dataset.story)));
    all('[data-duration]').forEach(b=>b.onclick=()=>{
      duration=+b.dataset.duration;all('[data-duration]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
    });
    select(story(prefs.journey));
    amb.onchange=music.onchange=voice.onchange=change;
    listen.onclick=audition;
    volume.oninput=()=>{
      volume.style.setProperty('--level',volume.value+'%');
      q('output').textContent=volume.value+'%';
      sample?.bed?.setVolume(+volume.value/100);sampleVoice?.setVolume(+volume.value/100);
    };
    volume.oninput();
    mute.onclick=()=>{
      stop();const muted=mute.getAttribute('aria-pressed')==='false';
      mute.setAttribute('aria-pressed',String(muted));mute.setAttribute('aria-label',muted?'开启声音':'静音');message();
    };
    q('#startBtn').onclick=()=>{stop();beginPractice(chosen,p.read());};
  }
  function step(n){
    if(!picker||session||!$('#overlay').hidden||$('.app').hidden)return false;
    picker.select(stories[(stories.indexOf(picker.t)+stories.length+n)%stories.length]);
    if(document.activeElement?.matches('[data-story]'))$('.journey-picker [data-story][aria-pressed=true]').focus({preventScroll:true});
    return true;
  }
  function begin(s,id){
    suspend();
    const t=story(id);s.story=t.id;prefs.journey=t.id;savePrefs();
    // Preserve the forest's pacing. Two short opening sentences lead into the same three original recordings.
    s.journeyTimes=[0,t.id==='forest'?s.total*.2:21,s.total*.4,s.total*.6,s.total*.8];
  }
  function mount(s){
    const t=story(s.story);
    $('#sessionLabel').textContent=t.title;
    $('#experience').innerHTML=`<div class="journey-world space-stage ${t.id}" aria-hidden="true"></div>
       <div class="journey-caption"><p id="guidance" role="status"></p></div>`;
    world={stage:$('.journey-world'),moving:picker?.moving??(!prefersStill()&&prefs.journeyMotion!==false),onMotionError:mark};
    PiankeSpaces.display(world,t);
    mark();
    s.copy=$('.journey-caption');s.words=$('#guidance');
  }
  function tick(s,e){
    const t=story(s.story),times=s.journeyTimes;
    let index=0;
    while(index<4&&e>=times[index+1])index++;
    const line=t.lines[index],age=e-times[index];
    const length=window.PIANKE_VOICE_RECORDINGS?.[line]?.duration||Math.max(5,line.length*.3);
    if(s.lastCue!==index){
      s.lastCue=index;s.words.textContent=line;
      s.copy.classList.toggle('is-speaking',age<length+1.3);
      s.endCaption=times[index]+length+1.3;
      if(has(line)&&age<length+1.3)speak(line,false,{
        onstart(){if(session===s&&s.lastCue===index)s.endCaption=s.elapsed+length+.75;},
        onfinish(){if(session===s&&s.lastCue===index)s.endCaption=Math.max(s.endCaption,s.elapsed+.4);}
      });
    }
    if(e>=s.endCaption&&s.copy.classList.contains('is-speaking'))s.copy.classList.remove('is-speaking');
  }
  addEventListener('pianke:panel-exit',()=>{away=true;suspend();});
  addEventListener('pianke:panel-enter',()=>{away=false;resume();});
  addEventListener('pianke:mode-transition',e=>{
    if(e.detail?.phase==='settled'&&e.detail.mode==='home'&&!session){away=false;resume();}
  });
  addEventListener('pagehide',suspend);addEventListener('pageshow',resume);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)setMotion(false,false);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resume();syncPlayback();});
  function diagnostics(){
    const view=world||picker,v=view?.video;
    return {selection:view?.pic?.id||null,sampling:!!sample,narration:sampleVoice?.diagnostics()||null,
      moving:!!view?.moving,failed:!!view?.failed,playing:!!v&&!v.paused,time:v?.currentTime||0,preview:!!picker&&!world};
  }
  return Object.freeze({stories,mixed,story,open,dispose,stop,suspend,resume,syncPlayback,toggleMotion,endSession,step,begin,mount,tick,diagnostics});
})();
