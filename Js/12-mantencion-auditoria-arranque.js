// Vecinoo — Mantenciones, análisis de contratos, auditoría y arranque de la app. (Archivo 12 de 12; index.html los carga en orden.)
function diasHasta(fecha){
  if(!fecha)return 999;
  return Math.ceil((new Date(fecha)-new Date())/(1000*60*60*24));
}

// Modal nuevo/editar mantenimiento
function buildModalMantenimiento(mant){
  const editar = !!mant;
  const m = mant||{};
  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal modal-lg" style="max-width:600px">
      <div class="modal-header">
        <span class="modal-title">🔧 ${editar?'Editar mantenimiento':'Nuevo mantenimiento'}</span>
        <button class="close-btn" onclick="setState({modal:null})">×</button>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Categoría *</label>
          <select class="form-control" id="mn_cat">
            ${MANT_CATS.map(c=>`<option value="${c.id}" ${m.categoria===c.id?'selected':''}>${c.icon} ${c.label}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Nombre del servicio *</label>
          <input class="form-control" id="mn_nombre" value="${sanitize(m.nombre||'')}" placeholder="Ej: Revisión ascensor OTIS">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Proveedor / Empresa</label>
          <input class="form-control" id="mn_proveedor" value="${sanitize(m.proveedor||'')}" placeholder="Nombre empresa o persona">
        </div>
        <div class="form-group">
          <label class="form-label">Teléfono proveedor</label>
          <input class="form-control" id="mn_tel" value="${sanitize(m.telefono_proveedor||'')}" placeholder="+56 9 ...">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Monto del contrato ($)</label>
          <input class="form-control" id="mn_monto" type="number" value="${m.monto||''}" placeholder="0">
        </div>
        <div class="form-group">
          <label class="form-label">Periodicidad</label>
          <select class="form-control" id="mn_periodo">
            <option value="mensual" ${m.periodicidad==='mensual'?'selected':''}>Mensual</option>
            <option value="bimestral" ${m.periodicidad==='bimestral'?'selected':''}>Bimestral</option>
            <option value="trimestral" ${m.periodicidad==='trimestral'?'selected':''}>Trimestral</option>
            <option value="semestral" ${m.periodicidad==='semestral'?'selected':''}>Semestral</option>
            <option value="anual" ${m.periodicidad==='anual'?'selected':''}>Anual</option>
            <option value="unico" ${m.periodicidad==='unico'?'selected':''}>Único / Sin período</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Fecha último mantenimiento</label>
          <input class="form-control" id="mn_ultimo" type="date" value="${m.fecha_ultimo||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Fecha próximo mantenimiento *</label>
          <input class="form-control" id="mn_proximo" type="date" value="${m.fecha_proximo||''}">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Inicio contrato</label>
          <input class="form-control" id="mn_inicio" type="date" value="${m.fecha_inicio_contrato||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Vencimiento contrato</label>
          <input class="form-control" id="mn_vencimiento" type="date" value="${m.fecha_vencimiento_contrato||''}">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Descripción / Notas del contrato</label>
        <textarea class="form-control" id="mn_desc" rows="3" placeholder="Detalles del servicio, condiciones del contrato, trabajos incluidos...">${sanitize(m.descripcion||'')}</textarea>
      </div>

      <div style="background:#f0f4ff;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:11px;color:#374151;border-left:3px solid var(--navy)">
        🤖 <b>Tip:</b> Cuantos más detalles agregues (monto, proveedor, descripción), más preciso será el análisis del asistente IA al comparar con precios de mercado.
      </div>

      <div style="display:flex;gap:8px">
        <button class="btn btn-gold" style="font-weight:700" onclick="${editar?`guardarEditMantenimiento('${m.id}')`:'guardarMantenimiento()'}">
          ${editar?'💾 Guardar cambios':'✅ Guardar mantenimiento'}
        </button>
        <button class="btn" onclick="setState({modal:null})">Cancelar</button>
      </div>
    </div>
  </div>`;
}

// Acciones CRUD
window.guardarMantenimiento = async () => {
  const nombre = document.getElementById('mn_nombre')?.value?.trim();
  const cat    = document.getElementById('mn_cat')?.value;
  const proximo= document.getElementById('mn_proximo')?.value;
  if(!nombre||!proximo){showAlert('Completa nombre y fecha próxima','error');return;}
  const data={
    comunidad_id: state.selectedComunidad?.id,
    categoria: cat,
    nombre,
    proveedor:     document.getElementById('mn_proveedor')?.value||'',
    telefono_proveedor: document.getElementById('mn_tel')?.value||'',
    monto:         parseInt(document.getElementById('mn_monto')?.value)||null,
    periodicidad:  document.getElementById('mn_periodo')?.value,
    fecha_ultimo:  document.getElementById('mn_ultimo')?.value||null,
    fecha_proximo: proximo,
    fecha_inicio_contrato:     document.getElementById('mn_inicio')?.value||null,
    fecha_vencimiento_contrato:document.getElementById('mn_vencimiento')?.value||null,
    descripcion:   document.getElementById('mn_desc')?.value||'',
    estado:'activo',
    created_at: new Date().toISOString(),
  };
  const{data:ins,error}=await sb.from('mantenimientos').insert(data).select();
  if(error){showAlert('Error al guardar: '+error.message,'error');return;}
  const mantenimientos=[...(state.comunidadData.mantenimientos||[]),...ins];
  auditLog('MANT_CREADO',`${ins[0].nombre} · ${ins[0].proveedor||'sin proveedor'} · ${ins[0].monto?fmt(ins[0].monto):'sin monto'}`,{referencia_id:ins[0].id,tabla:'mantenimientos'});
  setState({comunidadData:{...state.comunidadData,mantenimientos},modal:null});
  showAlert('✅ Mantenimiento guardado');
  _alertarMantenimiento(ins[0]);
};

window.guardarEditMantenimiento = async id => {
  const _oldMant=state.comunidadData.mantenimientos?.find(m=>m.id===id)||{};
  const updates={
    categoria:   document.getElementById('mn_cat')?.value,
    nombre:      document.getElementById('mn_nombre')?.value?.trim(),
    proveedor:   document.getElementById('mn_proveedor')?.value||'',
    telefono_proveedor: document.getElementById('mn_tel')?.value||'',
    monto:       parseInt(document.getElementById('mn_monto')?.value)||null,
    periodicidad:document.getElementById('mn_periodo')?.value,
    fecha_ultimo:document.getElementById('mn_ultimo')?.value||null,
    fecha_proximo:document.getElementById('mn_proximo')?.value,
    fecha_inicio_contrato:document.getElementById('mn_inicio')?.value||null,
    fecha_vencimiento_contrato:document.getElementById('mn_vencimiento')?.value||null,
    descripcion: document.getElementById('mn_desc')?.value||'',
  };
  if(!updates.nombre||!updates.fecha_proximo){showAlert('Completa campos obligatorios','error');return;}
  await sb.from('mantenimientos').update(updates).eq('id',id);
  const mantenimientos=(state.comunidadData.mantenimientos||[]).map(m=>m.id===id?{...m,...updates}:m);
  const _mOld=state.comunidadData.mantenimientos.find(m=>m.id===id);
  auditLog('MANT_EDITADO',`${sanitize(updates.nombre||_mOld?.nombre||id)} actualizado`,{referencia_id:id,tabla:'mantenimientos'});
  setState({comunidadData:{...state.comunidadData,mantenimientos},modal:null});
  auditLog('MANT_EDITADO',`Mantenimiento actualizado`,{referencia_id:id,tabla:'mantenimientos'});
  showAlert('✅ Mantenimiento actualizado');
};

window.editarMantenimiento = id => {
  const m = state.comunidadData.mantenimientos.find(x=>x.id===id);
  if(m) setState({modal:{type:'editar_mantenimiento',mant:m}});
};

window.completarMantenimiento = async id => {
  const m = state.comunidadData.mantenimientos.find(x=>x.id===id);
  if(!m)return;
  // Calcular siguiente fecha según periodicidad
  const sig = _siguienteFecha(m.fecha_proximo||today(), m.periodicidad);
  const updates={
    estado: sig ? 'activo' : 'completado',
    fecha_ultimo: m.fecha_proximo||today(),
    fecha_completado: today(),
    fecha_proximo: sig||null,
  };
  await sb.from('mantenimientos').update(updates).eq('id',id);
  const mantenimientos=(state.comunidadData.mantenimientos||[]).map(x=>x.id===id?{...x,...updates}:x);
  auditLog('MANT_COMPLETADO',`${sanitize(m.nombre)} realizado. ${sig?'Próximo: '+fmtD(sig):'Sin recurrencia'}`,{referencia_id:id,tabla:'mantenimientos'});
  setState({comunidadData:{...state.comunidadData,mantenimientos}});
  showAlert(sig?`✅ Realizado. Próximo: ${fmtD(sig)}`:'✅ Mantenimiento completado');
};

window.eliminarMantenimiento = id => setState({modal:{type:'confirm',message:'¿Eliminar este mantenimiento?',onConfirm:`doEliminarMantenimiento('${id}')`}});
window.doEliminarMantenimiento = async id => {
  await sb.from('mantenimientos').delete().eq('id',id);
  const mantenimientos=(state.comunidadData.mantenimientos||[]).filter(m=>m.id!==id);
  setState({comunidadData:{...state.comunidadData,mantenimientos},modal:null});
  showAlert('Eliminado');
};

function _siguienteFecha(fecha, periodicidad){
  if(!periodicidad||periodicidad==='unico')return null;
  const d=new Date(fecha);
  const map={mensual:1,bimestral:2,trimestral:3,semestral:6,anual:12};
  const meses=map[periodicidad]||0;
  if(!meses)return null;
  d.setMonth(d.getMonth()+meses);
  return d.toISOString().split('T')[0];
}

async function _alertarMantenimiento(m){
  if(!m?.fecha_proximo)return;
  const dias=diasHasta(m.fecha_proximo);
  if(dias<=30){
    const titulo=`Mantenimiento próximo: ${sanitize(m.nombre)}`;
    const desc=`${sanitize(m.nombre)} (${m.proveedor||'sin proveedor'}) está programado para el ${fmtD(m.fecha_proximo)} — en ${dias} día(s).`;
    await sb.from('alertas').insert({
      comunidad_id:state.selectedComunidad?.id,
      tipo:'mantencion',titulo,descripcion:desc,
      date:today(),time:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}),
      status:'activa',
    }).catch(()=>{});
  }
}

// Verificación diaria de mantenimientos al cargar la app
async function checkMantenimientosVencidos(){
  const mants=state.comunidadData.mantenimientos||[];
  if(!mants.length||!isFullAccess())return;
  const urgentes=mants.filter(m=>m.estado==='activo'&&m.fecha_proximo&&diasHasta(m.fecha_proximo)<=14);
  urgentes.forEach(m=>{
    notifLocal('🔧 Mantenimiento próximo',`${sanitize(m.nombre)} — ${fmtD(m.fecha_proximo)}`,'🔧');
  });
}

// Análisis de contratos con IA local (abre modal)
function analizarContratoIA(mantId){
  const m=state.comunidadData.mantenimientos.find(x=>x.id===mantId);
  if(!m){showAlert('Contrato no encontrado','error');return;}
  setState({modal:{type:'analisis_contrato',mant:m}});
}
window.analizarContratoIA=analizarContratoIA;

// Análisis global de TODOS los contratos con Claude API
window.analizarTodosContratosIA = () => {
  setState({modal:{type:'analisis_global_ia'}});
};

function buildModalAnalisisGlobalIA(){
  const mants = state.comunidadData.mantenimientos||[];
  const com = state.selectedComunidad;
  const iaGlobalId = 'ia_global_analisis';
  const hoy = today();
  const vencidos = mants.filter(m=>m.fecha_proximo&&m.fecha_proximo<hoy&&m.estado!=='completado');
  const proximos = mants.filter(m=>m.fecha_proximo&&m.fecha_proximo>=hoy&&diasHasta(m.fecha_proximo)<=30);
  const porVencer = mants.filter(m=>m.fecha_vencimiento_contrato&&diasHasta(m.fecha_vencimiento_contrato)<=60&&diasHasta(m.fecha_vencimiento_contrato)>=0);

  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal modal-lg" style="max-width:680px;max-height:95vh;overflow-y:auto">
      <div class="modal-header">
        <span class="modal-title">🤖 Análisis global de contratos — IA</span>
        <button class="close-btn" onclick="setState({modal:null})">×</button>
      </div>

      <!-- Resumen rápido -->
      <div class="metrics" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px">
        <div class="metric"><div class="metric-label">Total contratos</div><div class="metric-value blue">${mants.length}</div></div>
        <div class="metric"><div class="metric-label">🚨 Vencidos</div><div class="metric-value red">${vencidos.length}</div></div>
        <div class="metric"><div class="metric-label">⚠️ Próximos 30d</div><div class="metric-value amber">${proximos.length}</div></div>
        <div class="metric"><div class="metric-label">📋 Por renovar</div><div class="metric-value gold">${porVencer.length}</div></div>
      </div>

      ${mants.length===0?`<div style="background:#fffbeb;border-radius:8px;padding:16px;font-size:13px;color:#92400e;text-align:center">
        ⚠️ No hay contratos registrados. Agrega tus contratos de mantención primero.
        <br><button class="btn btn-sm btn-gold" style="margin-top:10px" onclick="setState({modal:{type:'nuevo_mantenimiento'}})">+ Agregar primer contrato</button>
      </div>`:`
      <div style="background:#f0f4ff;border:1px solid #c7d2fe;border-radius:8px;padding:12px 14px;margin-bottom:14px;font-size:12px;color:#374151">
        🤖 El asistente IA analizará <b>${mants.length} contrato(s)</b> de ${sanitize(com?.nombre||'tu edificio')}, comparará precios con el mercado chileno actual, identificará riesgos y generará recomendaciones priorizadas.
      </div>

      <div id="${iaGlobalId}" style="background:#f8fafc;border:1px solid #e5e5e5;border-radius:8px;padding:16px;min-height:100px;font-size:13px;line-height:1.7;color:#374151">
        <div style="text-align:center;color:#9ca3af;padding:20px 0">
          Haz clic en "Analizar todos los contratos" para comenzar.
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button class="btn btn-purple" style="font-weight:700" onclick="ejecutarAnalisisGlobalIA('${iaGlobalId}')">
          🤖 Analizar todos los contratos
        </button>
        <button class="btn btn-warning" onclick="generarAlertasAutomaticas()" title="Crear alertas para contratos vencidos y por vencer">
          🔔 Generar alertas automáticas
        </button>
        <button class="btn" onclick="setState({modal:null})">Cerrar</button>
      </div>`}
    </div>
  </div>`;
}

window.ejecutarAnalisisGlobalIA = async (contenedorId) => {
  const mants = state.comunidadData.mantenimientos||[];
  const com = state.selectedComunidad;
  const contenedor = document.getElementById(contenedorId);
  if(!contenedor||!mants.length)return;

  contenedor.innerHTML=`<div style="text-align:center;padding:20px"><span class="spinner"></span> <span style="color:#6b7280;font-size:12px">Analizando ${mants.length} contratos...</span></div>`;

  const hoy = today();
  const resumen = mants.map(m=>{
    const cat = MANT_CATS.find(c=>c.id===m.categoria)||{label:m.categoria||'Otro'};
    const diasMant = m.fecha_proximo?diasHasta(m.fecha_proximo):null;
    const diasVenc = m.fecha_vencimiento_contrato?diasHasta(m.fecha_vencimiento_contrato):null;
    return `- ${cat.label}: "${sanitize(m.nombre)}" | Proveedor: ${m.proveedor||'no especificado'} | Monto: ${m.monto?'$'+m.monto.toLocaleString('es-CL'):'no especificado'} | Periodicidad: ${m.periodicidad||'no especificada'} | Próximo: ${diasMant!==null?diasMant+' días':'no definido'} | Vence contrato: ${diasVenc!==null?diasVenc+' días':'no definido'} | Estado: ${m.estado||'activo'}`;
  }).join('\n');

  const prompt=`Eres experto en administración de condominios en Chile.
Analiza el portafolio completo de contratos de mantenimiento del edificio "${sanitize(com?.nombre||'Comunidad')}" (${com?.ciudad||'Chile'}) y entrega:

1. 🚨 URGENCIAS: ¿Qué requiere atención inmediata? (vencidos, contratos por expirar)
2. 💰 ANÁLISIS DE COSTOS: ¿El gasto total en mantenimiento es razonable para un edificio en Chile? ¿Algún contrato parece fuera de precio?
3. 📋 CONTRATOS FALTANTES: ¿Qué servicios esenciales le faltan registrar a este edificio?
4. 🔄 RECOMENDACIONES: Las 3 acciones más importantes que debería tomar el administrador esta semana.
5. 📊 RESUMEN EJECUTIVO: Una línea con el estado general del plan de mantenimiento.

Contratos registrados (${mants.length}):
${resumen}

Responde en español con HTML simple (<b>, <br>, listas con •). Sé directo y práctico.`;

  try{
    let reply='';
    const res=await fetch(`${SUPABASE_URL}/functions/v1/chat-vecinoo`,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${SUPABASE_KEY}`},
      body:JSON.stringify({messages:[{role:'user',content:prompt}],max_tokens:1000})
    });
    if(res.ok){const data=await res.json();reply=data.content?.[0]?.text||data.reply||'';}
    if(!reply){reply='⚠ El análisis IA requiere la Edge Function de Supabase. Por ahora usa el botón 🤖 por contrato para ver análisis individual con precios de mercado.';}
    contenedor.innerHTML=`
      <div style="font-size:11px;color:#6b7280;margin-bottom:10px;display:flex;align-items:center;gap:6px">
        <span style="background:var(--navy);color:#E6B800;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700">🤖 Análisis IA Global</span>
        <span>${sanitize(com?.nombre||'')} · ${new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'})}</span>
      </div>
      <div style="line-height:1.7">${reply}</div>
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e5e5e5">
        <button class="btn btn-sm" onclick="ejecutarAnalisisGlobalIA('${contenedorId}')">🔄 Nuevo análisis</button>
        <button class="btn btn-sm btn-warning" onclick="generarAlertasAutomaticas()" style="margin-left:6px">🔔 Generar alertas automáticas</button>
      </div>`;
  }catch(e){
    contenedor.innerHTML=`<div style="color:var(--red);font-size:12px">⚠ Error al conectar. Verifica tu conexión.</div>`;
  }
};

// Generar alertas automáticas para todos los contratos urgentes
window.generarAlertasAutomaticas = async () => {
  const mants = state.comunidadData.mantenimientos||[];
  const hoy = today();
  const urgentes = mants.filter(m=>{
    const diasM = m.fecha_proximo?diasHasta(m.fecha_proximo):null;
    const diasV = m.fecha_vencimiento_contrato?diasHasta(m.fecha_vencimiento_contrato):null;
    return (diasM!==null&&diasM<=30)||(diasV!==null&&diasV<=60);
  });
  if(!urgentes.length){showAlert('No hay contratos urgentes. Todo está al día ✅','success');return;}

  let creadas=0;
  for(const m of urgentes){
    const diasM=m.fecha_proximo?diasHasta(m.fecha_proximo):null;
    const diasV=m.fecha_vencimiento_contrato?diasHasta(m.fecha_vencimiento_contrato):null;
    let titulo='',desc='';
    if(diasM!==null&&diasM<=0){
      titulo=`🚨 Mantenimiento vencido: ${sanitize(m.nombre)}`;
      desc=`El mantenimiento de ${sanitize(m.nombre)} venció hace ${Math.abs(diasM)} día(s). Proveedor: ${m.proveedor||'no especificado'}.`;
    } else if(diasM!==null&&diasM<=30){
      titulo=`⚠️ Mantenimiento próximo: ${sanitize(m.nombre)}`;
      desc=`${sanitize(m.nombre)} está programado en ${diasM} día(s) (${fmtD(m.fecha_proximo)}). Proveedor: ${m.proveedor||'no especificado'}.`;
    } else if(diasV!==null&&diasV<=0){
      titulo=`🚨 Contrato vencido: ${sanitize(m.nombre)}`;
      desc=`El contrato de ${sanitize(m.nombre)} venció hace ${Math.abs(diasV)} día(s). Renovar urgente.`;
    } else if(diasV!==null&&diasV<=60){
      titulo=`📋 Contrato por vencer: ${sanitize(m.nombre)}`;
      desc=`El contrato de ${sanitize(m.nombre)} vence en ${diasV} día(s) (${fmtD(m.fecha_vencimiento_contrato)}). Considerar renovación.`;
    }
    if(!titulo)continue;
    const{error}=await sb.from('alertas').insert({
      comunidad_id:state.selectedComunidad?.id,
      tipo:'mantencion',titulo,descripcion:desc,
      date:hoy,time:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}),
      status:'activa',
    });
    if(!error)creadas++;
  }
  showAlert(`🔔 ${creadas} alerta(s) de mantenimiento creadas en Alertas comunitarias`,'success');
  setState({modal:null});
};

function buildModalAnalisisContrato(mant){
  const cat=MANT_CATS.find(c=>c.id===mant.categoria)||{icon:'🔧',label:mant.categoria};
  // Precios de referencia del mercado chileno (estimados CLP)
  const mercado={
    ascensor:   {min:80000,  max:250000, unidad:'mensual', nota:'Mantención preventiva, incluye revisión técnica'},
    piscina:    {min:60000,  max:180000, unidad:'mensual', nota:'Limpieza + tratamiento químico'},
    gas:        {min:50000,  max:150000, unidad:'mensual', nota:'Revisión calderas y redes'},
    electrico:  {min:40000,  max:120000, unidad:'mensual', nota:'Revisión tableros y alumbrado'},
    agua:       {min:35000,  max:100000, unidad:'mensual', nota:'Bombas de agua y red'},
    cerrajeria: {min:15000,  max:50000,  unidad:'mensual', nota:'Mantención puertas y cerraduras'},
    jardineria: {min:30000,  max:120000, unidad:'mensual', nota:'Poda, riego y cuidado de áreas verdes'},
    limpieza:   {min:180000, max:600000, unidad:'mensual', nota:'Aseo de áreas comunes diario'},
    pintura:    {min:200000, max:800000, unidad:'anual',   nota:'Pintura de fachada y áreas comunes'},
    estructura: {min:150000, max:500000, unidad:'anual',   nota:'Revisión estructural e impermeabilización'},
    incendios:  {min:25000,  max:80000,  unidad:'semestral',nota:'Recarga y revisión de extintores'},
    otro:       {min:30000,  max:200000, unidad:'mensual', nota:'Variable según servicio'},
  };
  const ref=mercado[mant.categoria]||mercado.otro;
  const monto=mant.monto||0;
  let evaluacion=''; let color=''; let icono='';
  if(monto>0){
    if(monto<ref.min){evaluacion=`El monto <b>${fmt(monto)}</b> está <b>por debajo</b> del rango de mercado. Podría indicar un servicio incompleto o proveedor de bajo costo.`;color='#fffbeb';icono='⚠️';}
    else if(monto>ref.max){evaluacion=`El monto <b>${fmt(monto)}</b> está <b>sobre</b> el rango de mercado. Se recomienda cotizar con al menos 2 proveedores más.`;color='#fff1f2';icono='🔴';}
    else{evaluacion=`El monto <b>${fmt(monto)}</b> está <b>dentro del rango de mercado</b>. El precio parece razonable.`;color='#f0fdf4';icono='✅';}
  }
  const dias=mant.fecha_proximo?diasHasta(mant.fecha_proximo):null;
  const diasVenc=mant.fecha_vencimiento_contrato?diasHasta(mant.fecha_vencimiento_contrato):null;
  const iaAnalisisId=`ia_analisis_${mant.id}`;

  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal modal-lg" style="max-width:620px;max-height:95vh;overflow-y:auto">
      <div class="modal-header">
        <span class="modal-title">🤖 Análisis — ${cat.icon} ${sanitize(mant.nombre)}</span>
        <button class="close-btn" onclick="setState({modal:null})">×</button>
      </div>

      <!-- Datos del contrato -->
      <div style="background:#f8fafc;border:1px solid #e5e5e5;border-radius:8px;padding:14px;margin-bottom:14px">
        <div style="font-weight:700;margin-bottom:8px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.05em">📋 Contrato actual</div>
        ${[
          ['Servicio',     sanitize(mant.nombre)],
          ['Categoría',    cat.icon+' '+cat.label],
          ['Proveedor',    sanitize(mant.proveedor||'—')],
          ['Teléfono',     sanitize(mant.telefono_proveedor||'—')],
          ['Monto',        mant.monto?fmt(mant.monto):'No especificado'],
          ['Periodicidad', mant.periodicidad||'—'],
          ['Próximo mant.',mant.fecha_proximo?`${fmtD(mant.fecha_proximo)} (en ${dias} días)`:'—'],
          ['Vence contrato',mant.fecha_vencimiento_contrato?`${fmtD(mant.fecha_vencimiento_contrato)}${diasVenc!==null?` (en ${diasVenc} días)`:''}`:'—'],
        ].map(([k,v])=>`<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #f1f5f9;font-size:12px"><span style="color:#6b7280">${k}</span><span style="font-weight:600">${v}</span></div>`).join('')}
      </div>

      <!-- Comparación precios mercado -->
      <div style="font-weight:700;font-size:13px;margin-bottom:8px">📊 Comparación con el mercado (referencia Chile ${new Date().getFullYear()})</div>
      <div style="background:#f8fafc;border:1px solid #e5e5e5;border-radius:8px;padding:14px;margin-bottom:14px">
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;text-align:center;margin-bottom:12px">
          <div><div style="font-size:10px;color:#6b7280;font-weight:600;text-transform:uppercase">Mín. mercado</div><div style="font-size:16px;font-weight:700;color:var(--green)">${fmt(ref.min)}</div><div style="font-size:10px;color:#9ca3af">${ref.unidad}</div></div>
          <div style="border:2px solid ${mant.monto?'var(--navy)':'#e5e5e5'};border-radius:8px;padding:6px"><div style="font-size:10px;color:#6b7280;font-weight:600;text-transform:uppercase">Tu contrato</div><div style="font-size:16px;font-weight:700;color:var(--navy)">${mant.monto?fmt(mant.monto):'—'}</div><div style="font-size:10px;color:#9ca3af">${mant.periodicidad||'—'}</div></div>
          <div><div style="font-size:10px;color:#6b7280;font-weight:600;text-transform:uppercase">Máx. mercado</div><div style="font-size:16px;font-weight:700;color:var(--red)">${fmt(ref.max)}</div><div style="font-size:10px;color:#9ca3af">${ref.unidad}</div></div>
        </div>
        ${monto>0?`<div style="background:${color};border-radius:6px;padding:10px 12px;font-size:12px">${icono} ${evaluacion}</div>`:'<div style="font-size:12px;color:#6b7280">Agrega el monto del contrato para comparar precios.</div>'}
        <div style="font-size:10px;color:#9ca3af;margin-top:6px">📍 ${sanitize(ref.nota)}. Referencia estimada para edificios en Chile.</div>
      </div>

      <!-- Alertas automáticas -->
      ${[
        dias!==null&&dias<=30&&dias>=0?`<div style="background:#fffbeb;border-left:3px solid var(--gold);padding:8px 12px;border-radius:4px;font-size:12px;margin-bottom:6px">⚠️ Próximo mantenimiento en <b>${dias} días</b> (${fmtD(mant.fecha_proximo)})</div>`:'',
        dias!==null&&dias<0?`<div style="background:#fee2e2;border-left:3px solid var(--red);padding:8px 12px;border-radius:4px;font-size:12px;margin-bottom:6px">🚨 Mantenimiento <b>vencido</b> hace ${Math.abs(dias)} día(s). Requiere atención inmediata.</div>`:'',
        diasVenc!==null&&diasVenc<=60&&diasVenc>=0?`<div style="background:#fffbeb;border-left:3px solid var(--gold);padding:8px 12px;border-radius:4px;font-size:12px;margin-bottom:6px">📋 Contrato vence en <b>${diasVenc} días</b>. Considera renovar o cotizar.</div>`:'',
        diasVenc!==null&&diasVenc<0?`<div style="background:#fee2e2;border-left:3px solid var(--red);padding:8px 12px;border-radius:4px;font-size:12px;margin-bottom:6px">🚨 Contrato <b>vencido</b> hace ${Math.abs(diasVenc)} día(s). Requiere renovación urgente.</div>`:'',
      ].filter(Boolean).join('')}

      <!-- Análisis IA con Claude -->
      <div style="font-weight:700;font-size:13px;margin-bottom:8px">🤖 Análisis inteligente con IA</div>
      <div id="${iaAnalisisId}" style="background:#f8fafc;border:1px solid #e5e5e5;border-radius:8px;padding:14px;min-height:80px;font-size:13px;line-height:1.6;color:#374151">
        <div style="text-align:center;color:#9ca3af;padding:16px 0">
          Haz clic en "Analizar con IA" para obtener un análisis detallado de este contrato, comparación de precios de mercado y recomendaciones personalizadas.
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button class="btn btn-purple" onclick="ejecutarAnalisisIAContrato('${mant.id}','${iaAnalisisId}')">
          🤖 Analizar con IA
        </button>
        ${isFullAccess()?`<button class="btn btn-primary" onclick="editarMantenimiento('${mant.id}');setState({modal:null})">✏️ Editar contrato</button>`:''}
        <button class="btn" onclick="setState({modal:null})">Cerrar</button>
      </div>
    </div>
  </div>`;
}

// Análisis IA real con Claude API
window.ejecutarAnalisisIAContrato = async (mantId, contenedorId) => {
  const mant = state.comunidadData.mantenimientos.find(x=>x.id===mantId);
  if(!mant)return;
  const cat = MANT_CATS.find(c=>c.id===mant.categoria)||{icon:'🔧',label:mant.categoria||'General'};
  const com = state.selectedComunidad;
  const contenedor = document.getElementById(contenedorId);
  if(!contenedor)return;

  contenedor.innerHTML=`<div style="text-align:center;padding:16px"><span class="spinner"></span> <span style="color:#6b7280;font-size:12px">Analizando con IA...</span></div>`;

  // Contexto del contrato para Claude
  const prompt=`Eres un experto en administración de condominios y edificios en Chile.
Analiza el siguiente contrato de mantenimiento y proporciona:
1. Evaluación del precio en relación al mercado chileno actual
2. ¿El servicio parece completo para esta categoría?
3. Riesgos o puntos de atención
4. Recomendaciones concretas (máximo 3)
5. Pregunta clave que el administrador debería hacerle al proveedor

Comunidad: ${sanitize(com?.nombre||'Edificio')} — ${com?.ciudad||'Chile'}
Categoría: ${cat.icon} ${cat.label}
Servicio: ${sanitize(mant.nombre)}
Proveedor: ${mant.proveedor||'No especificado'}
Monto del contrato: ${mant.monto?'$'+mant.monto.toLocaleString('es-CL'):'No especificado'}
Periodicidad: ${mant.periodicidad||'No especificada'}
Descripción/Notas: ${sanitize(mant.descripcion||'Sin descripción')}
Fecha próximo mantenimiento: ${mant.fecha_proximo||'No definida'}
Fecha vencimiento contrato: ${mant.fecha_vencimiento_contrato||'No definida'}
Días para próximo mantenimiento: ${mant.fecha_proximo?diasHasta(mant.fecha_proximo)+' días':'N/A'}
Días para vencimiento contrato: ${mant.fecha_vencimiento_contrato?diasHasta(mant.fecha_vencimiento_contrato)+' días':'N/A'}

Responde en español, de forma clara y útil para un administrador de edificio. Usa HTML simple (negrita <b>, párrafos) para formatear la respuesta. Sé específico con los montos en CLP.`;

  try{
    let reply='';
    const res=await fetch(`${SUPABASE_URL}/functions/v1/chat-vecinoo`,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${SUPABASE_KEY}`},
      body:JSON.stringify({messages:[{role:'user',content:prompt}],max_tokens:800})
    });
    if(res.ok){const data=await res.json();reply=data.content?.[0]?.text||data.reply||'';}
    if(!reply){reply=generarAnalisisLocalContrato(mant);}
    contenedor.innerHTML=`
      <div style="font-size:11px;color:#6b7280;margin-bottom:8px;display:flex;align-items:center;gap:6px">
        <span style="background:var(--navy);color:#E6B800;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700">🤖 Análisis IA</span>
        <span>Generado por Claude · ${new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'})}</span>
      </div>
      <div style="line-height:1.7">${reply}</div>
      <div style="margin-top:10px;padding-top:10px;border-top:1px solid #e5e5e5">
        <button class="btn btn-sm" onclick="ejecutarAnalisisIAContrato('${mantId}','${contenedorId}')">🔄 Nuevo análisis</button>
        <button class="btn btn-sm btn-success" onclick="generarAlertaDesdeIA('${mantId}')" style="margin-left:6px">🔔 Crear alerta de renovación</button>
      </div>`;
  }catch(e){
    contenedor.innerHTML=`<div style="color:var(--red);font-size:12px">⚠ Error al conectar con la IA. Verifica tu conexión e intenta de nuevo.</div>`;
  }
};

// Generar alerta de renovación desde el análisis IA
window.generarAlertaDesdeIA = async (mantId) => {
  const m = state.comunidadData.mantenimientos.find(x=>x.id===mantId);
  if(!m)return;
  const cat = MANT_CATS.find(c=>c.id===m.categoria)||{icon:'🔧',label:m.categoria};
  const diasVenc = m.fecha_vencimiento_contrato?diasHasta(m.fecha_vencimiento_contrato):null;
  const diasMant = m.fecha_proximo?diasHasta(m.fecha_proximo):null;

  const tipo = diasVenc!==null&&diasVenc<=60?'Renovación de contrato':'Mantenimiento programado';
  const titulo = `${tipo}: ${sanitize(m.nombre)}`;
  const desc = [
    m.proveedor?`Proveedor: ${m.proveedor}.`:'',
    diasMant!==null?`Próximo mantenimiento en ${diasMant} días (${fmtD(m.fecha_proximo)}).`:'',
    diasVenc!==null?`Contrato vence en ${diasVenc} días (${fmtD(m.fecha_vencimiento_contrato)}).`:'',
    m.monto?`Monto actual: ${fmt(m.monto)} ${m.periodicidad||''}.`:'',
  ].filter(Boolean).join(' ');

  const{error}=await sb.from('alertas').insert({
    comunidad_id:state.selectedComunidad?.id,
    tipo:'mantencion', titulo, descripcion:desc,
    date:today(), time:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}),
    status:'activa',
  });
  if(error){showAlert('Error al crear alerta: '+error.message,'error');return;}
  showAlert(`🔔 Alerta "${titulo}" creada en Alertas comunitarias`,'success');
};
function onAppReady(){
  initPushNotifications();
  runNotifChecks();
  initRealtime();
  setTimeout(checkMantenimientosVencidos,3000);
}

// Análisis local de contrato (fallback cuando Edge Function no está disponible)
function generarAnalisisLocalContrato(mant){
  if(!mant) return 'No se encontró información del contrato.';
  const cat = MANT_CATS?.find(c=>c.id===mant.categoria)||{label:mant.categoria||'General'};
  const mercado={ascensor:{min:80000,max:250000},piscina:{min:60000,max:180000},gas:{min:50000,max:150000},electrico:{min:40000,max:120000},agua:{min:35000,max:100000},jardineria:{min:30000,max:120000},limpieza:{min:180000,max:600000},incendios:{min:25000,max:80000}};
  const ref=mercado[mant.categoria]||{min:30000,max:200000};
  const dias=mant.fecha_proximo?diasHasta(mant.fecha_proximo):null;
  const diasVenc=mant.fecha_vencimiento_contrato?diasHasta(mant.fecha_vencimiento_contrato):null;
  let html=`<b>📋 Análisis del contrato: ${sanitize(mant.nombre)}</b><br><br>`;
  if(mant.monto){
    if(mant.monto<ref.min) html+=`💰 <b>Precio bajo mercado:</b> ${fmt(mant.monto)} está por debajo del rango habitual (${fmt(ref.min)}–${fmt(ref.max)}). Verifica que el servicio sea completo.<br><br>`;
    else if(mant.monto>ref.max) html+=`🔴 <b>Precio sobre mercado:</b> ${fmt(mant.monto)} supera el rango habitual (${fmt(ref.min)}–${fmt(ref.max)}). Se recomienda cotizar con otros proveedores.<br><br>`;
    else html+=`✅ <b>Precio dentro del mercado:</b> ${fmt(mant.monto)} está en el rango habitual para ${cat.label} (${fmt(ref.min)}–${fmt(ref.max)}).<br><br>`;
  } else {
    html+=`ℹ️ No se registró monto para este contrato. Agrega el valor para comparar con el mercado.<br><br>`;
  }
  if(dias!==null&&dias<0) html+=`🚨 <b>Vencido hace ${Math.abs(dias)} días.</b> Requiere atención inmediata.<br>`;
  else if(dias!==null&&dias<=30) html+=`⚠️ <b>Próximo mantenimiento en ${dias} días</b> (${fmtD(mant.fecha_proximo)}). Coordina con el proveedor.<br>`;
  if(diasVenc!==null&&diasVenc<=60) html+=`📋 <b>Contrato vence en ${diasVenc} días.</b> Considera renovar o cotizar.<br>`;
  if(!mant.proveedor) html+=`📝 Falta registrar el proveedor.<br>`;
  return html;
}

/* ════════════════════════════════════════════════════════════════
   MÓDULO DE AUDITORÍA — Log de acciones críticas
   Registra quién hizo qué, cuándo y en qué objeto.
   Tabla Supabase: audit_logs
   SQL: ver INSTRUCCIONES_AUDITORIA.sql
════════════════════════════════════════════════════════════════ */

// Categorías de acciones auditadas
const AUDIT_ACTIONS = {
  // Pagos
  PAGO_REGISTRADO:    {icon:'💰', label:'Pago registrado',       color:'#065f46', bg:'#d1fae5'},
  PAGO_ELIMINADO:     {icon:'🗑️', label:'Pago eliminado',        color:'#991b1b', bg:'#fee2e2'},
  // Gastos
  GASTO_REGISTRADO:   {icon:'📉', label:'Gasto registrado',      color:'#1e40af', bg:'#dbeafe'},
  GASTO_ELIMINADO:    {icon:'🗑️', label:'Gasto eliminado',       color:'#991b1b', bg:'#fee2e2'},
  // Unidades
  UNIDAD_CREADA:      {icon:'🏠', label:'Unidad creada',         color:'#065f46', bg:'#d1fae5'},
  UNIDAD_EDITADA:     {icon:'✏️', label:'Unidad modificada',     color:'#92400e', bg:'#fef3c7'},
  RESIDENTE_EDITADO:  {icon:'✏️', label:'Residente modificado',   color:'#92400e', bg:'#fef3c7'},
  TRABAJADOR_EDITADO: {icon:'✏️', label:'Trabajador modificado',  color:'#92400e', bg:'#fef3c7'},
  GASTO_EDITADO:      {icon:'✏️', label:'Gasto modificado',       color:'#92400e', bg:'#fef3c7'},
  MULTA_EDITADA:      {icon:'✏️', label:'Multa modificada',       color:'#92400e', bg:'#fef3c7'},
  COMUNIDAD_EDITADA:  {icon:'✏️', label:'Comunidad modificada',   color:'#92400e', bg:'#fef3c7'},
  MANT_EDITADO:       {icon:'✏️', label:'Mantenimiento modificado',color:'#92400e', bg:'#fef3c7'},
  RESERVA_EDITADA:    {icon:'✏️', label:'Reserva modificada',     color:'#92400e', bg:'#fef3c7'},
  UNIDAD_ELIMINADA:   {icon:'🗑️', label:'Unidad eliminada',      color:'#991b1b', bg:'#fee2e2'},
  GC_MODIFICADO:      {icon:'💲', label:'GC modificado',         color:'#92400e', bg:'#fef3c7'},
  // Residentes
  RESIDENTE_CREADO:   {icon:'👤', label:'Residente creado',      color:'#065f46', bg:'#d1fae5'},
  RESIDENTE_ELIMINADO:{icon:'🗑️', label:'Residente eliminado',   color:'#991b1b', bg:'#fee2e2'},
  CLAVE_CAMBIADA:     {icon:'🔑', label:'Clave cambiada',        color:'#5b21b6', bg:'#ede9fe'},
  // Multas
  MULTA_APLICADA:     {icon:'⚠️', label:'Multa aplicada',        color:'#92400e', bg:'#fef3c7'},
  MULTA_PAGADA:       {icon:'✅', label:'Multa pagada',          color:'#065f46', bg:'#d1fae5'},
  // Trabajadores
  TRABAJADOR_CREADO:  {icon:'👷', label:'Trabajador creado',     color:'#065f46', bg:'#d1fae5'},
  TRABAJADOR_DESVINCUL:{icon:'🚪',label:'Trabajador desvinculado',color:'#991b1b', bg:'#fee2e2'},
  TRABAJADOR_ELIMINADO:{icon:'🗑️',label:'Trabajador eliminado',  color:'#991b1b', bg:'#fee2e2'},
  // Mantenimientos
  MANT_CREADO:        {icon:'🔧', label:'Mantenimiento creado',  color:'#065f46', bg:'#d1fae5'},
  MANT_EDITADO:       {icon:'✏️', label:'Mantenimiento editado', color:'#92400e', bg:'#fef3c7'},
  MANT_COMPLETADO:    {icon:'✓',  label:'Mantenimiento realizado',color:'#065f46', bg:'#d1fae5'},
  MANT_ELIMINADO:     {icon:'🗑️', label:'Mantenimiento eliminado',color:'#991b1b', bg:'#fee2e2'},
  // Votaciones
  VOTACION_CREADA:    {icon:'🗳️', label:'Votación creada',       color:'#1e40af', bg:'#dbeafe'},
  VOTACION_CERRADA:   {icon:'🔒', label:'Votación cerrada',      color:'#374151', bg:'#f3f4f6'},
  VOTACION_ELIMINADA: {icon:'🗑️', label:'Votación eliminada',    color:'#991b1b', bg:'#fee2e2'},
  // Reservas
  RESERVA_CREADA:     {icon:'🗓️', label:'Reserva creada',        color:'#065f46', bg:'#d1fae5'},
  RESERVA_CANCELADA:  {icon:'❌', label:'Reserva cancelada',     color:'#991b1b', bg:'#fee2e2'},
  // Configuración
  CONFIG_GUARDADA:    {icon:'⚙️', label:'Configuración guardada', color:'#374151', bg:'#f3f4f6'},
  SESION_INICIO:      {icon:'🔐', label:'Inicio de sesión',       color:'#1e40af', bg:'#dbeafe'},
};

// ── Función principal de auditoría ──
// ── Paginación helper ──
const PAG_SIZE=50;
function paginate(arr,page){
  const p=page||0;
  const total=arr.length;
  const pages=Math.ceil(total/PAG_SIZE);
  const slice=arr.slice(p*PAG_SIZE,(p+1)*PAG_SIZE);
  const nav=(p>0||pages>1)?`
  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;font-size:12px;color:#6b7280">
    <span>Mostrando ${p*PAG_SIZE+1}–${Math.min((p+1)*PAG_SIZE,total)} de ${total}</span>
    <div style="display:flex;gap:6px">
      ${p>0?`<button class="btn btn-sm" onclick="setState({_pagOffset:${p-1}})">← Anterior</button>`:''}
      <span style="padding:4px 10px;background:#f3f4f6;border-radius:6px;font-weight:600">Pág ${p+1}/${pages}</span>
      ${p<pages-1?`<button class="btn btn-sm" onclick="setState({_pagOffset:${p+1}})">Siguiente →</button>`:''}
    </div>
  </div>`:'';
  return{slice,total,pages,nav};
}

// ── Genera texto de diff legible entre dos objetos ──
function changeDiff(oldObj, newObj, fields){
  const changes=[];
  fields.forEach(({key,label,fmt:fmtFn})=>{
    const ov=oldObj?.[key]; const nv=newObj?.[key];
    if(ov!==nv&&(ov||nv)){
      const f=fmtFn||String;
      changes.push(`${label}: ${f(ov??'—')} → ${f(nv??'—')}`);
    }
  });
  return changes.join(' · ')||'Sin cambios';
}

async function auditLog(action, detalle='', extra={}){
  const user = state.currentUser;
  const com  = state.selectedComunidad;
  if(!user || !com) return;

  // Determinar etiqueta de rol (admin externo = sin unidad_id)
  const esAdminExterno = user.rol==='admin' && !user.unidad_id;
  const rolLabel = esAdminExterno ? 'Administrador Externo' : user.rol;

  const entry = {
    comunidad_id:   com.id,
    usuario_id:     user.id,
    usuario_nombre: user.nombre,
    usuario_rol:    rolLabel,
    accion:         action,
    detalle:        detalle,
    ip_aprox:       null,
    created_at:     new Date().toISOString(),
    ...extra,
  };

  // En demo: actualizar estado local solamente (sin Supabase)
  if(state.isDemo){
    const auditLogs = [entry, ...(state.comunidadData?.auditLogs||[])].slice(0,500);
    state.comunidadData = {...state.comunidadData, auditLogs};
    render();
    return;
  }

  // Insertar en Supabase (silencioso — no interrumpe la operación principal)
  try {
    const {data} = await sb.from('audit_logs').insert(entry).select();
    if(data?.[0]){
      // Actualizar estado local para mostrar en tiempo real
      const auditLogs = [data[0], ...(state.comunidadData.auditLogs||[])].slice(0,200);
      state.comunidadData = {...state.comunidadData, auditLogs};
    }
  } catch(e){
    console.warn('[audit] Error al registrar:', e.message);
  }
}

// ── Vista de Auditoría ──
function buildAuditoria(){
  const logs = (state.comunidadData.auditLogs||[]).filter(l=>{
    // Solo movimientos financieros
    const a=l.accion||'';
    return a.startsWith('PAGO')||a.startsWith('GASTO')||a.startsWith('MULTA');
  });
  const auditFilter = state.auditFilter||'todos';
  const auditSearch = state.auditSearch||'';
  // Filtrar por tipo financiero
  const grupos = {
    todos:  logs,
    pagos:  logs.filter(l=>l.accion?.startsWith('PAGO')),
    gastos: logs.filter(l=>l.accion?.startsWith('GASTO')),
    multas: logs.filter(l=>l.accion?.startsWith('MULTA')),
    // mantener compatibilidad con filtros no financieros (ignorados)
    unidades: [], residentes: [], trabajadores: [], mantenimientos: [],
    otros:     logs.filter(l=>l.accion?.startsWith('VOTACION')||l.accion?.startsWith('RESERVA')||l.accion?.startsWith('CONFIG')||l.accion?.startsWith('SESION')),
  };

  let filtered = grupos[auditFilter]||logs;
  if(auditSearch.trim()){
    const q = auditSearch.toLowerCase();
    filtered = filtered.filter(l=>
      l.usuario_nombre?.toLowerCase().includes(q)||
      l.detalle?.toLowerCase().includes(q)||
      l.accion?.toLowerCase().includes(q)
    );
  }

  // Paginar
  const _pagA=state._pagAudit||0;
  const PAG_AUDIT=100;
  const totalFilt=filtered.length;
  const pagesFilt=Math.ceil(totalFilt/PAG_AUDIT);
  const filteredPage=filtered.slice(_pagA*PAG_AUDIT,(_pagA+1)*PAG_AUDIT);

  // Agrupar por día (solo la página actual)
  const byDay = {};
  filteredPage.forEach(l=>{
    const day = l.created_at?.split('T')[0]||'';
    if(!byDay[day]) byDay[day]=[];
    byDay[day].push(l);
  });

  return`
  <div class="page-header">
    <div>
      <h2>📊 Auditoría Financiera</h2>
      <p>${logs.length} movimiento${logs.length!==1?'s':''} registrado${logs.length!==1?'s':''}${filtered.length<logs.length?' · '+filtered.length+' con filtro activo':''} — transparencia total</p>
    </div>
    <button class="btn btn-sm btn-primary" onclick="exportarAuditoria()">⬇ Exportar CSV</button>
  </div>

  <!-- Métricas financieras -->
  <div class="metrics" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px">
    <div class="metric">
      <div class="metric-label">Total ingresos (pagos GC)</div>
      <div class="metric-value green">${logs.filter(l=>l.accion==='PAGO_REGISTRADO').length} pago${logs.filter(l=>l.accion==='PAGO_REGISTRADO').length!==1?'s':''}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Total egresos (gastos)</div>
      <div class="metric-value red">${logs.filter(l=>l.accion==='GASTO_REGISTRADO').length} gasto${logs.filter(l=>l.accion==='GASTO_REGISTRADO').length!==1?'s':''}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Multas aplicadas</div>
      <div class="metric-value amber">${logs.filter(l=>l.accion==='MULTA_APLICADA').length}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Pagos eliminados</div>
      <div class="metric-value red">${logs.filter(l=>l.accion==='PAGO_ELIMINADO').length}</div>
    </div>
  </div>
  <!-- Filtros -->
  <div class="card" style="padding:12px 16px;margin-bottom:12px">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <div style="flex:1;min-width:200px">
        <input class="form-control" id="auditSearchInput" placeholder="🔍 Buscar por usuario, acción o detalle..."
          value="${auditSearch}" oninput="setState({auditSearch:this.value})" style="font-size:12px">
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        ${[
          ['todos','📋 Todos'],['pagos','💰 Pagos GC'],['gastos','📉 Gastos'],
          ['multas','⚠️ Multas'],
        ].map(([id,label])=>`
          <button class="btn btn-sm${auditFilter===id?' btn-primary':''}"
            onclick="setState({auditFilter:'${id}'})">
            ${label} <span style="font-size:10px;opacity:.7">(${grupos[id]?.length||0})</span>
          </button>`
        ).join('')}
      </div>
    </div>
  </div>

  <!-- Log agrupado por día -->
  ${filtered.length===0
    ?`<div class="card"><div class="empty">
        ${logs.length===0
          ?'Sin acciones registradas aún. Se irán registrando automáticamente a medida que uses la plataforma.'
          :'Sin resultados para el filtro seleccionado.'}
      </div></div>`
    :Object.entries(byDay).sort(([a],[b])=>b.localeCompare(a)).map(([day,dayLogs])=>`
      <div class="card" style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #f0f0f0">
          <div style="font-weight:700;font-size:13px;color:var(--navy)">
            📅 ${new Date(day+'T12:00:00').toLocaleDateString('es-CL',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
          </div>
          <span class="badge badge-gray">${dayLogs.length} acción${dayLogs.length>1?'es':''}</span>
        </div>
        ${dayLogs.map(l=>{
          const act = AUDIT_ACTIONS[l.accion]||{icon:'📝',label:l.accion||'Acción',color:'#374151',bg:'#f3f4f6'};
          const hora = l.created_at?new Date(l.created_at).toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}):'—';
          const rolBadge = {admin:'badge-blue',presidente:'badge-purple',tesorero:'badge-amber',residente:'badge-gray',superadmin:'badge-dark'}[l.usuario_rol]||'badge-gray';
          return`<div style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #f9f9f9">
            <!-- Hora -->
            <div style="width:42px;text-align:right;flex-shrink:0;font-size:11px;color:#9ca3af;margin-top:2px">${hora}</div>
            <!-- Ícono acción -->
            <div style="width:28px;height:28px;border-radius:50%;background:${act.bg};display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0">${act.icon}</div>
            <!-- Contenido -->
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px">
                <span style="font-weight:700;font-size:12px;color:${act.color}">${act.label}</span>
                <span class="badge ${rolBadge}" style="font-size:9px">${l.usuario_nombre||'—'}</span>
                ${l.usuario_rol?`<span style="font-size:9px;color:#9ca3af">(${l.usuario_rol})</span>`:''}
              </div>
              ${l.detalle?`<div style="font-size:11px;color:#6b7280;margin-top:1px">${sanitize(l.detalle)}</div>`:''}
            </div>
          </div>`;
        }).join('')}
      </div>`
    ).join('')
  }
  ${pagesFilt>1?`
  <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;font-size:12px;color:#6b7280">
    <span>Mostrando ${_pagA*PAG_AUDIT+1}–${Math.min((_pagA+1)*PAG_AUDIT,totalFilt)} de ${totalFilt} acciones</span>
    <div style="display:flex;gap:6px">
      ${_pagA>0?`<button class="btn btn-sm" onclick="setState({_pagAudit:${_pagA-1}})">← Anterior</button>`:''}
      <span style="padding:4px 10px;background:#f3f4f6;border-radius:6px;font-weight:700">Pág ${_pagA+1}/${pagesFilt}</span>
      ${_pagA<pagesFilt-1?`<button class="btn btn-sm" onclick="setState({_pagAudit:${_pagA+1}})">Siguiente →</button>`:''}
    </div>
  </div>`:''}
  `;
}

// ── Exportar auditoría a CSV ──
window.exportarAuditoria = () => {
  const logs = state.comunidadData.auditLogs||[];
  if(!logs.length){showAlert('Sin datos para exportar','error');return;}

  const header = ['Fecha','Hora','Acción','Descripción','Usuario','Rol'];
  const rows = logs.map(l=>{
    const dt = l.created_at?new Date(l.created_at):null;
    const act = AUDIT_ACTIONS[l.accion]||{label:l.accion||''};
    return [
      dt?dt.toLocaleDateString('es-CL'):'',
      dt?dt.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}):'',
      act.label,
      csvSafe(l.detalle||''),
      csvSafe(l.usuario_nombre||''),
      csvSafe(l.usuario_rol||''),
    ];
  });

  const csv = [header,...rows].map(r=>r.join(';')).join('\n');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `auditoria_${sanitize(state.selectedComunidad?.nombre||'vecinoo')}_${today()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showAlert('✅ CSV exportado');
};

async function init(){
  setState({loading:true});

  // ¿Llegamos desde un link de "recuperar contraseña" que mandó Supabase por correo?
  if(window.location.hash.includes('type=recovery')||window.location.hash.includes('type=invite')){
    setState({loading:false,screen:'reset_password'});
    return;
  }

  // ¿Ya había una sesión iniciada (recargó la página)?
  try{
    const{data:{session}}=await sb.auth.getSession();
    if(session){
      const ok=await cargarSesionActiva();
      if(ok)return;
    }
  }catch(e){console.error('Error verificando sesión:',e);}

  setState({loading:false});
}
init();

// Si Supabase detecta que el link traía un token de recuperación, muestra la pantalla
// de "definir nueva contraseña" aunque la app ya hubiera terminado de cargar.
sb.auth.onAuthStateChange((event)=>{
  if(event==='PASSWORD_RECOVERY'){
    setState({screen:'reset_password'});
  }
});

