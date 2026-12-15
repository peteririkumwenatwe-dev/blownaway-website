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
