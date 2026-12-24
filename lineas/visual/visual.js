/* Interacción de Cosmética Automotor: vidriera de kits, auto que se limpia, filtros. Solo visual. */
(function(){
  var d=document,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,V='lineas/visual/';
  function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e;}
  function peso(n){return '$'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
  // avisa cuando algo entra o sale de la pantalla
  function visto(e,f){if('IntersectionObserver' in window)new IntersectionObserver(function(a){f(a[a.length-1].isIntersecting);}).observe(e);else f(true);}
  // fondo con video: primero la foto, el video se baja recién cuando se ve y la página ya cargó
  function fondo(caja,n){
    var l=el('div','luz'),im=el('img');im.src=V+n+'.jpg';im.alt='';im.loading='lazy';l.appendChild(im);l.setAttribute('aria-hidden','true');caja.insertBefore(l,caja.firstChild);
    var con=navigator.connection||{};
    if(quieto||con.saveData)return l;
    var v=null,ve=false,listo=d.readyState==='complete';
    function ir(){
      if(!listo)return;
      if(ve&&!v){v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.src=V+n+'.mp4';v.setAttribute('playsinline','');v.addEventListener('playing',function(){im.remove();},{once:true});l.insertBefore(v,l.children[1]||null);}
      if(v){if(ve){var p=v.play();if(p)p.catch(function(){});}else v.pause();}
    }
    if(!listo)addEventListener('load',function(){listo=true;ir();});
    visto(caja,function(x){ve=x;ir();});
    return l;
  }

  // menú arriba, con los mismos enlaces del pie
  var pie=d.querySelector('.piesec'),bar=d.querySelector('.top .bar');
  if(pie&&bar){var m=el('nav','menu');m.setAttribute('aria-label','Secciones');[].forEach.call(pie.querySelectorAll('a'),function(a){m.appendChild(a.cloneNode(true));});bar.insertBefore(m,bar.lastElementChild);}

  // ---------- vidriera de kits ----------
  var banda=d.querySelector('.kitsband'),combos=banda&&banda.querySelector('.combos');
  if(combos){
    var kits=[].slice.call(combos.querySelectorAll('.kit')),tipo=['espuma','fuego','brillo'],act=-1,sel=el('div','ksel');
    var luz=fondo(banda,'fondo-garage');
    combos.classList.add('vidriera');
    var ancho=matchMedia('(min-width:1260px)');
    var medir=function(){combos.style.setProperty('--cw',Math.max(330,Math.round((combos.clientWidth-28)*6.8/8.8-2-combos.clientHeight*.8))+'px');};
    medir();addEventListener('resize',medir);
    var activar=function(i){
      if(i===act)return;act=i;
      kits.forEach(function(k,j){k.classList.toggle('act',j===i);sel.children[j].classList.toggle('on',j===i);sel.children[j].setAttribute('aria-pressed',j===i);});
      banda.style.setProperty('--k',kits[i].style.getPropertyValue('--c'));
    };
    kits.forEach(function(k,i){
      var n=k.querySelector('h4').textContent.replace(/^Kit /,''),p=k.querySelector('.cprice b').textContent,c=k.style.getPropertyValue('--c');
      var t=el('button','ktab','<b>'+n+'</b><span>'+p+'</span>');t.type='button';t.setAttribute('aria-label','Ver Kit '+n);
      t.addEventListener('click',function(){activar(i);k.querySelector('h4 a').focus({preventScroll:true});});k.appendChild(t);
      var s=el('button','','<b>'+n+'</b>'+p);s.type='button';s.style.setProperty('--c',c);
      s.addEventListener('click',function(){activar(i);combos.scrollTo({left:k.offsetLeft-(combos.clientWidth-k.offsetWidth)/2,behavior:quieto?'auto':'smooth'});});sel.appendChild(s);
      k.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!ancho.matches||quieto)return;var r=k.getBoundingClientRect();
        k.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*-10+'px');k.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*-10+'px');});
    });
    combos.parentNode.insertBefore(sel,combos);
    activar(ancho.matches?1:0);
    // en el celular manda el dedo
    var tk;combos.addEventListener('scroll',function(){if(ancho.matches)return;clearTimeout(tk);tk=setTimeout(function(){
      var c=combos.scrollLeft+combos.clientWidth/2,b=0,min=1e9;kits.forEach(function(k,i){var x=Math.abs(k.offsetLeft+k.offsetWidth/2-c);if(x<min){min=x;b=i;}});activar(b);},70);},{passive:true});
    if(!quieto)particulas(luz,function(){return tipo[act];});
  }

  // espuma, brasas o destellos según el kit
  function particulas(caja,cual){
    var cv=el('canvas'),x=cv.getContext('2d'),W,H,ps=[],on=false,raf=0,N=innerWidth<700?34:70,ant=0;
    caja.appendChild(cv);
    function med(){W=cv.width=caja.clientWidth;H=cv.height=caja.clientHeight;}
    function nace(p,ini){p.t=cual();p.x=Math.random()*W;p.s=Math.random();p.v=.3+Math.random();p.f=Math.random()*6.3;p.y=p.t==='brillo'?Math.random()*H:ini?Math.random()*H:H+20;p.a=0;return p;}
    function paso(t){
      raf=on?requestAnimationFrame(paso):0;var dt=Math.min(3,(t-ant)/16.7||1);ant=t;x.clearRect(0,0,W,H);
      ps.forEach(function(p){
        if(p.t!==cual()){p.a-=.03*dt;if(p.a<=0)nace(p,true);}else p.a=Math.min(1,p.a+.02*dt);
        p.f+=.02*dt;var a=Math.max(0,p.a),r;
        if(p.t==='espuma'){p.y-=p.v*.55*dt;p.x+=Math.sin(p.f)*.4*dt;r=4+p.s*p.s*22;x.strokeStyle='rgba(255,255,255,'+.5*a+')';x.fillStyle='rgba(255,240,200,'+.07*a+')';x.lineWidth=1.2;x.beginPath();x.arc(p.x,p.y,r,0,6.3);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,'+.75*a+')';x.beginPath();x.arc(p.x-r*.35,p.y-r*.4,Math.max(1,r*.14),0,6.3);x.fill();}
        else if(p.t==='fuego'){p.y-=p.v*2.1*dt;p.x+=(Math.sin(p.f*2)*.7+.5)*dt;r=.8+p.s*2.2;x.strokeStyle='rgba(255,'+(110+p.s*110|0)+',40,'+a*(.55+.4*Math.sin(p.f*5))+')';x.lineWidth=r;x.lineCap='round';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-1.5,p.y+4+p.v*6);x.stroke();}
        else{var b=Math.max(0,Math.sin(p.f*.8))*a;r=2+p.s*9;x.fillStyle='rgba(235,242,255,'+b*.85+')';x.beginPath();x.moveTo(p.x,p.y-r);x.quadraticCurveTo(p.x,p.y,p.x+r,p.y);x.quadraticCurveTo(p.x,p.y,p.x,p.y+r);x.quadraticCurveTo(p.x,p.y,p.x-r,p.y);x.quadraticCurveTo(p.x,p.y,p.x,p.y-r);x.fill();if(p.f*.8>6.28){p.f=0;p.x=Math.random()*W;p.y=Math.random()*H;}}
        if(p.y<-30)nace(p);
      });
    }
    med();addEventListener('resize',med);for(var i=0;i<N;i++)ps.push(nace({},true));
    visto(caja,function(v){on=v;if(v&&!raf){ant=performance.now();raf=requestAnimationFrame(paso);}});
  }

  // ---------- el auto que se limpia ----------
  var hero=d.querySelector('.bighero'),sl=hero&&hero.querySelector('.slides'),D=window.NEOIL_TIENDA||{};
  if(sl&&sl.querySelector('img')){
    var lava=el('div','lava'),limpio=sl.querySelector('img'),cv=el('canvas'),cx=cv.getContext('2d',{willReadFrequently:true}),sucio=new Image();
    var pista=el('button','pista','<i>0%</i><span></span>'),pt=pista.querySelector('span'),pn=pista.querySelector('i'),fin=false,tocado=false,ult=null,LW,LH;
    pista.type='button';pista.disabled=true;
    lava.appendChild(limpio);lava.appendChild(cv);sl.appendChild(lava);sl.removeAttribute('aria-hidden');lava.appendChild(pista);
    var movil=matchMedia('(max-width:860px)');
    // la misma cuenta que object-fit:cover, para que las dos fotos calcen
    var enc=function(){var s=Math.max(LW/1400,LH/935),py=movil.matches?.70:.62;return{s:s,x:0,y:(LH-935*s)*py};};
    var ensuciar=function(){
      LW=cv.width=lava.clientWidth;LH=cv.height=lava.clientHeight;var e=enc();
      cx.globalCompositeOperation='source-over';cx.drawImage(sucio,e.x,e.y,1400*e.s,935*e.s);
      fin=false;lava.classList.remove('lista');cv.style.opacity=1;cv.style.transition='none';pista.disabled=true;
      pt.textContent=movil.matches?'Pasá el dedo y limpialo':'Pasá el mouse y limpialo';marca(0);ubicar();
    };
    var marca=function(p){pn.textContent=p+'%';pista.style.setProperty('--p',p);};
    var cuenta=0,medirLimpio=function(){
      var q=cx.getImageData(0,0,LW,LH).data,n=0,t=0,paso=4*Math.max(7,LW*LH/6000|0);
      for(var i=3;i<q.length;i+=paso){t++;if(q[i]<90)n++;}
      var p=Math.min(100,Math.round(n/t*125));marca(p);
      if(p>=88&&!fin){fin=true;cv.style.transition='opacity .7s';cv.style.opacity=0;marca(100);lava.classList.add('lista');pt.textContent='Impecable. Ensuciarlo de nuevo';pista.disabled=false;}
    };
    var pasar=function(x,y){
      if(fin)return;var r=Math.max(38,LW*.075),a=ult||[x,y],dist=Math.hypot(x-a[0],y-a[1]),n=Math.max(1,dist/(r*.3)|0);
      cx.globalCompositeOperation='destination-out';
      for(var i=1;i<=n;i++){var px=a[0]+(x-a[0])*i/n,py=a[1]+(y-a[1])*i/n,g=cx.createRadialGradient(px,py,r*.35,px,py,r);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(px,py,r,0,6.3);cx.fill();}
      ult=[x,y];if(++cuenta%8===0)medirLimpio();
    };
    var mover=function(e){var r=lava.getBoundingClientRect();tocado=true;pasar(e.clientX-r.left,e.clientY-r.top);};
    lava.addEventListener('pointermove',mover);lava.addEventListener('pointerdown',function(e){if(e.target.closest('.punto,.ficha,.pista'))return;ult=null;mover(e);cerrar();});
    ['pointerleave','pointercancel','pointerup'].forEach(function(n){lava.addEventListener(n,function(e){if(n!=='pointerup'||e.pointerType!=='mouse')ult=null;});});
    pista.addEventListener('click',function(){tocado=true;ensuciar();});
    // puntos sobre el auto: qué producto va en cada parte (x, y en la foto de 1400x935)
    var P=[['shampoo','manzana',300,390,'#58b01c','Carrocería'],['limpiavidrios','u',730,300,'#e0b000','Vidrios'],['limpiador-de-llantas-y-motor','u',585,690,'#8d55dd','Llantas'],['limpiador-de-interiores','u',850,335,'#1fae8a','Interior']],ficha=null;
    var cerrar=function(){if(ficha){ficha.remove();ficha=null;}[].forEach.call(lava.querySelectorAll('.punto'),function(b){b.classList.remove('on');b.setAttribute('aria-expanded','false');});};
    P=P.filter(function(p){return D[p[0]]&&D[p[0]].ops[p[1]];}).map(function(p){
      var b=el('button','punto');b.type='button';b.style.setProperty('--c',p[4]);b.setAttribute('aria-label',p[5]+': '+D[p[0]].n);b.setAttribute('aria-expanded','false');
      b.addEventListener('click',function(){
        var ya=b.classList.contains('on');cerrar();if(ya)return;
        var o=D[p[0]].ops[p[1]],tj=d.querySelector('.pimg[href^="producto-'+p[0]+'"]'),ir=tj?tj.getAttribute('href'):'producto-'+p[0];b.classList.add('on');b.setAttribute('aria-expanded','true');
        ficha=el('div','ficha','<img src="'+(o.img||D[p[0]].img)+'" alt=""><a href="'+ir+'">'+D[p[0]].n+'</a><div><b>'+peso(o.$)+'</b><button type="button" class="add" data-inc="'+p[0]+'|'+p[1]+'">Agregar</button></div>');
        ficha.style.setProperty('--c',p[4]);
        var bx=parseFloat(b.style.left),by=parseFloat(b.style.top);
        ficha.style.left=Math.min(LW-316,Math.max(16,bx+30))+'px';ficha.style.top=Math.min(LH-140,Math.max(16,by-60))+'px';
        ficha.querySelector('.add').addEventListener('click',function(){this.textContent='Listo';});
        lava.appendChild(ficha);
      });
      lava.appendChild(b);return[p,b];
    });
    var ubicar=function(){cerrar();var e=enc();P.forEach(function(q){q[1].style.left=q[0][2]*e.s+'px';q[1].style.top=q[0][3]*e.s+e.y+'px';});};
    d.addEventListener('keydown',function(e){if(e.key==='Escape')cerrar();});
    // al llegar a la sección se limpia una franja sola, para mostrar que se puede
    var demo=function(){if(tocado||quieto)return;var t0=performance.now();(function f(t){if(tocado){ult=null;return;}var k=Math.min(1,(t-t0)/1500);pasar(LW*(.12+.6*k),LH*(.5+.17*Math.sin(k*9)));if(k<1)requestAnimationFrame(f);else{ult=null;medirLimpio();}})(t0);};
    var arrancar=function(){ensuciar();var h=false;visto(pista,function(v){if(v&&!h){h=true;setTimeout(demo,350);}});};
    sucio.onload=arrancar;visto(hero,function(v){if(v&&!sucio.src)sucio.src=V+'auto-sucio.webp';});
    if('IntersectionObserver' in window)new IntersectionObserver(function(a){if(a[0].isIntersecting&&!sucio.src)sucio.src=V+'auto-sucio.webp';},{rootMargin:'600px'}).observe(hero);
    var aw=innerWidth;addEventListener('resize',function(){if(innerWidth!==aw&&sucio.complete&&LW){aw=innerWidth;var f=fin;ensuciar();if(f){cx.clearRect(0,0,LW,LH);medirLimpio();}}});
  }

  // ---------- productos ----------
  var g=d.querySelector('#productos .pgrid');
  if(g){
    var GR={'Por fuera':['producto-shampoo','producto-limpiador-de-llantas-y-motor'],'Por dentro':['producto-limpiador-de-interiores','producto-acondicionador-de-plasticos-interiores'],'Vidrios':['producto-limpiavidrios','producto-liquido-limpiaparabrisas'],'Manos':['producto-limpiamanos']};
    var cs=[].slice.call(g.querySelectorAll('.pcard')),fl=el('div','filtros');fl.setAttribute('role','group');fl.setAttribute('aria-label','Filtrar productos');g.classList.add('todos');
    ['Todos'].concat(Object.keys(GR)).forEach(function(n,i){
      var b=el('button',i?'':'on');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',!i);
      b.addEventListener('click',function(){
        [].forEach.call(fl.children,function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});
        var f=function(){g.classList.toggle('todos',!GR[n]);cs.forEach(function(c){c.hidden=!!GR[n]&&GR[n].indexOf(c.querySelector('.pimg').getAttribute('href').replace('.html',''))<0;c.classList.add('in');});};
        if(d.startViewTransition&&!quieto)d.startViewTransition(f);else f();
      });fl.appendChild(b);
    });
    g.parentNode.insertBefore(fl,g);
    // luz del color del producto que sigue al mouse
    cs.forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--gx',e.clientX-r.left+'px');c.style.setProperty('--gy',e.clientY-r.top+'px');});});
    // el shampoo cambia de foto y de color con el aroma
    var F={manzana:['u-shampoo-manzana-verde','#58b01c'],banana:['u-shampoo-banana','#e9b800'],uva:['u-shampoo-uva','#8e4fd0']};
    g.addEventListener('click',function(e){var o=e.target.closest('.opt'),f=o&&F[o.dataset.k];if(!f)return;var c=o.closest('.pcard'),im=c.querySelector('.pimg img'),n=new Image();
      c.style.setProperty('--c',f[1]);n.onload=function(){im.style.opacity=0;setTimeout(function(){im.src=n.src;im.style.opacity=1;},220);};n.src='lineas/fotos/'+f[0]+'.jpg';});
  }
  // WhatsApp fijo arriba; el flotante se corre mientras taparía los kits
  var wf=d.querySelector('.wafloat'),cb=d.querySelector('.top .cartbtn');
  if(wf&&cb){
    var wt=el('a','watop',wf.querySelector('svg').outerHTML);wt.href=wf.href;wt.target='_blank';wt.rel='noopener';wt.setAttribute('aria-label','Consultar por WhatsApp');cb.parentNode.insertBefore(wt,cb);
    if(combos&&'IntersectionObserver' in window)new IntersectionObserver(function(a){wf.classList.toggle('fuera',a[a.length-1].isIntersecting);},{rootMargin:'-60% 0px 0px 0px'}).observe(combos);
  }

  // ---------- reels: con el mouse o al centrarlos en el celular se mueven sin sonido; al tocarlos abren Instagram ----------
  var tira=d.querySelector('.tira');
  if(tira){
    var rs=[].slice.call(tira.querySelectorAll('.reel')),con=navigator.connection||{},mudo=quieto||con.saveData,vivo=null;
    var para=function(){if(vivo){vivo.classList.remove('va');var v=vivo.querySelector('video');if(v)v.pause();vivo=null;}};
    var anda=function(a){
      if(mudo||a===vivo)return;para();vivo=a;var v=a.querySelector('video');
      if(!v){v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.addEventListener('playing',function(){if(vivo===a)a.classList.add('va');});v.src=a.querySelector('img').getAttribute('src').replace('.webp','.mp4');a.insertBefore(v,a.querySelector('.play'));}
      var p=v.play();if(p)p.catch(function(){});if(v.readyState>2)a.classList.add('va');
    };
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)rs.forEach(function(a){a.addEventListener('pointerenter',function(){anda(a);});a.addEventListener('pointerleave',para);});
    else{
      var cerca=false,centro=function(){if(!cerca){para();return;}var c=innerWidth/2,b=null,m=1e9;rs.forEach(function(a){var r=a.getBoundingClientRect(),x=Math.abs(r.left+r.width/2-c);if(x<m){m=x;b=a;}});anda(b);},tr;
      tira.addEventListener('scroll',function(){clearTimeout(tr);tr=setTimeout(centro,120);},{passive:true});
      if('IntersectionObserver' in window)new IntersectionObserver(function(a){cerca=a[a.length-1].isIntersecting;centro();},{threshold:.5}).observe(tira);
    }
    var fs=el('div','flechas','<button type="button" aria-label="Reels anteriores">←</button><button type="button" aria-label="Más reels">→</button>');
    var estado=function(){fs.children[0].disabled=tira.scrollLeft<5;fs.children[1].disabled=tira.scrollLeft+tira.clientWidth>tira.scrollWidth-5;fs.hidden=tira.scrollWidth<=tira.clientWidth+5;};
    [-1,1].forEach(function(s,i){fs.children[i].addEventListener('click',function(){tira.scrollBy({left:s*tira.clientWidth*.7,behavior:quieto?'auto':'smooth'});});});
    d.querySelector('.reels .cab').appendChild(fs);tira.addEventListener('scroll',estado,{passive:true});addEventListener('resize',estado);estado();
  }
  var my=d.querySelector('.mayor');if(my)fondo(my,'fondo-lavadero');
})();
