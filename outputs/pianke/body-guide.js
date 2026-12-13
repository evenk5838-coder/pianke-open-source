/*
 * 片刻 · Luminous 3D body-awareness scene, 2026.
 * Approved neutral artwork plus original procedural light and water-air waves.
 * Local glow indicates an attention region, not an anatomical or massage point.
 * No independent timer/RAF: all transitions use the host's active elapsed time.
 */
(function () {
  'use strict';

  var mounted = new WeakMap();
  var ASSET = 'assets/body-luminous-v3.png';
  // Registration against the delivered 1254 × 1254 RGBA cutout. One native
  // aspect ratio is shared by the image, alpha mask and every local light.
  var IMAGE = Object.freeze({ x: 190, y: 0, width: 620, height: 620, sourceWidth: 1254, sourceHeight: 1254 });
  var PREVIEW_VIEWBOX = '150 0 700 655';
  var regions = Object.freeze([
    { title: '鼻尖与气息', sourcePoints: [[627, 218, 20, 27]] },
    { title: '眼睛', sourcePoints: [[587, 179, 22, 13], [667, 179, 22, 13]] },
    { title: '额头', sourcePoints: [[627, 115, 38, 20]] },
    { title: '脸颊', sourcePoints: [[573, 230, 25, 30], [681, 230, 25, 30]] },
    { title: '嘴唇与下颌', sourcePoints: [[627, 275, 33, 23]] },
    { title: '耳朵', sourcePoints: [[529, 218, 17, 36], [725, 218, 17, 36]] },
    { title: '颈部', sourcePoints: [[627, 350, 31, 40]] },
    { title: '肩膀', sourcePoints: [[421, 450, 58, 39], [833, 450, 58, 39]] },
    { title: '手臂', sourcePoints: [[386, 598, 41, 84], [869, 598, 41, 84], [439, 839, 56, 46], [816, 839, 56, 46]] },
    { title: '双手', sourcePoints: [[589, 934, 48, 29], [676, 949, 52, 29]] },
    { title: '胸口', sourcePoints: [[627, 530, 72, 64]] },
    { title: '腹部', sourcePoints: [[627, 770, 80, 96]] },
    { title: '背部', sourcePoints: [[627, 635, 70, 150]] },
    { title: '腰与髋部', sourcePoints: [[506, 910, 64, 43], [748, 910, 64, 43]] },
    { title: '大腿', sourcePoints: [[361, 1000, 100, 56], [893, 1000, 100, 56]] },
    { title: '小腿', sourcePoints: [[450, 1100, 89, 41], [804, 1100, 89, 41]] },
    { title: '双脚', sourcePoints: [[568, 1155, 52, 27], [697, 1127, 52, 27]] },
    { title: '整个身体', sourcePoints: [[627, 641, 510, 581]] }
  ].map(function (region, index) {
    region.index = index;
    region.sourcePoints = Object.freeze(region.sourcePoints.map(function (point) { return Object.freeze(point); }));
    region.points = Object.freeze(region.sourcePoints.map(function (point) {
      return Object.freeze([
        IMAGE.x + point[0] * IMAGE.width / IMAGE.sourceWidth,
        IMAGE.y + point[1] * IMAGE.height / IMAGE.sourceHeight,
        point[2] * IMAGE.width / IMAGE.sourceWidth,
        point[3] * IMAGE.height / IMAGE.sourceHeight
      ]);
    }));
    return Object.freeze(region);
  }));

  function finite(value, fallback) { return typeof value === 'number' && isFinite(value) ? value : fallback; }
  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  function clampIndex(value) { return clamp(Math.floor(finite(value, 0)), 0, regions.length - 1); }
  function smooth(value) { value = clamp(value, 0, 1); return value * value * (3 - 2 * value); }

  function markup(options) {
    const preview=!!options?.preview;
    const body='<img class="bg-person-image" draggable="false" alt="" src="'+ASSET+'">';
    if(preview)return '<div class="body-guide bg-preview" data-preview="true" aria-hidden="true">'+body+'</div>';
    // The portrait never moves. Each ring is a cached, feathered light field.
    // Only the compositor transforms and opacity change inside a practice.
    const ripples=[0,1,2].map(i=>'<i data-wave="'+i+'"></i>').join('');
    const lights=regions.map(region=>'<div class="bg-region" data-region="'+region.index+'">'+
      region.sourcePoints.map(([x,y,rx,ry])=>{
        const k=region.index===17?1.28:1.66;
        return '<i style="left:'+100*x/1254+'%;top:'+100*y/1254+'%;width:'+200*rx*k/1254+'%;height:'+200*ry*k/1254+'%"></i>';
      }).join('')+'</div>').join('');
    return '<div class="body-guide" role="img" data-preview="false" aria-label="发光打坐人形">'+
           '<div class="bg-air"></div><div class="bg-waves">'+ripples+'</div>'+body+
           '<div class="bg-attention">'+lights+'</div></div>';
  }

  function findRoot(container) {
    if(!container)return null;
    return container.classList?.contains('body-guide') ? container : container.querySelector('.body-guide');
  }
  function update(container,options={}) {
    const root=findRoot(container);
    if(!root||root.dataset.preview==='true')return null;
    let state=mounted.get(root);
    if(!state){
      state={index:-1,previous:-1,elapsed:0,changedAt:0,
             lights:[...root.querySelectorAll('[data-region]')],waves:[...root.querySelectorAll('[data-wave]')],
             air:root.querySelector('.bg-air')};
      mounted.set(root,state);
    }
    const paused=!!options.paused;
    const time=paused?state.elapsed:Math.max(0,finite(options.elapsed,state.elapsed));
    const index=paused&&state.index>=0?state.index:clampIndex(options.index);
    const reduced=!!options.reducedMotion||document.documentElement.classList.contains('pianke-reduce-motion');
    const theme=options.theme||document.documentElement.dataset.theme||'minimal';
    const tick=reduced?0:Math.floor(time*60);
    if(tick===state.tick&&index===state.index&&state.paused===paused&&state.theme===theme&&state.reduced===reduced)return state.last;
    state.elapsed=time;state.tick=tick;state.paused=paused;state.reduced=reduced;
    if(theme!==state.theme)root.dataset.theme=state.theme=theme;
    if(index!==state.index){
      if(state.previous>=0)state.lights[state.previous].style.opacity='0';
      state.previous=state.index;state.index=index;state.changedAt=time;
      root.setAttribute('aria-label','打坐人形 · 柔光提示'+regions[index].title);
    }
    const local=reduced?5:time%10;
    const breath=local<4?smooth(local/4):1-smooth((local-4)/6);
    const fade=reduced||state.previous<0?1:smooth((time-state.changedAt)/.84);
    state.lights[index].style.opacity=(fade*(.87+breath*.10)).toFixed(3);
    if(state.previous>=0){
      state.lights[state.previous].style.opacity=((1-fade)*.92).toFixed(3);
      if(fade===1)state.previous=-1;
    }
    state.air.style.opacity=(.66+.25*breath).toFixed(3);
    for(let i=0;i<state.waves.length;i++){
      const phase=(local/10+i/3)%1,spread=1-Math.pow(1-phase,1.65);
      const entry=smooth(phase/.12),fadeOut=1-smooth((phase-.46)/.54);
      const ring=state.waves[i];
      ring.style.transform='scale3d('+((171+spread*320)/491).toFixed(5)+','+((24+spread*46)/70).toFixed(5)+',1)';
      ring.style.opacity=(entry*fadeOut*(theme==='dusk'?.5:.81)).toFixed(4);
    }
    return state.last={index,title:regions[index].title,elapsed:time,paused,reducedMotion:reduced,theme,preview:false,points:regions[index].points};
  }

  function mount(container, options) {
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) return false;
    container.innerHTML = markup(options);
    update(container, options);
    return true;
  }

  function destroy(container) {
    var root = findRoot(container);
    if (!root) return;
    mounted.delete(root);
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  window.PiankeBodyGuide = Object.freeze({ markup: markup, update: update, mount: mount, destroy: destroy, regions: regions, asset: ASSET, imageLayout: IMAGE, previewViewBox: PREVIEW_VIEWBOX, version: 'luminous-seated-2026-12-13' });
}());
