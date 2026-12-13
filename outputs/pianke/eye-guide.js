/* 片刻 · 原创眼部动作示意。动作依据和节拍取舍见 assets/eye-guide-sources.md。 */
(() => {
  'use strict';
  const BEAT_SECONDS = 1, COUNTDOWN_SECONDS = 2, PRACTICE_SECONDS = 32;
  const SPEECH_START_TIMEOUT = 3;
  const sections = [
    {id:'brow',title:'按揉攒竹穴',location:'两侧眉头的凹陷处',instruction:'拇指指腹轻贴眉头，其余指尖自然抵在前额。',action:'拇指小幅轻揉',reminder:'每拍轻揉一圈，手指留在原处。',voice:'第一节，按揉攒竹穴。双手拇指轻贴两侧眉头的凹陷，其余指尖自然抵在前额。',view:'front',points:[[260,160],[300,160]],finger:'thumb'},
    {id:'inner',title:'按压睛明穴',location:'鼻根两旁，靠近内眼角的凹陷处',instruction:'两手食指指腹轻贴鼻根两侧，其余手指自然握起。',action:'轻按，放松',reminder:'轻轻上下按压，不挤压眼球。',voice:'第二节，按压睛明穴。双手食指轻贴鼻根两侧，靠近内眼角的凹陷。动作轻柔，不压眼球。',view:'front',points:[[264,184],[296,184]],finger:'index'},
    {id:'cheek',title:'按揉四白穴',location:'瞳孔正下方，眼眶下缘再往下的凹陷处',instruction:'食指和中指并拢定位：中指第一关节对齐鼻翼，再收回中指，以食指轻揉。',action:'食指小幅轻揉',reminder:'轻贴面颊，不向上顶压眼球。',voice:'第三节，按揉四白穴。食指和中指并拢，中指第一关节对齐鼻翼。收回中指，食指在眼眶下方轻轻按揉。',view:'front',points:[[242,224],[318,224]],finger:'index'},
    {id:'temple',title:'按揉太阳穴 · 刮上眼眶',location:'眉梢外后方的凹陷处；刮动沿眉骨向外',instruction:'拇指轻贴太阳穴。前四拍轻揉；后四拍用食指第二指节内侧沿眉骨向外轻刮两次。',action:'先揉四拍，再轻刮两次',reminder:'拇指留在原处，只沿上方眉骨，不碰眼球。',voice:'第四节，按揉太阳穴，刮上眼眶。前四拍拇指轻揉太阳穴。后四拍，食指第二指节内侧沿眉骨，从眉头向眉梢轻刮两次。',view:'front',points:[[192,178],[368,178]],finger:'thumb'},
    {id:'neck',title:'按揉风池穴',location:'后脑枕骨下，两侧大筋外缘的凹陷处',instruction:'双掌贴近耳侧，手指自然抱头，拇指指腹轻贴枕骨下两侧凹陷。',action:'拇指小幅轻揉',reminder:'头颈自然放松，小幅度，不用力深压。',voice:'第五节，按揉风池穴。双手自然抱头，拇指轻贴后脑枕骨下、两侧大筋外缘的凹陷，小幅度轻揉。',view:'back',points:[[251,290],[309,290]],finger:'thumb'},
    {id:'ear',title:'揉捏耳垂 · 脚趾抓地',location:'两侧耳垂正中；双脚自然落地',instruction:'拇指和食指轻捏耳垂，脚趾跟随同一节拍轻抓、放松。',action:'轻捏耳垂，脚趾轻抓',reminder:'每拍一次，动作轻，不屏住呼吸。',voice:'第六节，揉捏耳垂，脚趾抓地。拇指和食指轻捏耳垂正中。双脚落地，脚趾跟随节拍轻抓，再放松。',view:'front',points:[[183,223],[377,223]],finger:'pinch'}
  ];
  // Spoken explanations finish before the countdown. These are deliberately
  // shorter than the written instructions, which remain visible throughout.
  const shortVoices = [
    '第一节。拇指轻贴两侧眉头，其余指尖抵在前额，小幅轻揉。',
    '第二节。食指轻贴鼻根两侧，靠近内眼角，轻轻上下按压，不压眼球。',
    '第三节。食指和中指并拢，中指第一关节对齐鼻翼。收回中指，用食指轻揉。',
    '第四节。拇指轻揉太阳穴四拍，再用食指第二指节内侧，沿眉骨向外轻刮两次。',
    '第五节。双手抱头，拇指轻贴后脑枕骨下、两侧大筋外缘的凹陷，小幅轻揉。',
    '第六节。拇指和食指轻捏耳垂，双脚落地，脚趾跟随节拍轻抓、放松。'
  ];
  sections.forEach((section,index)=>Object.assign(section,{number:index+1,kind:'section',voice:shortVoices[index],countdownDuration:COUNTDOWN_SECONDS,practiceDuration:PRACTICE_SECONDS,beats:32}));
  const opening = Object.freeze({id:'prepare',title:'眼保健操',kind:'prepare',instructions:['跟随示意，轻柔完成六节动作。','先清洁双手，不压眼球；眼睛红肿或皮肤破损时跳过按摩。'],voice:'眼保健操。跟随示意，轻柔完成六节动作。'});
  const ending = Object.freeze({id:'finish',title:'六节已完成',kind:'finish',instructions:['双手自然放下，缓慢睁眼。','给自己一点过渡的时间。'],voice:''});
  const timeline = Object.freeze([opening,...sections.map(Object.freeze),ending]);
  // Speech duration varies by local voice. There is intentionally no fixed total.
  const totalDuration = null;
  const sources = [{title:'福建省教育厅 · 新版眼保健操解析',url:'https://jyt.fujian.gov.cn/jyyw/jyt/202006/t20200608_5295124.htm'}, {title:'银海眼科医院 · 眼保健操注意事项',url:'https://ineyehospital.com/m/news/ineye/364.html'}];
  /** Pure active-time state machine. No browser clock or audio side effects.
   * The host drains effects, and reports speech events with the same elapsed.
   * Tokens are invalidated before cancellation, since cancel may never callback.
   */
  function createPacer() {
    let clock=0,inputTime=0,phase='opening',index=-1,phaseStart=0,paused=false,disposed=false;
    let voiceEnabled=true,voiceFailed=false,mode='pending',serial=0,request=null,effects=[];
    const currentStep=()=>phase==='opening'?opening:phase==='done'?ending:sections[index];
    function sync(elapsed) {
      const next=Math.max(inputTime,Number(elapsed)||0);
      if(!paused&&!disposed)clock+=next-inputTime;
      inputTime=next;
    }
    function cancelRequest(reason) {
      if(request)effects.push({type:'cancel',token:request.token,reason});
      request=null;serial++;
    }
    function narration(section,at) {
      index=section;phase=section<0?'opening':'explanation';phaseStart=at;mode='pending';request=null;
    }
    function countdown(at) {phase='countdown';phaseStart=at;mode='text';request=null;}
    function fallback(at,reason) {
      cancelRequest(reason);
      if(phase==='opening'){mode='text';phaseStart=at;}
      else if(phase==='explanation')countdown(at);
    }
    function ensureNarration() {
      if(mode!=='pending'||request)return;
      // A failed file only affects this instruction. Every subsequent step
      // gets its own chance to play while narration remains enabled.
      if(!voiceEnabled){fallback(phaseStart,'text-only');return;}
      voiceFailed=false;
      const text=currentStep().voice;
      request={token:++serial,text,requestedAt:clock,startedAt:null};mode='waiting';
      effects.push({type:'speak',token:request.token,text});
    }
    // Recording lengths can be fractional seconds. At an exact beat boundary,
    // 46.3 - 14.3 can be 31.999999999999996. Use the same nanosecond-rounded
    // local clock for both transition tests and the displayed beat.
    function phaseTime(){return Math.max(0,Math.round((clock-phaseStart)*1e9)/1e9);}
    function tick(elapsed=0,options={}) {
      sync(elapsed);
      if('voiceEnabled' in options)voiceEnabled=!!options.voiceEnabled;
      if(disposed||paused)return snapshot();
      // A single late frame may cross a countdown/beat boundary. Preserve that
      // boundary rather than adding a frame of delay to every section.
      for(let transitions=0;transitions<16;transitions++) {
        const previous=phase+':'+index;
        if(phase==='opening'||phase==='explanation') {
          ensureNarration();
          if(request&&!voiceEnabled)fallback(clock,'voice-disabled');
          if(request&&request.startedAt===null&&clock-request.requestedAt>=SPEECH_START_TIMEOUT){voiceFailed=true;fallback(clock,'speech-start-timeout');}
          if(request&&request.startedAt!==null&&clock-request.startedAt>=Math.min(40,Math.max(12,request.text.length*.6+5))){voiceFailed=true;fallback(clock,'speech-end-timeout');}
          if(phase==='opening'&&mode==='text'&&phaseTime()>=COUNTDOWN_SECONDS)narration(0,phaseStart+COUNTDOWN_SECONDS);
        }
        if(phase==='countdown'&&phaseTime()>=COUNTDOWN_SECONDS){phase='practice';phaseStart+=COUNTDOWN_SECONDS;}
        if(phase==='practice'&&phaseTime()>=PRACTICE_SECONDS) {
          const boundary=phaseStart+PRACTICE_SECONDS;
          if(index===sections.length-1){phase='done';phaseStart=boundary;mode='done';}
          else narration(index+1,boundary);
        }
        if(previous===phase+':'+index)break;
      }
      return snapshot();
    }
    function speechStarted(token,elapsed) {
      if(disposed||paused||request?.token!==token)return false;
      sync(elapsed);request.startedAt=clock;voiceFailed=false;mode='speaking';return true;
    }
    function speechFinished(token,reason,elapsed) {
      if(disposed||paused||request?.token!==token)return false;
      sync(elapsed);request=null;serial++;
      if(reason!=='end'){voiceFailed=true;fallback(clock,'speech-failed');}
      else if(phase==='opening')narration(0,clock);
      else if(phase==='explanation')countdown(clock);
      return true;
    }
    function interrupt(reason,elapsed) {
      if(disposed)return snapshot();sync(elapsed);
      // Paused explanations must still replay after a volume adjustment. Sound
      // eligibility is checked on resume, so a muted resume takes text fallback.
      if(paused)return snapshot();
      if(phase==='opening'||phase==='explanation')fallback(clock,reason||'interrupted');
      return snapshot();
    }
    function setPaused(value,elapsed) {
      sync(elapsed);if(disposed||paused===!!value)return snapshot();paused=!!value;
      if(phase==='opening'||phase==='explanation') {
        if(paused){cancelRequest('paused');mode='pending';}
        // Resume starts this sentence again; countdown/practice retain progress.
        else {phaseStart=clock;mode='pending';}
      }
      return snapshot();
    }
    function snapshot() {
      const step=currentStep(),local=phaseTime(),practicing=phase==='practice';
      const practice=practicing?Math.min(PRACTICE_SECONDS,local):0;
      const beatIndex=practicing?Math.min(31,Math.floor(practice/BEAT_SECONDS)):-1;
      const beat=practicing?beatIndex%8+1:0,set=practicing?Math.floor(beatIndex/8)+1:0;
      const sweep=practicing&&step.id==='temple'&&beat>4;
      const remaining=phase==='countdown'?Math.max(0,COUNTDOWN_SECONDS-local):practicing?Math.max(0,PRACTICE_SECONDS-local):phase==='opening'&&mode==='text'?Math.max(0,COUNTDOWN_SECONDS-local):null;
      const spokenLocal=request?.startedAt!=null?Math.max(0,clock-request.startedAt):0;
      return {step,elapsed:clock,phase,local,spokenLocal,paused,disposed,narration:mode,voiceFailed,practicing,practice,beat,set,beatIndex,beatFraction:practice%1,sweep,remaining,countdown:phase==='countdown'?Math.ceil(remaining):null,done:phase==='done',cueKey:step.id+':'+phase,spoken:phase==='opening'||phase==='explanation'?step.voice:'',action:sweep?'沿眉骨向外轻刮':step.action};
    }
    function drainEffects(){const batch=effects;effects=[];return batch;}
    function dispose(){if(disposed)return;cancelRequest('disposed');disposed=true;}
    return Object.freeze({tick,snapshot,speechStarted,speechFinished,interrupt,setPaused,drainEffects,dispose,isCurrentSpeech:token=>!disposed&&!paused&&request?.token===token});
  }
  function stateAt(state) {return state&&state.step&&state.phase?state:createPacer().snapshot();}
  // Share this clock with the illustration, speech and beat sound.
  const render=options=>window.PiankePortrait.render({...options,state:stateAt(options?.state)});
  const mount=(container,options)=>window.PiankePortrait.mount(container,{...options,state:stateAt(options?.state)});
  const update=options=>window.PiankePortrait.update({...options,state:stateAt(options?.state)});
  const destroy=()=>window.PiankePortrait.destroy();
  const restTimeline=Object.freeze([
    {id:'blink',start:0,end:12,title:'自然地，完整眨几次眼',instruction:'不用挤眼，保持自己的舒服节奏。',voice:'自然地，完整眨几次眼，不用挤眼。',x:0,y:0},
    {id:'center',start:12,end:16,title:'头部放松，目光回到正前方',instruction:'只在舒服的小范围内移动，不追求极限。',voice:'头部放松，目光回到正前方。接下来只做舒服的小范围移动。',x:0,y:0},
    {id:'up',start:16,end:20,title:'目光轻轻向上',instruction:'不抬头，不用力；然后自然返回。',voice:'目光轻轻向上，不抬头，不用力。',x:0,y:-1},
    {id:'center-up',start:20,end:24,title:'回到正前方',instruction:'自然眨眼，不必保持凝视。',voice:'回到正前方，自然眨眼。',x:0,y:0},
    {id:'down',start:24,end:28,title:'目光轻轻向下',instruction:'只在舒服的范围，不低头。',voice:'目光轻轻向下，保持头部自然。',x:0,y:1},
    {id:'center-down',start:28,end:32,title:'回到正前方',instruction:'放松一下，保持自然呼吸。',voice:'回到正前方，放松一下。',x:0,y:0},
    {id:'left',start:32,end:36,title:'目光轻轻向左',instruction:'头不跟着转，不需要看得很远。',voice:'目光轻轻向左，头不跟着转。',x:-1,y:0},
    {id:'center-left',start:36,end:40,title:'回到正前方',instruction:'自然眨眼，不必保持凝视。',voice:'回到正前方，自然眨眼。',x:0,y:0},
    {id:'right',start:40,end:44,title:'目光轻轻向右',instruction:'小范围即可，不用追到边缘。',voice:'目光轻轻向右，小范围就好。',x:1,y:0},
    {id:'center-right',start:44,end:48,title:'回到正前方',instruction:'不舒服时可以直接闭眼休息。',voice:'回到正前方，放松一下。',x:0,y:0},
    {id:'close',start:48,end:Infinity,title:'现在，轻轻闭上眼睛',instruction:'休息片刻，结束时会轻柔提示。',voice:'现在轻轻闭上眼睛，休息一会儿。',x:0,y:0}
  ].map(Object.freeze));
  function restStateAt(elapsed=0){const e=Math.max(0,Number(elapsed)||0);const step=restTimeline.find(s=>e<s.end)||restTimeline[restTimeline.length-1];return {...step,elapsed:e,local:e-step.start};}
  window.PiankeEyeGuide=Object.freeze({timeline,totalDuration,sections:Object.freeze(sections),sources:Object.freeze(sources),createPacer,stateAt,render,mount,update,destroy,restTimeline,restStateAt,beatSeconds:BEAT_SECONDS,countdownSeconds:COUNTDOWN_SECONDS,practiceSeconds:PRACTICE_SECONDS,version:'six-section-portrait-2026-12-13'});
})();
