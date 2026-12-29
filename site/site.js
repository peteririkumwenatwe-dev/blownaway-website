(function(){
  var $=function(id){return document.getElementById(id)};
  var WA='{{s.whatsapp}}';
  var RW=document.documentElement.lang==='rw';
  var T=RW?{
    need:'Andika amazina yawe na nimero ya telefoni.',
    open:'Fungura WhatsApp wohereze icyifuzo cyawe →',
    book:'Muraho Blown Away! Ndashaka: ', name:'Amazina: ', phone:'Telefoni: ', area:'Aho ndi: ', bld:'Inyubako: ', day:'Umunsi: ', any:'uwo ari wo wose',
    tips:'Muraho Blown Away! Mwanyandika ku rutonde rw\u2019inama za energie za buri kwezi.', tipsMsg:'WhatsApp irafunguka: ohereza ubutumwa kugira ngo wiyandikishe.',
    ask:'Muraho Blown Away! ', hello:'Muraho Blown Away!'
  }:{
    need:'Please add your name and phone number.',
    open:'Open WhatsApp to send your request →',
    book:'Hello Blown Away! I would like to book: ', name:'Name: ', phone:'Phone: ', area:'Area: ', bld:'Building: ', day:'Preferred day: ', any:'any',
    tips:'Hello Blown Away! Please add me to your monthly energy tips list.', tipsMsg:'Opening WhatsApp: send the message to join.',
    ask:'Hello Blown Away! ', hello:'Hello Blown Away!'
  };
  function wa(text){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(text);}
  // also keep a copy in the website's own database (seen on /admin)
  function save(data){
    data.lang=RW?'rw':'en'; data.page=location.pathname;
    var body=JSON.stringify(data);
    try{ if(navigator.sendBeacon&&navigator.sendBeacon('/api/submit',new Blob([body],{type:'text/plain'})))return; }catch(e){}
    try{ fetch('/api/submit',{method:'POST',body:body,keepalive:true}); }catch(e){}
  }


  // the top of the home page: the moving air always flows, and on top of it three short scenes take turns
  // (bill going down, clean AC, power through a building). A different one starts each visit; each plays ~10 s, then fades to the next.
  function heroScenes(host){
    var cv=document.createElement('canvas'); cv.className='scenes'; cv.setAttribute('aria-hidden','true'); var sh=host.querySelector('.hero-shade'); host.insertBefore(cv,sh||host.firstChild); // under the shade
    var x=cv.getContext('2d'); if(!x)return;
    var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,1.5),run=true,raf=0,t0=0,pc=true;
    var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var C={y:'#FFC600',sky:'#6FB7FF',ice:'#cfe6ff',red:'#E5484D',green:'#2FBF71',amber:'#f5a524'};
    var LEN=10500, FADE=900, order=[0,1,2], start=Math.floor(Math.random()*3);
    function rr(X,Y,w,h,r){ x.beginPath(); if(x.roundRect){x.roundRect(X,Y,w,h,r);}else{x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();} }
    // a true background: big and soft behind everything, under the dark shade that keeps the words readable
    function area(){ return pc?{x:W*0.42,y:H*0.12,w:W*0.54,h:H*0.78}:{x:W*0.04,y:H*0.2,w:W*0.92,h:H*0.6}; }
    function size(){ var r=host.getBoundingClientRect(); W=r.width; H=r.height; pc=W>=1000; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); x.setTransform(dpr,0,0,dpr,0,0); }
    function ease(v){ v=Math.max(0,Math.min(1,v)); return 1-Math.pow(1-v,3); }
    function meter(t){ var a=area(), e=ease((t/LEN)/0.75);
      var mw=Math.min(a.w*(pc?0.42:0.42),pc?300:200), mh=mw*1.25, mx=a.x+(pc?a.w*0.04:0), my=a.y+(pc?a.h*0.02:0);
      x.fillStyle='#e9edf3'; rr(mx,my,mw,mh,14); x.fill(); x.fillStyle='#0f2a1e'; rr(mx+mw*0.1,my+mh*0.1,mw*0.8,mh*0.26,6); x.fill();
      x.fillStyle='#7CFFB2'; x.textAlign='center'; x.font='700 '+(mw*0.15)+'px ui-monospace,Menlo,monospace'; x.fillText((4821.3+e*38.6).toFixed(1),mx+mw/2,my+mh*0.27);
      for(var r=0;r<3;r++)for(var c=0;c<3;c++){ x.fillStyle='#9aa5b7'; rr(mx+mw*(0.17+c*0.24),my+mh*(0.47+r*0.15),mw*0.18,mh*0.1,4); x.fill(); }
      x.fillStyle=(Math.floor(t/(700-e*450))%2)?C.red:'#5a1f22'; x.beginPath(); x.arc(mx+mw*0.88,my+mh*0.94,mw*0.03,0,7); x.fill();
      var cx=pc?mx:mx+mw+a.w*0.05, cy=pc?my+mh+a.h*0.07:my, cw=pc?a.w*0.9:a.w*0.32, ch=pc?a.h*0.3:mh;
      x.fillStyle='rgba(255,255,255,.07)'; rr(cx,cy,cw,ch,12); x.fill();
      var pts=[.15,.22,.18,.3,.42,.5,.62,.7,.78,.84], n=Math.max(2,Math.floor(pts.length*e+1)); x.strokeStyle=C.y; x.lineWidth=3; x.beginPath();
      for(var i=0;i<Math.min(n,pts.length);i++){ var X=cx+cw*0.08+cw*0.84*i/(pts.length-1), Y=cy+ch*0.15+ch*0.7*pts[i]; if(i)x.lineTo(X,Y); else x.moveTo(X,Y); } x.stroke();
      var bx=pc?mx+mw*1.12:cx+cw+a.w*0.04, by=pc?my+mh*0.12:my+mh*0.2, bill=Math.round(85000-e*33000);
      x.textAlign='left'; x.fillStyle='#c9d3e6'; x.font='600 '+(pc?15:12)+'px Inter,system-ui,sans-serif'; x.fillText('Monthly bill',bx,by);
      x.fillStyle='#fff'; x.font='900 '+(pc?Math.min(38,a.w*0.075):18)+'px Archivo,Inter,system-ui,sans-serif'; x.fillText('RWF '+bill.toLocaleString('en'),bx,by+(pc?44:26));
      x.fillStyle=C.green; x.font='700 '+(pc?17:12)+'px Inter,system-ui,sans-serif'; x.fillText('\u25BC '+Math.round(e*39)+'%',bx,by+(pc?74:44));
      x.fillStyle='rgba(201,211,230,.7)'; x.font='500 '+(pc?12:10)+'px Inter,system-ui,sans-serif'; x.fillText('Example figures',bx,by+(pc?98:60)); }
    var dust=[]; for(var d=0;d<60;d++)dust.push({x:Math.random(),vx:(Math.random()-.5)*.8,vy:Math.random()*1.2+.4,r:1+Math.random()*2.4});
    function ac(t){ var a=area(), cyc=t/LEN, uw=Math.min(a.w*(pc?0.95:0.95),pc?620:360), uh=uw*0.3, ux=a.x+(a.w-uw)/2, uy=a.y+(pc?a.h*0.12:4);
      x.fillStyle='#f3f6fa'; rr(ux,uy,uw,uh,uh*0.28); x.fill(); x.fillStyle='#dfe5ee'; rr(ux+uw*0.04,uy+uh*0.66,uw*0.92,uh*0.18,6); x.fill();
      var open=cyc<0.45?Math.sin(Math.min(1,cyc/0.45)*Math.PI):0, fx=ux+uw*0.08, fy=uy-uh*0.55*open-2;
      if(open>0.02){ x.fillStyle='rgba(255,255,255,.92)'; rr(fx,fy,uw*0.84,uh*0.4,6); x.fill(); x.strokeStyle='#b8c3d2'; x.lineWidth=1;
        for(var i=1;i<14;i++){ var X=fx+uw*0.84*i/14; x.beginPath(); x.moveTo(X,fy+3); x.lineTo(X,fy+uh*0.4-3); x.stroke(); }
        var p=cyc/0.45; for(var k=0;k<dust.length;k++){ var D=dust[k]; x.globalAlpha=Math.max(0,1-p*1.1)*0.8; x.fillStyle='#8d8f94'; x.beginPath(); x.arc(fx+uw*0.84*D.x+D.vx*p*80,fy+uh*0.2+D.vy*p*120,D.r,0,7); x.fill(); } x.globalAlpha=1; }
      var temp=cyc<0.45?30:Math.round(30-Math.min(1,(cyc-0.45)/0.4)*8); x.fillStyle='#0A2240'; rr(ux+uw*0.78,uy+uh*0.2,uw*0.14,uh*0.32,6); x.fill();
      x.fillStyle=temp<=24?C.sky:'#ffb36b'; x.font='700 '+(uh*0.26)+'px ui-monospace,Menlo,monospace'; x.textAlign='center'; x.fillText(temp+'\u00B0',ux+uw*0.85,uy+uh*0.45);
      if(cyc>0.42){ var kk=Math.min(1,(cyc-0.42)/0.15), span=a.h*0.7; for(var j=0;j<7;j++){ var y0=uy+uh*0.95+((t*0.06+j*28)%span); x.globalAlpha=kk*Math.max(0,1-(y0-uy)/(span*1.1))*0.9; x.strokeStyle=j%3===0?C.ice:C.sky; x.lineWidth=2.2; x.beginPath();
        for(var s=0;s<=24;s++){ var X2=ux+uw*0.08+uw*0.84*s/24, Y2=y0+Math.sin(s*0.7+t*0.0012+j*0.9)*6; if(s)x.lineTo(X2,Y2); else x.moveTo(X2,Y2); } x.stroke(); } x.globalAlpha=1; } }
    function power(t){ var a=area(), cyc=t/LEN, bw=pc?Math.min(a.w*0.56,360):a.w*0.5, bh=pc?a.h*0.86:a.h, bx=a.x+(pc?a.w*0.06:a.w*0.06), by=a.y+(a.h-bh)/2;
      x.strokeStyle='rgba(207,230,255,.55)'; x.lineWidth=2; rr(bx,by,bw,bh,10); x.stroke();
      var fl=4, rooms=[]; for(var f=0;f<fl;f++)for(var r=0;r<3;r++)rooms.push({X:bx+bw*(0.08+r*0.31),Y:by+bh*(0.08+f*(0.92/fl)),w:bw*0.24,h:bh*(0.6/fl),i:f*3+r});
      var pb={X:bx-22,Y:by+bh-34}; x.fillStyle=C.y; rr(pb.X,pb.Y,18,28,4); x.fill();
      x.strokeStyle='rgba(255,198,0,.35)'; x.beginPath(); x.moveTo(pb.X+9,pb.Y); x.lineTo(pb.X+9,by+bh*0.05); x.stroke();
      for(var q=0;q<rooms.length;q++){ var R=rooms[q]; x.fillStyle=cyc*(rooms.length+2)>R.i+1?'rgba(255,214,90,.85)':'rgba(255,255,255,.08)'; rr(R.X,R.Y,R.w,R.h,4); x.fill(); x.strokeStyle='rgba(255,198,0,.25)'; x.beginPath(); x.moveTo(pb.X+9,R.Y+R.h/2); x.lineTo(R.X,R.Y+R.h/2); x.stroke(); }
      for(var k=0;k<6;k++){ var p=((t*0.00035)+k/6)%1, RR=rooms[(k*5+Math.floor(t/1400))%rooms.length], up=pb.Y-(RR.Y+RR.h/2), tot=up+(RR.X-pb.X), dd=p*tot, X=pb.X+9, Y=pb.Y;
        if(dd<up)Y-=dd; else { Y=RR.Y+RR.h/2; X+=dd-up; } x.fillStyle=C.y; x.shadowColor=C.y; x.shadowBlur=12; x.beginPath(); x.arc(X,Y,3.5,0,7); x.fill(); x.shadowBlur=0; }
      var free=a.x+a.w-bx-bw, gx=bx+bw+free*0.52, gy=by+bh*(pc?0.55:0.62), gr=pc?Math.min(90,free*0.36):Math.min(60,free*0.34);
      [[C.red,Math.PI,Math.PI*1.33],[C.amber,Math.PI*1.33,Math.PI*1.66],[C.green,Math.PI*1.66,Math.PI*2]].forEach(function(s){ x.strokeStyle=s[0]; x.lineWidth=gr*0.18; x.beginPath(); x.arc(gx,gy,gr,s[1],s[2]); x.stroke(); });
      var e=ease(cyc/0.7), ang=Math.PI*1.08+e*Math.PI*0.8; x.strokeStyle='#fff'; x.lineWidth=4; x.beginPath(); x.moveTo(gx,gy); x.lineTo(gx+Math.cos(ang)*gr*0.85,gy+Math.sin(ang)*gr*0.85); x.stroke();
      x.fillStyle='#fff'; x.beginPath(); x.arc(gx,gy,5,0,7); x.fill(); x.textAlign='center'; x.font='900 '+(gr*0.42)+'px Archivo,Inter,system-ui,sans-serif'; x.fillText('\u2212'+Math.round(e*35)+'%',gx,gy+gr*0.55);
      x.fillStyle='#c9d3e6'; x.font='600 '+Math.max(10,gr*0.17)+'px Inter,system-ui,sans-serif'; x.fillText('energy waste',gx,gy+gr*0.8); }
    var S=[meter,ac,power];
    function frame(now){ if(!t0)t0=now; var el=now-t0, k=Math.floor(el/LEN), t=el%LEN, s=S[order[(start+k)%3]];
      x.clearRect(0,0,W,H); var al=Math.min(1,t/FADE,(LEN-t)/FADE); x.globalAlpha=1; x.save(); x.globalAlpha=Math.max(0,al)*(pc?0.75:0.5);
      // keep everything we draw a little see-through so it reads as background
      var tmp=x.globalAlpha; s(t); x.restore(); }
    function loop(now){ if(!run){raf=0;return;} frame(now); raf=requestAnimationFrame(loop); }
    size(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
    if(still){ frame(LEN*0.8); return; }
    var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(size,200);});
    if('IntersectionObserver' in window){ new IntersectionObserver(function(es){run=es[0].isIntersecting&&!document.hidden; if(run&&!raf)raf=requestAnimationFrame(loop);}).observe(host); }
    document.addEventListener('visibilitychange',function(){run=!document.hidden; if(run&&!raf)raf=requestAnimationFrame(loop);});
    raf=requestAnimationFrame(loop);
  }

  // moving airflow behind the hero (looks like a video, costs almost nothing to load)
  function airflow(host){
    var cv=host.querySelector('canvas.airflow');
    if(!cv){cv=document.createElement('canvas');cv.className='airflow';cv.setAttribute('aria-hidden','true');host.insertBefore(cv,host.firstChild);}
    var cx=cv.getContext('2d'); if(!cx)return;
    var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,1.5),parts=[],t=0,run=true,raf=0;
    var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COLS=['255,255,255','255,255,255','159,192,255','255,198,0'];
    function field(x,y){ // gentle wind blowing left to right, with slow swirls
      return Math.sin(x*0.0021+t*0.00025)*0.55+Math.cos(y*0.0034-t*0.0002)*0.45+Math.sin((x+y)*0.0011+t*0.0003)*0.35;
    }
    function spawn(p,fresh){
      p.x=fresh?Math.random()*W:-40-Math.random()*120; p.y=Math.random()*H;
      p.s=0.7+Math.random()*1.6; p.trail=[]; p.len=14+Math.floor(Math.random()*26);
      p.c=COLS[Math.random()<0.08?3:Math.floor(Math.random()*3)]; p.a=0.10+Math.random()*0.32; p.w=0.8+Math.random()*1.6;
    }
    function size(){
      var r=host.getBoundingClientRect(); W=r.width; H=r.height;
      cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); cx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(220,Math.max(70,W*H/9000))); parts=[];
      for(var i=0;i<n;i++){var p={};spawn(p,true);parts.push(p);}
    }
    function step(){
      cx.clearRect(0,0,W,H); cx.lineCap='round';
      for(var i=0;i<parts.length;i++){
        var p=parts[i], ang=field(p.x,p.y)*0.9;
        p.x+=Math.cos(ang)*p.s*1.6+p.s*1.2; p.y+=Math.sin(ang)*p.s*1.1;
        p.trail.push(p.x,p.y); if(p.trail.length>p.len*2)p.trail.splice(0,2);
        if(p.x>W+60||p.y<-60||p.y>H+60){spawn(p,false);continue;}
        var tr=p.trail; if(tr.length<6)continue;
        cx.beginPath(); cx.moveTo(tr[0],tr[1]);
        for(var k=2;k<tr.length;k+=2)cx.lineTo(tr[k],tr[k+1]);
        cx.strokeStyle='rgba('+p.c+','+p.a+')'; cx.lineWidth=p.w; cx.stroke();
      }
      t+=16;
    }
    function loop(){ if(!run){raf=0;return;} step(); raf=requestAnimationFrame(loop); }
    size();
    if(still){ for(var i=0;i<60;i++)step(); return; }
    var resizeT; window.addEventListener('resize',function(){clearTimeout(resizeT);resizeT=setTimeout(size,200);});
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){run=es[0].isIntersecting&&!document.hidden; if(run&&!raf)loop();}).observe(host);
    }
    document.addEventListener('visibilitychange',function(){run=!document.hidden; if(run&&!raf)loop();});
    loop();
  }
  var heroBg=document.querySelector('.hero-bg'); if(heroBg){airflow(heroBg); if(document.querySelector('.hero .hero-text'))heroScenes(heroBg);}
  var ph=document.querySelector('.page-hero'); if(ph)airflow(ph);


  document.documentElement.classList.add('js');

  // services: Simpro-style tabs
  var tl=document.querySelector('.svc-tabs');
  if(tl){
    var tabs=[].slice.call(tl.querySelectorAll('[role=tab]'));
    function pick(b,focus){
      tabs.forEach(function(x){var on=x===b;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1;
        var p=document.getElementById(x.getAttribute('aria-controls')); if(p){if(on)p.removeAttribute('data-hide');else p.setAttribute('data-hide','');}});
      if(focus)b.focus();
      if(tl.scrollWidth>tl.clientWidth){ try{ tl.scrollTo({left:b.offsetLeft-(tl.clientWidth-b.offsetWidth)/2,behavior:'smooth'}); }catch(e){ tl.scrollLeft=b.offsetLeft; } }
    }
    tabs.forEach(function(b,i){
      b.tabIndex=i===0?0:-1;
      b.addEventListener('click',function(){pick(b)});
      b.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();pick(tabs[(i+k+tabs.length)%tabs.length],true);}});
    });
  }

  // how it works: steps shown as tabs, one card at a time
  document.querySelectorAll('#how ol.steps').forEach(function(ol){
    var items=[].slice.call(ol.children); if(items.length<2)return;
    var box=document.createElement('div'); box.className='steps-box'; if(ol.id){box.id=ol.id;ol.removeAttribute('id');} if(ol.hidden){box.hidden=true;ol.hidden=false;}
    ol.parentNode.insertBefore(box,ol);
    var bar=document.createElement('div'); bar.className='step-tabs'; bar.setAttribute('role','tablist');
    var btns=items.map(function(li,i){
      var b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab');
      var n=li.querySelector('.num'); b.innerHTML='<i>'+(i+1)+'</i><span>'+(n?n.textContent:'')+'</span>';
      b.addEventListener('click',function(){show2(i)}); bar.appendChild(b); return b;
    });
    function show2(k){items.forEach(function(li,i){li.classList.toggle('on',i===k);btns[i].setAttribute('aria-selected',i===k?'true':'false');});var bb=btns[k]; if(bar.scrollWidth>bar.clientWidth){ try{ bar.scrollTo({left:bb.offsetLeft-(bar.clientWidth-bb.offsetWidth)/2,behavior:'smooth'}); }catch(e){ bar.scrollLeft=bb.offsetLeft; } } } // only the tab row slides; the page itself never moves
    ol.classList.add('tabbed'); box.appendChild(bar); box.appendChild(ol); show2(0);
  });

  // free online energy check
  var ec=$('echeck');
  if(ec){
    var tariff=parseFloat(String(ec.getAttribute('data-tariff')||'').replace(/[^0-9.]/g,''))||0;
    var Q=RW?[
      {k:'building',q:'Ni iyihe nyubako?',o:['Inzu yo guturamo','Hoteli','Ibiro cyangwa iduka','Urusengero cyangwa inzu y’amateraniro','Inyubako y’amacumbi','Ububiko bukonje']},
      {k:'acs',q:'Mufite AC zingahe?',o:['Nta n’imwe','Imwe','2–3','4–10','Zirenga 10'],v:[0,1,2.5,7,15]},
      {k:'hours',q:'AC zikora amasaha angahe ku munsi?',o:['Munsi ya 4','4–8','8–12','12–24'],v:[3,6,10,18],skip:function(a){return a.acs===0}},
      {k:'temp',q:'AC zishyirwa ku bushyuhe bungana iki?',o:['16–18°C','19–22°C','23–26°C','Simbizi'],skip:function(a){return a.acs===0}},
      {k:'service',q:'AC zasukuwe ryari bwa nyuma?',o:['Munsi y’amezi 6','Amezi 6–12','Hashize umwaka urenga','Ntibyigeze / simbizi'],skip:function(a){return a.acs===0}},
      {k:'lights',q:'Amatara yanyu ni ayahe?',o:['Ahanini LED','Avanze','Ahanini amatara ya kera','Simbizi']},
      {k:'cold',q:'Mufite firigo cyangwa icyumba gikonje?',o:['Nta na kimwe','Firigo cyangwa frigo-frizeri','Icyumba gikonje']}
    ]:[
      {k:'building',q:'What kind of building is it?',o:['Home','Hotel','Office or shop','Church or hall','Apartment block','Cold storage']},
      {k:'acs',q:'How many air conditioners do you have?',o:['None','1','2–3','4–10','More than 10'],v:[0,1,2.5,7,15]},
      {k:'hours',q:'How many hours a day do they run?',o:['Less than 4','4–8','8–12','12–24'],v:[3,6,10,18],skip:function(a){return a.acs===0}},
      {k:'temp',q:'What temperature are they usually set to?',o:['16–18°C','19–22°C','23–26°C','I don’t know'],skip:function(a){return a.acs===0}},
      {k:'service',q:'When were they last cleaned or serviced?',o:['Less than 6 months ago','6–12 months ago','Over a year ago','Never / I don’t know'],skip:function(a){return a.acs===0}},
      {k:'lights',q:'What lights do you mostly use?',o:['Mostly LED','A mix','Mostly old bulbs or tubes','I don’t know']},
      {k:'cold',q:'Do you have fridges or a cold room?',o:['None','Fridges or freezers','A cold room']}
    ];
    var L=RW?{step:'Ikibazo',of:'kuri',back:'← Subira inyuma',res:'Ibisubizo by’igenzura ryawe',good:'Bimeze neza',watch:'Bikwiye kwitabwaho',high:'Hari ahantu henshi amashanyarazi apfira',
      kwh:'AC zanyu zishobora gukoresha hafi',kwhU:'kWh ku kwezi',rwf:'hafi',rough:'Ni igereranya gusa, rishingiye ku bisubizo byawe.',
      t_service:'Igihe cyo gusukura AC cyageze: filitiri n’ibice byanduye bituma AC ikora cyane igakoresha amashanyarazi menshi.',
      t_serviceok:'AC zasukuwe vuba: komeza ku gihe.',t_temp:'Ubushyuhe buri hasi cyane: gerageza 24°C. Buri dogere ikonje kurushaho ituma AC ikora cyane.',
      t_tempok:'Ubushyuhe bwiza bwa AC.',t_hours:'AC zikora amasaha menshi: gahunda yo kubungabunga n’igenzura ry’ubushyuhe byagabanya fagitire.',
      t_led:'Hindura ushyireho LED: urumuri rumwe ku mashanyarazi make cyane.',t_ledok:'LED ni amahitamo meza.',
      t_cold:'Icyumba gikonje: genzura imipira y’urugi na defrost; urugi rutafunga neza rutakaza amashanyarazi menshi.',
      t_fridge:'Firigo: genzura imipira y’urugi kandi uzishyire kure y’ubushyuhe.',
      name:'Amazina (si ngombwa)',phone:'Telefoni yawe',send:'Ohereza uhabwe inama ku buntu kuri WhatsApp',book:'Saba uruzinduko (rwishyurwa)',again:'Ongera utangire',
      need:'Andika nimero ya telefoni kugira ngo tukugire inama.',msg:'Muraho Blown Away! Dore ibisubizo by’igenzura rya energie nakoreye kuri internet:'}
     :{step:'Question',of:'of',back:'← Back',res:'Your energy check results',good:'Looking good',watch:'Needs attention',high:'Several places where power is wasted',
      kwh:'Your ACs may use about',kwhU:'kWh a month',rwf:'about',rough:'A rough estimate based on your answers.',
      t_service:'AC service is due: dirty filters and coils make the AC work harder and use more power.',
      t_serviceok:'Recently serviced ACs: keep it on schedule.',t_temp:'Very low setting: try 24°C. Every degree cooler makes the AC work harder.',
      t_tempok:'Sensible AC temperature.',t_hours:'Long running hours: a maintenance plan and temperature control would cut your bill most.',
      t_led:'Switch to LED: the same light for a fraction of the power.',t_ledok:'LED lighting is the right choice.',
      t_cold:'Cold room: check door seals and defrosting; a door that does not close tight wastes a lot of power.',
      t_fridge:'Fridges: check door seals and keep them away from heat.',
      name:'Your name (optional)',phone:'Your phone',send:'Send for free advice on WhatsApp',book:'Book a site visit (paid)',again:'Start again',
      need:'Add your phone number so we can advise you.',msg:'Hello Blown Away! Here are my online energy check results:'};
    var A={},pos=0,trail=[];
    function list(){return Q.filter(function(q){return !(q.skip&&q.skip(A))});}
    function esc2(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
    function render(){
      var qs=list(); if(pos>=qs.length)return result();
      var q=qs[pos];
      ec.innerHTML='<div class="ec-top"><span>'+L.step+' '+(pos+1)+' '+L.of+' '+qs.length+'</span><div class="ec-bar"><i style="width:'+Math.round(pos/qs.length*100)+'%"></i></div></div>'+
        '<h3 class="ec-q">'+esc2(q.q)+'</h3><div class="ec-opts">'+q.o.map(function(o,i){return '<button type="button" data-i="'+i+'">'+esc2(o)+'</button>'}).join('')+'</div>'+
        (pos?'<button type="button" class="ec-back">'+L.back+'</button>':'');
      ec.querySelectorAll('.ec-opts button').forEach(function(b){b.addEventListener('click',function(){
        var i=+b.getAttribute('data-i'); A[q.k]=q.v?q.v[i]:i; A[q.k+'_t']=q.o[i]; trail.push(pos); pos++; render(); ec.scrollIntoView({block:'nearest'});
      });});
      var bk=ec.querySelector('.ec-back'); if(bk)bk.addEventListener('click',function(){pos=trail.pop()||0;render();});
      var first=ec.querySelector('.ec-opts button'); if(first&&pos)first.focus();
    }
    function result(){
      var tips=[],warn=0;
      function add(cls,t){tips.push([cls,t]);if(cls!=='ok')warn++;}
      if(A.acs>0){
        if(A.service>=2)add('bad',L.t_service);else if(A.service===1)add('warn',L.t_service);else add('ok',L.t_serviceok);
        if(A.temp===0)add('bad',L.t_temp);else if(A.temp===1||A.temp===2)add('ok',L.t_tempok);
        if(A.hours>=10&&A.acs>=2.5)add('warn',L.t_hours);
      }
      if(A.lights===2)add('bad',L.t_led);else if(A.lights===1||A.lights===3)add('warn',L.t_led);else add('ok',L.t_ledok);
      if(A.cold===2)add('warn',L.t_cold);else if(A.cold===1)add('warn',L.t_fridge);
      var grade=warn===0?['good',L.good]:warn<=2?['watch',L.watch]:['high',L.high];
      var est='';
      if(A.acs>0){var kw=A.building===0?1.0:1.4;var kwh=Math.round(A.acs*kw*A.hours*30/10)*10;
        est='<p class="ec-est"><b>'+L.kwh+' '+kwh.toLocaleString()+' '+L.kwhU+'</b>'+(tariff?' ('+L.rwf+' '+Math.round(kwh*tariff/1000)*1000+' RWF)':'')+'<br><small>'+L.rough+'</small></p>';
        A.kwh=kwh;}
      ec.innerHTML='<div class="ec-top"><span>'+L.res+'</span><div class="ec-bar"><i style="width:100%"></i></div></div>'+
        '<p class="ec-grade ec-'+grade[0]+'">'+grade[1]+'</p>'+est+
        '<ul class="ec-tips">'+tips.map(function(t){return '<li class="'+t[0]+'">'+esc2(t[1])+'</li>'}).join('')+'</ul>'+
        '<form class="ec-send" novalidate><label>'+L.name+'<input name="name" autocomplete="name"></label><label>'+L.phone+'<input name="phone" type="tel" placeholder="07…" autocomplete="tel" required></label>'+
        '<p class="ec-msg" aria-live="polite"></p><button class="btn btn-orange" type="submit">'+L.send+'</button><a class="btn btn-outline-dark" href="#book">'+L.book+'</a><button type="button" class="ec-back ec-again">'+L.again+'</button></form>';
      var fm=ec.querySelector('.ec-send');
      fm.addEventListener('submit',function(e){e.preventDefault();
        var ph=fm.phone.value.trim(); if(!ph){fm.querySelector('.ec-msg').textContent=L.need;fm.phone.focus();return;}
        var lines=list().map(function(q){return '• '+q.q+' '+A[q.k+'_t']}); if(A.kwh)lines.push('• ~'+A.kwh+' kWh/month (AC)');
        lines.push('→ '+grade[1]);
        save({type:'check',name:fm.name.value.trim(),phone:ph,building:A.building_t||'',message:lines.join('\n')});
        window.open(wa(L.msg+'\n'+lines.join('\n')),'_blank');
      });
      ec.querySelector('.ec-again').addEventListener('click',function(){A={};pos=0;trail=[];render();});
    }
    render();
  }

  // header turns solid after scrolling
  var hdr=document.querySelector('header.site');
  function onScroll(){if(hdr)hdr.classList.toggle('scrolled',window.scrollY>30);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // full-screen menu
  var menu=$('menu');
  function openMenu(o){
    if(!menu)return;
    menu.hidden=!o;
    $('menu-btn').setAttribute('aria-expanded',o?'true':'false');
    document.body.style.overflow=o?'hidden':'';
    if(o)$('menu-close').focus();else $('menu-btn').focus();
  }
  if(menu){
    $('menu-btn').addEventListener('click',function(){openMenu(true)});
    $('menu-close').addEventListener('click',function(){openMenu(false)});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){openMenu(false);});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)openMenu(false);});
  }

  // chat panel
  var panel=$('ask-panel'), askBtn=$('ask-btn');
  function openAsk(o){if(!panel)return;panel.hidden=!o;askBtn.setAttribute('aria-expanded',o?'true':'false');if(o){try{sessionStorage.setItem('ba-ask','1')}catch(e){}}}
  if(panel){
    askBtn.addEventListener('click',function(){openAsk(panel.hidden);if(!panel.hidden)$('ask-q').focus();});
    $('ask-close').addEventListener('click',function(){openAsk(false);askBtn.focus();});
    $('ask-form').addEventListener('submit',function(ev){ev.preventDefault();var q=$('ask-q').value.trim();if(q)save({type:'question',message:q});window.open(wa(q?T.ask+q:T.hello),'_blank');$('ask-q').value='';});
    // greet once per visit on larger screens, like a live chat
    var seen=false;try{seen=sessionStorage.getItem('ba-ask')==='1'}catch(e){}
    if(!seen&&!document.getElementById('tip')&&window.matchMedia('(min-width:1021px)').matches){setTimeout(function(){if(panel.hidden)openAsk(true);},7000);}
  }

  // homes / buildings toggle
  function show(biz){
    $('steps-home').hidden=biz; $('steps-biz').hidden=!biz;
    $('t-home').setAttribute('aria-pressed',biz?'false':'true');
    $('t-biz').setAttribute('aria-pressed',biz?'true':'false');
  }
  if($('t-home')){
    $('t-home').addEventListener('click',function(){show(false)});
    $('t-biz').addEventListener('click',function(){show(true)});
  }

  // booking form -> WhatsApp
  var form=$('book-form');
  if(form){
    var pre=new URLSearchParams(location.search).get('service');
    if(pre){Array.prototype.forEach.call(form.service.options,function(o){if(o.value===pre||o.text===pre)form.service.value=o.value;});}
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var name=form.name.value.trim(), phone=form.phone.value.trim(), msgEl=$('form-msg');
      if(!name||!phone){msgEl.style.color='#b42318';msgEl.textContent=T.need;(name?form.phone:form.name).focus();return;}
      var msg=T.book+form.service.value+'\n'+T.name+name+'\n'+T.phone+phone+'\n'+T.area+(form.area.value||'-')+'\n'+T.bld+form.type.value+'\n'+T.day+(form.day.value||T.any);
      var url=wa(msg);
      save({type:'booking',name:name,phone:phone,area:form.area.value,building:form.type.value,service:form.service.value,day:form.day.value,message:form.description?form.description.value:''});
      msgEl.style.color='';msgEl.textContent='';
      var a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=T.open;
      msgEl.appendChild(a);
      window.open(url,'_blank');
    });
  }

  // tips signup -> WhatsApp
  if($('news-form'))$('news-form').addEventListener('submit',function(ev){ev.preventDefault();var np=$('news-phone');save({type:'newsletter',phone:np?np.value.trim():''});$('news-msg').textContent=T.tipsMsg;window.open(wa(T.tips),'_blank');});

  // project filters
  var fl=document.querySelectorAll('.filters button');
  fl.forEach(function(b){b.addEventListener('click',function(){
    var k=b.getAttribute('data-filter');
    fl.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    document.querySelectorAll('.proj[data-kind]').forEach(function(p){p.hidden=!(k==='all'||p.getAttribute('data-kind')===k);});
    var any=false; document.querySelectorAll('.find[data-kind]').forEach(function(p){var on=(k==='all'||p.getAttribute('data-kind')===k); p.hidden=!on; if(on) any=true;}); var jh=document.querySelector('.jobs-head'); if(jh) jh.hidden=!any;
  });});
})();

// Why maintenance: arrow buttons move the card row sideways
(function(){ document.querySelectorAll('.find').forEach(function(sec){ var row=sec.querySelector('.find-row'); if(!row) return; var bs=sec.querySelectorAll('.fnav');
  function upd(){ var m=row.scrollWidth-row.clientWidth-4; bs.forEach(function(b){ b.disabled=(+b.dataset.dir<0)?row.scrollLeft<=4:row.scrollLeft>=m; }); }
  bs.forEach(function(b){ b.addEventListener('click',function(){ var c=row.querySelector('.fc'); var w=c?c.getBoundingClientRect().width+16:300; row.scrollBy({left:(+b.dataset.dir)*w*(window.innerWidth>900?2:1),behavior:'smooth'}); }); });
  row.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); upd(); }); })();

// The home page always opens at the top (no jumping back to where you were)
(function(){ var p=location.pathname.replace(/\/+$/,''); var isHome=/(^|\/)(index\.html)?$/.test(p)||/\/rw$/.test(p);
  if(!isHome||location.hash) return; try{ history.scrollRestoration='manual'; }catch(e){}
  window.scrollTo(0,0); window.addEventListener('pageshow',function(e){ if(e.persisted) window.scrollTo(0,0); }); })();

// Language: English is the default; the choice is remembered, and the welcome cards play in the chosen language
(function(){ var RW=document.documentElement.lang==='rw';
  function save(l){ try{ localStorage.setItem('bw-lang',l); }catch(e){} }
  document.querySelectorAll('.lang a').forEach(function(a){ a.addEventListener('click',function(){ var l=/kinyarwanda/i.test(a.textContent)?'rw':'en'; save(l); if(l!==(RW?'rw':'en')){ try{ sessionStorage.setItem('bw-wel','1'); }catch(e){} } }); });
  var saved=''; try{ saved=localStorage.getItem('bw-lang')||''; }catch(e){}
  var inside=false; try{ inside=!!document.referrer&&new URL(document.referrer).origin===location.origin; }catch(e){}
  if(!RW&&saved==='rw'&&!inside&&!/[?&]lang=en/.test(location.search)){ var to=[].slice.call(document.querySelectorAll('.lang a')).find(function(a){ return /kinyarwanda/i.test(a.textContent); }); if(to){ window.__bwGo=true; try{ sessionStorage.setItem('bw-wel','1'); }catch(e){} location.replace(to.href+location.hash); } }
})();

// Welcome cards on the home page: one at a time on the right, typed slowly; the chat button hides while they play, then comes back and the last card points to it
(function(){ var box=document.getElementById('tip'); if(!box||window.__bwGo) return; var ask=document.querySelector('.ask');
  var cards=[].slice.call(box.querySelectorAll('template')).map(function(t){ var d=document.createElement('textarea'); d.innerHTML=t.innerHTML; return {img:t.getAttribute('data-img'), txt:d.value}; });
  var run=0, timers=[], reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function later(f,ms){ timers.push(setTimeout(f,ms)); }
  function end(){ box.innerHTML=''; box.classList.remove('point'); document.body.classList.remove('tip-on','tip-run'); }
  function stop(){ timers.forEach(clearTimeout); timers=[]; end(); }
  function card(k,id){ if(id!==run) return; if(k>=cards.length){ end(); return; } var c=cards[k], last=c.img==='ask';
    document.body.classList.toggle('tip-on',!last); box.classList.toggle('point',last);
    if(last&&ask){ ask.classList.add('ask-pulse'); later(function(){ ask.classList.remove('ask-pulse'); },9000); }
    var el=document.createElement('div'); el.className='tipc';
    el.innerHTML='<svg class="tipb tiplogo" viewBox="0 0 74 56" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M4 16h40a10 10 0 1 0-10-10" stroke="#ffffff" stroke-width="6"/><path d="M4 30h56a9 9 0 1 1-9 9" stroke="#9fc0ff" stroke-width="6"/><path d="M14 44h22" stroke="#FFC600" stroke-width="6"/></svg><div class="tipt"><p><span></span><i class="tipcur"></i></p></div>';
    if(c.img&&c.img!=='ask'){ var im=document.createElement('img'); im.className='tipph'; im.alt=''; im.src=c.img; el.querySelector('.tipt').prepend(im); }
    if(last){ el.style.cursor='pointer'; el.addEventListener('click',function(){ var b=document.getElementById('ask-btn'); if(b) b.click(); stop(); }); }
    box.innerHTML=''; box.appendChild(el); requestAnimationFrame(function(){ el.classList.add('in'); });
    // *WORDS* between stars are highlighted (typed like the rest)
    var sp=el.querySelector('span'), n=0, raw=c.txt, txt='', hl=[], on=false;
    for(var q=0;q<raw.length;q++){ if(raw[q]==='*'){ on=!on; continue; } txt+=raw[q]; hl.push(on); }
    function esc(x){ return x.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
    function paint(m){ var h='', o=false; for(var q=0;q<m;q++){ if(hl[q]&&!o){ h+='<b class="hl">'; o=true; } if(!hl[q]&&o){ h+='</b>'; o=false; } h+=esc(txt[q]); } if(o) h+='</b>'; sp.innerHTML=h; }
    function type(){ if(id!==run) return; n++; paint(n); if(n<txt.length) later(type, reduce?0:(/[.,:!?]/.test(txt[n-1])?220:40)); else done(); }
    function done(){ var cur=el.querySelector('.tipcur'); if(cur) cur.remove();
      var hold=last?9000:Math.max(3200, txt.length*28);
      later(function(){ el.classList.remove('in'); el.classList.add('out'); later(function(){ card(k+1,id); },600); },hold); }
    later(type,400); }
  function start(){ stop(); run++; document.body.classList.add('tip-run'); card(0,run); }
  var r=document.getElementById('wel-replay'); r&&r.addEventListener('click',start);
  var inside=false; try{ inside=!!document.referrer&&new URL(document.referrer).origin===location.origin; }catch(e){}
  var nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type; if(nav==='reload') inside=false;
  var again=false; try{ again=sessionStorage.getItem('bw-wel')==='1'; sessionStorage.removeItem('bw-wel'); }catch(e){}
  if((!inside||again)&&!location.hash) setTimeout(start,1500); })();

// card landing pages: Blowy types the greeting
(function(){ var el=document.getElementById('lp-type'); if(!el) return; var t=el.getAttribute('data-text'); if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return; el.textContent=''; var n=0;
  (function step(){ n++; el.textContent=t.slice(0,n); if(n<t.length) setTimeout(step,/[.,:!?]/.test(t[n-1])?240:45); })(); })();

// share briefs: a personal link like hotels.html?to=Serena%20Hotel greets the reader by name
(function(){ var el=document.getElementById('brief-for'); if(!el) return; var to=''; try{ to=(new URLSearchParams(location.search).get('to')||'').trim().slice(0,60); }catch(e){}
  if(!to) return; el.textContent='Prepared for '+to; el.hidden=false;
  document.querySelectorAll('[data-brief-wa]').forEach(function(a){ a.href=a.href.replace('text=','text='+encodeURIComponent('['+to+'] ')); }); })();

// share page: opens WhatsApp with the message and the right link already written
(function(){ var bs=document.querySelectorAll('.sh-b'); if(!bs.length) return; var inp=document.getElementById('sh-name');
  var MSG={hotels:'Hello! I am Peter from Blown Away AC & Heating. Here is a one-minute brief for your building:',homes:'Hello! I am Peter from Blown Away AC & Heating. Here is a one-minute look at how we keep homes cool and safe:'};
  bs.forEach(function(b){ b.addEventListener('click',function(e){ e.preventDefault(); var k=b.getAttribute('data-kind'), n=(inp.value||'').trim();
    var url='https://blownaway.pages.dev/'+k+(n?'?to='+encodeURIComponent(n):'');
    var text=url+'\n\n'+MSG[k]+' Any question, just reply here. Advice is free.';
    location.href='https://wa.me/?text='+encodeURIComponent(text); }); }); })();
