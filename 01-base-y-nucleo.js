// Vecinoo — Configuración, utilidades, estado y dibujado de la app. (Archivo 1 de 12; index.html los carga en orden.)

const SUPABASE_URL='https://ymeydrtkhqhdwjwgfpfx.supabase.co';
const SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZXlkcnRraHFoZHdqd2dmcGZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5MTczODUsImV4cCI6MjA5MTQ5MzM4NX0.OkfpKQWKFFsWXMAH1SRw0Zfu9WnK1dAvZPYzQzYHrMQ';
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);

// ── Seguridad: sanear valores antes de exportarlos a CSV ──
// Evita "CSV injection": si un campo de texto guardado por un usuario
// empieza con =, +, - o @, Excel/Sheets puede interpretarlo como fórmula
// al abrir el archivo. También encierra en comillas los valores que
// contengan comas, comillas o saltos de línea, como exige el formato CSV.
function csvSafe(s){
  let v = (s===undefined||s===null) ? '' : String(s);
  if(/^[=+\-@]/.test(v)) v = "'"+v;
  if(/["\n;]/.test(v)) v = '"'+v.replace(/"/g,'""')+'"';
  return v;
}


// ── Regiones y comunas de Chile (16 regiones, 346 comunas; ortografía oficial) ──
const CHILE_REGIONES={"Región de Arica y Parinacota":["Arica","Camarones","General Lagos","Putre"],"Región de Tarapacá":["Alto Hospicio","Camiña","Colchane","Huara","Iquique","Pica","Pozo Almonte"],"Región de Antofagasta":["Antofagasta","Calama","María Elena","Mejillones","Ollagüe","San Pedro de Atacama","Sierra Gorda","Taltal","Tocopilla"],"Región de Atacama":["Alto del Carmen","Caldera","Chañaral","Copiapó","Diego de Almagro","Freirina","Huasco","Tierra Amarilla","Vallenar"],"Región de Coquimbo":["Andacollo","Canela","Combarbalá","Coquimbo","Illapel","La Higuera","La Serena","Los Vilos","Monte Patria","Ovalle","Paiguano","Punitaqui","Río Hurtado","Salamanca","Vicuña"],"Región de Valparaíso":["Algarrobo","Cabildo","Calle Larga","Cartagena","Casablanca","Catemu","Concón","El Quisco","El Tabo","Hijuelas","Isla de Pascua","Juan Fernández","La Calera","La Cruz","La Ligua","Limache","Llaillay","Los Andes","Nogales","Olmué","Panquehue","Papudo","Petorca","Puchuncaví","Putaendo","Quillota","Quilpué","Quintero","Rinconada","San Antonio","San Esteban","San Felipe","Santa María","Santo Domingo","Valparaíso","Villa Alemana","Viña del Mar","Zapallar"],"Región Metropolitana de Santiago":["Alhué","Buin","Calera de Tango","Cerrillos","Cerro Navia","Colina","Conchalí","Curacaví","El Bosque","El Monte","Estación Central","Huechuraba","Independencia","Isla de Maipo","La Cisterna","La Florida","La Granja","La Pintana","La Reina","Lampa","Las Condes","Lo Barnechea","Lo Espejo","Lo Prado","Macul","Maipú","María Pinto","Melipilla","Ñuñoa","Padre Hurtado","Paine","Pedro Aguirre Cerda","Peñaflor","Peñalolén","Pirque","Providencia","Pudahuel","Puente Alto","Quilicura","Quinta Normal","Recoleta","Renca","San Bernardo","San Joaquín","San José de Maipo","San Miguel","San Pedro","San Ramón","Santiago","Talagante","Tiltil","Vitacura"],"Región del Libertador General Bernardo O'Higgins":["Chépica","Chimbarongo","Codegua","Coinco","Coltauco","Doñihue","Graneros","La Estrella","Las Cabras","Litueche","Lolol","Machalí","Malloa","Marchigüe","Mostazal","Nancagua","Navidad","Olivar","Palmilla","Paredones","Peralillo","Peumo","Pichidegua","Pichilemu","Placilla","Pumanque","Quinta de Tilcoco","Rancagua","Rengo","Requínoa","San Fernando","San Vicente","Santa Cruz"],"Región del Maule":["Cauquenes","Chanco","Colbún","Constitución","Curepto","Curicó","Empedrado","Hualañé","Licantén","Linares","Longaví","Maule","Molina","Parral","Pelarco","Pelluhue","Pencahue","Rauco","Retiro","Río Claro","Romeral","Sagrada Familia","San Clemente","San Javier","San Rafael","Talca","Teno","Vichuquén","Villa Alegre","Yerbas Buenas"],"Región de Ñuble":["Bulnes","Chillán","Chillán Viejo","Cobquecura","Coelemu","Coihueco","El Carmen","Ninhue","Ñiquén","Pemuco","Pinto","Portezuelo","Quillón","Quirihue","Ránquil","San Carlos","San Fabián","San Ignacio","San Nicolás","Treguaco","Yungay"],"Región del Biobío":["Alto Biobío","Antuco","Arauco","Cabrero","Cañete","Chiguayante","Concepción","Contulmo","Coronel","Curanilahue","Florida","Hualpén","Hualqui","Laja","Lebu","Los Álamos","Los Ángeles","Lota","Mulchén","Nacimiento","Negrete","Penco","Quilaco","Quilleco","San Pedro de La Paz","San Rosendo","Santa Bárbara","Santa Juana","Talcahuano","Tirúa","Tomé","Tucapel","Yumbel"],"Región de La Araucanía":["Angol","Carahue","Cholchol","Collipulli","Cunco","Curacautín","Curarrehue","Ercilla","Freire","Galvarino","Gorbea","Lautaro","Loncoche","Lonquimay","Los Sauces","Lumaco","Melipeuco","Nueva Imperial","Padre Las Casas","Perquenco","Pitrufquén","Pucón","Purén","Renaico","Saavedra","Temuco","Teodoro Schmidt","Toltén","Traiguén","Victoria","Vilcún","Villarrica"],"Región de Los Ríos":["Corral","Futrono","La Unión","Lago Ranco","Lanco","Los Lagos","Máfil","Mariquina","Paillaco","Panguipulli","Río Bueno","Valdivia"],"Región de Los Lagos":["Ancud","Calbuco","Castro","Chaitén","Chonchi","Cochamó","Curaco de Vélez","Dalcahue","Fresia","Frutillar","Futaleufú","Hualaihué","Llanquihue","Los Muermos","Maullín","Osorno","Palena","Puerto Montt","Puerto Octay","Puerto Varas","Puqueldón","Purranque","Puyehue","Queilén","Quellón","Quemchi","Quinchao","Río Negro","San Juan de la Costa","San Pablo"],"Región de Aysén del General Carlos Ibáñez del Campo":["Aysén","Chile Chico","Cisnes","Cochrane","Coyhaique","Guaitecas","Lago Verde","O'Higgins","Río Ibáñez","Tortel"],"Región de Magallanes y de la Antártica Chilena":["Antártica","Cabo de Hornos","Laguna Blanca","Natales","Porvenir","Primavera","Punta Arenas","Río Verde","San Gregorio","Timaukel","Torres del Paine"]};

// Opciones del desplegable de región. Si la comunidad ya tenía un valor antiguo escrito a mano
// (que no está en la lista oficial), se conserva como opción para no perderlo al editar.
function opcionesRegion(sel){
  const reg=Object.keys(CHILE_REGIONES);
  const legado=(sel&&!reg.includes(sel))?`<option value="${sanitize(sel)}" selected>${sanitize(sel)} (actual)</option>`:'';
  return '<option value="">Selecciona región...</option>'+legado+reg.map(r=>`<option value="${sanitize(r)}" ${r===sel?'selected':''}>${sanitize(r)}</option>`).join('');
}
// Opciones del desplegable de comuna: dependen de la región elegida.
function opcionesComuna(region,sel){
  const lista=CHILE_REGIONES[region]||[];
  const legado=(sel&&!lista.includes(sel))?`<option value="${sanitize(sel)}" selected>${sanitize(sel)} (actual)</option>`:'';
  const vacio=region?'Selecciona comuna...':(sel?'':'Primero elige una región');
  return '<option value="">'+vacio+'</option>'+legado+lista.map(x=>`<option value="${sanitize(x)}" ${x===sel?'selected':''}>${sanitize(x)}</option>`).join('');
}
// Al cambiar la región, reemplaza las comunas del desplegable (sin redibujar el formulario).
window.actualizarComunas=(regionId,comunaId)=>{
  const r=document.getElementById(regionId)?.value||'';
  const el=document.getElementById(comunaId);
  if(el)el.innerHTML=opcionesComuna(r,'');
};

// ── Etiqueta de un depto: "Torre A · Depto 501" si la comunidad tiene varios edificios ──
function deptoTexto(u){
  const ed=(u&&u.edificio_id)?((state.comunidadData&&state.comunidadData.edificios)||[]).find(e=>e.id===u.edificio_id):null;
  return (ed?ed.nombre+' · ':'')+'Depto '+((u&&u.numero!=null&&u.numero!=='')?u.numero:'—');
}
function deptoLabel(u){return sanitize(deptoTexto(u));}            // versión segura para HTML
function deptoLabelById(id){return deptoLabel((((state.comunidadData&&state.comunidadData.unidades)||[]).find(x=>x.id===id))||null);}

// ── FLOW.CL — Configuración de pago ──
// SANDBOX: usar estas keys para pruebas
// PRODUCCIÓN: reemplazar con las keys reales de flow.cl
// ── CONFIGURACIÓN SEGURA ──
// La secretKey de Flow.cl YA NO está aquí. Se usa solo en servidor (api/flow-crear-orden-seguro.js)
const FLOW_CONFIG = {
  apiUrl: '/api/flow-crear-orden-seguro', // Ahora va por tu backend seguro
  cargoPlataformaPct: 0
};

// ── Helper seguro para operaciones Supabase ──
// Evita crashes silenciosos y normaliza el manejo de errores
async function sbSafe(fn, errorMsg='Error al conectar con la base de datos'){
  try{
    const result = await fn();
    if(result?.error){
      console.error('[sbSafe]', result.error);
      throw new Error(result.error.message||errorMsg);
    }
    return result;
  }catch(e){
    console.error('[sbSafe]', e);
    throw e;
  }
}

// ── Rate Limiter anti-fuerza bruta ──
const rateLimiter = new Map();
function checkRateLimit(key, maxAttempts = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const attempts = rateLimiter.get(key) || [];
  const recent = attempts.filter(t => now - t < windowMs);
  if (recent.length >= maxAttempts) {
    throw new Error('Demasiados intentos. Espera 15 minutos.');
  }
  recent.push(now);
  rateLimiter.set(key, recent);
  return true;
}

// ── Validación de RUT chileno ──
function validarRut(rut) {
  if (!rut || typeof rut !== 'string') return false;
  const limpio = rut.replace(/\./g, '').replace('-', '').toUpperCase();
  if (!/^[0-9]{7,8}[0-9K]$/.test(limpio)) return false;
  return true;
}


const LOGO_SVG=`<svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Fondo verde oscuro -->
  <rect width="52" height="52" rx="10" fill="#0D3B2E"/>
  <!-- Edificio izquierdo (más pequeño, fondo) -->
  <rect x="5" y="22" width="10" height="22" rx="1.5" fill="#0A5C45"/>
  <rect x="6.5" y="24" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.7"/>
  <rect x="10.5" y="24" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.7"/>
  <rect x="6.5" y="28.5" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.5"/>
  <rect x="10.5" y="28.5" width="2.5" height="2.5" rx="0.4" fill="#ffffff" opacity="0.3"/>
  <!-- Edificio central (más alto) -->
  <rect x="16" y="14" width="13" height="30" rx="1.5" fill="#0F6B52"/>
  <rect x="17.5" y="16.5" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.8"/>
  <rect x="21.5" y="16.5" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.8"/>
  <rect x="25" y="16.5" width="2.5" height="2.5" rx="0.4" fill="#ffffff" opacity="0.3"/>
  <rect x="17.5" y="21" width="2.5" height="2.5" rx="0.4" fill="#ffffff" opacity="0.3"/>
  <rect x="21.5" y="21" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.6"/>
  <rect x="25" y="21" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.6"/>
  <rect x="17.5" y="25.5" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.5"/>
  <rect x="21.5" y="25.5" width="2.5" height="2.5" rx="0.4" fill="#ffffff" opacity="0.3"/>
  <rect x="25" y="25.5" width="2.5" height="2.5" rx="0.4" fill="#E6B800" opacity="0.5"/>
  <!-- Puerta central -->
  <rect x="20" y="38" width="5" height="6" rx="0.8" fill="#0D3B2E"/>
  <!-- Arco dorado (checkmark circular) -->
  <circle cx="38" cy="20" r="11" fill="none" stroke="#E6B800" stroke-width="2.5" stroke-dasharray="50 10" stroke-dashoffset="5"/>
  <!-- Círculo de fondo para check -->
  <circle cx="38" cy="20" r="9" fill="#E6B800"/>
  <!-- Checkmark blanco -->
  <path d="M33.5 20.5 L37 24.5 L43 15.5" stroke="#0D3B2E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const LOGO_ICON_HTML=`<div style="display:inline-flex;align-items:center;gap:10px">
  <div style="width:44px;height:44px;flex-shrink:0;filter:drop-shadow(0 2px 6px rgba(230,184,0,0.25))">${LOGO_SVG}</div>
  <div>
    <div style="font-size:22px;font-weight:800;color:#0D3B2E;letter-spacing:-0.5px;line-height:1.1">Vecinoo</div>
    <div style="font-size:10px;color:#E6B800;font-weight:700;letter-spacing:0.3px;line-height:1.2;text-transform:uppercase">Comunidades en Orden</div>
  </div>
</div>`;

const LOGO_WHITE_HTML=`<div style="display:inline-flex;align-items:center;gap:8px">
  <div style="width:34px;height:34px;flex-shrink:0;filter:drop-shadow(0 1px 4px rgba(230,184,0,0.3))">${LOGO_SVG}</div>
  <div>
    <div style="font-size:16px;font-weight:800;color:#F8FAFC;letter-spacing:-0.3px;line-height:1.2">Vecinoo</div>
    <div style="font-size:10px;color:#E6B800;font-weight:700;letter-spacing:0.3px;text-transform:uppercase">Comunidades en Orden</div>
  </div>
</div>`;

const fmt=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
const fmtD=d=>d?new Date(d).toLocaleDateString('es-CL'):'—';
const today=()=>new Date().toISOString().split('T')[0];
const thisMonth=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`};
const nowDT=()=>new Date().toISOString().slice(0,16);

const EXPENSE_CATS=[
  {id:'agua',icon:'💧',label:'Agua',prorate:true},{id:'luz',icon:'💡',label:'Electricidad',prorate:true},
  {id:'gas',icon:'🔥',label:'Gas',prorate:true},{id:'internet',icon:'📡',label:'Internet',prorate:true},
  {id:'ascensor',icon:'🛗',label:'Ascensor',prorate:false},{id:'piscina',icon:'🏊',label:'Piscina',prorate:false},
  {id:'jardineria',icon:'🌿',label:'Jardinería',prorate:false},{id:'limpieza',icon:'🧹',label:'Limpieza',prorate:false},
  {id:'seguridad',icon:'🔒',label:'Seguridad',prorate:false},{id:'mantencion',icon:'🔧',label:'Mantención',prorate:false},
  {id:'seguros',icon:'🛡️',label:'Seguros',prorate:false},{id:'admin',icon:'📋',label:'Administración',prorate:false},
  {id:'otros',icon:'➕',label:'Otros',prorate:false},
];
const AFP_LIST=['Capital','Cuprum','Habitat','PlanVital','ProVida','Uno'];
const ISAPRE_LIST=['Banmédica','Colmena','Cruz Blanca','Más Vida','Nueva Masvida','Vida Tres'];

function calcLiquidacion(w){
  const bruto=parseInt(w.gross_salary)||0;
  const afpPct=w.afp_type==='Uno'?0.0058:0.1027;
  const afp=Math.round(bruto*afpPct);const sis=Math.round(bruto*0.0154);const segCes=Math.round(bruto*0.006);
  const salud=w.health_type==='Fonasa'?Math.round(bruto*0.07):parseInt(w.health_amount)||0;
  const imp=calcImpuesto(bruto-afp-salud);const liquido=bruto-afp-salud-segCes-imp;
  return{bruto,afp,sis,segCes,salud,imp,liquido,afpPct,gratif:Math.round(bruto*0.25)};
}
function calcImpuesto(base){
  const utm=65443;const e=base/utm;
  if(e<=13.5)return 0;if(e<=30)return Math.round(base*0.04-0.192*utm);
  if(e<=50)return Math.round(base*0.08-1.392*utm);if(e<=70)return Math.round(base*0.135-4.142*utm);
  return Math.round(base*0.23-10.792*utm);
}
function calcFiniquito(w,type,lastDay){
  const liq=calcLiquidacion(w);
  const years=(new Date(lastDay)-new Date(w.start_date))/(1000*60*60*24*365);
  const yf=Math.floor(years);const mf=Math.round((years-yf)*12);
  const ind=type==='despido'?Math.round(liq.bruto*Math.min(yf+(mf>=6?1:0),11)):0;
  const dias=Math.round((new Date(lastDay).getDate()/30)*liq.liquido);
  const vac=Math.round(years*15/12*(liq.bruto/30));
  return{ind,dias,vac,total:ind+dias+vac,years:yf,months:mf};
}
function calcProrate(amount,units){
  const total=units.reduce((s,u)=>s+(u.sqm||0),0);
  return units.map(u=>({unitId:u.id,sqm:u.sqm||0,pct:total>0?(u.sqm||0)/total:0,amount:total>0?Math.round(amount*(u.sqm||0)/total):0}));
}

// ── Generar deptos 4-6 por piso ──
function generarInventario(numDeptos,numEstac,numBodegas){
  const deptos=[];
  let contador=1;let piso=1;
  while(contador<=numDeptos){
    const porEste=Math.min(Math.floor(Math.random()*3)+4,numDeptos-contador+1);
    for(let i=0;i<porEste&&contador<=numDeptos;i++,contador++){
      deptos.push({numero:String(contador).padStart(3,'0'),piso,label:`Depto ${String(contador).padStart(3,'0')} · Piso ${piso}`});
    }
    piso++;
  }
  const estacs=Array.from({length:numEstac},(_,i)=>({id:`E${i+1}`,label:`E-${String(i+1).padStart(2,'0')}`}));
  const bods=Array.from({length:numBodegas},(_,i)=>({id:`B${i+1}`,label:`B-${String(i+1).padStart(2,'0')}`}));
  return{deptos,estacs,bods};
}

function isFullAccess(){
  if(state.isSuperAdmin)return true;
  const u=state.currentUser;
  return u&&(u.rol==='admin'||u.rol==='presidente'||u.rol==='tesorero');
}
function isConserje(){
  return state.currentUser?.rol==='conserje';
}
function canManageUnits(){
  if(state.isSuperAdmin)return true;
  const r=state.currentUser?.rol;
  return r==='admin'||r==='presidente'||r==='tesorero';
}
function getPendingFines(unitId,month){return state.comunidadData.multas.filter(f=>f.unidad_id===unitId&&f.status==='pendiente'&&f.month===month);}
function getTotalDue(unitId,month){
  const u=state.comunidadData.unidades.find(x=>x.id===unitId);
  return(u?.monthly_fee||0)+getPendingFines(unitId,month).reduce((s,f)=>s+f.amount,0);
}

let state={
  screen:'login',loginStep:1,
  comunidades:[],selectedComunidad:null,delegados:[],_pagAudit:0,_pagPagos:0,_pagGastos:0,
  loginRut:'',loginRutNombre:'',loginRutMatches:[], // nuevo flujo RUT
  currentUser:null,isSuperAdmin:false,isDemo:false,
  comunidadData:{unidades:[],residentes:[],pagos:[],gastos:[],multas:[],planesPago:[],trabajadores:[],alertas:[],documentos:[],votaciones:[],votos:[],estacionamientos:[],bodegas:[],reservas:[],mantenimientos:[],auditLogs:[],paquetes:[],estacionamientosVisita:[]},
  view:'dashboard',modal:null,
  alert:null,alertTimer:null,loading:false,
  selectedCat:null,workerTab:'contrato',
  reportMonth:thisMonth(),reportTab:'general',
  fichaResidenteId:null,
  pagosMes:'todos',gastosMes:'todos',
  hideChecklist:false,gcEmitido:false,
  installPrompt:null,
  chatMsgs:[], chatLoading:false,
  // Wizard nueva comunidad
  wizard:{step:1,datos:{},inventario:{deptos:[],estacs:[],bods:[]},asignaciones:{}},
};

// ── Cache de deuda acumulada por render (se limpia en cada setState) ──
let _deudaCache = {};

// ── Loading granular por operación ──
const _loadingOps=new Set();
function startLoading(op){_loadingOps.add(op);if(!state.loading)setState({loading:true});}
function stopLoading(op){_loadingOps.delete(op);if(!_loadingOps.size)setState({loading:false});}

function setState(p){
  // Preservar scroll si solo cambia modal, alert o alertTimer (no cambia la vista principal)
  const scrollOnlyKeys = new Set(['modal','alert','alertTimer','_preserveScroll',
    'auditFilter','auditSearch','pagosMes','gastosMes','workerTab','reportTab','chatLoading']);
  const isScrollPreserving = Object.keys(p).every(k => scrollOnlyKeys.has(k));
  state={...state,...p, _preserveScroll: p._preserveScroll ?? isScrollPreserving};
  _deudaCache = {}; // invalida cache al cambiar estado
  render();
}

// Variante explícita que preserva scroll
function setStatePreserveScroll(p){
  setState({...p, _preserveScroll:true});
}

function showAlert(msg,type='success'){
  if(state.alertTimer)clearTimeout(state.alertTimer);
  const t=setTimeout(()=>setStatePreserveScroll({alert:null}),3500);
  // Anunciar a lectores de pantalla
  const announcer = document.getElementById('a11y-announcer');
  if(announcer) announcer.textContent = msg;
  setStatePreserveScroll({alert:{msg,type},alertTimer:t});
}

async function loadComunidades(){
  try{
    // Intento 1: filtrar por activa=true
    const{data,error}=await sb.from('comunidades').select('*').eq('activa',true).order('nombre');
    if(!error && data) return data;
    // Intento 2: sin filtro (por si columna 'activa' no existe o RLS bloquea)
    const r2=await sb.from('comunidades').select('*').order('nombre');
    return r2.data||[];
  }catch(e){console.warn('loadComunidades error:',e);return[];}
}
async function loadAllComunidades(){
  try{
    const{data,error}=await sb.from('comunidades').select('*').order('nombre');
    if(error){console.warn('loadAllComunidades:',error.message);return[];}
    return data||[];
  }catch(e){return[];}
}
async function loadComunidadData(id){
  const safe=q=>q.then(r=>{
    if(r.error){console.warn('Query error:',r.error.message);return{data:[]};}
    return r;
  }).catch(()=>({data:[]}));
  const[u,r,p,g,m,t,a,d,v,vo,es,bo,re,mn,al,pq,ev,ed]=await Promise.all([
    safe(sb.from('unidades').select('*').eq('comunidad_id',id).order('numero')),
    safe(sb.from('usuarios').select('id,comunidad_id,unidad_id,nombre,rut,email,phone,rol,activo,created_at').eq('comunidad_id',id)),
    safe(sb.from('pagos').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    safe(sb.from('gastos').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    safe(sb.from('multas').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    safe(sb.from('trabajadores').select('*').eq('comunidad_id',id)),
    safe(sb.from('alertas').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    safe(sb.from('documentos').select('*').eq('comunidad_id',id)),
    safe(sb.from('votaciones').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    // votos se carga después, filtrado por IDs de votaciones de esta comunidad
    Promise.resolve({data:[]}),
    safe(sb.from('estacionamientos').select('*').eq('comunidad_id',id).order('numero')),
    safe(sb.from('bodegas').select('*').eq('comunidad_id',id).order('numero')),
    safe(sb.from('reservas').select('*').eq('comunidad_id',id).order('fecha',{ascending:false})),
    safe(sb.from('mantenimientos').select('*').eq('comunidad_id',id).order('fecha_proximo',{ascending:true})),
    safe(sb.from('audit_logs').select('*').eq('comunidad_id',id).order('created_at',{ascending:false}).limit(200)),
    safe(sb.from('paquetes').select('*').eq('comunidad_id',id).order('created_at',{ascending:false})),
    safe(sb.from('estacionamientos_visita').select('*').eq('comunidad_id',id).eq('fecha',today()).order('created_at',{ascending:false})),
    safe(sb.from('edificios').select('*').eq('comunidad_id',id).order('nombre',{ascending:true})),
  ]);
  // Filtrar solo activos en memoria (evita error 400 si columna activo no acepta filtro)
  const residentes=(r.data||[]).filter(x=>x.activo!==false);
  // Cargar votos solo de las votaciones de esta comunidad
  const votIds=(v.data||[]).map(x=>x.id);
  let votosData=[];
  if(votIds.length>0){
    const vr=await safe(sb.from('votos').select('*').in('votacion_id',votIds));
    votosData=vr.data||[];
  }
  return{
    unidades:u.data||[],residentes,pagos:p.data||[],
    gastos:g.data||[],multas:m.data||[],trabajadores:t.data||[],
    alertas:a.data||[],documentos:d.data||[],votaciones:v.data||[],
    votos:votosData,estacionamientos:es.data||[],bodegas:bo.data||[],
    reservas:re.data||[],mantenimientos:mn.data||[],auditLogs:al.data||[],
    paquetes:pq.data||[],estacionamientosVisita:ev.data||[],edificios:ed.data||[]
  };
}

function render(){
  // Preservar posición de scroll del panel principal
  const mainEl = document.querySelector('.main');
  const scrollTop = mainEl ? mainEl.scrollTop : 0;

  // Preservar foco y posición del cursor del campo activo (input/textarea)
  // Sin esto, cada tecla presionada reconstruye toda la pantalla (innerHTML)
  // y el navegador pierde el foco — obligando a hacer clic de nuevo por cada carácter.
  const active = document.activeElement;
  let focusInfo = null;
  if(active && active.id && (active.tagName==='INPUT'||active.tagName==='TEXTAREA')){
    focusInfo = {id:active.id};
    try{ focusInfo.start = active.selectionStart; focusInfo.end = active.selectionEnd; }catch(e){}
  }

  document.getElementById('root').innerHTML=
    state.screen==='reset_password'?buildResetPassword():
    state.screen==='select_perfil'?buildSelectPerfil():
    state.screen==='login'?buildLogin():
    state.screen==='demo_selector'?buildDemoSelector():
    state.screen==='superadmin'?buildSuperAdminApp():
    buildApp();
  attachEvents();

  // Restaurar scroll (excepto cuando se cambia de vista — ahí queremos ir al top)
  if(mainEl && state._preserveScroll){
    const newMain = document.querySelector('.main');
    if(newMain) newMain.scrollTop = scrollTop;
  }
  state._preserveScroll = false;

  // Restaurar foco y cursor en el mismo campo, si sigue existiendo
  if(focusInfo){
    const newActive = document.getElementById(focusInfo.id);
    if(newActive && (newActive.tagName==='INPUT'||newActive.tagName==='TEXTAREA')){
      newActive.focus();
      if(focusInfo.start!=null){
        try{ newActive.setSelectionRange(focusInfo.start, focusInfo.end); }catch(e){}
      }
    }
  }
}

