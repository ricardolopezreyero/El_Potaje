// RLR · El Potaje · el menú en un solo lugar — Ricardo López Reyero
// Lo usan la app (/pedir/) y el tablero de las dueñas (/tablero/). Cambiar aquí un precio o un producto lo cambia en los dos.
// Al cambiarlo, subir VERSION en /pedir/sw.js.
// Los precios que las dueñas cambian en el tablero (Precios) y lo agotado del día llegan en self.AJUSTES_POTAJE:
// el Worker lo antepone a este archivo al servirlo (src/index.js). Aquí quedan los precios base.
const HORARIO={abre:13*60,cierra:21*60,dias:[1,2,3,4,5,6],cerrado:['12-25','01-01']};   // cerrado: mes-día, festivos sin servicio   // 1:00 a 9:00 pm, lunes a sábado (plan Dúo)
const ENCH=[
  {id:'rojas',nombre:'Rojas de queso',c:'Rojas',color:'#C0392B'},
  {id:'verdes',nombre:'Verdes de pollo',c:'Verdes',color:'#2E8B57'},
  {id:'ento',nombre:'Entomatadas de queso',c:'Entomatadas',color:'#E67E22'},
  // en vez de pollo, carne de res: falda deshebrada con la misma salsa verde; cuesta más (ver RES)
  {id:'res',nombre:'Verdes de res',c:'Verdes de res',color:'#1E5B3A',base:'verdes',salsa:'verdes',carne:1}];
// lo que se le suma a cada formato cuando las verdes van con res (por charola en los de dos charolas)
// falda ≈ $220/kg con 55 % de rendimiento contra pechuga ≈ $130/kg con 70 %: +$5.36 de costo por pieza; se cobra ≈ $7.50–8.33 por pieza
const RES={plato:25,seis:45,p8:60,p16:60,casa:60,m2:50,m4:45};
const baseDe=s=>(ENCH.find(e=>e.id===s)||{}).base||s;
const salsaDe=s=>(ENCH.find(e=>e.id===s)||{}).salsa||s;
// Mesas (auditoría 2): mismo precio en ventanilla y app; sin descuento real, con menos bolsas
// «Para la casa» (volumen, va primero) y Mesas («para comer ya»): todos son paquetes sin personalizar
const PACK={
  p8:{nombre:'Paquete de 8',pl:'Paquetes de 8',insignia:'8',desc:'8 enchiladas de un sabor en una charola, con crema, queso y cebolla',precio:209,piezas:8,charolas:1,sec:'lCasa'},
  p16:{nombre:'Paquete de 16',pl:'Paquetes de 16',insignia:'16',desc:'2 charolas de 8: del mismo sabor o de dos',precio:399,piezas:16,charolas:2,charola:'CHAROLA DE 8',sec:'lCasa'},
  casa:{nombre:'Para la casa',pl:'Para la casa',insignia:'🏠',desc:'16 enchiladas (2 charolas de 8) + 1 litro de arroz + 1 litro de frijoles',precio:529,piezas:16,charolas:2,charola:'CHAROLA DE 8',sec:'lCasa',etiqueta:'Comida para 5 · $18 menos que por separado'},
  m2:{nombre:'Comida para 2',pl:'Comidas para 2',insignia:'2',charolas:1,sec:'lMesa',desc:'2 Platos del mismo sabor (3 enchiladas + arroz + frijoles) y 2 aguas: jamaica y limón',precio:285,personas:2},
  m4:{nombre:'Comida para 4',pl:'Comidas para 4',insignia:'4',charolas:2,charola:'ORDEN DE 6',sec:'lMesa',desc:'2 órdenes de 6, arroz y frijoles de 450 ml y 4 aguas',precio:525,personas:4}};
const MESA=PACK;
const LITRO=[
  {id:'l_frijoles',nombre:'Frijoles refritos',corto:'Frijoles 1 L',pl:'Litros de frijoles',precio:79},
  {id:'l_arroz',nombre:'Arroz rojo',corto:'Arroz 1 L',pl:'Litros de arroz',precio:69},
  {id:'l_salsa_rojas',nombre:'Salsa roja',corto:'Salsa roja 1 L',pl:'Litros de salsa roja',precio:79},
  {id:'l_salsa_verdes',nombre:'Salsa verde',corto:'Salsa verde 1 L',pl:'Litros de salsa verde',precio:79},
  {id:'l_salsa_ento',nombre:'Salsa de jitomate',corto:'Salsa de jitomate 1 L',pl:'Litros de salsa de jitomate',precio:79}];
const FORM={plato:{nombre:'Plato',desc:'3 enchiladas + arroz + frijoles',precio:119},seis:{nombre:'Orden de 6',desc:'6 del mismo sabor, sin guarnición',precio:169}};
const EXTRA=[
  {id:'jamaica',nombre:'Agua de jamaica',pl:'Aguas de jamaica',desc:'500 ml',precio:32,agua:1},
  {id:'limon',nombre:'Agua de limón',pl:'Aguas de limón',desc:'500 ml',precio:32,agua:1},
  {id:'torta',nombre:'Torta de elote',pl:'Tortas de elote',desc:'Rebanada',precio:35,torta:1},
  {id:'arroz',nombre:'Arroz rojo',pl:'Arroces rojos',desc:'450 ml',precio:39},
  {id:'frijoles',nombre:'Frijoles refritos',pl:'Frijoles refritos',desc:'450 ml',precio:45}];
// Complementos: salen de lo que el CEDIS ya hace; se agregan con un toque
const COMP=[
  {id:'salsa_rojas',nombre:'Salsa roja extra',corto:'Salsa roja',pl:'Salsas rojas extra',desc:'60 ml',precio:12,para:'rojas'},
  {id:'salsa_verdes',nombre:'Salsa verde extra',corto:'Salsa verde',pl:'Salsas verdes extra',desc:'60 ml',precio:12,para:'verdes'},
  {id:'salsa_ento',nombre:'Salsa de jitomate extra',corto:'Salsa de jitomate',pl:'Salsas de jitomate extra',desc:'60 ml',precio:12,para:'ento'},
  {id:'crema',nombre:'Crema extra',corto:'Crema',pl:'Cremas extra',desc:'60 ml',precio:12},
  {id:'queso',nombre:'Queso fresco extra',corto:'Queso',pl:'Quesos extra',desc:'40 g',precio:18}];
// lat/lng aproximadas: poner las reales de cada sucursal
const SUC=[
  {id:'jardin',nombre:'Torreón Jardín',desc:'Recoges en mostrador o en tu carro',lat:25.5551,lng:-103.3996},
  {id:'constitucion',nombre:'Constitución',desc:'Recoges en mostrador o en tu carro',lat:25.5397,lng:-103.4562},
  {id:'norte',nombre:'Drive-thru Zona Norte',desc:'Próximamente',off:1}];
const COMBO={naranja:{nombre:'Combo Naranja',precio:145},morado:{nombre:'Combo Morado',precio:169}};

// ── precios del tablero, agotados del día y descuentos grupales ──
// aplicar(ajustes) pone los precios vivos y vuelve a armar el catálogo: la app lo corre al cargar y el Worker
// (src/menu.js) antes de cotizar un pedido del bot o de un agente de IA, para que el total salga igual en todos lados.
const PRECIO_BASE={};            // el precio de este archivo, para que el tablero muestre qué cambió
const AJ=(typeof self!=='undefined'&&self.AJUSTES_POTAJE)||{};
const precioDe=id=>(EXTRA.find(x=>x.id===id)||LITRO.find(x=>x.id===id)||{}).precio||0;
// agotado: solo cuenta el día que se marcó (fecha de Torreón)
const hoyTorreon=()=>new Date(Date.now()-6*36e5).toISOString().slice(0,10);
const AGOTADO=new Set();
// ¿este producto lleva algo que hoy se acabó? (sabores de enchilada o el producto mismo)
function agotadoEn(id){const b=String(id).split('@')[0],c=CAT[b];return AGOTADO.has(b)||!!(c&&c.sabores&&c.sabores.some(s=>AGOTADO.has(s)));}
// Descuentos grupales: se cuentan las ENCHILADAS de todo el pedido (paquetes, platos y órdenes). Desde 80 baja el precio
// solo; entre más enchiladas, más descuento. Máximo 500 por pedido y con 3 días de anticipación. Se cambian en el tablero → Precios.
const GRUPAL_BASE={max:500,dias:3,niveles:[
  {desde:80,pc:5,nombre:'Descuento grupal',icono:'👥',color:'#2B2E83'},
  {desde:160,pc:8,nombre:'Descuento grupal grande',icono:'🎉',color:'#E67E22'},
  {desde:300,pc:12,nombre:'Descuento grupal preferencial',icono:'⭐',color:'#7D3C98'}]};
let GRUPAL=GRUPAL_BASE;
function grupalDe(g){g=g&&typeof g==='object'?g:{};const nb=GRUPAL_BASE.niveles,ng=Array.isArray(g.niveles)?g.niveles:[];
  const niveles=nb.map((b,i)=>{const x=ng[i]||{};return {...b,desde:Math.max(1,Math.round(+x.desde||b.desde)),pc:Math.min(50,Math.max(0,+x.pc>=0&&x.pc!==''&&x.pc!=null?+x.pc:b.pc))};}).sort((a,b)=>a.desde-b.desde);
  return {max:Math.max(niveles[niveles.length-1].desde,Math.round(+g.max||GRUPAL_BASE.max)),dias:Math.min(15,Math.max(0,Math.round(g.dias!=null&&g.dias!==''?+g.dias:GRUPAL_BASE.dias))),niveles};}
// precios_suc: cada sucursal puede cambiar precios encima de los generales; los descuentos grupales son iguales en todas
let SUC_PRECIOS='';
function aplicar(aj,suc){aj=aj||{};SUC_PRECIOS=suc||'';const P=Object.assign({},aj.precios||{},(aj.precios_suc||{})[SUC_PRECIOS]||{}),usa=(k,o,c)=>{if(!(k in PRECIO_BASE))PRECIO_BASE[k]=o[c];o[c]=+P[k]>0?+P[k]:PRECIO_BASE[k];};
  for(const f in FORM)usa('form.'+f,FORM[f],'precio');for(const k in PACK)usa('pack.'+k,PACK[k],'precio');
  LITRO.forEach(x=>usa('litro.'+x.id,x,'precio'));EXTRA.forEach(x=>usa('extra.'+x.id,x,'precio'));COMP.forEach(x=>usa('comp.'+x.id,x,'precio'));
  for(const k in RES)usa('res.'+k,RES,k);for(const k in COMBO)usa('combo.'+k,COMBO[k],'precio');
  PACK.casa.etiqueta='Comida para 5 · $'+(PACK.p16.precio+precioDe('l_arroz')+precioDe('l_frijoles')-PACK.casa.precio)+' menos que por separado';
  AGOTADO.clear();if(aj.agotado&&aj.agotado.fecha===hoyTorreon())(aj.agotado.ids||[]).forEach(x=>AGOTADO.add(x));
  GRUPAL=grupalDe(aj.grupal);armarCAT();}

// catálogo plano
const CAT={};
// «u» = lo que lleva una unidad: enc_<sabor> piezas; arroz, frijoles, salsa_<s>, crema, jamaica y limón en ml; queso en g;
// torta en piezas; empaque en piezas (bolsa y sello van aparte, una por pedido). Plato: 100 g de arroz ≈ 125 ml y 100 g de frijoles ≈ 95 ml.
const suma=(...us)=>{const r={};us.forEach(u=>{for(const k in u)r[k]=(r[k]||0)+u[k];});return r;};
const PZ={p8:8,p16:8,casa:8,m2:6,m4:6};   // piezas por charola
const UPACK={casa:{arroz:1000,frijoles:1000,cont_1l:2},m2:{arroz:250,frijoles:190,jamaica:500,limon:500,cont_plato:2,vaso:2},m4:{arroz:450,frijoles:450,jamaica:1000,limon:1000,cont_450:2,vaso:4}};
function armarCAT(){for(const k in CAT)delete CAT[k];
ENCH.forEach((e,i)=>{for(const f in FORM){const n=f==='plato'?3:6;CAT[e.id+'_'+f]={nombre:FORM[f].nombre+' · '+e.nombre,corto:(f==='plato'?'Plato ':'Orden de 6 ')+e.nombre,pl:(f==='plato'?'Platos ':'Órdenes de 6 ')+e.nombre,precio:FORM[f].precio+(e.carne?RES[f]:0),plato:f==='plato'?1:0,color:e.color,n:i+1,sabores:[e.id],
  u:f==='plato'?{['enc_'+e.id]:3,arroz:125,frijoles:95,cont_plato:1}:{['enc_'+e.id]:6,charola:1}};}});
for(const k in PACK){const m=PACK[k],alta=(id,t,ch)=>CAT[id]={nombre:m.nombre+' · '+t,corto:m.nombre+' · '+t,pl:m.pl+' · '+t,precio:m.precio+ch.filter(s=>s==='res').length*RES[k],mesa:1,vol:m.sec==='lCasa'?1:0,sabores:[...new Set(ch)],
    u:suma(...ch.map(s=>({['enc_'+s]:PZ[k]})),k==='m2'?{}:{charola:ch.length},UPACK[k]||{})};
  if(m.charolas===1)ENCH.forEach(e=>alta(k+'_'+e.id,e.nombre,[e.id]));
  else ENCH.forEach((a,i)=>ENCH.slice(i).forEach(b=>alta(k+'_'+a.id+'_'+b.id,a.id===b.id?a.nombre:a.id==='verdes'&&b.id==='res'?'Verdes de pollo y de res':a.c+' y '+b.c,[a.id,b.id])));}
LITRO.forEach(x=>CAT[x.id]={nombre:x.nombre+' · 1 litro',corto:x.corto,pl:x.pl,precio:x.precio,litro:1,u:{[x.id.slice(2)]:1000,cont_1l:1}});
EXTRA.forEach(x=>CAT[x.id]={nombre:x.nombre,corto:x.nombre,pl:x.pl||x.nombre,precio:x.precio,agua:x.agua||0,torta:x.torta||0,u:x.agua?{[x.id]:500,vaso:1}:x.torta?{torta:1,cont_torta:1}:{[x.id]:450,cont_450:1}});
COMP.forEach(x=>CAT[x.id]={nombre:x.nombre,corto:x.corto,pl:x.pl,precio:x.precio,comp:1,u:x.id==='queso'?{queso:40,cont_60:1}:{[x.id]:60,cont_60:1}});
// sin cebolla: va colgado de una línea de enchiladas («sin_cebolla@p8_rojas»: 2 = dos de esos paquetes sin cebolla). No cuesta.
CAT.sin_cebolla={nombre:'Sin cebolla',corto:'Sin cebolla',pl:'Sin cebolla',precio:0,comp:1,mod:1,u:{}};}
aplicar(AJ);
// complemento de una línea: «crema@p8_rojas» es la crema del Paquete de 8 de rojas; se da de alta al usarse
const padreDe=id=>id.includes('@')?id.split('@')[1]:null;
function reg(id){if(CAT[id]||!id.includes('@'))return CAT[id];const [c,pa]=id.split('@');if(!CAT[c]||!CAT[pa])return null;return CAT[id]={...CAT[c],de:pa};}

// ── el total con combos: igual en la app y en la ventanilla del drive-thru ──
function cuentaDe(c){
  let sub=0,platos=0,aguas=0,tortas=0,piezas=0;
  for(const id in c){const p=CAT[id];if(!p)continue;sub+=p.precio*c[id];piezas+=c[id];if(p.plato)platos+=c[id];if(p.agua)aguas+=c[id];if(p.torta)tortas+=c[id];}
  const mor=Math.min(platos,aguas,tortas), nar=Math.min(platos-mor,aguas-mor);
  const pf={};for(const id in c){const p=CAT[id];if(p&&p.plato)pf[p.sabores[0]]=(pf[p.sabores[0]]||0)+c[id];}
  const v=Object.values(pf), nones=v.reduce((a,x)=>a+x%2,0), pares=v.reduce((a,x)=>a+Math.floor(x/2),0);
  const m2=Math.max(0,Math.min(Math.floor(nar/2),pares-Math.ceil(Math.max(0,mor-nones)/2)));
  const ag=precioDe('jamaica'),to=precioDe('torta'),ahM=mor*(FORM.plato.precio+ag+to-COMBO.morado.precio), ahN=(nar-2*m2)*(FORM.plato.precio+ag-COMBO.naranja.precio), ahD=m2*(2*(FORM.plato.precio+ag)-MESA.m2.precio);
  const t0=sub-ahM-ahN-ahD,enc=enchiladasDe(c),g=grupalPara(enc),dg=g.nivel?Math.round(t0*g.nivel.pc/100):0;
  return {sub,total:t0-dg,mor,nar:nar-2*m2,m2,ahM,ahN,ahD,platos,aguas,tortas,piezas,enc,grupal:g.nivel,dg,sig:g.sig,falta:g.falta,excede:enc>GRUPAL.max};
}
// cuántas enchiladas lleva el pedido (lo que cuenta para el descuento grupal)
function enchiladasDe(c){let n=0;for(const id in c){if(id.includes('@'))continue;const p=CAT[id];if(!p||!p.u)continue;for(const k in p.u)if(k.slice(0,4)==='enc_')n+=p.u[k]*c[id];}return n;}
function grupalPara(enc){const N=GRUPAL.niveles;let nivel=null,sig=N[0];for(const x of N){if(enc>=x.desde){nivel=x;sig=null;}else{sig=x;break;}}
  if(nivel)sig=N[N.indexOf(nivel)+1]||null;return {nivel,sig,falta:sig?sig.desde-enc:0};}
// todo lo del menú para el Worker (src/menu.js); en el teléfono no estorba
if(typeof self!=='undefined')self.MENU_POTAJE={HORARIO,ENCH,RES,PACK,LITRO,FORM,EXTRA,COMP,SUC,COMBO,CAT,PRECIO_BASE,AGOTADO,aplicar,sucPrecios:()=>SUC_PRECIOS,cuentaDe,reg,padreDe,agotadoEn,enchiladasDe,grupal:()=>GRUPAL,baseDe,salsaDe};
