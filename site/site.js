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
  var heroBg=document.querySelector('.hero-bg'); if(heroBg)airflow(heroBg);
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
      b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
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
    function show2(k){items.forEach(function(li,i){li.classList.toggle('on',i===k);btns[i].setAttribute('aria-selected',i===k?'true':'false');});btns[k].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});}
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
    if(!seen&&window.matchMedia('(min-width:1021px)').matches){setTimeout(function(){if(panel.hidden)openAsk(true);},7000);}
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
  });});
})();
