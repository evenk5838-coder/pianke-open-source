'use strict';
const demos={
  stories:{src:'media/stories.jpg',alt:'引导想象设置页，当前选中星海鲸游',caption:'从四个故事中选一个。可以跟随画面，也可以闭上眼睛听引导。'},
  eyes:{src:'media/eyes.jpg',alt:'眼保健操第一节，双手示范眉头位置',caption:'每节先看位置和手势，再跟随节拍。动作示意仅供参考。'},
  gallery:{src:'media/gallery.jpg',alt:'选择睡莲，试听环境声与轻钢琴，设置停留时长',caption:'先试听环境声与配乐。进入画中后，可以看全画或铺满屏幕。'},
  home:{src:'media/home.jpg',alt:'片刻首页的四个入口与练习卡片',caption:'选择放松一下、名画空间、找回专注或眼睛休息。'},
  breathing:{src:'media/breathing.jpg',alt:'片刻呼吸引导的屏息阶段，柔和水波与两个计时圆点',caption:'鼻吸 4 秒、屏息 2 秒、口呼 6 秒。前两轮听人声，再跟着高音、长音和低音练习。'},
  scenes:{src:'media/scene-picker.jpg',alt:'自然声景设置页，小溪缓流与两处可选风景',caption:'先选声音，再选风景。每一类分别记住上次的画面选择。'},
  immersion:{src:'media/scene-immersion.jpg',alt:'林畔小火的湖面与营火，控制条隐藏',caption:'控件默认隐藏。点击画面后，可调整音量、暂停、结束或换图。'}
};
const tabs=[...document.querySelectorAll('[data-demo]')];
function selectDemo(tab,focus=false){
  const item=demos[tab.dataset.demo];
  for(const button of tabs){const selected=button===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;}
  const image=document.getElementById('demo-image');image.src=item.src;image.alt=item.alt;
  document.getElementById('demo-caption').textContent=item.caption;
  document.getElementById('demo-panel').setAttribute('aria-labelledby',tab.id);
  if(focus)tab.focus();
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectDemo(tab));
  tab.addEventListener('keydown',event=>{
    let next;
    if(event.key==='ArrowRight')next=(index+1)%tabs.length;
    if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;
    if(event.key==='Home')next=0;
    if(event.key==='End')next=tabs.length-1;
    if(next!==undefined){event.preventDefault();selectDemo(tabs[next],true);}
  });
});
document.getElementById('copy-command').addEventListener('click',async()=>{
  const status=document.getElementById('copy-status');
  try{await navigator.clipboard.writeText(document.getElementById('install-command').textContent);status.textContent='命令已复制，可以粘贴到终端运行。';}
  catch{status.textContent='暂时无法自动复制，请选中上面的命令手动复制。';}
});

// Only load the bundled silent loop when someone asks to see it.
const pond = document.querySelector('#pond');
const toggle = document.querySelector('#pond-toggle');
const note = document.querySelector('#pond-note');
const credit = note.textContent;
const showState = (label, playing = false) => {
  toggle.querySelector('span').textContent = label;
  toggle.querySelector('path').setAttribute('d', playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M6 4.5 19 12 6 19.5Z');
};
toggle.hidden = false;
toggle.addEventListener('click', async () => {
  if (!pond.paused) { pond.pause(); return; }
  note.textContent = credit;
  if (!pond.getAttribute('src') || pond.error) pond.src = 'app/assets/loops/G01.mp4';
  showState('加载中…');
  try { await pond.play(); }
  catch (e) {
    if (e.name === 'AbortError') return;
    showState('重新播放');
    note.textContent = '视频暂时无法播放，可重试或在网页版选择静画。';
  }
});
pond.addEventListener('playing', () => showState('暂停动态', true));
pond.addEventListener('pause', () => showState('播放动态'));
document.addEventListener('visibilitychange', () => { if (document.hidden) pond.pause(); });
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pond.pause();
  }).observe(pond);
}
