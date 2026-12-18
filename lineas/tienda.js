/* Tienda Neoil Cosmética Automotor: arma el pedido y lo manda por WhatsApp. No cobra nada. */
(function(){
  // ===== DATOS PARA CAMBIAR (los precios están en generar_cosmetica.py) =====
  var WA='5491140931029';
  var DESC=[{min:6,pct:15},{min:3,pct:10}];
  var MAYORISTA=15;
  // costo = envío estimado; gratis = desde cuántos productos no se cobra
  var ZONAS={
    camino:{costo:0,gratis:1},
    sur:{costo:4000,gratis:3},
    amba:{costo:7000,gratis:3},
    interior:{interior:1},
    ver:{cotizar:1}
  };
  // localidades de cada zona, separadas por |
  var LUGARES={
    camino:'Quilmes|Quilmes Oeste|Adrogué|Lomas de Zamora|Temperley|Turdera|Llavallol|José Mármol|Burzaco',
    sur:'Ezpeleta|San Francisco Solano|Villa La Florida|Rafael Calzada|Lanús|Lanús Oeste|Lanús Este|Remedios de Escalada|Gerli|Monte Chingolo|Valentín Alsina|Banfield|Villa Fiorito|Budge|Bernal|Bernal Oeste|Don Bosco|Longchamps|Glew|Claypole|Ministro Rivadavia|Malvinas Argentinas (Almirante Brown)|San José (Almirante Brown)|Almirante Brown|Florencio Varela|Bosques|Villa Vatteone|Berazategui|Hudson|Ranelagh|Plátanos|Villa España|Sourigues|Gutiérrez|El Pato|Avellaneda|Wilde|Sarandí|Villa Domínico|Dock Sud|Piñeyro|Crucecita|Monte Grande|Esteban Echeverría|Luis Guillón|El Jagüel|Canning|Ezeiza|Tristán Suárez',
    amba:'CABA|Capital Federal|Ciudad de Buenos Aires|Agronomía (CABA)|Almagro (CABA)|Balvanera (CABA)|Barracas (CABA)|Belgrano (CABA)|Boedo (CABA)|Caballito (CABA)|Chacarita (CABA)|Coghlan (CABA)|Colegiales (CABA)|Constitución (CABA)|Flores (CABA)|Floresta (CABA)|La Boca (CABA)|La Paternal (CABA)|Liniers (CABA)|Mataderos (CABA)|Monserrat (CABA)|Monte Castro (CABA)|Núñez (CABA)|Once (CABA)|Palermo (CABA)|Parque Avellaneda (CABA)|Parque Chacabuco (CABA)|Parque Chas (CABA)|Parque Patricios (CABA)|Pompeya (CABA)|Puerto Madero (CABA)|Recoleta (CABA)|Retiro (CABA)|Saavedra (CABA)|San Cristóbal (CABA)|San Nicolás (CABA)|San Telmo (CABA)|Versalles (CABA)|Villa Crespo (CABA)|Villa del Parque (CABA)|Villa Devoto (CABA)|Villa Lugano (CABA)|Villa Luro (CABA)|Villa Ortúzar (CABA)|Villa Pueyrredón (CABA)|Villa Real (CABA)|Villa Riachuelo (CABA)|Villa Santa Rita (CABA)|Villa Soldati (CABA)|Villa Urquiza (CABA)|Vélez Sarsfield (CABA)|La Matanza|San Justo (La Matanza)|Ramos Mejía|Lomas del Mirador|Tapiales|Aldo Bonzi|Ciudad Evita|Isidro Casanova|Gregorio de Laferrere|Laferrere|González Catán|Virrey del Pino|Rafael Castillo|Villa Luzuriaga|La Tablada|Villa Madero|Villa Celina|Morón|Haedo|El Palomar|Castelar|Villa Sarmiento|Ituzaingó (Gran Buenos Aires)|Villa Udaondo|Merlo (Gran Buenos Aires)|San Antonio de Padua|Libertad|Mariano Acosta|Moreno|Paso del Rey|La Reja|Francisco Álvarez|Hurlingham|William Morris|Villa Tesei|Tres de Febrero|Caseros (Gran Buenos Aires)|Ciudadela|Santos Lugares|Ciudad Jardín|Martín Coronado|Villa Bosch|San Martín (Gran Buenos Aires)|Villa Ballester|José León Suárez|San Andrés|Villa Lynch|San Miguel (Gran Buenos Aires)|Bella Vista (Gran Buenos Aires)|Muñiz|José C. Paz|Grand Bourg|Los Polvorines|Pablo Nogués|Tortuguitas|Villa de Mayo|Vicente López|Olivos|Florida|Munro|Villa Martelli|Villa Adelina|La Lucila|Carapachay|San Isidro|Martínez|Acassuso|Béccar|Boulogne|San Fernando|Victoria (Gran Buenos Aires)|Virreyes|Tigre|Don Torcuato|General Pacheco|El Talar|Benavídez|Nordelta|Rincón de Milberg',
    ver:'La Plata|City Bell|Gonnet|Villa Elisa (La Plata)|Berisso|Ensenada|Guernica|Presidente Perón|San Vicente|Alejandro Korn|Cañuelas|Marcos Paz|General Rodríguez|Luján|Pilar|Del Viso|Derqui|Escobar|Garín|Ingeniero Maschwitz|Campana|Zárate|Brandsen',
    interior:'Catamarca|Chaco|Chubut|Córdoba|Corrientes|Entre Ríos|Formosa|Jujuy|La Pampa|La Rioja|Mendoza|Misiones|Neuquén|Río Negro|Salta|San Juan|San Luis|Santa Cruz|Santa Fe|Santiago del Estero|Tierra del Fuego|Tucumán|San Miguel de Tucumán|Mar del Plata|Bahía Blanca|Tandil|Olavarría|Azul|Necochea|Junín|Pergamino|San Nicolás de los Arroyos|Chivilcoy|Nueve de Julio|Pehuajó|Trenque Lauquen|Dolores|Pinamar|Villa Gesell|San Bernardo|Balcarce|Tres Arroyos|Rosario|Rafaela|Venado Tuerto|Reconquista|Santo Tomé|Villa María|Río Cuarto|Villa Carlos Paz|San Francisco (Córdoba)|Alta Gracia|Bell Ville|Paraná|Concordia|Gualeguaychú|Concepción del Uruguay|Victoria (Entre Ríos)|Resistencia|Posadas|Oberá|Eldorado|Puerto Iguazú|San Salvador de Jujuy|Orán|Tartagal|Yerba Buena|Villa Mercedes|Merlo (San Luis)|San Rafael|Godoy Cruz|Guaymallén|San Martín (Mendoza)|San Martín de los Andes|Bariloche|Viedma|Cipolletti|General Roca|Cutral Co|Trelew|Rawson|Puerto Madryn|Comodoro Rivadavia|Esquel|Río Gallegos|Caleta Olivia|El Calafate|Ushuaia|Río Grande|Santa Rosa|General Pico|Goya|Ituzaingó (Corrientes)|Bella Vista (Corrientes)|Caseros (Entre Ríos)|San Justo (Santa Fe)'
  };
  // códigos postales: [desde, hasta, zona]. Vale el primero que coincide.
  var POSTALES=[[1878,1879,'camino'],[1846,1846,'camino'],[1852,1852,'camino'],[1832,1834,'camino'],[1836,1836,'camino'],
    [1619,1620,'ver'],[1622,1635,'ver'],[1669,1669,'ver'],[1727,1739,'ver'],[1748,1751,'ver'],[2800,2800,'ver'],[2804,2804,'ver'],[6700,6700,'ver'],
    [1000,1499,'amba'],[1602,1799,'amba'],
    [1802,1812,'sur'],[1822,1857,'sur'],[1867,1893,'sur'],
    [1500,1999,'ver'],[2000,9431,'interior']];
  // si escriben algo que no está en la lista
  var OTRAS=[['sur','Zona sur'],['amba','CABA, oeste o norte'],['interior','Interior']];
  var CAJAS=[{max:3,dom:13000,suc:10000},{max:6,dom:21000,suc:18000},{max:15,dom:30000,suc:26000}];
  // ==========================================================================
  var d=document,D=window.NEOIL_TIENDA||{},KEY='neoil-pedido-v3';
  var st={items:{},ent:'envio',otra:'',modo:'dom',ret:'Quilmes',loc:'',nom:''};
  try{var g=JSON.parse(localStorage.getItem(KEY));if(g&&g.items){for(var k in st)if(typeof g[k]===typeof st[k])st[k]=g[k];}}catch(e){}
  Object.keys(st.items).forEach(function(id){var q=st.items[id];if(!op(id)||!(q>0)||q!==Math.floor(q))delete st.items[id];});
  function op(id){var a=id.split('|'),p=D[a[0]];return p&&p.ops[a[1]]?{p:p,o:p.ops[a[1]]}:null;}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  function $(n){return '$'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function pl(n){return n+(n===1?' producto':' productos');}
  function nombre(x){return x.p.n+(x.o.t?' · '+x.o.t:'');}

  function norm(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
  var LISTA=[];Object.keys(LUGARES).forEach(function(z){LUGARES[z].split('|').forEach(function(n){LISTA.push({n:n,z:z,f:norm(n),c:norm(n.replace(/\(.*\)/,''))});});});
  // acepta 1828, B1828 o B1828ABC, también con "CP" adelante
  function postal(q){var m=/^(?:cp )?[a-z]?(\d{4})(?:[a-z]{3})?$/.exec(q);return m?+m[1]:0;}
  // busca la localidad escrita; si hay dos con el mismo nombre espera a que elija
  function lugar(t){
    var q=norm(t);if(!q)return null;
    var cp=postal(q);if(cp){var p=POSTALES.filter(function(x){return cp>=x[0]&&cp<=x[1];})[0];return p?{n:'CP '+cp,z:p[2]}:null;}
    var e=LISTA.filter(function(l){return l.f===q;});if(e.length)return e[0];
    e=LISTA.filter(function(l){return l.c===q;});return e.length===1?e[0]:null;
  }
  // falso mientras hay muy poco escrito o un código postal a medio escribir
  function escrito(t){return t.length>2&&!/^(cp *)?[a-z]?\d{0,3}$/i.test(t);}
  function sugeridos(t){
    var q=norm(t);if(q.length<2)return[];
    var a=LISTA.filter(function(l){return l.f.indexOf(q)===0;}),b=LISTA.filter(function(l){return l.f.indexOf(' '+q)>0;});
    return a.concat(b).slice(0,5);
  }

  function calc(){
    // n: productos sueltos (cuentan para el descuento). k: kits (precio fijo, sin descuento extra)
    var r={n:0,k:0,sub:0,suelto:0,bidon:false};
    Object.keys(st.items).forEach(function(id){var x=op(id),q=st.items[id];r.sub+=q*x.o.$;if(x.o.k)r.k+=q;else{r.n+=q;r.suelto+=q*x.o.$;}if(x.o.b)r.bidon=true;});
    r.q=r.n+r.k;r.ne=r.n+r.k*3; // para el envío, un kit vale como 3 productos
    var t=DESC.filter(function(t){return r.n>=t.min;})[0];
    r.pct=t?t.pct:0;r.desc=r.suelto*r.pct/100;r.prod=r.sub-r.desc;
    r.ret=st.ent==='retiro';r.loc=st.loc.trim();r.lug=lugar(r.loc);
    r.zid=r.lug?r.lug.z:escrito(r.loc)?st.otra:'';r.z=ZONAS[r.zid];
    r.env=r.ret?{costo:0}:envio(r.z,r,st.modo);r.listo=r.ret||escrito(r.loc);
    r.total=r.prod+(r.env&&r.env.costo||0);
    return r;
  }
  // devuelve {costo} o {cotizar:true}; null si todavía no se sabe la zona
  function envio(z,r,modo){
    if(!z)return null;
    if(z.costo===0)return{costo:0};
    if(z.cotizar||r.ne>MAYORISTA)return{cotizar:true};
    if(z.interior){
      if(r.bidon||r.k)return{cotizar:true};
      var c=CAJAS.filter(function(c){return r.ne<=c.max;})[0];return{costo:c[modo],max:c.max};
    }
    return{costo:r.ne>=z.gratis?0:z.costo};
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
  back.innerHTML='<aside class="cart" role="dialog" aria-modal="true" aria-labelledby="ctit"><header><h2 id="ctit">Mi pedido</h2><button type="button" class="x" data-cart-close aria-label="Cerrar">×</button></header><div class="cscroll"><div id="cprom"></div><div id="citems"></div><div id="cform"><h3>¿Cómo lo querés recibir?</h3><div id="cent"></div><div id="cdir"><label class="f">¿De dónde sos? <span>Localidad o código postal</span><input id="cloc" autocomplete="off" maxlength="80" placeholder="Ej.: Banfield o 1828"></label><div id="csug"></div></div><div id="czon" aria-live="polite"></div><label class="f">Tu nombre <span>(opcional)</span><input id="cnom" autocomplete="name" maxlength="80"></label><div id="csum"></div></div></div><footer id="cfoot"></footer></aside>';
  var bar=d.createElement('button');bar.type='button';bar.className='cartbar';bar.setAttribute('data-cart-open','');bar.hidden=true;
  d.body.appendChild(bar);d.body.appendChild(back);
  var E=function(i){return d.getElementById(i);},last=null;
  E('cloc').value=st.loc;E('cnom').value=st.nom;

  function promo(r){
    var t,n=r.n;
    if(!n)return '<div class="prog"><p>Los kits ya tienen <b>precio especial</b>. Sumando 3 productos sueltos tenés además 10 % en esos productos.</p></div>';
    if(n>=MAYORISTA)t='Llevás '+n+' productos. <b>Consultanos por precio mayorista</b> cuando nos mandes el pedido.';
    else if(n>=6)t='<b>¡Tenés 15 % de descuento!</b>';
    else if(n>=3)t='<b>Tenés 10 % de descuento.</b> Sumá '+(6-n)+' más y pasa a 15 %.';
    else t='Sumá <b>'+(3-n)+(r.k?' productos sueltos':'')+' más</b> y tenés <b>10 % de descuento</b>'+(r.k?' en esos productos':'')+'.';
    return '<div class="prog"><p>'+t+'</p><div class="pb"><i style="width:'+Math.min(100,n/6*100)+'%"></i><em class="'+(n>=3?'ok':'')+'" style="left:50%"></em><em class="'+(n>=6?'ok':'')+'" style="left:100%"></em></div><div class="pl"><span></span><span>3 productos<br><b>10 %</b></span><span>6 productos<br><b>15 %</b></span></div></div>';
  }
  function radios(name,ops,val){return '<div class="modo">'+ops.map(function(m){return '<label class="'+(val===m[0]?'on':'')+'"><input type="radio" name="'+name+'" value="'+m[0]+'"'+(val===m[0]?' checked':'')+'><span>'+m[1]+(m[2]?'<b>'+m[2]+'</b>':'')+'</span></label>';}).join('')+'</div>';}
  function zona(r){
    if(r.ret)return radios('ret',[['Quilmes','En Quilmes'],['Adrogué','En Adrogué']],st.ret);
    if(!escrito(r.loc))return '';
    var h='',o='',e=r.env;
    if(!r.lug){
      if(sugeridos(r.loc).length&&!r.zid)return '';
      o='<p class="zq">¿Por dónde queda?</p><div class="otras">'+OTRAS.map(function(x){return '<button type="button" class="opt'+(st.otra===x[0]?' on':'')+'" data-otra="'+x[0]+'" aria-pressed="'+(st.otra===x[0])+'">'+x[1]+'</button>';}).join('')+'</div>';
      if(!e)return o;
    }
    if(!e.cotizar){
      if(r.z.gratis>r.ne)h='Sumá '+pl(r.z.gratis-r.ne)+' más y el envío estimado es gratis.';
      else if(e.max>r.ne)h='Por el mismo envío podés sumar '+(e.max-r.ne===1?'1 producto más.':'hasta '+(e.max-r.ne)+' productos más.');
    }
    return o+(r.z.interior&&!e.cotizar?radios('modo',[['dom','A tu domicilio',$(envio(r.z,r,'dom').costo)],['suc','Retirás en el correo',$(envio(r.z,r,'suc').costo)]],st.modo):'')+
      '<div class="est"><div><span>Envío estimado a '+esc(r.lug?r.lug.n:r.loc)+'</span><b'+(e.costo===0?' class="free"':'')+'>'+envTxt(e)+'</b></div>'+(h?'<p class="zh">'+h+'</p>':'')+'<p>'+(e.cotizar?'Pasanos tu dirección por WhatsApp y te decimos el costo.':'El costo final te lo confirmamos por WhatsApp con tu dirección.')+'</p></div>';
  }
  function mensaje(r){
    var L=['Hola Neoil, quiero hacer este pedido:',''];
    Object.keys(st.items).forEach(function(id){var x=op(id),q=st.items[id];L.push('• '+q+' x '+nombre(x)+(x.o.p!==x.o.t?' ('+x.o.p+')':'')+': '+$(q*x.o.$));});
    L.push('',(r.k?'Subtotal: ':'Subtotal ('+pl(r.n)+'): ')+$(r.sub));
    if(r.pct)L.push('Descuento '+r.pct+' %'+(r.k?' en productos sueltos':'')+': -'+$(r.desc),(r.k?'Con descuento: ':'Productos con descuento: ')+$(r.prod));
    if(r.ret)L.push('','Lo retiro en '+st.ret);
    else{
      L.push('','Soy de: '+(r.lug?r.lug.n:r.loc));
      if(r.z&&r.z.interior&&!r.env.cotizar)L.push('Entrega: '+(st.modo==='dom'?'a domicilio':'retiro en sucursal del correo'));
      L.push('Envío estimado: '+(r.env?envTxt(r.env).toLowerCase():'a cotizar'));
    }
    L.push('*TOTAL ESTIMADO: '+$(r.total)+(!r.env||r.env.cotizar?' + envío':'')+'*');
    if(r.n>=MAYORISTA)L.push('','Llevo '+r.n+' productos, quiero consultar por precio mayorista.');
    if(st.nom.trim())L.push('','Mi nombre: '+st.nom.trim());
    if(!r.ret)L.push('','Mi dirección para confirmar el envío: ');
    return L.join('\n');
  }
  // soloVer: no guarda. Al recibir cambios de otra pestaña no hay que volver a guardar, si no se pisan sin parar.
  function render(soloVer){
    var r=calc(),act=d.activeElement,sel=null;
    if(act&&back.contains(act)){if(act.name)sel='input[name="'+act.name+'"][value="'+act.value+'"]';else if(act.dataset.inc)sel='[data-inc="'+act.dataset.inc+'"]';else if(act.dataset.otra)sel='[data-otra="'+act.dataset.otra+'"]';else if(act.dataset.dec)sel='[data-dec="'+act.dataset.dec+'"]';}
    d.querySelectorAll('.buy[data-slug]').forEach(paintBuy);
    d.querySelectorAll('.cartbtn .cnt').forEach(function(c){c.textContent=r.q;c.hidden=!r.q;});
    d.querySelectorAll('.cartbtn .lbl').forEach(function(c){c.textContent='Mi pedido'+(r.q?' · '+$(r.prod):'');});
    bar.hidden=!r.q;d.body.classList.toggle('hascart',!!r.q);
    bar.innerHTML='<span class="q">'+r.q+'</span><span class="bt">Ver mi pedido'+(r.pct?'<small>'+r.pct+' % de descuento aplicado</small>':r.n?'<small>Sumá '+(3-r.n)+' más y tenés 10 % menos</small>':'<small>Tocá para enviarlo por WhatsApp</small>')+'</span><b>'+$(r.prod)+'</b>';
    E('cform').hidden=!r.q;E('cfoot').hidden=!r.q;
    if(!r.q){E('cprom').innerHTML='';E('citems').innerHTML='<div class="empty"><p>Todavía no agregaste productos.</p><a class="action gold" href="cosmetica-automotor#productos" data-cart-close>Ver productos</a></div>';if(!soloVer)save();return;}
    E('cprom').innerHTML=promo(r);
    E('citems').innerHTML='<ul class="its">'+Object.keys(st.items).map(function(id){var x=op(id),q=st.items[id];return '<li><img src="'+(x.o.img||x.p.img)+'" alt=""><div><b>'+esc(x.p.n)+'</b><small>'+esc(x.o.t&&x.o.t!==x.o.p?x.o.t+' · '+x.o.p:x.o.p)+'</small>'+stepper(id,q)+'</div><span class="lp">'+$(q*x.o.$)+'<button type="button" data-del="'+id+'" aria-label="Quitar '+esc(nombre(x))+'">Quitar</button></span></li>';}).join('')+'</ul>';
    E('cent').innerHTML=radios('ent',[['envio','Me lo envían'],['retiro','Lo retiro yo','Gratis']],st.ent);
    E('cdir').hidden=r.ret;
    E('csug').innerHTML=r.lug?'':sugeridos(st.loc).map(function(l){return '<button type="button" data-loc="'+esc(l.n)+'">'+esc(l.n)+'</button>';}).join('');
    E('czon').innerHTML=zona(r);
    E('csum').innerHTML='<dl><div><dt>'+(r.k?'Subtotal':'Subtotal ('+pl(r.n)+')')+'</dt><dd>'+$(r.sub)+'</dd></div>'+(r.pct?'<div class="ds"><dt>Descuento '+r.pct+' %'+(r.k?' en sueltos':'')+'</dt><dd>−'+$(r.desc)+'</dd></div>':'')+'<div><dt>'+(r.ret?'Retiro en '+st.ret:'Envío estimado')+'</dt><dd>'+(r.env?envTxt(r.env):r.listo?'A cotizar':'Decinos de dónde sos')+'</dd></div></dl>';
    E('cfoot').innerHTML='<div class="tot"><span>Total estimado</span><b>'+$(r.total)+(!r.env||r.env.cotizar?' <small>+ envío</small>':'')+'</b></div>'+
      (r.listo?'<a class="send" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(mensaje(r))+'">Enviar pedido por WhatsApp</a>':'<button type="button" class="send off" data-need>Decinos de dónde sos</button>')+
      '<p>No pagás nada acá. Te respondemos por WhatsApp para confirmar el envío y la forma de pago.</p>';
    if(sel){var f=back.querySelector(sel);if(f)f.focus({preventScroll:true});}
    if(!soloVer)save();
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
    else if('need' in s){E('cloc').scrollIntoView({block:'center'});E('cloc').focus();}
    else if(s.loc){st.loc=E('cloc').value=s.loc;st.otra='';render();E('cloc').focus({preventScroll:true});}
    else if(s.otra){st.otra=s.otra;render();}
    else if(s.karoma){var kk=t.closest('.kit'),ab=kk.querySelector('[data-addkit]');kk.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('on',x===t);x.setAttribute('aria-pressed',x===t);});ab.dataset.addkit=ab.dataset.addkit.split('|')[0]+'|'+s.karoma;}
    else if(s.aroma){
      var c=t.closest('.combo');c.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('on',x===t);x.setAttribute('aria-pressed',x===t);});
      c.querySelector('.cimgs img').src=D.shampoo.ops[s.aroma].img;
    }
    else if(s.addkit){st.items[s.addkit]=Math.min((st.items[s.addkit]||0)+1,99);render();open();}
    else if('addcombo' in s){
      var cb=t.closest('.combo'),ar=cb.querySelector('.opt.on').dataset.aroma;
      cb.dataset.combo.split('|').forEach(function(x){var a=x.split(':'),id=a[0]+'|'+(a[0]==='shampoo'?ar:a[1]);st.items[id]=Math.min((st.items[id]||0)+1,999);});
      render();open();
    }
    else if(t.classList.contains('opt')){
      var b=t.closest('.buy');pick(b,s.k);
      var v=d.querySelectorAll('.variant.pick')[Array.prototype.indexOf.call(t.parentNode.children,t)];if(v&&!v.classList.contains('on'))v.click();
    }else if(t.classList.contains('pick')){
      var bb=d.querySelector('.phero .buy'),o=bb&&bb.querySelectorAll('.opt')[Array.prototype.indexOf.call(t.parentNode.children,t)];if(o&&!o.classList.contains('on'))pick(bb,o.dataset.k);
    }
  });
  back.addEventListener('change',function(e){if(e.target.name==='ent'){st.ent=e.target.value;render();}else if(e.target.name==='modo'){st.modo=e.target.value;render();}else if(e.target.name==='ret'){st.ret=e.target.value;render();}});
  back.addEventListener('input',function(e){if(e.target.id==='cloc'){st.loc=e.target.value;st.otra='';}else if(e.target.id==='cnom')st.nom=e.target.value;else return;render();});
  d.addEventListener('keydown',function(e){
    if(back.hidden)return;
    if(e.key==='Escape')close();
    if(e.key==='Tab'){var f=[].filter.call(back.querySelectorAll('button,a,input'),function(x){return x.offsetParent;}),a=f[0],z=f[f.length-1];
      if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus();}}
  });
  window.addEventListener('storage',function(e){if(e.key===KEY&&e.newValue){try{st=JSON.parse(e.newValue);render(true);}catch(x){}}});
  render(true);
})();
