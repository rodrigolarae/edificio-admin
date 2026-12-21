// Vecinoo — Estructura de la app, deuda, unidades, residentes, pagos y emisión de gasto común. (Archivo 5 de 12; index.html los carga en orden.)
window.saVerDocs=(btn)=>{
  const id=btn.dataset.id, nombre=btn.dataset.nombre;
  setState({view:'sa_documentos',saFiltroComId:id,saFiltroComNombre:nombre});
};
window.doEnviarAlertaGlobal=async()=>{
  const tipo=document.getElementById('saAlertaTipo')?.value||'aviso';
  const destino=document.getElementById('saAlertaDestino')?.value||'global';
  const titulo=document.getElementById('saAlertaTitulo')?.value?.trim();
  const mensaje=document.getElementById('saAlertaMensaje')?.value?.trim();
  const fecha=document.getElementById('saAlertaFecha')?.value||today();
  if(!titulo||!mensaje){showAlert('Título y mensaje son obligatorios','error');return;}

  setState({loading:true});
  try{
    const comunidades=state.comunidades||[];
    const destComuns=destino==='global'?comunidades:comunidades.filter(c=>c.id===destino);
    let errores=0;
    for(const c of destComuns){
      const{error}=await sb.from('alertas').insert({
        comunidad_id:c.id,tipo,titulo,descripcion:mensaje,
        date:fecha,time:'08:00',status:'activa'
      });
      if(error)errores++;
    }
    // Guardar en historial local
    const sel=document.getElementById('saAlertaDestino');
    const destinoNombre=destino==='global'?'global':sel?.options[sel.selectedIndex]?.text||destino;
    const nueva={tipo,titulo,mensaje,destino,destinoNombre,fecha:new Date().toLocaleDateString('es-CL')};
    setState({loading:false,saAlertasEnviadas:[nueva,...(state.saAlertasEnviadas||[])]});
    // Limpiar formulario
    ['saAlertaTitulo','saAlertaMensaje','saAlertaFecha'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
    if(errores===0){
      showAlert(`✅ Alerta enviada a ${destComuns.length} comunidad${destComuns.length>1?'es':''}` ,'success');
    } else {
      showAlert(`Enviada con ${errores} error${errores>1?'es':''}. Verifica la conexión.`,'error');
    }
  }catch(e){setState({loading:false});showAlert('Error al enviar la alerta','error');console.error(e);}
};

window.cargarDocumentosAS=async(comunidadId)=>{
  setState({loading:true});
  try{
    const{data,error}=await sb.from('documentos').select('*').eq('comunidad_id',comunidadId).order('created_at',{ascending:false});
    if(error)throw error;
    const docsPrev=state.saDocumentos||[];
    const docsOtras=docsPrev.filter(d=>d.comunidad_id!==comunidadId);
    setState({loading:false,saDocumentos:[...(data||[]),...docsOtras]});
  }catch(e){setState({loading:false});showAlert('Error al cargar documentos','error');console.error(e);}
};

window.cargarDocumentosPA=window.cargarDocumentosAS;
window.cargarDocumentosPA=window.cargarDocumentosAS;



// ═══════════════════════════════════
//  APP COMUNIDAD
// ═══════════════════════════════════
function buildApp(){
  const{currentUser,comunidadData,view,alert,isSuperAdmin}=state;
  const com=state.selectedComunidad;
  const full=isFullAccess();
  const activeAlerts=comunidadData.alertas.filter(a=>a.status==='activa').length;
  const activeVot=comunidadData.votaciones.filter(v=>v.estado==='activa').length;
  const navConserje=[
    {id:'conserje_dashboard',icon:'🏢',label:'Mi Panel',cat:'General'},
    {id:'conserje_visitas',icon:'🔔',label:'Visitas',cat:'Operaciones'},
    {id:'conserje_estac',icon:'🚗',label:'Estac. visita',cat:'Operaciones'},
    {id:'conserje_paquetes',icon:'📦',label:'Paquetería',cat:'Operaciones'},
    {id:'units',icon:'🏠',label:'Unidades',cat:'Estructura'},
    {id:'residents',icon:'👥',label:'Residentes',cat:'Estructura'},
    {id:'fines',icon:'⚠️',label:'Multas',cat:'Estructura'},
    {id:'mantenimientos',icon:'🔧',label:'Mantenciones',cat:'Infraestructura'},
    {id:'reservas',icon:'🗓️',label:'Reservas',cat:'Comunidad'},
    {id:'calendario_comunidad',icon:'📅',label:'Calendario',cat:'Comunidad'},
    {id:'community',icon:'🔔',label:`Alertas${activeAlerts>0?` (${activeAlerts})`:''}`,cat:'Comunidad'},
    {id:'emision_gc',icon:'📄',label:'GC por depto',cat:'Informes'},
  ];

  const navFull=[
    {id:'dashboard',icon:'⊞',label:'Dashboard',cat:'General'},
    {id:'units',icon:'🏠',label:'Unidades',cat:'Estructura'},
    {id:'residents',icon:'👤',label:'Residentes',cat:'Estructura'},
    {id:'payments',icon:'💰',label:'Ingresos / GC',cat:'Finanzas'},
    {id:'emision_gc',icon:'📩',label:'Emitir GC',cat:'Finanzas'},
    {id:'expenses',icon:'📉',label:'Gastos',cat:'Finanzas'},
    {id:'fines',icon:'⚠️',label:'Multas',cat:'Finanzas'},
    {id:'workers',icon:'👷',label:'Trabajadores',cat:'Personal'},
    {id:'mantenimientos',icon:'🔧',label:'Mantenimientos',cat:'Infraestructura'},
    {id:'bank',icon:'🏦',label:'Cuenta Corriente',cat:'Finanzas'},
    {id:'reports',icon:'📄',label:'Informes',cat:'Finanzas'},
    {id:'planes_pago',icon:'🤝',label:'Planes de pago',cat:'Finanzas'},
    {id:'conciliacion',icon:'🏦',label:'Conciliación',cat:'Finanzas'},
    {id:'auditoria',icon:'🔍',label:'Auditoría',cat:'General'},
    {id:'votaciones',icon:'🗳️',label:`Votaciones${activeVot>0?` (${activeVot})`:''}`,cat:'Comunidad'},
    {id:'community',icon:'🔔',label:`Alertas${activeAlerts>0?` (${activeAlerts})`:''}`,cat:'Comunidad'},
    {id:'calendario_comunidad',icon:'📅',label:'Calendario',cat:'Comunidad'},
    {id:'reservas',icon:'🗓️',label:'Reservas',cat:'Comunidad'},
    {id:'conserje_estac',icon:'🚗',label:'Estac. visita',cat:'Comunidad'},
    {id:'balance',icon:'📊',label:'Balance comunidad',cat:'Finanzas'},
    {id:'asistente_ia',icon:'🤖',label:'Asistente IA',cat:'General'},
    {id:'documents',icon:'📁',label:'Documentos',cat:'General'},
    {id:'change_password',icon:'🔑',label:'Cambiar clave',cat:'Configuración'},
    {id:'settings',icon:'⚙️',label:'Configuración',cat:'Configuración'},
  ];
  const navResident=[
    {id:'my_account',icon:'👤',label:'Mi Cuenta',cat:'General'},
    {id:'my_payments',icon:'📋',label:'Mis Pagos',cat:'Finanzas'},
    {id:'expenses_view',icon:'📉',label:'Gastos comunes',cat:'Finanzas'},
    {id:'balance',icon:'📊',label:'Balance comunidad',cat:'Finanzas'},
    {id:'auditoria',icon:'📊',label:'Mov. Financieros',cat:'Finanzas'},
    {id:'reservas',icon:'🗓️',label:'Reservas',cat:'Comunidad'},
    {id:'votaciones',icon:'🗳️',label:`Votaciones${activeVot>0?` (${activeVot})`:''}`,cat:'Comunidad'},
    {id:'community',icon:'🔔',label:`Alertas${activeAlerts>0?` (${activeAlerts})`:''}`,cat:'Comunidad'},
    {id:'calendario_comunidad',icon:'📅',label:'Calendario',cat:'Comunidad'},
    {id:'asistente_ia',icon:'🤖',label:'Asistente IA',cat:'General'},
    {id:'documents',icon:'📁',label:'Documentos',cat:'General'},
    {id:'change_password',icon:'🔑',label:'Cambiar clave',cat:'Configuración'},
  ];
  // Indicador deuda residente
  const resUnit=comunidadData.unidades.find(x=>x.id===currentUser?.unidad_id);
  const resPaid=comunidadData.pagos.some(p=>p.usuario_id===currentUser?.id&&p.month===thisMonth());
  const resGc=resUnit?.monthly_fee||0;
  if(!full&&resGc>0&&!resPaid){
    navResident[0]={...navResident[0],label:'Mi Cuenta 🔴'};
  }
  const nav=isConserje()?navConserje:full?navFull:navResident;
  const roleLabel={admin:'Administrador',presidente:'Presidente',tesorero:'Tesorero',residente:'Residente'}[currentUser?.rol]||'Residente';
  const roleBadge={admin:'role-admin',presidente:'role-presidente',tesorero:'role-tesorero',residente:'role-resident'}[currentUser?.rol]||'role-resident';
  return`<div>
    ${state.isDemo?buildDemoBanner(state.demoRol||currentUser?.rol||'admin'):''}
    <div class="superadmin-bar">
      <span style="font-size:12px;color:#94A3B8">🏢 ${sanitize(com?.nombre||'')} ${com?.ciudad?'· '+com.ciudad:''}</span>
      <div style="display:flex;gap:8px">
        ${isSuperAdmin?`<button class="btn btn-sm" style="background:#1E293B;color:#fff;border-color:#334155;font-size:10px" onclick="backToSuperAdmin()">← Panel maestro</button>`:''}
        <button class="btn btn-sm" style="background:#1E293B;color:#fff;border-color:#334155;font-size:10px" onclick="logout()">Salir</button>
      </div>
    </div>
    <div class="app">
      <aside class="sidebar" id="mainSidebar">
        <div class="sidebar-logo">
          <div class="sidebar-logo-row">
            <div class="sidebar-logo-icon">${LOGO_SVG}</div>
            <div class="sidebar-logo-text"><h1>${sanitize(com?.nombre||'Vecinoo')}</h1><p>${comunidadData.unidades.length} unidades</p></div>
          </div>
        </div>
        <nav class="nav">
          ${(()=>{
            let html='',lastCat='';
            nav.forEach(n=>{
              if(n.cat!==lastCat){html+=`<div class="nav-section">${sanitize(n.cat)}</div>`;lastCat=n.cat;}
              html+=`<button class="nav-item${view===n.id?' active':''}" data-view="${n.id}" onclick="closeSidebar()">${n.icon} ${n.label}</button>`;
            });
            return html;
          })()}
        </nav>
        <div class="user-info">
          <div style="font-weight:600">${sanitize(currentUser?.nombre||'')}</div>
          <div style="font-size:10px;color:#9ca3af">${sanitize(currentUser?.email||'')}</div>
          <span class="role-badge ${roleBadge}">${roleLabel}</span>
          ${(()=>{
            const perfiles=state.perfilesRut||[];
            if(perfiles.length<=1)return'';
            const activo=state.perfilActivo||0;
            return`<div style="margin-top:8px;border-top:1px solid #374151;padding-top:8px">
              <div style="font-size:10px;color:#9ca3af;font-weight:600;margin-bottom:4px">MIS PROPIEDADES</div>
              ${perfiles.map((p,i)=>{
                const unidad=(state.comunidadData?.unidades||[]).find(u=>u.id===p.unidad_id);
                const com=p.comunidad;
                const rolLabel={admin:'Administrador',presidente:'Presidente',tesorero:'Tesorero',conserje:'Conserje',residente:'Residente'};
                return`<button onclick="cambiarPropiedad(${i})"
                  style="width:100%;text-align:left;background:${i===activo?'rgba(230,184,0,0.15)':'transparent'};border:1px solid ${i===activo?'var(--gold)':'#374151'};border-radius:6px;padding:6px 8px;margin-bottom:4px;cursor:pointer;transition:all .15s">
                  <div style="font-size:11px;font-weight:${i===activo?'700':'500'};color:${i===activo?'var(--gold)':'#e2e8f0'}">
                    ${i===activo?'● ':'○ '}${sanitize(com?.nombre||'Comunidad')}
                  </div>
                  <div style="font-size:10px;color:#9ca3af">${unidad?'Depto '+sanitize(unidad.numero):(rolLabel[p.rol]||p.rol)}</div>
                </button>`;
              }).join('')}
            </div>`;
          })()}
        </div>
      </aside>
      <main class="main">
        <div class="topbar">
          <button class="hamburger" onclick="openSidebar()">☰</button>
          <div class="topbar-logo"><svg viewBox="0 0 52 52" fill="none" width="24" height="24">${LOGO_SVG}</svg><span>Vecinoo</span></div>
          <span style="font-size:13px;font-weight:700;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45vw">🏢 ${sanitize(state.selectedComunidad?.nombre||'')}</span>
        </div>
        ${alert?`<div class="alert-bar alert-${sanitize(alert.type)}">${sanitize(alert.msg)}</div>`:''}
        ${buildView()}
        ${state.modal?buildModal():''}
      </main>
    </div>
  </div>`;
}

function buildView(){
  const v=state.view;
  if(isConserje()){
    const bloqueadas=['bank','reports','auditoria','votaciones','documents','change_password','balance','workers','my_account','my_payments','expenses','dashboard'];
    if(bloqueadas.includes(v)) return'<div class="card" style="margin:40px auto;max-width:400px;text-align:center;padding:40px">'+
      '<div style="font-size:48px;margin-bottom:12px">🔒</div>'+
      '<div style="font-size:16px;font-weight:700;color:var(--navy);margin-bottom:8px">Acceso restringido</div>'+
      '<div style="font-size:13px;color:#6b7280">Esta sección no está disponible para el rol Conserje.</div>'+
      '<button class="btn btn-sm btn-primary" style="margin-top:16px" onclick="saGoView(this)" data-view="conserje_dashboard">← Volver a mi panel</button>'+
    '</div>';
  }
  if(v==='dashboard')return buildDashboard();
  if(v==='units')return buildUnits();
  if(v==='residents')return buildResidents();
  if(v==='payments')return buildPayments();
  if(v==='emision_gc')return buildEmisionGC();
  if(v==='expenses'||v==='expenses_view')return buildExpenses(v==='expenses_view');
  if(v==='fines')return buildFines();
  if(v==='workers')return buildWorkers();
  if(v==='bank')return buildBank();
  if(v==='reports')return buildReports();
  if(v==='auditoria')return buildAuditoria();
  if(v==='votaciones')return buildVotaciones();
  if(v==='community')return buildCommunity();
  if(v==='documents')return buildDocuments();
  if(v==='change_password')return buildChangePassword();
  if(v==='settings')return buildSettings();
  if(v==='my_account')return buildMyAccount();
  if(v==='my_payments')return buildMyPayments();
  if(v==='balance')return buildBalancePublico();
  if(v==='asistente_ia')return buildAsistenteIA();
  if(v==='reservas')return buildReservas();
  if(v==='mantenimientos')return buildMantenimientos();
  if(v==='calendario_comunidad')return buildCalendarioComunidad();
  if(v==='planes_pago')return buildPlanesPage();
  if(v==='conciliacion')return buildConciliacion();
  if(v==='conserje_dashboard')return buildConserje();
  if(v==='conserje_visitas')return buildConserjeVisitas();
  if(v==='conserje_estac')return buildConserjeEstac();
  if(v==='conserje_paquetes')return buildConserjePaquetes();
  return'';
}

function getMetrics(month){
  const{pagos,gastos,unidades,residentes}=state.comunidadData;
  const mp=pagos.filter(p=>p.month===month);
  const me=gastos.filter(g=>g.month===month);
  const totalIn=mp.reduce((s,p)=>s+p.amount,0);
  const totalOut=me.reduce((s,e)=>s+e.amount,0);
  const paidUnits=new Set(mp.map(p=>p.unidad_id));
  const occupied=unidades.filter(u=>residentes.some(r=>r.unidad_id===u.id));
  const morose=occupied.filter(u=>!paidUnits.has(u.id));
  return{totalIn,totalOut,balance:totalIn-totalOut,paidUnits,occupied,morose,mp,me};
}

// ── Deuda acumulada por unidad (cobros atrasados) ──
// ════════════════════════════════════════════════════════════════
//  DEUDA ACUMULADA — Cobros atrasados entre meses
//  Calcula correctamente todos los meses sin pago desde el ingreso
// ════════════════════════════════════════════════════════════════
function calcDeudaAcumulada(unitId){
  if(_deudaCache[unitId]) return _deudaCache[unitId];
  const _empty = {mesesDeuda:[], totalDeuda:0, mesesSinPagar:0, tieneDeudaHistorica:false, mesActualPagado:true, gcMesActual:0, totalConMesActual:0, mesActual:thisMonth()};
  if(!unitId || !state.comunidadData?.unidades) return _empty;
  const unit = state.comunidadData.unidades.find(u=>u.id===unitId);
  if(!unit?.monthly_fee) return _empty;

  const pagos = state.comunidadData.pagos.filter(p=>p.unidad_id===unitId);
  const mesesPagados = new Set(pagos.map(p=>p.month));

  // Determinar mes de inicio:
  // 1. Si hay pagos: desde el primer mes pagado
  // 2. Si no hay pagos pero tiene fecha_ingreso: desde ese mes
  // 3. Si no: desde hace 12 meses (límite razonable de búsqueda)
  let inicio;
  if(pagos.length > 0){
    // Partir desde el primer pago registrado
    inicio = pagos.map(p=>p.month).sort()[0];
  } else if(unit.fecha_ingreso){
    inicio = unit.fecha_ingreso.substr(0,7);
  } else {
    // Sin historial: revisar 12 meses hacia atrás
    const d = new Date(); d.setMonth(d.getMonth()-11);
    inicio = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  }

  // FIN: mes ANTERIOR al mes actual
  // El mes en curso NO es deuda aún (el residente puede pagar hoy)
  const ahora = new Date();
  const mesActual = `${ahora.getFullYear()}-${String(ahora.getMonth()+1).padStart(2,'0')}`;
  const finDate = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  finDate.setMonth(finDate.getMonth()-1); // mes anterior
  const fin = `${finDate.getFullYear()}-${String(finDate.getMonth()+1).padStart(2,'0')}`;

  // Si el inicio es el mes actual o posterior, no hay deuda histórica
  if(inicio >= mesActual) return {mesesDeuda:[], totalDeuda:0, mesesSinPagar:0, tieneDeudaHistorica:false, mesActualPagado: mesesPagados.has(mesActual)};

  const mesesDeuda = [];
  let cur = new Date(inicio+'-02'); // día 2 para evitar timezone bugs
  const finObj = new Date(fin+'-02');

  while(cur <= finObj){
    const mes = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}`;
    if(!mesesPagados.has(mes)){
      const multas = state.comunidadData.multas.filter(
        f=>f.unidad_id===unitId && f.month===mes && f.status==='pendiente'
      );
      const multasAmt = multas.reduce((s,f)=>s+f.amount,0);
      mesesDeuda.push({
        mes,
        gc: unit.monthly_fee,
        multas: multasAmt,
        total: unit.monthly_fee + multasAmt,
        diasAtraso: Math.floor((new Date() - new Date(mes+'-01')) / (1000*60*60*24))
      });
    }
    cur.setMonth(cur.getMonth()+1);
  }

  const totalDeuda = mesesDeuda.reduce((s,m)=>s+m.total,0);
  const mesActualPagado = mesesPagados.has(mesActual);
  const gcMesActual = mesActualPagado ? 0 : (unit.monthly_fee||0);

  const result = {
    mesesDeuda,
    totalDeuda,
    mesesSinPagar: mesesDeuda.length,
    tieneDeudaHistorica: mesesDeuda.length > 0,
    mesActualPagado,
    gcMesActual,
    // Total real incluyendo mes actual si no pagó
    totalConMesActual: totalDeuda + gcMesActual,
    mesActual,
  };
  _deudaCache[unitId] = result;
  return result;
}

// Devuelve true si una unidad tiene deuda en CUALQUIER mes (no solo el actual)
function esUnidadMorosa(unitId){
  const deuda = calcDeudaAcumulada(unitId);
  // Es morosa si tiene deuda histórica O no pagó el mes actual
  return deuda.tieneDeudaHistorica || !deuda.mesActualPagado;
}

// Devuelve el total adeudado real de una unidad (histórico + mes actual)
function getTotalDeudaUnidad(unitId){
  const deuda = calcDeudaAcumulada(unitId);
  return deuda.totalConMesActual || 0;
}

function buildDashboard(){
  const m=thisMonth();
  const{totalIn,totalOut,balance,paidUnits,occupied,morose}=getMetrics(m);
  const pct=Math.round(paidUnits.size/Math.max(occupied.length,1)*100);

  // Indicadores sociales
  const hacIdx=calcHacinamiento(state.comunidadData?.unidades||[]);
  const rotIdx=calcRotacion(state.comunidadData?.residentes||[],state.comunidadData?.auditLogs||[]);
  const confIdx=calcConflictos(state.comunidadData?.multas||[],state.comunidadData?.unidades||[]);
  const pendFines=state.comunidadData.multas.filter(f=>f.status==='pendiente').length;
  const activeAlerts=state.comunidadData.alertas.filter(a=>a.status==='activa').length;
  const activeVot=state.comunidadData.votaciones.filter(v=>v.estado==='activa').length;
  const sinGC=state.comunidadData.unidades.filter(u=>!u.monthly_fee||u.monthly_fee===0).length;
  const morososReales=occupied.filter(u=>esUnidadMorosa(u.id));
  const deudaTotalComunidad=morososReales.reduce((s,u)=>s+getTotalDeudaUnidad(u.id),0);
  const rol=state.currentUser?.rol||'admin';
  const recents=[...state.comunidadData.pagos.map(p=>({...p,_t:'ingreso'})),...state.comunidadData.gastos.map(g=>({...g,_t:'gasto'}))].filter(r=>r.month===m).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);

  // ── Onboarding checklist (solo para admin, y solo si incompleto) ──
  const{unidades,residentes,pagos,gastos}=state.comunidadData;
  const checkItems=[
    {ok:unidades.length>0,label:'Departamentos cargados',sub:`${unidades.length} unidades`,view:'units'},
    {ok:residentes.length>0,label:'Residentes registrados',sub:`${residentes.length} activos`,view:'residents'},
    {ok:unidades.every(u=>u.monthly_fee&&u.monthly_fee>0),label:'GC definido en todas las unidades',sub:'Montos configurados',view:'settings'},
    {ok:gastos.length>0,label:'Primer gasto ingresado',sub:`${gastos.length} gastos`,view:'expenses'},
    {ok:pagos.length>0,label:'Primer pago recibido',sub:`${pagos.length} pagos`,view:'payments'},
  ];
  const checkDone=checkItems.filter(c=>c.ok).length;
  const showChecklist=rol==='admin'&&checkDone<5&&!state.hideChecklist;

  // ── Alerta sin GC (solo admin) ──
  var alertaSinGC=sinGC>0&&residentes.length>0&&rol==='admin'?
    `<div style="background:#fef9c3;border:1px solid #fde047;border-radius:8px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <span>⚠️ <b>${sinGC} unidad${sinGC!==1?'es':''}</b> sin GC definido — los residentes no podrán ver su monto.</span>
      <button class="btn btn-sm btn-warning" onclick="setState({view:'settings'})">→ Configurar GC</button>
    </div>`:'';

  // ── Vista PRESIDENTE ──
  if(rol==='presidente'){
    const votActivas=state.comunidadData.votaciones.filter(v=>v.estado==='activa');
    const votCerradas=state.comunidadData.votaciones.filter(v=>v.estado==='cerrada');
    const totalVotos=state.comunidadData.votos?.length||0;
    const participantes=new Set((state.comunidadData.votos||[]).map(v=>v.usuario_id)).size;
    const partPct=residentes.length>0?Math.round(participantes/residentes.length*100):0;
    return`
    <div class="page-header">
      <div><h2>Panel de Gobierno</h2><p>${new Date().toLocaleDateString('es-CL',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p></div>
      <button class="btn btn-gold" onclick="setState({view:'votaciones'})">+ Nueva votación</button>
    </div>
    ${activeAlerts>0?`<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
      <span>🔔 <b>${activeAlerts}</b> alerta${activeAlerts!==1?'s':''} activa${activeAlerts!==1?'s':''} en la comunidad</span>
      <button class="btn btn-sm" onclick="setState({view:'community'})">Ver alertas →</button>
    </div>`:''}
    <div class="metrics" style="grid-template-columns:repeat(4,1fr)">
      <div class="metric"><div class="metric-label">Balance mes</div><div class="metric-value ${balance>=0?'green':'red'}">${fmt(balance)}</div></div>
      <div class="metric"><div class="metric-label">Cobro del mes</div><div class="metric-value ${pct>=80?'green':'amber'}">${pct}%</div></div>
      <div class="metric"><div class="metric-label">Votaciones activas</div><div class="metric-value gold" style="cursor:pointer" onclick="setState({view:'votaciones'})">${activeVot}</div></div>
      <div class="metric"><div class="metric-label">Participación vecinos</div><div class="metric-value blue">${partPct}%</div></div>
    </div>
    ${votActivas.length>0?`
    <div class="card" style="border-left:4px solid var(--gold);margin-bottom:12px">
      <div class="card-header"><span class="card-title">🗳️ Votaciones activas — acción requerida</span><button class="btn btn-sm btn-gold" onclick="setState({view:'votaciones'})">Ver todas</button></div>
      ${votActivas.map(v=>{
        const votos=state.comunidadData.votos?.filter(x=>x.votacion_id===v.id)||[];
        const opts=JSON.parse(v.opciones||'[]');
        const lider=opts.map(o=>({o,n:votos.filter(x=>x.opcion===o).length})).sort((a,b)=>b.n-a.n)[0];
        return`<div style="padding:10px 0;border-bottom:1px solid #f3f4f6">
          <div style="font-weight:700;font-size:13px">${sanitize(v.titulo)}</div>
          <div style="display:flex;align-items:center;gap:12px;margin-top:6px;flex-wrap:wrap">
            <span style="font-size:11px;color:#6b7280">${votos.length} votos · Cierra: ${v.fecha_cierre}</span>
            ${lider?`<span style="font-size:11px;font-weight:600;color:var(--green)">Va ganando: "${lider.o}" (${lider.n})</span>`:''}
            <button class="btn btn-sm btn-primary" onclick="setState({view:'votaciones'})">Ver votación →</button>
          </div>
        </div>`;
      }).join('')}
    </div>`:''}
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><span class="card-title">📊 Balance mensual</span></div>
        <div class="stat-row"><span>Ingresos GC</span><span class="green" style="font-weight:700">${fmt(totalIn)}</span></div>
        <div class="stat-row"><span>Gastos</span><span class="red" style="font-weight:700">${fmt(totalOut)}</span></div>
        <div class="stat-row" style="font-weight:700;border-top:1px solid #f3f4f6;padding-top:8px;margin-top:4px"><span>Saldo neto</span><span class="${balance>=0?'green':'red'}">${fmt(balance)}</span></div>
        <button class="btn btn-sm" style="margin-top:10px;width:100%" onclick="setState({view:'bank'})">Ver cuenta corriente →</button>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">👥 Estado de cobros — ${m}</span></div>
        <div style="font-size:12px;color:#6b7280;margin-bottom:6px">${paidUnits.size} pagados · ${morose.length} pendientes</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${pct>=80?'var(--green)':'#d97706'}"></div></div>
        ${morososReales.length>0?`<div style="margin-top:8px;font-size:11px;color:var(--red);font-weight:600">⚠ ${morososReales.length} moroso${morososReales.length!==1?'s':''} · Deuda total: ${fmt(deudaTotalComunidad)}</div>`:''}
        <button class="btn btn-sm" style="margin-top:10px;width:100%" onclick="setState({view:'reports',reportTab:'morosos'})">Ver detalle morosos →</button>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">📂 Documentos y actas recientes</span><button class="btn btn-sm" onclick="setState({view:'documents'})">Ver todos</button></div>
      ${state.comunidadData.documentos?.length>0?state.comunidadData.documentos.slice(0,3).map(d=>`
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3f4f6">
        <span style="font-size:18px">${d.icon||'📄'}</span>
        <div style="flex:1"><div style="font-size:12px;font-weight:600">${sanitize(d.titulo||d.title)}</div><div style="font-size:10px;color:#9ca3af">${sanitize(d.descripcion||d.desc||'')}</div></div>
        ${d.tipo==='acta_votacion'?`<button class="btn btn-sm btn-primary" onclick="setState({modal:{type:'acta_votacion',votacionId:'${d.votacion_id}'}})">Ver acta</button>`:''}
      </div>`).join(''):'<div class="empty">Sin documentos registrados</div>'}
    </div>`;
  }

  // ── Vista TESORERO ──
  if(rol==='tesorero'){
    return`
    <div class="page-header">
      <div><h2>Panel Financiero</h2><p>${new Date().toLocaleDateString('es-CL',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p></div>
      <button class="btn btn-gold" onclick="setState({view:'emision_gc'})">📩 Emitir GC</button>
    </div>
    <div class="metrics" style="grid-template-columns:repeat(4,1fr)">
      <div class="metric"><div class="metric-label">Ingresos mes</div><div class="metric-value green">${fmt(totalIn)}</div></div>
      <div class="metric"><div class="metric-label">Gastos mes</div><div class="metric-value red">${fmt(totalOut)}</div></div>
      <div class="metric"><div class="metric-label">Saldo neto</div><div class="metric-value ${balance>=0?'green':'red'}">${fmt(balance)}</div></div>
      <div class="metric"><div class="metric-label">Cobro del mes</div><div class="metric-value ${pct>=80?'green':'amber'}">${pct}%</div></div>
    </div>
    ${morososReales.length>0?`
    <div class="card" style="border-left:4px solid var(--red);margin-bottom:12px">
      <div class="card-header"><span class="card-title" style="color:var(--red)">🔴 Morosos — ${fmt(deudaTotalComunidad)} en deuda total</span><button class="btn btn-sm btn-danger" onclick="setState({view:'reports',reportTab:'morosos'})">Ver detalle →</button></div>
      <table><thead><tr><th>Depto</th><th>Residente</th><th>Meses sin pagar</th><th>Deuda total</th></tr></thead>
      <tbody>${morososReales.slice(0,4).map(u=>{
        const r=state.comunidadData.residentes.find(x=>x.unidad_id===u.id);
        const d=calcDeudaAcumulada(u.id);
        return`<tr><td style="font-weight:700">${deptoLabel(u)}</td><td>${sanitize(r?.nombre||'—')}</td>
          <td><span class="badge ${d.mesesSinPagar>2?'badge-red':'badge-amber'}">${d.mesesSinPagar} mes(es)</span></td>
          <td style="font-weight:800;color:var(--red)">${fmt(d.totalConMesActual)}</td></tr>`;
      }).join('')}</tbody></table>
    </div>`:''}
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><span class="card-title">Estado cobros — ${m}</span></div>
        <div style="font-size:12px;color:#6b7280;margin-bottom:5px">${paidUnits.size} pagados · ${morose.length} sin pagar</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--green)"></div></div>
        ${morose.length>0?`<div style="margin-top:6px;font-size:11px;color:var(--red);font-weight:600">⚠ Pendientes: ${morose.map(u=>`${deptoLabel(u)}`).join(', ')}</div>`:''}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Balance mes</span></div>
        <div class="stat-row"><span>Ingresos GC</span><span class="green" style="font-weight:700">${fmt(totalIn)}</span></div>
        <div class="stat-row"><span>Gastos</span><span class="red" style="font-weight:700">${fmt(totalOut)}</span></div>
        <div class="stat-row" style="font-weight:700"><span>Saldo</span><span class="${balance>=0?'green':'red'}">${fmt(balance)}</span></div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">Últimos movimientos — ${m}</span><button class="btn btn-sm" onclick="setState({view:'auditoria'})">Ver auditoría completa</button></div>
      <table><thead><tr><th>Tipo</th><th>Descripción</th><th>Fecha</th><th>Monto</th></tr></thead>
      <tbody>${recents.length===0?`<tr><td colspan="4" class="empty">Sin movimientos este mes</td></tr>`:recents.map(r=>`<tr>
        <td><span class="badge ${r._t==='ingreso'?'badge-green':'badge-red'}">${r._t==='ingreso'?'💰':'📉'} ${r._t}</span></td>
        <td style="font-size:11px">${r._t==='ingreso'?`${deptoLabelById(r.unidad_id)}`:(r.label||r.description||'Gasto')}</td>
        <td style="font-size:11px">${fmtD(r.date)}</td>
        <td style="font-weight:700;color:${r._t==='ingreso'?'var(--green)':'var(--red)'}">
          ${r._t==='ingreso'?'+':'-'}${fmt(r.amount)}
        </td></tr>`).join('')}</tbody></table>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
      <button class="btn btn-sm btn-primary" onclick="setState({view:'payments'})">💰 Registrar pago</button>
      <button class="btn btn-sm" style="border-color:var(--red);color:var(--red)" onclick="setState({view:'expenses'})">📉 Ingresar gasto</button>
      <button class="btn btn-sm" style="border-color:var(--gold2);color:var(--gold2)" onclick="setState({view:'emision_gc'})">📩 Emitir GC</button>
      <button class="btn btn-sm" onclick="setState({view:'reports'})">📄 Ver informe</button>
    </div>`;
  }

  // ── Vista ADMIN (operativa — default) ──
  return`
  <div class="page-header">
    <div><h2>Dashboard</h2><p>${new Date().toLocaleDateString('es-CL',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p></div>
  </div>
  ${alertaSinGC}
  ${showChecklist?`
  <div class="card" style="border-left:4px solid var(--gold);margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
      <div><div style="font-size:13px;font-weight:700;color:var(--navy)">🚀 Configuración inicial — ${checkDone}/5 pasos</div></div>
      <div style="display:flex;align-items:center;gap:10px">
        <div style="background:#f3f4f6;border-radius:20px;height:6px;width:100px;overflow:hidden">
          <div style="height:100%;width:${checkDone*20}%;background:${checkDone===5?'var(--green)':'var(--gold)'};border-radius:20px"></div>
        </div>
        <button class="btn btn-sm" style="font-size:10px;color:#9ca3af" onclick="setState({hideChecklist:true})">Ocultar</button>
      </div>
    </div>
    ${checkItems.map(c=>`
    <div style="display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;background:${c.ok?'#f0fdf4':'#f9fafb'};margin-bottom:4px">
      <div style="width:20px;height:20px;border-radius:50%;background:${c.ok?'var(--green)':'#e5e5e5'};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:11px;color:${c.ok?'#fff':'#9ca3af'}">${c.ok?'✓':'○'}</div>
      <div style="flex:1"><div style="font-size:12px;font-weight:700;color:${c.ok?'#065f46':'var(--navy)'}">${c.label}</div><div style="font-size:10px;color:#6b7280">${c.sub}</div></div>
      ${!c.ok?`<button class="btn btn-sm btn-primary" onclick="setState({view:'${c.view}'})">Ir →</button>`:''}
    </div>`).join('')}
  </div>`:''}
  <div class="metrics">
    <div class="metric"><div class="metric-label">Ingresos mes</div><div class="metric-value green">${fmt(totalIn)}</div></div>
    <div class="metric"><div class="metric-label">Gastos mes</div><div class="metric-value red">${fmt(totalOut)}</div></div>
    <div class="metric"><div class="metric-label">Saldo</div><div class="metric-value ${balance>=0?'green':'red'}">${fmt(balance)}</div></div>
    <div class="metric" style="cursor:pointer" onclick="setState({view:'reports',reportTab:'morosos'})">
      <div class="metric-label">Morosos reales</div>
      <div class="metric-value red">${morososReales.length}/${occupied.length}</div>
      ${deudaTotalComunidad>0?`<div style="font-size:10px;color:var(--red);margin-top:2px;font-weight:600">${fmt(deudaTotalComunidad)}</div>`:''}
    </div>
  </div>
  <div class="metrics">
    <div class="metric"><div class="metric-label">Multas pend.</div><div class="metric-value amber">${pendFines}</div></div>
    <div class="metric"><div class="metric-label">Alertas activas</div><div class="metric-value amber">${activeAlerts}</div></div>
    <div class="metric"><div class="metric-label">Votaciones</div><div class="metric-value gold">${activeVot}</div></div>
    <div class="metric"><div class="metric-label">Cobro mes</div><div class="metric-value ${pct>=80?'blue':'amber'}">${pct}%</div></div>
  </div>
  <div class="card" style="border-left:4px solid var(--gold);padding:12px 14px;margin-bottom:12px">
    <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">Acciones rápidas</div>
    <div style="display:flex;flex-wrap:wrap;gap:7px">
      <button class="btn btn-primary btn-sm" onclick="setState({view:'payments'})">💰 Registrar pago</button>
      <button class="btn btn-sm" style="border-color:var(--red);color:var(--red)" onclick="setState({view:'expenses'})">📉 Ingresar gasto</button>
      <button class="btn btn-sm" style="border-color:var(--red);color:var(--red)" onclick="setState({view:'fines'})">⚠️ Aplicar multa</button>
      <button class="btn btn-sm" style="border-color:var(--gold2);color:var(--gold2)" onclick="setState({view:'emision_gc'})">📩 Emitir GC</button>
      <button class="btn btn-sm" onclick="setState({view:'reports'})">📄 Ver informe</button>
    </div>
  </div>
  ${morososReales.length>0?`
  <div class="card" style="border-left:4px solid var(--red);margin-bottom:12px">
    <div class="card-header">
      <span class="card-title" style="color:var(--red)">🔴 Morosos con deuda acumulada</span>
      <button class="btn btn-sm btn-danger" onclick="setState({view:'reports',reportTab:'morosos'})">Ver detalle →</button>
    </div>
    <table><thead><tr><th>Depto</th><th>Residente</th><th>Meses sin pagar</th><th>Deuda total</th></tr></thead>
    <tbody>${morososReales.slice(0,5).map(u=>{
      const r=state.comunidadData.residentes.find(x=>x.unidad_id===u.id);
      const d=calcDeudaAcumulada(u.id);
      return`<tr>
        <td style="font-weight:700">${deptoLabel(u)}</td>
        <td>${sanitize(r?.nombre||'—')}</td>
        <td><span class="badge ${d.mesesSinPagar>2?'badge-red':'badge-amber'}">${d.mesesSinPagar} mes(es)</span>${!d.mesActualPagado?'<span class="badge badge-red" style="margin-left:4px">+ mes actual</span>':''}</td>
        <td style="font-weight:800;color:var(--red)">${fmt(d.totalConMesActual)}</td>
      </tr>`;
    }).join('')}
    ${morososReales.length>5?`<tr><td colspan="4" style="text-align:center;color:#6b7280;font-size:11px;padding:8px">...y ${morososReales.length-5} más</td></tr>`:''}
    </tbody></table>
  </div>`:''}
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><span class="card-title">Estado cobros — ${m}</span></div>
      <div style="font-size:12px;color:#6b7280;margin-bottom:5px">${paidUnits.size} pagados · ${morose.length} sin pagar este mes</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--green)"></div></div>
      ${morose.length>0?`<div style="margin-top:6px;font-size:11px;color:var(--red);font-weight:600">⚠ ${morose.map(u=>`${deptoLabel(u)}`).join(', ')}</div>`:''}
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">Balance mes</span></div>
      <div class="stat-row"><span>Ingresos GC</span><span class="green" style="font-weight:700">${fmt(totalIn)}</span></div>
      <div class="stat-row"><span>Gastos</span><span class="red" style="font-weight:700">${fmt(totalOut)}</span></div>
      <div class="stat-row" style="font-weight:700"><span>Saldo</span><span class="${balance>=0?'green':'red'}">${fmt(balance)}</span></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><span class="card-title">Últimos movimientos</span></div>
    <table><thead><tr><th>Tipo</th><th>Descripción</th><th>Fecha</th><th>Monto</th></tr></thead>
    <tbody>${recents.length===0?`<tr><td colspan="4" class="empty">Sin movimientos este mes</td></tr>`:recents.map(r=>`<tr>
      <td><span class="badge ${r._t==='ingreso'?'badge-green':'badge-red'}">${r._t==='ingreso'?'💰':'📉'} ${r._t}</span></td>
      <td style="font-size:11px">${r._t==='ingreso'?`${deptoLabelById(r.unidad_id)} · ${state.comunidadData.residentes.find(x=>x.unidad_id===r.unidad_id)?.nombre||''}`:(r.label||r.description||'Gasto')}</td>
      <td style="font-size:11px">${fmtD(r.date)}</td>
      <td style="font-weight:700;color:${r._t==='ingreso'?'var(--green)':'var(--red)'}">
        ${r._t==='ingreso'?'+':'-'}${fmt(r.amount)}
      </td></tr>`).join('')}</tbody></table>
  </div>`;
}


function buildUnits(){
  const{unidades,residentes,estacionamientos,bodegas,edificios=[]}=state.comunidadData;
  const canManage=canManageUnits();
  return`
  <div class="page-header">
    <div><h2>Unidades</h2><p>${unidades.length} deptos · ${estacionamientos?.length||0} estac. · ${bodegas?.length||0} bodegas</p></div>
    ${canManage?`<button class="btn btn-primary" id="btnAddUnit">+ Agregar depto</button>`:''}
  </div>
  ${canManage?`<div class="card" style="margin-bottom:12px">
    <div class="card-header"><span class="card-title">🏢 Edificios de esta comunidad</span>
      <button class="btn btn-sm btn-primary" onclick="setState({modal:{type:'edificio'}})">+ Agregar edificio</button></div>
    ${edificios.length===0?`<p style="font-size:12px;color:#6b7280;padding:4px 0">Esta comunidad funciona como un solo edificio. Si tiene varias torres o edificios con distinta dirección que comparten los gastos, agrégalos aquí: así el depto 501 de la Torre A no se confunde con el 501 de la Torre B.</p>`:`
    <table><thead><tr><th>Edificio</th><th>Dirección</th><th>Deptos</th><th></th></tr></thead><tbody>
      ${edificios.map(e=>{const n=unidades.filter(u=>u.edificio_id===e.id).length;return`<tr><td><b>${sanitize(e.nombre)}</b></td><td>${sanitize(e.direccion||'—')}</td><td>${n}</td><td style="white-space:nowrap"><button class="btn btn-sm" onclick="editarEdificio('${e.id}')">✏️</button> <button class="btn btn-sm btn-danger" onclick="deleteEdificio('${e.id}')">🗑</button></td></tr>`;}).join('')}
    </tbody></table>`}
  </div>`:''}
  ${canManage?`<div id="unitForm" style="display:none" class="card">
      ${edificios.length>0?`<div class="form-group"><label class="form-label">Edificio *</label><select class="form-control" id="uEdificio">${edificios.map(e=>`<option value="${e.id}">${sanitize(e.nombre)}${e.direccion?' — '+sanitize(e.direccion):''}</option>`).join('')}</select></div>`:''}
    <div class="form-row-3">
      <div class="form-group"><label class="form-label">N° Depto *</label><input class="form-control" id="uNumber" placeholder="001"></div>
      <div class="form-group"><label class="form-label">Piso *</label><input class="form-control" id="uFloor" type="number" placeholder="1"></div>
      <div class="form-group"><label class="form-label">m² depto</label><input class="form-control" id="uSqm" type="number" placeholder="65"></div>
      <div class="form-group"><label class="form-label">Personas en el hogar <span style="font-size:10px;color:#9ca3af">(opcional)</span></label><input class="form-control" id="uPersonas" type="number" min="1" max="20" placeholder="Ej: 4"><div style="font-size:10px;color:#9ca3af;margin-top:2px">Solo para índice de hacinamiento — estadística agregada</div></div>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn btn-primary" id="btnSaveUnit">Guardar</button>
      <button class="btn" id="btnCancelUnit">Cancelar</button>
    </div>
  </div>`:''}
  <div class="card">
    <table><thead><tr><th>Depto</th><th>Piso</th><th>m²</th><th>Personas</th><th>GC mensual</th><th>Estacionamiento</th><th>Bodega</th><th>Residente</th>${canManage?'<th></th>':''}</tr></thead>
    <tbody>${unidades.length===0?`<tr><td colspan="${canManage?8:7}" class="empty">Sin unidades registradas</td></tr>`:unidades.map(u=>{
      const r=residentes.find(x=>x.unidad_id===u.id);
      const estac=estacionamientos?.find(e=>e.unidad_id===u.id);
      const bodega=bodegas?.find(b=>b.unidad_id===u.id);
      return`<tr>
        <td><b>${deptoLabel(u)}</b></td>
        <td>P${u.piso}</td>
        <td>${u.sqm?u.sqm+'m²':'—'}</td>
        <td>${u.personas_hogar?'<span class="badge badge-blue">'+u.personas_hogar+' pers.</span>':'<span style="color:#9ca3af">—</span>'}</td>
        <td>${u.monthly_fee?fmt(u.monthly_fee):'<span style="color:#9ca3af;font-size:11px">Sin definir</span>'}</td>
        <td>${estac?`<span class="badge badge-blue">${estac.numero}</span>`:'—'}</td>
        <td>${bodega?`<span class="badge badge-amber">${bodega.numero}</span>`:'—'}</td>
        <td>${r?`<span class="badge badge-green">${sanitize(r.nombre)}</span>`:'<span class="badge badge-gray">Disponible</span>'}</td>
        ${canManage?`<td style="white-space:nowrap">
          <button class="btn btn-sm" onclick="setState({modal:{type:'edit_unit',unit:${JSON.stringify(u).replace(/"/g,'&quot;')}}})" style="margin-right:4px">✏️</button>
          ${!r?`<button class="btn btn-sm btn-danger" onclick="deleteUnit('${u.id}')">🗑</button>`:''}
        </td>`:''}
      </tr>`;
    }).join('')}</tbody></table>
  </div>
  ${estacionamientos&&estacionamientos.length>0?`
  <div class="card">
    <div class="card-header"><span class="card-title">🅿️ Estacionamientos</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:6px">
      ${estacionamientos.map(e=>{
        const u=unidades.find(x=>x.id===e.unidad_id);
        return`<div style="background:${u?'#dbeafe':'#f3f4f6'};border-radius:6px;padding:4px 10px;font-size:12px">
          <b>${e.numero}</b>${u?` → ${deptoLabel(u)}`:'<span style="color:#9ca3af"> libre</span>'}
        </div>`;
      }).join('')}
    </div>
  </div>`:''}
  ${bodegas&&bodegas.length>0?`
  <div class="card">
    <div class="card-header"><span class="card-title">📦 Bodegas</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:6px">
      ${bodegas.map(b=>{
        const u=unidades.find(x=>x.id===b.unidad_id);
        return`<div style="background:${u?'#fef9c3':'#f3f4f6'};border-radius:6px;padding:4px 10px;font-size:12px">
          <b>${b.numero}</b>${u?` → ${deptoLabel(u)}`:'<span style="color:#9ca3af"> libre</span>'}
        </div>`;
      }).join('')}
    </div>
  </div>`:''}`;
}

function buildResidents(){
  const{residentes,unidades}=state.comunidadData;
  const availUnits=unidades.filter(u=>!residentes.some(r=>r.unidad_id===u.id));
  const curM=thisMonth();
  const roleLabel={residente:'Residente',presidente:'Presidente',tesorero:'Tesorero',admin:'Admin'};
  const roleBadge={residente:'badge-gray',presidente:'badge-purple',tesorero:'badge-amber',admin:'badge-blue'};
  return`
  <div class="page-header">
    <div><h2>Residentes</h2><p>${residentes.length} registrados</p></div>
    ${canManageUnits()?`<button class="btn btn-primary" id="btnAddResident">+ Nuevo residente</button>`:''}
  </div>
  ${canManageUnits()?`<div id="residentForm" style="display:none" class="card">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Nombre *</label><input class="form-control" id="rName"></div>
      <div class="form-group"><label class="form-label">RUT</label><input class="form-control" id="rRut" placeholder="12.345.678-9"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Email *</label><input class="form-control" id="rEmail" type="email"></div>
      <div class="form-group"><label class="form-label">Teléfono</label><input class="form-control" id="rPhone"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Unidad *</label>
        <select class="form-control" id="rUnit">
          <option value="">Seleccionar...</option>
          ${availUnits.map(u=>`<option value="${u.id}">${deptoLabel(u)} · P${u.piso}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Rol</label>
        <select class="form-control" id="rRole">
          <option value="residente">Residente</option>
          <option value="presidente">Presidente</option>
          <option value="tesorero">Tesorero</option>
          <option value="admin">Administrador</option>
        </select>
      </div>
    </div>
    <p style="font-size:11px;color:#64748b">Le enviaremos un correo de invitación para que defina su propia contraseña.</p>
    <div style="display:flex;gap:8px">
      <button class="btn btn-primary" id="btnSaveResident">Registrar</button>
      <button class="btn" id="btnCancelResident">Cancelar</button>
    </div>
  </div>`:''}
  <div class="card">
    <table><thead><tr><th>Residente</th><th>Rol</th><th>Unidad</th><th>GC mensual</th><th>Estado</th>${canManageUnits()?'<th>Acciones</th>':''}</tr></thead>
    <tbody>${residentes.map(r=>{
      const u=unidades.find(x=>x.id===r.unidad_id);
      const deuda=u?calcDeudaAcumulada(u.id):{mesesDeuda:[],totalDeuda:0,mesesSinPagar:0,mesActualPagado:true};
      const esMoroso=u?esUnidadMorosa(u.id):false;
      return`<tr>
        <td><div style="display:flex;align-items:center;gap:8px"><div class="avatar">${sanitize(r.nombre.charAt(0))}</div><div><div style="font-weight:600;font-size:12px">${sanitize(r.nombre)}</div><div style="font-size:10px;color:#6b7280">${sanitize(r.rut||'')}</div></div></div></td>
        <td><span class="badge ${roleBadge[r.rol]||'badge-gray'}">${roleLabel[r.rol]||r.rol}</span></td>
        <td>${u?`${deptoLabel(u)} P${u.piso}`:'—'}</td>
        <td>${u?.monthly_fee?fmt(u.monthly_fee):'<span style="color:#9ca3af;font-size:11px">Sin definir</span>'}</td>
        <td>
          ${esMoroso
            ?`<div><span class="badge badge-red">⚠ Moroso</span>
               ${deuda.mesesSinPagar>0?`<div style="font-size:10px;color:var(--red);margin-top:2px;font-weight:600">${deuda.mesesSinPagar} mes(es) · ${fmt(deuda.totalConMesActual)}</div>`:''}
               </div>`
            :`<span class="badge badge-green">✓ Al día</span>`}
        </td>
        ${canManageUnits()?`<td style="white-space:nowrap">
          ${deuda.tieneDeudaHistorica?`<button class="btn btn-sm btn-danger" onclick="setState({modal:{type:'ficha_deuda',unitId:'${u?.id}'}})" style="margin-right:4px" title="Ver ficha de deuda">📋</button>`:''}
          <button class="btn btn-sm btn-primary" onclick="setState({modal:{type:'manage_resident',resident:${JSON.stringify(r).replace(/"/g,'&quot;')}}})" style="margin-right:4px">🔑</button>
          <button class="btn btn-sm btn-danger" onclick="deleteResident('${r.id}','${sanitize(r.nombre)}')">🗑</button>
        </td>`:''}
      </tr>`;
    }).join('')}</tbody></table>
  </div>`;
}

function buildPayments(){
  const{pagos,residentes,unidades}=state.comunidadData;
  // Meses disponibles para el filtro
  const mesesDisp=[...new Set(pagos.map(p=>p.month))].sort().reverse();
  const selMesP=state.pagosMes||'todos';
  const pagosFiltrados=selMesP==='todos'?pagos:pagos.filter(p=>p.month===selMesP);
  const totalFiltrado=pagosFiltrados.reduce((s,p)=>s+p.amount,0);
  return`
  <div class="page-header">
    <div><h2>Ingresos — GC</h2><p>${pagos.length} pagos registrados</p></div>
    <button class="btn btn-primary" id="btnAddPayment">+ Registrar pago</button>
  </div>
  <div id="paymentForm" style="display:none" class="card">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Residente *</label>
        <select class="form-control" id="pResident" onchange="onResidentChange(this)">
          <option value="">Seleccionar...</option>
          ${residentes.map(r=>`<option value="${r.id}">${sanitize(r.nombre)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Unidad</label><input class="form-control" id="pUnit" readonly></div>
    </div>
    <div id="pFinesInfo" style="display:none" class="alert-bar alert-error"></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">GC mensual ($)</label><input class="form-control" id="pBase" readonly></div>
      <div class="form-group"><label class="form-label">Multas ($)</label><input class="form-control" id="pFinesAmt" readonly></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Total a pagar ($) *</label><input class="form-control" id="pAmount" type="number"></div>
      <div class="form-group"><label class="form-label">Fecha *</label><input class="form-control" id="pDate" type="date" value="${today()}"></div>
    </div>
    <div class="form-group"><label class="form-label">Método</label>
      <select class="form-control" id="pMethod">${['Transferencia','Efectivo','Débito','Crédito','Cheque'].map(m=>`<option>${m}</option>`).join('')}</select>
    </div>
    <div style="display:flex;gap:8px">
      <button class="btn btn-success" id="btnSavePayment">✓ Registrar y emitir comprobante</button>
      <button class="btn" id="btnCancelPayment">Cancelar</button>
    </div>
  </div>

  <!-- Filtro por mes -->
  <div class="card" style="padding:10px 14px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="font-size:12px;font-weight:600;color:#6b7280">Filtrar por mes:</span>
        <select class="form-control" style="width:auto;font-size:12px" onchange="setState({pagosMes:this.value})">
          <option value="todos" ${selMesP==='todos'?'selected':''}>Todos los meses</option>
          ${mesesDisp.map(m=>`<option value="${m}" ${m===selMesP?'selected':''}>${m}</option>`).join('')}
        </select>
      </div>
      <div style="font-size:12px;color:#6b7280">
        ${pagosFiltrados.length} pago${pagosFiltrados.length!==1?'s':''} ·
        <span style="font-weight:700;color:var(--green)">${fmt(totalFiltrado)}</span>
      </div>
    </div>
  </div>

  <div class="card">
    <table><thead><tr><th>Residente</th><th>Depto</th><th>Mes</th><th>Total</th><th>Método</th><th>Fecha</th><th></th></tr></thead>
    <tbody>${pagosFiltrados.length===0?`<tr><td colspan="7" class="empty">Sin pagos${selMesP!=='todos'?' para '+selMesP:''}</td></tr>`:pagosFiltrados.map(p=>{
      const r=residentes.find(x=>x.id===p.usuario_id);
      const u=unidades.find(x=>x.id===p.unidad_id);
      return`<tr>
        <td>${sanitize(r?.nombre||'—')}</td>
        <td><span class="badge badge-blue">${u?.numero||'—'}</span></td>
        <td><span class="badge badge-gray">${p.month}</span></td>
        <td style="font-weight:700;color:var(--green)">${fmt(p.amount)}</td>
        <td>${p.method}</td>
        <td>${fmtD(p.date)}</td>
        <td style="white-space:nowrap">
          <button class="btn btn-sm" onclick="viewReceipt('${p.id}')" style="margin-right:4px">Ver</button>
          <button class="btn btn-sm btn-danger" onclick="deletePago('${p.id}','${sanitize(r?.nombre||'')}','${p.month}')">🗑</button>
        </td>
      </tr>`;
    }).join('')}</tbody></table>
  </div>`;
}

function buildEmisionGC(){
  if(isConserje()) return buildConserjeGC();
  const{unidades,residentes,pagos,gastos,multas,estacionamientos,bodegas}=state.comunidadData;
  const com=state.selectedComunidad;
  const curM=thisMonth();
  const selMes=state.gcMes||curM;

  // Gastos del mes seleccionado
  const gastosM=gastos.filter(g=>g.month===selMes);
  const totalEgresos=gastosM.reduce((s,g)=>s+g.amount,0);
  const totalIngresos=pagos.filter(p=>p.month===selMes).reduce((s,p)=>s+p.amount,0);

  // Calcular prorrateo total (m²)
  const totalSqm=unidades.reduce((s,u)=>s+(u.sqm||0),0);

  // Gastos fijos vs prorrateo
  const gastosProrate=gastosM.filter(g=>g.prorate);
  const gastosFixed=gastosM.filter(g=>!g.prorate);
  const totalProrate=gastosProrate.reduce((s,g)=>s+g.amount,0);
  const totalFixed=gastosFixed.reduce((s,g)=>s+g.amount,0);

  // Agrupar gastos por categoría para el desglose
  const catMap={};
  gastosM.forEach(g=>{
    if(!catMap[g.label])catMap[g.label]={icon:g.icon,label:g.label,total:0,items:[]};
    catMap[g.label].total+=g.amount;
    catMap[g.label].items.push(g);
  });

  // Unidades con residentes
  const occupied=unidades.filter(u=>residentes.some(r=>r.unidad_id===u.id));

  // Meses disponibles
  const meses=[...new Set([...pagos.map(p=>p.month),...gastos.map(g=>g.month)])].sort().reverse();
  if(!meses.includes(curM))meses.unshift(curM);

  return`
  <div class="page-header">
    <div><h2>Emitir Liquidación de GC</h2><p>Genera la liquidación mensual para toda la comunidad</p></div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <select class="form-control" style="width:auto" id="gcMesSelect" onchange="setState({gcMes:this.value})">
        ${meses.map(m=>`<option value="${m}" ${m===selMes?'selected':''}>${m}</option>`).join('')}
      </select>
      <button class="btn btn-gold" onclick="window.print()">🖨 Imprimir / PDF</button>
      <button class="btn btn-primary" onclick="enviarGCTodos()">📩 Emitir a todos</button>
    </div>
  </div>

  ${totalEgresos===0?`<div style="background:#fef9c3;border:1px solid #fde047;border-radius:8px;padding:14px;margin-bottom:16px;font-size:13px;color:#854d0e">
    ⚠️ <b>Sin gastos registrados para ${selMes}.</b> Ve a "Gastos" e ingresa los egresos del mes antes de emitir la liquidación.
    <button class="btn btn-sm btn-warning" onclick="setState({view:'expenses'})" style="margin-left:12px">→ Ir a Gastos</button>
  </div>`:''}

  <!-- Resumen financiero del mes -->
  <div class="liq-gc-saldo-grid" style="margin-bottom:16px">
    <div class="liq-gc-saldo-card">
      <div class="liq-gc-saldo-label">Total ingresos</div>
      <div class="liq-gc-saldo-val" style="color:var(--green)">${fmt(totalIngresos)}</div>
      <div style="font-size:10px;color:#9ca3af;margin-top:2px">${pagos.filter(p=>p.month===selMes).length} pagos recibidos</div>
    </div>
    <div class="liq-gc-saldo-card">
      <div class="liq-gc-saldo-label">Total egresos</div>
      <div class="liq-gc-saldo-val" style="color:var(--red)">${fmt(totalEgresos)}</div>
      <div style="font-size:10px;color:#9ca3af;margin-top:2px">${gastosM.length} gastos registrados</div>
    </div>
    <div class="liq-gc-saldo-card">
      <div class="liq-gc-saldo-label">Saldo en caja</div>
      <div class="liq-gc-saldo-val" style="color:${totalIngresos-totalEgresos>=0?'var(--green)':'var(--red)'}">${fmt(totalIngresos-totalEgresos)}</div>
      <div style="font-size:10px;color:#9ca3af;margin-top:2px">Mes ${selMes}</div>
    </div>
  </div>

  <!-- LIQUIDACIÓN COMPLETA -->
  <div class="liq-gc" id="liquidacionGC">

    <!-- Header -->
    <div class="liq-gc-header">
      <div class="liq-gc-header-left">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
          ${LOGO_SVG.replace('viewBox','style="width:36px;height:36px" viewBox')}
          <div>
            <h2 style="font-size:18px;font-weight:900;color:#F8FAFC;margin:0">LIQUIDACIÓN DE GASTOS COMUNES</h2>
            <p style="font-size:11px;color:#94A3B8;margin:0">Período: ${selMes}</p>
          </div>
        </div>
        <div style="font-size:13px;font-weight:700;color:#F8FAFC">${sanitize(com?.nombre||'Comunidad')}</div>
        <div style="font-size:11px;color:#94A3B8">${sanitize(com?.direccion||'')} ${com?.ciudad?'· '+com.ciudad:''}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:10px;color:#E6B800;font-weight:600;margin-bottom:4px">Fecha de emisión</div>
        <div style="font-size:14px;font-weight:700;color:#fff">${new Date().toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'})}</div>
        <div style="font-size:10px;color:#94A3B8;margin-top:4px">Vecinoo · vecinoo.cl</div>
      </div>
    </div>

    <div class="liq-gc-body">

      <!-- RESUMEN FINANCIERO -->
      <div class="liq-gc-section">
        <div class="liq-gc-section-title">📊 RESUMEN FINANCIERO DEL PERÍODO</div>
        <table class="liq-gc-table">
          <thead><tr><th>Concepto</th><th style="text-align:right">Monto</th></tr></thead>
          <tbody>
            <tr><td>Total ingresos recaudados</td><td style="text-align:right;color:var(--green);font-weight:700">${fmt(totalIngresos)}</td></tr>
            <tr><td>Total egresos del período</td><td style="text-align:right;color:var(--red);font-weight:700">${fmt(totalEgresos)}</td></tr>
            ${Object.values(catMap).map(c=>`<tr><td style="padding-left:20px;color:#6b7280">${c.icon} ${c.label}</td><td style="text-align:right">${fmt(c.total)}</td></tr>`).join('')}
            <tr class="total-row"><td>SALDO EN CAJA</td><td style="text-align:right">${fmt(totalIngresos-totalEgresos)}</td></tr>
          </tbody>
        </table>
      </div>

      <!-- DESGLOSE DE EGRESOS -->
      ${gastosM.length>0?`<div class="liq-gc-section">
        <div class="liq-gc-section-title">📉 EGRESOS DETALLADOS — ${selMes}</div>
        <table class="liq-gc-table">
          <thead><tr><th>Categoría</th><th>Descripción</th><th>Tipo</th><th style="text-align:right">Monto</th></tr></thead>
          <tbody>
            ${gastosM.map((g,i)=>`<tr>
              <td>${g.icon} <b>${g.label}</b></td>
              <td>${g.description||'—'}</td>
              <td>${g.prorate?`<span style="background:#fef9c3;color:#854d0e;padding:1px 6px;border-radius:4px;font-size:10px">Prorrateo m²</span>`:`<span style="background:#f3f4f6;color:#374151;padding:1px 6px;border-radius:4px;font-size:10px">Fijo</span>`}</td>
              <td style="text-align:right;font-weight:700;color:var(--red)">${fmt(g.amount)}</td>
            </tr>`).join('')}
            <tr class="subtotal"><td colspan="3"><b>Total egresos</b></td><td style="text-align:right;color:var(--red)">${fmt(totalEgresos)}</td></tr>
          </tbody>
        </table>
      </div>`:''}

      <!-- COBROS POR UNIDAD -->
      <div class="liq-gc-section">
        <div class="liq-gc-section-title">🏠 COBROS POR UNIDAD — ${selMes}</div>
        <table class="liq-gc-table">
          <thead><tr><th>Unidad</th><th>Residente</th><th>Estac.</th><th>Bodega</th><th>m²</th><th>Prorrateo %</th><th>GC mensual</th><th>Multas</th><th style="text-align:right">Total a pagar</th><th>Estado</th></tr></thead>
          <tbody>
            ${unidades.map(u=>{
              const r=residentes.find(x=>x.unidad_id===u.id);
              const estac=estacionamientos?.find(e=>e.unidad_id===u.id);
              const bod=bodegas?.find(b=>b.unidad_id===u.id);
              const pagado=pagos.some(p=>p.unidad_id===u.id&&p.month===selMes);
              const pf=multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente'&&f.month===selMes);
              const finesAmt=pf.reduce((s,f)=>s+f.amount,0);
              const gc=u.monthly_fee||0;
              const pct=totalSqm>0&&u.sqm?((u.sqm/totalSqm)*100).toFixed(2):'—';
              const total=gc+finesAmt;
              return`<tr style="${pagado?'background:#f0fdf4':''}">
                <td><b>${deptoLabel(u)}</b><br><span style="font-size:10px;color:#9ca3af">P${u.piso}</span></td>
                <td>${r?r.nombre:'<span style="color:#9ca3af">Disponible</span>'}</td>
                <td>${estac?`<span style="font-size:10px;background:#dbeafe;color:#1e40af;padding:1px 5px;border-radius:3px">${estac.numero}</span>`:'—'}</td>
                <td>${bod?`<span style="font-size:10px;background:#fef9c3;color:#854d0e;padding:1px 5px;border-radius:3px">${bod.numero}</span>`:'—'}</td>
                <td>${u.sqm?u.sqm+'m²':'—'}</td>
                <td>${pct}%</td>
                <td>${gc?fmt(gc):'<span style="color:#9ca3af">Sin definir</span>'}</td>
                <td>${finesAmt>0?`<span style="color:var(--red);font-weight:700">${fmt(finesAmt)}</span>`:'—'}</td>
                <td style="text-align:right;font-weight:800;color:${total>0?'var(--navy)':'#9ca3af'}">${total>0?fmt(total):'—'}</td>
                <td><span style="padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;background:${pagado?'#d1fae5':'#fee2e2'};color:${pagado?'#065f46':'#991b1b'}">${pagado?'✓ Pagado':'⚠ Pendiente'}</span></td>
              </tr>`;
            }).join('')}
            <tr class="subtotal">
              <td colspan="8"><b>Total a recaudar</b></td>
              <td style="text-align:right;font-weight:800">${fmt(unidades.reduce((s,u)=>{
                const gc=u.monthly_fee||0;
                const pf=multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente'&&f.month===selMes).reduce((x,f)=>x+f.amount,0);
                return s+gc+pf;
              },0))}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- INGRESOS RECIBIDOS -->
      ${pagos.filter(p=>p.month===selMes).length>0?`<div class="liq-gc-section">
        <div class="liq-gc-section-title">💰 PAGOS RECIBIDOS — ${selMes}</div>
        <table class="liq-gc-table">
          <thead><tr><th>Depto</th><th>Residente</th><th>Fecha pago</th><th>Método</th><th style="text-align:right">Monto</th></tr></thead>
          <tbody>
            ${pagos.filter(p=>p.month===selMes).map(p=>{
              const r=residentes.find(x=>x.id===p.usuario_id);
              const u=unidades.find(x=>x.id===p.unidad_id);
              return`<tr><td><b>${deptoLabel(u)}</b></td><td>${sanitize(r?.nombre||'—')}</td><td>${fmtD(p.date)}</td><td>${p.method}</td><td style="text-align:right;font-weight:700;color:var(--green)">${fmt(p.amount)}</td></tr>`;
            }).join('')}
            <tr class="subtotal"><td colspan="4"><b>Total recaudado</b></td><td style="text-align:right;color:var(--green)">${fmt(totalIngresos)}</td></tr>
          </tbody>
        </table>
      </div>`:''}

      <!-- MOROSOS -->
      ${occupied.filter(u=>!pagos.some(p=>p.unidad_id===u.id&&p.month===selMes)).length>0?`<div class="liq-gc-section">
        <div class="liq-gc-section-title">⚠️ UNIDADES CON PAGO PENDIENTE</div>
        <table class="liq-gc-table">
          <thead><tr><th>Depto</th><th>Residente</th><th>Teléfono</th><th style="text-align:right">Monto pendiente</th></tr></thead>
          <tbody>
            ${occupied.filter(u=>!pagos.some(p=>p.unidad_id===u.id&&p.month===selMes)).map(u=>{
              const r=residentes.find(x=>x.unidad_id===u.id);
              const gc=u.monthly_fee||0;
              const pf=multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente'&&f.month===selMes).reduce((s,f)=>s+f.amount,0);
              return`<tr style="background:#fef2f2">
                <td><b>${deptoLabel(u)}</b></td>
                <td>${sanitize(r?.nombre||'—')}</td>
                <td style="color:#6b7280">${r?.phone||'—'}</td>
                <td style="text-align:right;font-weight:700;color:var(--red)">${gc?fmt(gc+pf):'Sin GC definido'}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`:''}

      <!-- OBSERVACIONES -->
      <div class="liq-gc-obs">
        <b>Observaciones de la administración</b><br><br>
        Estimados residentes, se adjunta la liquidación de gastos comunes correspondiente al período <b>${selMes}</b>.<br>
        Para consultas, contactar a la administración.<br><br>
        ${sanitize(com?.nombre||'')} · ${sanitize(com?.direccion||'')} · Emitido por <b>Vecinoo</b> · vecinoo.cl
      </div>

    </div><!-- end body -->

    <!-- Footer -->
    <div class="liq-gc-footer">
      <div>
        <div class="liq-gc-footer-brand">Veci<span>noo</span></div>
        <div style="font-size:10px;color:#6b7280">Todo tu edificio, en orden.</div>
      </div>
      <div style="font-size:11px;color:#6b7280;text-align:center">
        Liquidación generada el ${new Date().toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'})}
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;font-weight:700;color:#0F172A">${sanitize(com?.nombre||'')}</div>
        <div style="font-size:10px;color:#6b7280">Período: ${selMes}</div>
      </div>
    </div>

  </div><!-- end liq-gc -->

  <!-- Botones de acción abajo -->
  <div class="card" style="border-left:4px solid var(--gold)">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div>
        <div style="font-size:13px;font-weight:700">¿Listo para emitir?</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px">Imprime o descarga como PDF para compartir con la comunidad</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-gold" onclick="window.print()">🖨 Descargar PDF</button>
        <button class="btn btn-success" onclick="emitirGCTodos('${selMes}')">📩 Registrar emisión</button>
        <button class="btn btn-primary" onclick="viewLiqUnidad('${selMes}')">👤 Ver por residente</button>
      </div>
    </div>
  </div>`;
}

