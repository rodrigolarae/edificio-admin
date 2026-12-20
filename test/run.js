// Uso:  cd tests && npm install && npm test          (prueba el sitio de la carpeta superior)
//       SITIO=/ruta/al/sitio node run.js              (prueba otra copia)
const path=require('path'),fs=require('fs');const {crearApp}=require('./harness');
const RAIZ=path.resolve(process.env.SITIO||path.join(__dirname,'..'));
let total=0,fallos=0,grupo='';
const ok=(c,m)=>{total++;if(!c)fallos++;console.log((c?'  ✓ ':'  ✗ ')+m);};
const titulo=(t)=>{grupo=t;console.log('\n'+t);};
const VACIO={unidades:[],residentes:[],pagos:[],gastos:[],multas:[],planesPago:[],trabajadores:[],alertas:[],documentos:[],votaciones:[],votos:[],estacionamientos:[],bodegas:[],reservas:[],mantenimientos:[],auditLogs:[],paquetes:[],estacionamientosVisita:[],edificios:[]};
const abrirAsistente=async(h)=>{h.ev("setState({screen:'superadmin',isSuperAdmin:true,view:'sa_dashboard',comunidades:[],currentUser:{id:'sa',rol:'superadmin'},modal:{type:'nueva_comunidad_simple'},wizardSimple:{step:1,unidades:[]}})");await h.tick();};
const modoAdmin=async(h,datos=VACIO)=>{h.ev(`setState({screen:'app',currentUser:{id:'u',rol:'admin',comunidad_id:'C1'},selectedComunidad:{id:'C1',nombre:'Pinos',monto_mantencion:50000},comunidadData:${JSON.stringify(datos)},view:'units'})`);await h.tick();};
const marcarMulti=async(h)=>{h.w.document.querySelector('input[type=checkbox]').dispatchEvent(new h.w.Event('change',{bubbles:true}));await h.tick();};

async function arranque(){
  titulo('1) ARRANQUE');
  const h=await crearApp(RAIZ);
  ok(h.log.errores.length===0,'la app carga sin errores de JavaScript'+(h.log.errores.length?' → '+h.log.errores[0]:''));
  ok(h.ev('state.screen')==='login'&&h.$('root').innerHTML.length>5000,'dibuja la portada / ingreso');
  ok(h.ev('Object.keys(CHILE_REGIONES).length')===16&&h.ev('Object.values(CHILE_REGIONES).flat().length')===346,'16 regiones y 346 comunas');
  h.cerrar();
}
async function asistente(){
  titulo('2) ASISTENTE "NUEVA COMUNIDAD" CON DOS TORRES');
  let h=await crearApp(RAIZ);await abrirAsistente(h);
  ok(h.$('nc_region').options.length===17,'región en desplegable (16 + "Selecciona")');
  h.set('nc_region','Región del Biobío');ok(h.$('nc_ciudad').options.length===34,'Biobío: 33 comunas');h.set('nc_ciudad','Concepción');
  h.set('nc_nombre','Ciudad Los Pinos');h.set('nc_codigo','pinos');h.set('nc_mant','50000');h.w.ncWizardSiguiente(1);await h.tick();
  h.set('nc_admin_nombre','Ana Admin');h.set('nc_admin_email','ana@pinos.cl');h.w.ncWizardSiguiente(2);await h.tick();
  h.w.ncWizardVolver(2);await h.tick();ok(h.$('nc_admin_nombre').value==='Ana Admin','"← Volver" conserva lo escrito');h.w.ncWizardSiguiente(2);await h.tick();
  await marcarMulti(h);const [A,B]=h.ev('state.wizardSimple.edificios');
  for(const [e,d] of [[A,'Av. Uno 100'],[B,'Av. Dos 200']]){h.set('ned_dir_'+e.uid,d);h.set('ned_pisos_'+e.uid,'2');h.set('ned_porpiso_'+e.uid,'2');}
  h.w.ncGenerarEdificio(0);await h.tick();h.w.ncGenerarEdificio(1);await h.tick();
  const us=h.ev('state.wizardSimple.unidades');ok(us.length===8&&us.filter(u=>u.numero==='101').length===2,'8 deptos; el 101 existe en las dos torres');
  const iA=us.findIndex(u=>u.numero==='101'&&u.eu===A.uid),iB=us.findIndex(u=>u.numero==='101'&&u.eu===B.uid);
  h.set('ncu_nombre_'+iA,'Vecina A');h.set('ncu_email_'+iA,'a101@pinos.cl');h.set('ncu_nombre_'+iB,'Vecino B');h.set('ncu_email_'+iB,'b101@pinos.cl');
  h.ev('setState({})');await h.tick();ok(h.$('ncu_nombre_'+iA).value==='Vecina A'&&h.$('ncu_nombre_'+iB).value==='Vecino B','lo escrito sobrevive a un redibujado de pantalla');
  await h.w.doCrearComunidadCompleta();await h.tick(100);
  const ins=(t)=>h.log.inserts.filter(i=>i.tabla===t);
  const com=ins('comunidades')[0].payload;ok(com.ciudad==='Concepción'&&com.region==='Región del Biobío','comunidad con región y comuna oficiales');
  ok(ins('edificios')[0].payload.length===2,'2 edificios con su dirección');
  const un=ins('unidades').map(i=>i.payload);ok(un.length===8&&ins('unidades').every(i=>!i.error)&&un.every(u=>u.monthly_fee===50000&&u.edificio_id),'8 deptos creados, cada uno en su edificio y con la mantención de la comunidad');
  const inv=h.log.fetches.filter(f=>f.url.includes('crear-usuario')).map(f=>f.body);
  ok(inv.length===3&&inv.some(b=>b.email==='a101@pinos.cl')&&inv.some(b=>b.email==='b101@pinos.cl'),'se invita al admin y a los 2 residentes (los dos "101" no se confunden)');
  ok(h.log.errores.length===0,'sin errores de JavaScript');h.cerrar();
  // un solo edificio
  h=await crearApp(RAIZ);await abrirAsistente(h);h.set('nc_nombre','Edificio Solo');h.set('nc_codigo','solo');h.w.ncWizardSiguiente(1);await h.tick();
  h.set('nc_admin_nombre','Ana');h.set('nc_admin_email','ana@solo.cl');h.w.ncWizardSiguiente(2);await h.tick();
  h.set('nc_pisos','2');h.set('nc_deptos_piso','2');h.w.generarUnidadesWizardSimple();await h.tick();h.set('ncu_nombre_0','Pedro');h.set('ncu_email_0','pedro@solo.cl');
  await h.w.doCrearComunidadCompleta();await h.tick(100);
  ok(h.log.inserts.filter(i=>i.tabla==='unidades').every(i=>i.payload.edificio_id===null)&&h.log.inserts.filter(i=>i.tabla==='edificios').length===0,'un solo edificio: sin edificios, deptos sin edificio (modo clásico)');
  ok(h.log.fetches.filter(f=>f.url.includes('crear-usuario')).length===2,'un solo edificio: invita al admin y al residente');h.cerrar();
  // validaciones
  h=await crearApp(RAIZ);await abrirAsistente(h);h.set('nc_nombre','X');h.set('nc_codigo','x');h.w.ncWizardSiguiente(1);await h.tick();h.set('nc_admin_nombre','A');h.set('nc_admin_email','a@a.cl');h.w.ncWizardSiguiente(2);await h.tick();
  await marcarMulti(h);const n0=h.log.inserts.length;h.set('ned_nombre_'+h.ev('state.wizardSimple.edificios')[0].uid,'');await h.w.doCrearComunidadCompleta();await h.tick();
  ok(h.log.inserts.length===n0,'con un edificio sin nombre NO crea nada');h.cerrar();
}
async function edificios(){
  titulo('3) EDIFICIOS Y DEPTOS DE UNA COMUNIDAD YA CREADA');
  const h=await crearApp(RAIZ);await modoAdmin(h);
  ok(!h.$('uEdificio'),'sin edificios, el formulario de depto no pide edificio');
  h.ev("setState({modal:{type:'edificio'}})");await h.tick();h.set('edNombre','Torre A');h.set('edDireccion','Av. Uno 100');await h.w.doGuardarEdificio('');await h.tick();
  h.ev("setState({modal:{type:'edificio'}})");await h.tick();h.set('edNombre','Torre B');await h.w.doGuardarEdificio('');await h.tick();
  ok(h.ev('state.comunidadData.edificios').map(e=>e.nombre).join()==='Torre A,Torre B','agrega Torre A y Torre B');
  const idA=h.ev("state.comunidadData.edificios.find(e=>e.nombre==='Torre A').id"),idB=h.ev("state.comunidadData.edificios.find(e=>e.nombre==='Torre B').id");
  h.w.editarEdificio(idA);await h.tick();h.set('edDireccion','Av. Uno 150');await h.w.doGuardarEdificio(idA);await h.tick();ok(h.$('root').innerHTML.includes('Av. Uno 150'),'edita la dirección de un edificio');
  h.ev("setState({modal:{type:'edificio',edificio:{id:'no-existe',nombre:'X'}}})");await h.tick();h.set('edNombre','Y');let rompio=false;try{await h.w.doGuardarEdificio('no-existe');}catch(e){rompio=true;}await h.tick();
  ok(!rompio&&/no se pudo guardar el edificio/i.test(h.ev('state.alert&&state.alert.msg')||''),'si la base no devuelve la fila, avisa en vez de romper');h.ev('setState({modal:null})');await h.tick();
  for(const ed of [idA,idB]){h.set('uNumber','501');h.set('uFloor','5');h.set('uEdificio',ed);h.$('btnSaveUnit').click();await h.tick(60);}
  const us=h.log.inserts.filter(i=>i.tabla==='unidades').map(i=>i.payload);ok(us.length===2&&us[0].edificio_id===idA&&us[1].edificio_id===idB&&us.every(u=>u.monthly_fee===50000),'el 501 se crea en las dos torres y hereda la mantención');
  h.set('uNumber','501');h.set('uFloor','5');h.set('uEdificio',idA);h.$('btnSaveUnit').click();await h.tick(60);
  ok(/ya existe un depto con ese número en este edificio/i.test(h.ev('state.alert&&state.alert.msg')||''),'repetir el 501 en la misma torre: mensaje claro');
  ok(/Torre A · Depto 501/.test(h.$('root').innerHTML)&&/Torre B · Depto 501/.test(h.$('root').innerHTML),'la lista muestra "Torre A · Depto 501" y "Torre B · Depto 501"');
  await h.w.deleteEdificio(idA);await h.tick();ok(h.ev('state.comunidadData.edificios').some(e=>e.id===idA),'no deja borrar un edificio que tiene deptos');
  h.ev("setState({comunidades:[{id:'C1',nombre:'Pinos',region:'RM',ciudad:'santiago',direccion:'x',plan:'basico',monto_mantencion:1,monto_implementacion:0}]})");h.w.editComunidad('C1');await h.tick();
  ok(h.$('ec_region').tagName==='SELECT'&&h.$('ec_region').value==='RM'&&h.$('ec_ciudad').value==='santiago','editar comunidad: desplegables, y un valor antiguo ("RM") no se pierde');
  ok(h.log.errores.length===0,'sin errores de JavaScript');h.cerrar();
}
async function csv(){
  titulo('4) EXCEL / CSV');
  let h=await crearApp(RAIZ);const hdr=['edificio','depto','piso','residente_nombre','residente_email'];
  const filas=[{edificio:'Torre A',depto:'101',piso:'1',residente_nombre:'Ana',residente_email:'ana@x.cl'},{edificio:'Torre B',depto:'101',piso:'1',residente_nombre:'Beto',residente_email:'beto@x.cl'},{edificio:'Torre A',depto:'101',piso:'1',residente_nombre:'Rep',residente_email:'r@x.cl'}];
  let r=h.w.validarFilasCSV(filas,hdr);ok(r.valid.length===2&&r.errors.some(e=>/repetido en Torre A/.test(e)),'acepta el 101 de cada torre y avisa del repetido');
  ok(h.w.parseCSVText('edificio;depto\r\nTorre A;101\r\nTorre B;101\r\n').rows.length===2,'lee CSV con ";" (Excel en español)');
  ok(['CSV_COLS_COMPLETO','CSV_COLS_UNIDADES','CSV_COLS_RESIDENTES'].every(n=>h.ev(`${n}[0]`)==='edificio'),'las 3 plantillas traen la columna edificio');
  await abrirAsistente(h);h.set('nc_nombre','X');h.set('nc_codigo','x');h.w.ncWizardSiguiente(1);await h.tick();h.set('nc_admin_nombre','A');h.set('nc_admin_email','a@a.cl');h.w.ncWizardSiguiente(2);await h.tick();
  h.ev('state._csvPreview='+JSON.stringify(h.w.validarFilasCSV(filas.slice(0,2),hdr).valid));h.w.aplicarCSVANuevaComunidad();await h.tick();
  ok(h.ev('state.wizardSimple.edificios').map(e=>e.nombre).join()==='Torre A,Torre B'&&h.w.document.querySelectorAll('[id^=ncu_nombre_]')[1].value==='Beto','al cargar el archivo detecta 2 edificios y cada residente queda en su torre');h.cerrar();
  h=await crearApp(RAIZ);h.tablas.edificios.push({id:'E1',comunidad_id:'C1',nombre:'Torre A'});h.tablas.unidades.push({id:'U0',comunidad_id:'C1',edificio_id:'E1',numero:'101'});
  await modoAdmin(h);h.ev('state._csvPreview='+JSON.stringify(h.w.validarFilasCSV([{edificio:'Torre A',depto:'101',piso:'1',gc_mensual:'100000'},{edificio:'Torre B',depto:'101',piso:'1',gc_mensual:'90000',residente_nombre:'Beto',residente_email:'beto@x.cl'}],['edificio','depto','piso','gc_mensual','residente_nombre','residente_email']).valid));
  await h.w.aplicarCSVExistente('C1');await h.tick(100);
  const ed=h.log.inserts.filter(i=>i.tabla==='edificios'),un=h.log.inserts.filter(i=>i.tabla==='unidades');
  ok(ed.length===1&&ed[0].payload.nombre==='Torre B','importar a comunidad existente: crea solo el edificio que faltaba');
  ok(un.length===1&&un[0].payload.edificio_id!=='E1'&&h.log.updates.some(u=>u.tabla==='unidades'&&u.filters.some(f=>f[1]==='U0')),'el 101 de Torre B es nuevo y el 101 de Torre A se actualiza (no se duplica)');h.cerrar();
}
async function vistas(){
  titulo('5) PANTALLAS CON DOS TORRES');
  const h=await crearApp(RAIZ);
  const U=[{id:'U1',comunidad_id:'C1',edificio_id:'E1',numero:'101',piso:1,sqm:50,monthly_fee:80000},{id:'U2',comunidad_id:'C1',edificio_id:'E2',numero:'101',piso:1,sqm:60,monthly_fee:90000}];
  const R=[{id:'R1',comunidad_id:'C1',unidad_id:'U1',nombre:'Ana',rol:'residente',email:'a@x.cl',activo:true},{id:'R2',comunidad_id:'C1',unidad_id:'U2',nombre:'Beto',rol:'residente',email:'b@x.cl',activo:true}];
  await modoAdmin(h,{...VACIO,unidades:U,residentes:R,edificios:[{id:'E1',nombre:'Torre A',direccion:'Av. Uno 100'},{id:'E2',nombre:'Torre B',direccion:'Av. Dos 200'}]});
  const vistas=['dashboard','units','residents','payments','emision_gc','expenses','fines','workers','mantenimientos','bank','reports','planes_pago','conciliacion','auditoria','votaciones','reservas','settings','documents','community','balance','calendario_comunidad'];
  const roto=[],conEtiqueta=[];
  for(const v of vistas){try{h.ev(`setState({view:'${v}',modal:null})`);}catch(e){roto.push(v+': '+e.message);continue;}const t=h.$('root').innerHTML;if(t.includes('Torre A · Depto 101')&&t.includes('Torre B · Depto 101'))conEtiqueta.push(v);}
  ok(roto.length===0,`las ${vistas.length} pantallas se dibujan sin fallar`+(roto.length?' → '+roto.join(' | '):''));
  ok(['units','residents','emision_gc'].every(v=>conEtiqueta.includes(v)),'Unidades, Residentes y Emitir GC distinguen "Torre A · Depto 101" de "Torre B · Depto 101"');
  h.ev("setState({view:'units',modal:null})");ok(h.$('root').innerHTML.includes('Av. Uno 100')&&h.$('root').innerHTML.includes('Av. Dos 200'),'Unidades muestra la dirección de cada edificio');
  ok(h.log.errores.length===0,'sin errores de JavaScript');h.cerrar();
}
async function sw(){
  titulo('6) SERVICE WORKER (actualizaciones y caché)');
  const f=path.join(RAIZ,'sw.js');if(!fs.existsSync(f)||!/vecinoo-v4/.test(fs.readFileSync(f,'utf8'))){console.log('  (se omite: este sitio trae un sw.js anterior a la versión 4)');return;}
  const entorno=()=>{const alm={},hand={};let red={online:true,resp:{}};
    const resp=(body,o={})=>({status:200,type:'basic',redirected:false,body,clone(){return resp(body,o)},...o});
    const cache=(n)=>(alm[n]=alm[n]||{});
    const caches={keys:async()=>Object.keys(alm),delete:async(n)=>{delete alm[n];return true},open:async(n)=>({put:async(rq,r)=>{cache(n)[rq.url]=r}}),
      match:async(rq)=>{const u=typeof rq==='string'?new URL(rq,'https://vecinoo.cl').href:rq.url;for(const n in alm){if(alm[n][u])return alm[n][u]}}};
    const self={location:{origin:'https://vecinoo.cl'},skipWaiting(){self.omitido=true},clients:{claim:async()=>{self.reclamado=true}},addEventListener:(t,fn)=>{hand[t]=fn}};
    const fetch=async(rq)=>{if(!red.online)throw new Error('sin internet');return red.resp[rq.url]||resp('nuevo:'+rq.url)};
    const Resp={error:()=>({error:true})};
    new Function('self','caches','fetch','URL','Response',fs.readFileSync(f,'utf8'))(self,caches,fetch,URL,Resp);
    const pedir=async(url,{method='GET',mode='cors'}={})=>{let rp=null;const esp=[];hand.fetch({request:{url,method,mode},respondWith(p){rp=Promise.resolve(p)},waitUntil(p){esp.push(p)}});await Promise.all(esp);return rp?await rp:'NO_INTERCEPTADO'};
    return{alm,hand,red,resp,cache,self,pedir};};
  const pausa=()=>new Promise(r=>setTimeout(r,10));let e=entorno();
  e.cache('vecinoo-v4')['https://vecinoo.cl/']=e.resp('VIEJA');e.red.resp['https://vecinoo.cl/']=e.resp('NUEVA');
  ok((await e.pedir('https://vecinoo.cl/',{mode:'navigate'})).body==='NUEVA','con internet, la página es siempre la más nueva');
  e=entorno();e.cache('vecinoo-v4')['https://vecinoo.cl/js/05-app-estructura.js']=e.resp('JS VIEJO');e.red.resp['https://vecinoo.cl/js/05-app-estructura.js']=e.resp('JS NUEVO');
  ok((await e.pedir('https://vecinoo.cl/js/05-app-estructura.js')).body==='JS NUEVO','el código de la app (js/) también es siempre el más nuevo (no se mezclan versiones)');
  e.red.online=false;ok((await e.pedir('https://vecinoo.cl/js/05-app-estructura.js')).body==='JS NUEVO','sin internet, usa la última copia guardada');
  e=entorno();ok((await e.pedir('https://vecinoo.cl/js/otro.js',{})).body.startsWith('nuevo'),'archivo no guardado + internet: lo pide');e.red.online=false;ok((await e.pedir('https://vecinoo.cl/js/jamas-guardado.js')).error===true,'archivo no guardado + sin internet: falla limpio (no entrega la portada en su lugar)');
  e=entorno();e.cache('vecinoo-v4')['https://vecinoo.cl/vendor/supabase-2.117.1.js']=e.resp('LIB GUARDADA');
  ok((await e.pedir('https://vecinoo.cl/vendor/supabase-2.117.1.js')).body==='LIB GUARDADA','las librerías (vendor/) salen del caché (rápido)');
  e=entorno();ok(await e.pedir('https://vecinoo.cl/api/flow-resultado?token=1')==='NO_INTERCEPTADO'&&await e.pedir('https://vecinoo.cl/api/x',{method:'POST'})==='NO_INTERCEPTADO'&&await e.pedir('https://ymeydrtkhqhdwjwgfpfx.supabase.co/rest/v1/pagos')==='NO_INTERCEPTADO','/api/, POST y otros dominios no pasan por el caché');
  e=entorno();e.cache('vecinoo-v3')['https://vecinoo.cl/']=e.resp('viejo');e.cache('vecinoo-v2')['https://vecinoo.cl/']=e.resp('muy viejo');e.cache('vecinoo-v4');
  const esp=[];e.hand.activate({waitUntil:(p)=>esp.push(p)});await Promise.all(esp);ok(Object.keys(e.alm).join()==='vecinoo-v4'&&e.self.reclamado===true,'al activarse borra los cachés de versiones anteriores');
}
(async()=>{
  console.log('Probando el sitio en:',RAIZ);
  for(const s of [arranque,asistente,edificios,csv,vistas,sw]){try{await s();}catch(e){total++;fallos++;console.log('  ✗ EXCEPCIÓN en «'+grupo+'»: '+e.message);}}
  console.log(fallos?`\n✗ ${fallos} de ${total} comprobaciones FALLARON`:`\n✓ ${total} comprobaciones OK`);process.exit(fallos?1:0);
})();
