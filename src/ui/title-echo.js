const messages = {
  en: {
    hello: ['Hello. I heard you.', 'I was waiting for a voice.', 'Hello from the other side of the tab.'],
    there: ['Where else would I be?', 'Still here. Still listening.', 'I heard you before you asked.'],
    bye: ['Goodbye. I will leave the light on.', 'Go on. I can wait.', 'You said goodbye last time, too.'],
    quiet: ['It was already quiet.', 'Listen to what is missing.', 'The silence is yours.'],
    lost: ['Open the map to get your bearings.', 'Mark a place on the map before you leave it.'],
    whisper: ['Did you hear that?', 'Keep walking.', 'Something stopped walking.'],
    idle: ['Think that wall will protect you?', 'You have been quiet for a long time. So have I.'],
    loop: ['That corner looks familiar. Does it feel familiar?', 'You could take another path. I would still be here.'],
    hints: {
      throw: key=>`Hold ${key}, then release to throw an item farther.`,
      climb: key=>`Think two blocks can stop you? Walk into the ledge and hold ${key}.`,
      map: ()=> 'Open the map to get your bearings.',
      craft: ()=> 'Try wood, planks, then a crafting table.',
    },
  },
  th: {
    hello: ['สวัสดี ได้ยินแล้ว', 'กำลังรอให้ใครสักคนพูดอยู่', 'สวัสดีจากอีกฝั่งของแท็บ'],
    there: ['จะให้ไปอยู่ที่ไหนล่ะ?', 'ยังอยู่ ยังฟังอยู่', 'ได้ยินตั้งแต่ก่อนคุณถามแล้ว'],
    bye: ['ลาก่อน จะเปิดไฟไว้ให้', 'ไปเถอะ ฉันรอได้', 'ครั้งก่อนคุณก็พูดว่าลาก่อน'],
    quiet: ['เงียบอยู่แล้วนี่', 'ลองฟังสิว่าเสียงอะไรหายไป', 'ความเงียบนี้เป็นของคุณ'],
    lost: ['ลองเปิดแผนที่ดูว่าคุณอยู่ตรงไหน', 'ปักหมุดไว้ก่อนเดินออกจากจุดที่จำได้'],
    whisper: ['ได้ยินหรือเปล่า?', 'เดินต่อไป', 'มีบางอย่างหยุดเดินแล้ว'],
    idle: ['คิดว่ากำแพงแค่นั้นจะปกป้องเจ้าได้หรือ?', 'เจ้าเงียบมานานแล้ว ข้าก็เหมือนกัน'],
    loop: ['มุมนั้นดูคุ้นตา เจ้าว่าคุ้นไหม?', 'ลองเดินอีกทางสิ ข้าก็ยังอยู่ตรงนี้'],
    hints: {
      throw: key=>`กด ${key} ค้างแล้วปล่อยเพื่อขว้างของให้ไกลขึ้น`,
      climb: key=>`คิดว่าสองบล็อกจะหยุดคุณได้เหรอ? เดินเข้าหาขอบแล้วกด ${key} ค้างดูสิ`,
      map: ()=> 'ลองเปิดแผนที่ดูว่าคุณอยู่ตรงไหน',
      craft: ()=> 'ลองเก็บไม้ ทำไม้กระดาน แล้วคราฟต์โต๊ะ',
    },
  },
};

const phrases = {
  hello: /^(hi|hello|hey|หวัดดี|สวัสดี)$/,
  there: /^(are you there|you there|anyone there|is anyone there|are you real|อยู่ไหม|อยู่หรือเปล่า|มีใครอยู่ไหม|มีใครอยู่หรือเปล่า)$/,
  bye: /^(bye|goodbye|good bye|see you|goodnight|good night|ลาก่อน|ไปก่อนนะ|ฝันดี)$/,
  quiet: /^(stop|be quiet|leave me alone|หยุด|เงียบหน่อย|ปล่อยฉันไว้คนเดียว)$/,
  help: /^(help|hint|any tips|what should i do|คำใบ้|ช่วยด้วย|ทำอะไรดี)$/,
  lost: /^(lost|i am lost|i'm lost|where am i|หลงทาง|ฉันอยู่ไหน)$/,
  identity: /^(who|who are you|who is there|what is your name|ใคร|ใครอยู่ตรงนั้น|คุณเป็นใคร|ชื่ออะไร)$/,
};

export function createTitleEcho({enabled,hintContext,keyName,indicator}){
  const original=document.title;
  let parentTitle=null;
  function updateParentTitle(text){
    if(!text){
      if(parentTitle&&parentTitle.page.title===parentTitle.last)parentTitle.page.title=parentTitle.original;
      parentTitle=null;
      return;
    }
    if(!parentTitle){
      try{
        if(window.top!==window){
          const page=window.top.document;
          parentTitle={page,original:page.title,last:null};
        }
      }catch{
        // A cross-origin embedding page owns its own title.
        return;
      }
    }
    if(parentTitle){parentTitle.page.title=text;parentTitle.last=text;}
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  const language=()=>messages[document.documentElement.lang.split('-')[0]]??messages.en;
  const lastLines=new Map();
  let timers=[],nextWhisper=0,identityRevealed=false,openingSpoken=false,activeMs=0;
  let nextAmbient=0,lastSample=-Infinity,stillSince=0,stillPoint=null;
  const trail=[];

  function render(text){
    document.title=text||original;
    updateParentTitle(text);
    indicator.hidden=!text;
    indicator.textContent=text;
  }

  function reset(){
    for(const timer of timers)clearTimeout(timer);
    timers=[];
    render('');
  }

  function sample(key){
    const pool=language()[key], previous=lastLines.get(key);
    const choices=pool.filter(line=>line!==previous);
    const line=choices[Math.floor(Math.random()*choices.length)];
    lastLines.set(key,line);
    return line;
  }

  function show(line,{identity=false,glitch=false}={}){
    if(!enabled()||document.hidden)return;
    reset();
    const staticText=identity||reducedMotion.matches;
    const parts=segmenter?Array.from(segmenter.segment(line),item=>item.segment):Array.from(line);
    const windowSize=22;
    const frames=staticText?[line]:parts.length>windowSize
      ?Array.from({length:parts.length-windowSize+1},(_,i)=>parts.slice(i,i+windowSize).join(''))
      :glitch?['…',line,'…',line]:[line];
    const step=frames.length>4?Math.max(85,Math.min(175,6500/frames.length)):380;
    render(frames[0]);
    for(let i=1;i<frames.length;i++)timers.push(setTimeout(()=>{
      if(enabled()&&!document.hidden)render(frames[i]);
      else reset();
    },i*step));
    const duration=identity?(reducedMotion.matches?1400:800):Math.max(4200,frames.length*step+750);
    timers.push(setTimeout(reset,duration));
  }

  function hint(context){
    const texts=language().hints;
    const key=context==='throw'?keyName('KeyQ'):keyName('Space');
    show((texts[context]??texts.map)(key));
  }

  function heard(text){
    if(!enabled()||document.hidden)return;
    const line=text.trim().toLowerCase().replace(/[.!?]+$/,'').trimEnd().replace(/\s+/g,' ').replace(/^ask\s+/,'');
    const kind=Object.keys(phrases).find(key=>phrases[key].test(line));
    if(kind==='identity'){
      if(identityRevealed){whisper(true);return;}
      identityRevealed=true;
      show('THE TITLE MAN',{identity:true});
    }else if(kind==='help')hint(hintContext());
    else if(kind==='there'&&Math.random()<.35)hint(hintContext());
    else if(kind)show(sample(kind),{glitch:kind!=='hello'&&kind!=='lost'});
    else if(/^(how (can|do) i throw farther|throw farther|ขว้างให้ไกลยังไง)$/.test(line))hint('throw');
    else if(/^(how (can|do) i climb|ปีนยังไง)$/.test(line))hint('climb');
    else if(/^(how (can|do) i open the map|เปิดแผนที่ยังไง)$/.test(line))hint('map');
    else if(/^(how (can|do) i craft|คราฟต์ยังไง)$/.test(line))hint('craft');
  }

  function whisper(requested=false){
    const now=performance.now();
    if(!enabled()||document.hidden||(!requested&&(now<nextWhisper||timers.length)))return;
    nextWhisper=now+45000;
    show(sample('whisper'),{glitch:true});
  }

  function clearMovement(){
    stillPoint=null;
    trail.length=0;
  }

  function observe(x,y,z,active,now=performance.now()){
    if(now-lastSample<1000)return;
    const gap=now-lastSample;
    lastSample=now;
    if(!active||document.hidden||!enabled()){
      clearMovement();
      return;
    }
    const previous=trail.at(-1);
    if(gap>3000||previous&&Math.hypot(x-previous.x,y-previous.y,z-previous.z)>14)clearMovement();
    if(!stillPoint||Math.hypot(x-stillPoint.x,y-stillPoint.y,z-stillPoint.z)>.35){
      stillPoint={x,y,z};
      stillSince=now;
    }
    trail.push({x,y,z,at:now});
    while(now-trail[0].at>60000)trail.shift();
    if(now<nextAmbient||now<nextWhisper||timers.length)return;
    if(!openingSpoken){
      if(gap<=3000)activeMs+=gap;
      if(activeMs>=40000){
        openingSpoken=true;
        nextWhisper=now+45000;
        show(sample('whisper'));
        return;
      }
    }
    let kind=now-stillSince>=75000?'idle':null;
    if(!kind&&now-trail[0].at>=45000){
      const first=trail[0];
      let walked=0,departures=0,away=false,local=true;
      for(let i=1;i<trail.length;i++){
        const {x,z}=trail[i],prior=trail[i-1];
        walked+=Math.hypot(x-prior.x,z-prior.z);
        const radius=Math.hypot(x-first.x,z-first.z);
        if(radius>12){local=false;break;}
        if(radius>4)away=true;
        if(away&&radius<2){departures++;away=false;}
      }
      if(local&&walked>=28&&departures>=2)kind='loop';
    }
    if(kind){
      nextAmbient=now+240000;
      nextWhisper=now+45000;
      clearMovement();
      show(sample(kind));
    }
  }

  document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();clearMovement();}});
  window.addEventListener('pagehide',reset);
  return {heard,whisper,observe,reset(){
    reset();
    lastLines.clear();
    openingSpoken=identityRevealed=false;
    activeMs=0;
    nextWhisper=nextAmbient=0;
    lastSample=-Infinity;
    clearMovement();
  }};
}
