/* Tienda Neoil Cosmética Automotor: arma el pedido y lo manda por WhatsApp. No cobra nada. */
(function(){
  // ===== DATOS PARA CAMBIAR (los precios están en generar_cosmetica.py) =====
  var WA='5491140931029';
  var DESC=[{min:6,pct:15},{min:3,pct:10}];
  var MAYORISTA=15;
  var ZONAS=[
    {id:'camino',n:'Quilmes, Adrogué y alrededores',d:'También Temperley y Lomas por Pasco',costo:0,gratis:1},
    {id:'sur',n:'Resto de zona sur',d:'Lanús, Banfield, Bernal, Burzaco, Varela, Berazategui, Avellaneda',costo:4000,gratis:3},
    {id:'amba',n:'Resto del conurbano y CABA',d:'Zona oeste, zona norte y Capital',costo:7000,gratis:6},
    {id:'interior',n:'Interior del país',d:'Por Correo Argentino',interior:1},
    {id:'retiro',n:'Lo retiro yo',d:'Gratis en Quilmes o en Adrogué',costo:0,gratis:1}
  ];
  var CAJAS=[{max:3,dom:13000,suc:10000},{max:6,dom:21000,suc:18000},{max:15,dom:30000,suc:26000}];
  // ==========================================================================
  var d=document,D=window.NEOIL_TIENDA||{},KEY='neoil-pedido-v1';
  var st={items:{},zona:'',modo:'dom',ret:'Quilmes',loc:'',nom:''};
  try{var g=JSON.parse(localStorage.getItem(KEY));if(g&&g.items){for(var k in st)if(typeof g[k]===typeof st[k])st[k]=g[k];}}catch(e){}
  Object.keys(st.items).forEach(function(id){var q=st.items[id];if(!op(id)||!(q>0)||q!==Math.floor(q))delete st.items[id];});
  function op(id){var a=id.split('|'),p=D[a[0]];return p&&p.ops[a[1]]?{p:p,o:p.ops[a[1]]}:null;}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  function $(n){return '$'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function pl(n){return n+(n===1?' producto':' productos');}
  function nombre(x){return x.p.n+(x.o.t?' · '+x.o.t:'');}

  function calc(){
    var r={n:0,sub:0,bidon:false};
    Object.keys(st.items).forEach(function(id){var x=op(id),q=st.items[id];r.n+=q;r.sub+=q*x.o.$;if(x.o.b)r.bidon=true;});
    var t=DESC.filter(function(t){return r.n>=t.min;})[0];
    r.pct=t?t.pct:0;r.desc=r.sub*r.pct/100;r.prod=r.sub-r.desc;
    var z=ZONAS.filter(function(z){return z.id===st.zona;})[0];r.z=z;r.env=envio(z,r,st.modo);
    r.total=r.prod+(r.env&&r.env.costo||0);
    return r;
  }
  // devuelve {costo} o {cotizar:true}; null si no hay zona
  function envio(z,r,modo){
    if(!z)return null;
    if(z.costo===0)return{costo:0}; // retiro y zona en el camino: siempre gratis
    if(r.n>MAYORISTA)return{cotizar:true};
    if(z.interior){
      if(r.bidon)return{cotizar:true};
      var c=CAJAS.filter(function(c){return r.n<=c.max;})[0];return{costo:c[modo],max:c.max};
    }
    return{costo:r.n>=z.gratis?0:z.costo};
  }
  function envTxt(e){return e.cotizar?'A cotizar':e.costo?$(e.costo):'Gratis';}

  // ----- controles de las tarjetas -----
  function stepper(id,q){return '<span class="step"><button type="button" data-dec="'+id+'" aria-label="Sacar uno">−</button><b aria-live="polite">'+q+'</b><button type="button" data-inc="'+id+'" aria-label="Sumar uno">+</button></span>';}
  function paintBuy(b){
    var slug=b.dataset.slug,on=b.querySelector('.opt.on'),k=on?on.dataset.k:Object.keys(D[slug].ops)[0],id=slug+'|'+k,o=D[slug].ops[k],q=st.items[id]||0;
    b.querySelector('.price b').textContent=$(o.$);b.querySelector('.price small').textContent=o.p;
    b.querySelector('.ctl').innerHTML=q?stepper(id,q):'<button type="button" class="add" data-inc="'+id+'">Agregar</button>';
    b.querySelectorAll('.opt').forEach(function(x){var n=st.items[slug+'|'+x.dataset.k];if(n)x.dataset.n=n;else delete x.dataset.n;});
  }
  function pick(b,k){b.querySelectorAll('.opt').forEach(function(x){var s=x.dataset.k===k;x.classList.toggle('on',s);x.setAttribute('aria-pressed',s);});paintBuy(b);}

  // ----- carrito -----
  var back=d.createElement('div');back.className='cback';back.hidden=true;
  back.innerHTML='<aside class="cart" role="dialog" aria-modal="true" aria-labelledby="ctit"><header><h2 id="ctit">Mi pedido</h2><button type="button" class="x" data-cart-close aria-label="Cerrar">×</button></header><div class="cscroll"><div id="cprom"></div><div id="citems"></div><div id="cform"><h3>¿Dónde lo recibís?</h3><div class="zonas" id="czon"></div><label class="f">Localidad o barrio <span>(opcional)</span><input id="cloc" autocomplete="address-level2" maxlength="80"></label><label class="f">Tu nombre <span>(opcional)</span><input id="cnom" autocomplete="name" maxlength="80"></label><div id="csum"></div></div></div><footer id="cfoot"></footer></aside>';
  var bar=d.createElement('button');bar.type='button';bar.className='cartbar';bar.setAttribute('data-cart-open','');bar.hidden=true;
  d.body.appendChild(bar);d.body.appendChild(back);
  var E=function(i){return d.getElementById(i);},last=null;
  E('cloc').value=st.loc;E('cnom').value=st.nom;

  function promo(r){
    var t,n=r.n;
    if(n>=MAYORISTA)t='Llevás '+n+' productos. <b>Consultanos por precio mayorista</b> cuando nos mandes el pedido.';
    else if(n>=6)t='<b>¡Tenés 15 % de descuento!</b>';
    else if(n>=3)t='<b>Tenés 10 % de descuento.</b> Sumá '+(6-n)+' más y pasa a 15 %.';
    else t='Sumá <b>'+(3-n)+' más</b> y tenés <b>10 % de descuento</b>.';
    return '<div class="prog"><p>'+t+'</p><div class="pb"><i style="width:'+Math.min(100,n/6*100)+'%"></i><em class="'+(n>=3?'ok':'')+'" style="left:50%"></em><em class="'+(n>=6?'ok':'')+'" style="left:100%"></em></div><div class="pl"><span></span><span>3 productos<br><b>10 %</b></span><span>6 productos<br><b>15 %</b></span></div></div>';
  }
  function zonas(r){
    return ZONAS.map(function(z){
      var s=st.zona===z.id,e=envio(z,r,z.interior?(s?st.modo:'suc'):'dom'),p=e.cotizar?'A cotizar':(z.interior&&!s?'desde ':'')+envTxt(e),h='';
      if(s&&!e.cotizar){
        if(z.gratis>r.n)h='Sumá '+pl(z.gratis-r.n)+' más y el envío es gratis.';
        else if(z.interior&&e.max>r.n)h='Por el mismo envío podés sumar '+(e.max-r.n===1?'1 producto más.':'hasta '+(e.max-r.n)+' productos más.');
      }
      if(s&&e.cotizar)h='Por el tamaño del pedido, el envío te lo pasamos por WhatsApp.';
      return '<label class="z'+(s?' on':'')+'"><input type="radio" name="zona" value="'+z.id+'"'+(s?' checked':'')+'><span class="zt"><b>'+z.n+'</b><small>'+z.d+'</small></span><span class="zp'+(p==='Gratis'?' free':'')+'">'+p+'</span></label>'+
        (s&&z.interior&&!e.cotizar?'<div class="modo">'+[['dom','A tu domicilio'],['suc','Retirás en el correo']].map(function(m){return '<label class="'+(st.modo===m[0]?'on':'')+'"><input type="radio" name="modo" value="'+m[0]+'"'+(st.modo===m[0]?' checked':'')+'>'+m[1]+'<b>'+$(envio(z,r,m[0]).costo)+'</b></label>';}).join('')+'</div>':'')+
        (s&&z.id==='retiro'?'<div class="modo">'+['Quilmes','Adrogué'].map(function(m){return '<label class="'+(st.ret===m?'on':'')+'"><input type="radio" name="ret" value="'+m+'"'+(st.ret===m?' checked':'')+'>En '+m+'</label>';}).join('')+'</div>':'')+
        (h?'<p class="zh">'+h+'</p>':'');
    }).join('');
  }
  function mensaje(r){
    var L=['Hola Neoil, quiero hacer este pedido:',''];
    Object.keys(st.items).forEach(function(id){var x=op(id),q=st.items[id];L.push('• '+q+' x '+nombre(x)+(x.o.p!==x.o.t?' ('+x.o.p+')':'')+': '+$(q*x.o.$));});
    L.push('','Subtotal ('+pl(r.n)+'): '+$(r.sub));
    if(r.pct)L.push('Descuento '+r.pct+' %: -'+$(r.desc),'Productos con descuento: '+$(r.prod));
    L.push('',(r.z.id==='retiro'?'Retiro en '+st.ret:'Zona: '+r.z.n)+(st.loc.trim()?' ('+st.loc.trim()+')':''));
    if(r.z.interior&&!r.env.cotizar)L.push('Entrega: '+(st.modo==='dom'?'a domicilio':'retiro en sucursal del correo'));
    if(r.z.id!=='retiro')L.push('Envío estimado: '+envTxt(r.env).toLowerCase());
    L.push('*TOTAL ESTIMADO: '+$(r.total)+(r.env.cotizar?' + envío':'')+'*');
    if(r.n>=MAYORISTA)L.push('','Llevo '+r.n+' productos, quiero consultar por precio mayorista.');
    if(st.nom.trim())L.push('','Mi nombre: '+st.nom.trim());
    return L.join('\n');
  }
  function render(){
    var r=calc(),act=d.activeElement,sel=null;
    if(act&&back.contains(act)){if(act.name)sel='input[name="'+act.name+'"][value="'+act.value+'"]';else if(act.dataset.inc)sel='[data-inc="'+act.dataset.inc+'"]';else if(act.dataset.dec)sel='[data-dec="'+act.dataset.dec+'"]';}
    d.querySelectorAll('.buy[data-slug]').forEach(paintBuy);
    d.querySelectorAll('.cartbtn .cnt').forEach(function(c){c.textContent=r.n;c.hidden=!r.n;});
    d.querySelectorAll('.cartbtn .lbl').forEach(function(c){c.textContent='Mi pedido'+(r.n?' · '+$(r.prod):'');});
    bar.hidden=!r.n;d.body.classList.toggle('hascart',!!r.n);
    bar.innerHTML='<span class="q">'+r.n+'</span><span class="bt">Ver mi pedido'+(r.pct?'<small>'+r.pct+' % de descuento aplicado</small>':'<small>Sumá '+(3-r.n)+' más y tenés 10 % menos</small>')+'</span><b>'+$(r.prod)+'</b>';
    E('cform').hidden=!r.n;E('cfoot').hidden=!r.n;
    if(!r.n){E('cprom').innerHTML='';E('citems').innerHTML='<div class="empty"><p>Todavía no agregaste productos.</p><a class="action gold" href="cosmetica-automotor#productos" data-cart-close>Ver productos</a></div>';save();return;}
    E('cprom').innerHTML=promo(r);
    E('citems').innerHTML='<ul class="its">'+Object.keys(st.items).map(function(id){var x=op(id),q=st.items[id];return '<li><img src="'+(x.o.img||x.p.img)+'" alt=""><div><b>'+esc(x.p.n)+'</b><small>'+esc(x.o.t&&x.o.t!==x.o.p?x.o.t+' · '+x.o.p:x.o.p)+'</small>'+stepper(id,q)+'</div><span class="lp">'+$(q*x.o.$)+'<button type="button" data-del="'+id+'" aria-label="Quitar '+esc(nombre(x))+'">Quitar</button></span></li>';}).join('')+'</ul>';
    E('czon').innerHTML=zonas(r);
    E('csum').innerHTML='<dl><div><dt>Subtotal ('+pl(r.n)+')</dt><dd>'+$(r.sub)+'</dd></div>'+(r.pct?'<div class="ds"><dt>Descuento '+r.pct+' %</dt><dd>−'+$(r.desc)+'</dd></div>':'')+'<div><dt>'+(st.zona==='retiro'?'Retiro en '+st.ret:'Envío estimado')+'</dt><dd>'+(r.env?envTxt(r.env):'Elegí tu zona')+'</dd></div></dl>';
    E('cfoot').innerHTML='<div class="tot"><span>Total estimado</span><b>'+$(r.total)+(r.env&&r.env.cotizar?' <small>+ envío</small>':'')+'</b></div>'+
      (r.z?'<a class="send" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(mensaje(r))+'">Enviar pedido por WhatsApp</a>':'<button type="button" class="send off" data-need>Elegí tu zona para enviarlo</button>')+
      '<p>No pagás nada acá. Te respondemos por WhatsApp para confirmar el envío y la forma de pago.</p>';
    if(sel){var f=back.querySelector(sel);if(f)f.focus({preventScroll:true});}
    save();
  }
  function open(){last=d.activeElement;back.hidden=false;d.documentElement.classList.add('noscroll');render();requestAnimationFrame(function(){back.classList.add('in');});back.querySelector('.x').focus();}
  function close(){if(back.hidden)return;back.classList.remove('in');d.documentElement.classList.remove('noscroll');setTimeout(function(){back.hidden=true;},250);if(last&&d.contains(last))last.focus();}
  function set(id,q){if(q>0)st.items[id]=Math.min(q,999);else delete st.items[id];render();}

  d.addEventListener('click',function(ev){
    var t=ev.target.closest('button,a');
    if(ev.target===back){close();return;}
    if(!t)return;var s=t.dataset;
    if(s.inc){set(s.inc,(st.items[s.inc]||0)+1);d.querySelectorAll('.cartbtn,.cartbar').forEach(function(c){c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');});}
    else if(s.dec)set(s.dec,(st.items[s.dec]||0)-1);
    else if(s.del)set(s.del,0);
    else if('cartOpen' in s)open();
    else if('cartClose' in s)close();
    else if('need' in s){E('cform').scrollIntoView({behavior:'smooth',block:'start'});E('czon').classList.remove('look');void E('czon').offsetWidth;E('czon').classList.add('look');}
    else if(t.classList.contains('opt')){
      var b=t.closest('.buy');pick(b,s.k);
      var v=d.querySelectorAll('.variant.pick')[Array.prototype.indexOf.call(t.parentNode.children,t)];if(v&&!v.classList.contains('on'))v.click();
    }else if(t.classList.contains('pick')){
      var bb=d.querySelector('.phero .buy'),o=bb&&bb.querySelectorAll('.opt')[Array.prototype.indexOf.call(t.parentNode.children,t)];if(o&&!o.classList.contains('on'))pick(bb,o.dataset.k);
    }
  });
  back.addEventListener('change',function(e){if(e.target.name==='zona'){st.zona=e.target.value;render();}else if(e.target.name==='modo'){st.modo=e.target.value;render();}else if(e.target.name==='ret'){st.ret=e.target.value;render();}});
  back.addEventListener('input',function(e){if(e.target.id==='cloc')st.loc=e.target.value;else if(e.target.id==='cnom')st.nom=e.target.value;else return;render();});
  d.addEventListener('keydown',function(e){
    if(back.hidden)return;
    if(e.key==='Escape')close();
    if(e.key==='Tab'){var f=[].filter.call(back.querySelectorAll('button,a,input'),function(x){return x.offsetParent;}),a=f[0],z=f[f.length-1];
      if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus();}}
  });
  window.addEventListener('storage',function(e){if(e.key===KEY&&e.newValue){try{st=JSON.parse(e.newValue);render();}catch(x){}}});
  render();
})();
