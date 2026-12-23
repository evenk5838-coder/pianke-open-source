/* Original short-form guidance. Product pacing is not a clinical treatment dose. */
(() => {
  'use strict';
  const body = [
    ['鼻尖与气息','如果舒服，可以闭上眼睛。留意鼻尖，感觉空气轻轻经过。呼吸保持自然。',18],
    ['眼睛','留意眼睛周围。眼皮自然合着，不需要再寻找什么。',19],
    ['额头','留意额头。眉毛自然放着，不必刻意做表情。',15],
    ['脸颊','感觉两侧脸颊。让面部保持舒服的状态。',22],
    ['嘴唇与下颌','留意嘴唇和下颌。牙齿不必咬紧。',26],
    ['耳朵','听见周围的声音就好。不需要分辨，也不必排除。',24],
    ['颈部','感觉颈部此刻的状态。头自然地安放着。',34],
    ['肩膀','把注意放到肩膀。可以让肩膀稍稍松下来。',39],
    ['手臂','留意上臂和前臂。让它们被桌面、扶手或腿部承托。',48],
    ['双手','感觉手掌和指尖。是暖的、凉的，还是没有明显感觉，都可以。',57],
    ['胸口','留意胸口随着呼吸轻轻起伏。不需要把气吸得更深。',49],
    ['腹部','把注意放到腹部，感受呼吸带来的一点点变化。',60],
    ['背部','感觉背部与椅背的接触。让椅子承托一部分重量。',61],
    ['腰与髋部','留意腰和髋部。坐垫正在承托着身体。',69],
    ['大腿','感觉大腿和坐面的接触。双腿自然放着。',76],
    ['小腿','让注意慢慢来到小腿，不需要收紧或拉伸。',85],
    ['双脚','感觉脚底和地面的接触。脚趾可以自然放松。',92],
    ['整个身体','把注意放回整个身体。安静地停留一会儿，保持舒服的呼吸。',50]
  ].map(([title,text,y])=>Object.freeze({title,text,y}));
  const scenes = [
    {id:'water',track:'A01',name:'近岸轻水波',hint:'A01 · 轻轻起伏',images:[{"id":"A01-N","name":"浅湾晨光","kind":"自然","src":"assets/scenes/A01-N.png"},{"id":"A01-U","name":"运河晚居","kind":"城市 / 室内","src":"assets/scenes/A01-U.png"}]},
    {id:'rain',track:'A02',name:'细雨',hint:'A02 · 无雷声',images:[{"id":"A02-N","name":"青苔雨庭","kind":"自然","src":"assets/scenes/A02-N.png"},{"id":"A02-U","name":"云端雨夜","kind":"城市 / 室内","src":"assets/scenes/A02-U.png"}]},
    {id:'wind',track:'A03',name:'轻微乡野风',hint:'A03 · 缓缓经过',images:[{"id":"A03-N","name":"风过草坡","kind":"自然","src":"assets/scenes/A03-N.png"},{"id":"A03-U","name":"天台微风","kind":"城市 / 室内","src":"assets/scenes/A03-U.png"}]},
    {id:'lake',track:'A04',name:'岩岸湖水',hint:'A04 · 对照声景',images:[{"id":"A04-N","name":"松影石岸","kind":"自然","src":"assets/scenes/A04-N.png"},{"id":"A04-U","name":"湖岸书房","kind":"城市 / 室内","src":"assets/scenes/A04-U.png"}]},
    {id:'stream',track:'A05',name:'小溪缓流',hint:'A05 · 细水流过',images:[{"id":"A05-N","name":"林间浅溪","kind":"自然","src":"assets/scenes/A05-N.png"},{"id":"A05-U","name":"庭院水径","kind":"城市 / 室内","src":"assets/scenes/A05-U.png"}]},
    {id:'coast',track:'A06',name:'平静海岸',hint:'A06 · 拉罗谢尔',images:[{"id":"A06-N","name":"银蓝海湾","kind":"自然","src":"assets/scenes/A06-N.png"},{"id":"A06-U","name":"海边晚居","kind":"城市 / 室内","src":"assets/scenes/A06-U.png"}]},
    {id:'fire',track:'A07',name:'傍晚小火',hint:'A07 · 温暖火声',images:[{"id":"A07-N","name":"林畔小火","kind":"自然","src":"assets/scenes/A07-N.png"},{"id":"A07-U","name":"壁炉夜读","kind":"城市 / 室内","src":"assets/scenes/A07-U.png"}]}
  ];
  const music = [
    {id:'M01',name:'Fluidscape · 长线氛围'},
    {id:'M02',name:'Meditation Impromptu 01 · 轻钢琴'},
    {id:'M03',name:'Peace of Mind · 底音与钢琴'},
    {id:'M04',name:'Tranquility · 冥想氛围'},
    {id:'none',name:'安静 · 不播放背景配乐'}
  ];
  const focus = [
    ['让目光轻轻停留','看看圆心与周围的柔光。正常眨眼，不必盯紧。'],
    ['此刻，注意力在哪里？','如果刚才走神了，现在轻轻回到眼前的圆心。'],
    ['再留意一次明暗','圆心与周围的柔光，都可以成为观察的对象。'],
    ['走神，也可以回来','不需要责备自己。重新看见眼前，就已经开始了。']
  ];
  // One practice clock. The 2-second hold counts towards practice time, but
  // doesn't move either visual. No timer runs independently while paused.
  const breathStages = Object.freeze([
    {id:'inhale', seconds:4, title:'吸气', action:'鼻吸', way:'用鼻子，轻轻吸气', signal:'高音'},
    {id:'hold',   seconds:2, title:'屏息', action:'屏息', way:'轻轻停住，不用力', signal:'长音'},
    {id:'exhale', seconds:6, title:'呼气', action:'口呼', way:'用嘴巴，缓缓呼气', signal:'低音'}
  ].map(Object.freeze));
  const [inhale,hold,exhale] = breathStages.map(s=>s.seconds);
  const breathPeriod = inhale + hold + exhale;
  function breathAt(seconds) {
    const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
    const round=Math.floor(t/breathPeriod), within=t-round*breathPeriod;
    const index=within<inhale?0:within<inhale+hold?1:2;
    const stage=breathStages[index], local=within-(index===0?0:index===1?inhale:inhale+hold);
    const progress=local/stage.seconds;
    const ip=index===0?progress:1, ep=index===2?progress:0;
    return {stage,round,key:round*breathStages.length+index,local,progress,ip,ep,
      flowTime:round*(inhale+exhale)+ip*inhale+ep*exhale};
  }
  const breathIntro=Object.freeze([
    '用鼻子，轻轻吸气四秒。','憋气两秒。','用嘴巴，缓缓呼气六秒。',
    '听到高音，用鼻子吸气。','长音，憋气。','低音，慢慢呼气。接下来，跟着提示音就好。'
  ]);
  window.PiankeContent = Object.freeze({body,scenes,music,focus,breathIntro,breathStages,breathPeriod,breathAt,
    bodyAt(elapsed,total){return body[Math.min(body.length-1,Math.floor(Math.max(0,elapsed)/Math.max(1,total)*body.length))];},
    focusAt(elapsed){const index=Math.floor(Math.max(0,elapsed)/35);return {key:index,title:focus[index%focus.length][0],text:focus[index%focus.length][1]};}
  });
})();
