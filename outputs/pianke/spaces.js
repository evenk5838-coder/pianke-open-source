/* Offline visual spaces. One silent film at a time, independent of the sound clock. */
window.PiankeSpaces = (() => {
  'use strict';
  const works = [
    ['G01','睡莲','克劳德·莫奈','1906','芝加哥艺术博物馆','water','M02'],
    ['G02','麦田与柏树','文森特·梵高','1889','大都会艺术博物馆','wind','M03'],
    ['G03','普维尔悬崖漫步','克劳德·莫奈','1882','芝加哥艺术博物馆','coast','M01'],
    ['G04','蓝与金的夜曲','詹姆斯·惠斯勒','1872','芝加哥艺术博物馆','lake','M04']
  ].map(([id,name,artist,year,museum,scene,music])=>({id,name,artist,year,museum,scene,music,src:'assets/gallery/'+id+'.jpg'}));
  const work = id => works.find(w=>w.id===id)||works[0];
  const scenes=PiankeContent.scenes;
  const scene = id => scenes.find(x=>x.id===id)||scenes[0];
  const includes=id=>id==='nature'||id==='gallery';
  const reduced=()=>reduceQuery.matches||document.documentElement.classList.contains('pianke-reduce-motion');
  const defaultMoving=()=>!reduced()&&prefs.spaceMotion!==false;
  const by=(el,sel)=>el.querySelector(sel);
  const detail = w => w.artist ? [w.artist,w.year,w.museum].join('　·　') : w.kind;
  const song = id => PiankeContent.music.find(x=>x.id===id)?.name.split(' · ').pop()||'';
  let panel=null, room=null, audition=null, away=false;
  function mix(s,onError) {
    const level=s.backgroundLevel/100, layers=[];
    if(s.scene!=='none')layers.push([scene(s.scene).track,s.music==='none'?1:.84]);
    if(s.music!=='none')layers.push([s.music,s.scene==='none'?.7:.32]);
    const tracks=layers.map(([id,weight])=>PiankeRecordedAudio.start({
      id,volume:s.sound?s.volume/100:0,level:level*weight,paused:s.paused,onError
    })).filter(Boolean);
    const apply=op=>arg=>tracks.forEach(t=>t[op](arg));
    return {stop:apply('stop'),pause:apply('pause'),resume:apply('resume'),
      setLevel:level=>tracks.forEach((t,i)=>t.setLevel(level*layers[i][1])),setVolume:apply('setVolume'),setDucking:apply('setDucking'),
      diagnostics:()=>({tracks:tracks.map(t=>t.diagnostics())})};
  }
  const audioLabel=s=>[s.scene!=='none'&&scene(s.scene).name,s.music!=='none'&&song(s.music)].filter(Boolean).join(' · ')||'无声';
  function stopPreview() {
    audition?.stop({immediate:true});audition=null;
    if(!panel)return;
    const button=by(panel.root,'.space-audition');
    button.setAttribute('aria-pressed','false');
    button.lastElementChild.textContent='试听';
  }
  function listen(){
    const p=panel;
    if(!p||session)return;
    if(audition){stopPreview();return;}
    const data=p.read();
    if(data.scene==='none'&&data.music==='none'){toast('选择环境声或配乐即可试听');return;}
    if(!data.sound||!data.volume||!data.backgroundLevel){toast('开启声音并调高音量即可试听');return;}
    audition=mix(data,()=>{if(panel===p){stopPreview();toast('声音暂时无法播放');}});
    const button=by(p.root,'.space-audition');
    button.setAttribute('aria-pressed','true');
    button.lastElementChild.textContent='停止';
  }

  // Keep the original image in place while a movie decodes, and on any media error.
  function release(view) {
    const v=view?.video;
    if(!v)return;
    view.video=null;v.onerror=v.onplaying=null;
    v.pause();v.removeAttribute('src');v.load();v.remove();
  }
  function playback(view,active) {
    if(!view)return;
    if(!active||!view.moving){view.video?.pause();return;}
    if(view.failed)return;
    let v=view.video;
    if(!v){
      v=document.createElement('video');
      v.loop=v.muted=v.defaultMuted=v.playsInline=true;
      v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
      v.disablePictureInPicture=true;
      view.video=v;
      v.onplaying=()=>{if(view.video===v)v.classList.add('is-ready');};
      v.onerror=()=>{
        if(view.video!==v)return;
        view.failed=true;view.moving=false;release(view);
        if(view===room){session.moving=false;roomButtons();}
        else if(view===panel)panel.markMotion();
        else view.onMotionError?.();
        toast('动态画面暂时不可用，已显示原图');
      };
      v.src=view.pic.film||'assets/loops/'+view.pic.id+'.mp4';
      view.stage.appendChild(v);
    }
    if(v.paused)v.play().catch(err=>{if(err.name!=='AbortError'&&view.video===v)v.onerror?.();});
  }
  function display(view,pic,immersive=false){
    release(view);
    view.failed=false;view.pic=pic;
    const img=document.createElement('img');
    img.alt=pic.name||pic.title||'';img.draggable=false;
    img.onerror=()=>{if(img.isConnected&&view.pic===pic&&!view.video?.classList.contains('is-ready'))toast('原图没有载入，仍可跟随声音或字幕');};
    img.src=pic.src;
    if(immersive){img.id='natureImage';img.className='nature-image';}
    view.stage.replaceChildren(img);
    view.stage.style.setProperty('--art','url("'+pic.src+'")');
  }
  function suspendPicker(){stopPreview();release(panel);}
  function resumePicker(){
    if(!panel||away||session||document.hidden||!panel.root.isConnected||panel.root.closest('[hidden]'))return;
    if(panel.gallery&&!$('#overlay').hidden)return;
    playback(panel,true);
  }
  function disposePicker(){
    if(!panel)return;
    suspendPicker();
    panel.root.remove();panel=null;
  }
  function pickMotion(moving){
    if(!panel)return;
    panel.moving=prefs.spaceMotion=moving;savePrefs();panel.failed=false;
    panel.markMotion();
    if(!moving)release(panel);else resumePicker();
  }
  function options(items){
    return items.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');
  }
  function picker(method){
    disposePicker();
    const gallery=method.id==='gallery';
    const names=gallery?works:scene(selectedScene()).images;
    const heading=gallery?'画中声音':'自然声景';
    const selectSound=gallery?
      `<label>环境声<select class="space-ambience">${options(scenes)}<option value="none">无环境声</option></select></label>
       <label>配乐<select class="space-music">${options(PiankeContent.music.map(m=>({id:m.id,name:m.id==='none'?'无配乐':song(m.id)})))}</select></label>`:
      `<div class="space-sounds" role="group" aria-label="环境声">${scenes.map(x=>`<button data-scene="${x.id}">${x.name}</button>`).join('')}</div>`;
    const markup=`<div class="space-picker ${gallery?'space-art':'space-earth'}">
      <div class="space-collection">
        <div class="space-preview">
          <div class="space-stage"></div>
          <div class="space-modes" role="group" aria-label="画面效果"><button data-move="yes">动态</button><button data-move="no">静画</button></div>
          <div class="space-name" aria-live="polite"><strong></strong><span></span></div>
        </div>
        <div class="space-reel" ${gallery?'':'id="sceneImageChoices"'} role="group" aria-label="切换画面"></div>
      </div>
      <div class="space-controls">
        <div class="space-heading"><h2 id="${gallery?'artTitle':'dialogTitle'}">${heading}</h2>
          <button class="space-audition" aria-pressed="false">${icon('listen')}<span>试听</span></button>
        </div>
        ${selectSound}
        <div class="space-slider">
          <button class="space-sound" aria-label="静音" aria-pressed="false">${icon('speaker')}</button>
          <select hidden aria-label="声音" class="space-enable" ${gallery?'':'id="startSound"'}><option value="on">开启</option><option value="off">关闭</option></select>
          <input type="range" aria-label="音量" min="0" max="100" class="space-volume" ${gallery?'':'id="startVolume"'} value="${prefs.volume}"><output>${prefs.volume}%</output>
        </div>
        ${gallery?'':`<label class="space-strength">声景强度<input aria-label="声景强度" type="range" id="startBackground" min="0" max="100" value="${prefs.backgroundLevel}"></label>`}
        <div class="space-time"><span>停留时长</span>
          <div role="group" aria-label="停留时长">${method.times.map(t=>`<button data-duration="${t}" aria-pressed="${duration===t}">${t} 分钟</button>`).join('')}</div>
        </div>
        <button class="space-go" id="${gallery?'galleryStart':'startBtn'}">${icon('play')}${gallery?'进入画中':'进入声景'}</button>
      </div>
    </div>`;
    if(gallery)$('#galleryPage').innerHTML=markup;
    else dialog(markup);
    const root=$(gallery?'#galleryPage .space-picker':'#dialog .space-picker'),q=sel=>by(root,sel);
    const p=panel={root,gallery,stage:q('.space-stage'),moving:defaultMoving(),scene:selectedScene()};
    const select=q('.space-ambience'),music=q('.space-music'),volume=q('.space-volume'),enable=q('.space-enable');
    root.querySelectorAll('input[type=range]').forEach(input=>{
      const paint=()=>input.style.setProperty('--level',input.value+'%');
      input.addEventListener('input',paint);paint();
    });
    const mark=(selector,f)=>root.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(f(b))));
    p.markMotion=()=>mark('[data-move]',b=>p.moving===(b.dataset.move==='yes'));
    p.read=()=>({
      volume:+volume.value,voice:false,opening:false,sound:enable.value==='on',
      scene:gallery?select.value:p.scene,music:gallery?music.value:'none',
      backgroundLevel:gallery?70:+q('#startBackground').value,painting:gallery?p.pic.id:null,
      sceneImage:gallery?null:p.pic.id,moving:p.moving
    });
    function swap(pic,remember=true){
      const wasPlaying=!!audition;
      if(gallery){
        stopPreview();if(remember){prefs.painting=pic.id;savePrefs();}
        select.value=pic.scene;music.value=pic.music;
      }else rememberSceneImage(p.scene,pic.id);
      mark('.space-reel button',b=>(b.dataset.painting||b.dataset.sceneImage)===pic.id);
      q('.space-name strong').textContent=pic.name;
      q('.space-name span').textContent=gallery?detail(pic):scene(p.scene).name+'　·　'+pic.kind;
      display(p,pic);resumePicker();
      if(gallery&&wasPlaying)listen();
    }
    function reel(list){
      q('.space-reel').innerHTML=list.map(item=>`<button ${gallery?'data-painting':'data-scene-image'}="${item.id}" aria-label="${item.name}">
        <img alt="" src="${gallery?'assets/gallery/thumbs/'+item.id+'.jpg':item.src}">
        <span><b>${item.name}</b><small>${gallery?item.artist.split('·').pop():item.kind}</small></span>
      </button>`).join('');
      root.querySelectorAll('.space-reel button').forEach((b,i)=>b.onclick=()=>swap(list[i]));
    }
    p.swap=swap;
    function chooseSound(id){
      const wasPlaying=!!audition;stopPreview();
      p.scene=prefs.scene=id;
      mark('[data-scene]',b=>b.dataset.scene===id);
      reel(scene(id).images);swap(selectedSceneImage(id));
      if(wasPlaying)listen();
    }
    if(gallery){
      reel(names);swap(work(prefs.painting),false);
      select.onchange=music.onchange=()=>{if(audition){stopPreview();listen();}};
    }else{
      chooseSound(p.scene);
      root.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>chooseSound(b.dataset.scene));
      q('#startBackground').oninput=e=>audition?.setLevel(+e.target.value/100);
    }
    p.markMotion();
    root.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>pickMotion(b.dataset.move==='yes'));
    root.querySelectorAll('[data-duration]').forEach(b=>b.onclick=()=>{
      duration=+b.dataset.duration;mark('[data-duration]',other=>b===other);
    });
    q('.space-audition').onclick=listen;
    q('.space-sound').onclick=()=>{
      stopPreview();const off=enable.value==='on';enable.value=off?'off':'on';
      q('.space-sound').setAttribute('aria-label',off?'开启声音':'静音');
      q('.space-sound').setAttribute('aria-pressed',String(off));
    };
    volume.oninput=()=>{q('output').textContent=volume.value+'%';audition?.setVolume(volume.value/100);};
    q('.space-go').onclick=()=>{const data=p.read();suspendPicker();beginPractice(method,data);};
  }

  function setupSession(s,c){
    s.painting=work(c.painting).id;
    if(s.method.id==='gallery'&&s.scene==='none'&&s.music==='none')s.sound=c.sound=false;
    s.followEnvironment=s.scene===work(s.painting).scene;
    s.followMusic=s.music===work(s.painting).music;
    s.moving=c.moving??defaultMoving();
    s.fit=prefs.artFit==='contain'?'contain':'cover';
  }
  function syncPlayback(){if(room&&session)playback(room,session.ready&&!session.paused&&!document.hidden);}
  function roomButtons(){
    $('#sceneMotion').textContent=room.moving?'切到静画':'播放动态';
    $('#sceneFit').textContent=session.fit==='cover'?'看全画':'铺满屏幕';
    $('#switchSceneImage').textContent=room.gallery?'下一幅':'换个画面';
    room.stage.classList.toggle('full-art',room.gallery&&session.fit==='contain');
  }
  function setRoom(pic){
    const s=session;
    display(room,pic,true);roomButtons();
    by(room.root,'h2').textContent=pic.name;
    by(room.root,'p').textContent=room.gallery?detail(pic):scene(s.scene).name+' · '+pic.kind;
    syncPlayback();
  }
  function openSession(s){
    const root=$('#experience'),gallery=s.method.id==='gallery';
    root.innerHTML='<div class="space-stage"></div><div class="space-caption"><h2></h2><p></p></div>';
    room={gallery,root,stage:by(root,'.space-stage'),moving:s.moving};
    setRoom(gallery?work(s.painting):scene(s.scene).images.find(im=>im.id===s.sceneImage)||selectedSceneImage(s.scene));
  }
  function endSession(){
    if(!room)return;
    release(room);room.root.replaceChildren();room=null;
  }
  function toggleMotion(){
    if(!room)return;
    room.failed=false;
    prefs.spaceMotion=session.moving=room.moving=!room.moving;savePrefs();
    if(panel){panel.moving=room.moving;panel.markMotion();}
    if(!room.moving)release(room);else syncPlayback();
    roomButtons();showControls();
  }
  function toggleFit(){
    if(!room?.gallery)return;
    prefs.artFit=session.fit=session.fit==='cover'?'contain':'cover';
    savePrefs();roomButtons();showControls();
  }
  function step(n){
    if(!room&&(!panel||panel.root.closest('[hidden]')||session||(!$('#overlay').hidden&&panel.gallery)))return false;
    const view=room||panel;
    const list=view.gallery?works:scene(room?session.scene:panel.scene).images;
    const next=list[(list.indexOf(view.pic)+n+list.length)%list.length];
    if(!room){panel.swap(next);return true;}
    if(room.gallery){
      // Follow the painting's sound only for layers that were not overridden.
      const s=session;
      const env=s.followEnvironment?next.scene:s.scene;
      const score=s.followMusic?next.music:s.music;
      s.painting=prefs.painting=next.id;savePrefs();
      panel?.swap(next);
      if(panel){by(panel.root,'.space-ambience').value=env;by(panel.root,'.space-music').value=score;}
      if(env!==s.scene||score!==s.music){
        s.scene=env;s.music=score;
        ambience?.stop();ambience=null;
        if(s.ready&&s.sound)startBed('gallery');
        updateAudioStatus();
      }
    }else{
      session.sceneImage=next.id;rememberSceneImage(session.scene,next.id);
    }
    setRoom(next);showControls();return true;
  }
  function diagnostics(){
    const view=room||panel;
    if(!view)return null;
    const v=view.video;
    return {id:view.pic.id,moving:view.moving,fit:room?.gallery?session.fit:'cover',failed:!!view.failed,
      playing:!!v&&!v.paused,time:v?.currentTime||0,preview:!room,audition:!!audition};
  }
  window.addEventListener('pianke:panel-exit',()=>{away=true;suspendPicker();});
  window.addEventListener('pianke:panel-enter',()=>{away=false;resumePicker();});
  window.addEventListener('pianke:mode-transition',e=>{
    if(e.detail?.phase==='settled'&&e.detail.mode==='home'&&!session){away=false;resumePicker();}
  });
  document.addEventListener('visibilitychange',()=>document.hidden?suspendPicker():resumePicker());
  window.addEventListener('pagehide',suspendPicker);
  window.addEventListener('pageshow',resumePicker);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
    if(!e.matches)return;
    if(panel){panel.moving=false;release(panel);panel.markMotion();}
    if(room){room.moving=session.moving=false;release(room);roomButtons();}
  });
  return Object.freeze({includes,picker,suspendPicker,resumePicker,disposePicker,setupSession,
    openSession,endSession,display,release,playback,mix,audioLabel,syncPlayback,step,toggleMotion,toggleFit,diagnostics});
})();
