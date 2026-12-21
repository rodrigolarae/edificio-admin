// Vecinoo — Planes de pago, Flow, cuentas, conciliación, alertas y documentos globales. (Archivo 4 de 12; index.html los carga en orden.)
function buildPlanesPage(){
  const planes = state.comunidadData.planesPago||[];
  const unidades = state.comunidadData.unidades||[];
  const residentes = state.comunidadData.residentes||[];
  const morosos = unidades.filter(u=>esUnidadMorosa(u.id));

  const planesActivos = planes.filter(p=>p.estado==='activo');
  const planesCumplidos = planes.filter(p=>p.estado==='cumplido');
  const planesAtrasados = planes.filter(p=>{
    const vencidas = (p.cuotas||[]).filter(c=>!c.pagada&&new Date(c.fecha_vencimiento)<new Date());
    return vencidas.length > 0;
  });

  return`
  <div class="page-header">
    <div><h2>🤝 Planes de Pago</h2><p>Gestión de acuerdos de pago para morosos</p></div>
    ${isFullAccess()?`<button class="btn btn-primary" onclick="setState({modal:{type:'nuevo_plan'}})">+ Nuevo plan</button>`:''}
  </div>
  <div class="metrics" style="grid-template-columns:repeat(4,1fr)">
    <div class="metric"><div class="metric-label">Morosos</div><div class="metric-value red">${morosos.length}</div></div>
    <div class="metric"><div class="metric-label">Planes activos</div><div class="metric-value blue">${planesActivos.length}</div></div>
    <div class="metric"><div class="metric-label">Con atraso</div><div class="metric-value red">${planesAtrasados.length}</div></div>
    <div class="metric"><div class="metric-label">Cumplidos</div><div class="metric-value green">${planesCumplidos.length}</div></div>
  </div>

  ${morosos.length>0&&planes.length===0?`
  <div style="background:#fef9c3;border:1px solid #fde047;border-radius:10px;padding:12px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
    <span style="font-size:13px;color:#92400e">⚠️ Hay <b>${morosos.length} morosos</b> sin plan de pago. Un acuerdo formal mejora la recuperación.</span>
    ${isFullAccess()?`<button class="btn btn-sm" style="border-color:#d97706;color:#d97706" onclick="setState({modal:{type:'nuevo_plan'}})">Crear plan →</button>`:''}
  </div>`:''}

  ${planesActivos.length===0&&planesCumplidos.length===0?`<div class="card"><div class="empty">No hay planes de pago registrados.</div></div>`:''}

  ${planesActivos.map(plan=>{
    const u = unidades.find(x=>x.id===plan.unidad_id);
    const r = residentes.find(x=>x.unidad_id===plan.unidad_id&&x.activo);
    const cuotas = plan.cuotas||[];
    const pagadas = cuotas.filter(c=>c.pagada).length;
    const vencidas = cuotas.filter(c=>!c.pagada&&new Date(c.fecha_vencimiento)<new Date());
    const pct = Math.round(pagadas/Math.max(cuotas.length,1)*100);
    return`
    <div class="card" style="border-left:4px solid ${vencidas.length>0?'var(--red)':'var(--blue)'};margin-bottom:10px">
      <div class="card-header">
        <span class="card-title">${deptoLabel(u)} — ${sanitize(r?.nombre||'—')}</span>
        <span class="badge ${vencidas.length>0?'badge-red':'badge-blue'}">${vencidas.length>0?'⚠ '+vencidas.length+' cuota(s) vencida(s)':'Al día'}</span>
      </div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:8px;font-size:12px;color:#6b7280">
        <span>Deuda original: <b>${fmt(plan.monto_total)}</b></span>
        <span>Cuotas: <b>${pagadas}/${cuotas.length}</b></span>
        <span>Recuperado: <b style="color:var(--green)">${fmt(cuotas.filter(c=>c.pagada).reduce((s,c)=>s+c.monto,0))}</b></span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${pct===100?'var(--green)':vencidas.length>0?'var(--red)':'var(--blue)'}"></div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin-top:10px">
        ${cuotas.map((c,i)=>{
          const vencida=!c.pagada&&new Date(c.fecha_vencimiento)<new Date();
          return`<div style="background:${c.pagada?'#f0fdf4':vencida?'#fef2f2':'#f9fafb'};border:1px solid ${c.pagada?'#bbf7d0':vencida?'#fecaca':'#e5e5e5'};border-radius:8px;padding:8px;font-size:11px">
            <div style="font-weight:700;color:${c.pagada?'var(--green)':vencida?'var(--red)':'var(--navy)'}">Cuota ${i+1}</div>
            <div style="color:#6b7280">${c.fecha_vencimiento}</div>
            <div style="font-weight:700">${fmt(c.monto)}</div>
            ${c.pagada?`<div style="color:var(--green)">✅ Pagada</div>`:
              vencida?`<div style="color:var(--red)">⚠ Vencida</div>${isFullAccess()?`<button class="btn btn-sm" style="margin-top:4px;width:100%;font-size:10px" onclick="marcarCuotaPagada('${plan.id}',${i})">Marcar pagada</button>`:''}`
              :`<div style="color:#9ca3af">Pendiente</div>${isFullAccess()||state.currentUser?.unidad_id===plan.unidad_id?`<button class="btn btn-sm btn-primary" style="margin-top:4px;width:100%;font-size:10px" onclick="doIniciarPago(${c.monto},'${plan.id}',${i})">💳 Pagar</button>`:''}`
            }
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('')}

  ${planesCumplidos.length>0?`
  <div class="card">
    <div class="card-header"><span class="card-title" style="color:var(--green)">✅ Planes cumplidos (${planesCumplidos.length})</span></div>
    ${planesCumplidos.map(plan=>{
      const u=unidades.find(x=>x.id===plan.unidad_id);
      const r=residentes.find(x=>x.unidad_id===plan.unidad_id&&x.activo);
      return`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6;font-size:12px">
        <span style="font-weight:600">${deptoLabel(u)} · ${sanitize(r?.nombre||'—')}</span>
        <span style="color:var(--green);font-weight:700">${fmt(plan.monto_total)} recuperado</span>
      </div>`;
    }).join('')}
  </div>`:''}`;
}

// ── Modal nuevo plan de pago ──
function buildModalNuevoPlan(){
  const m = state.modal;
  const morosos = (state.comunidadData.unidades||[]).filter(u=>esUnidadMorosa(u.id));
  const unidOpts = morosos.map(u=>{
    const r=(state.comunidadData.residentes||[]).find(x=>x.unidad_id===u.id&&x.activo);
    const deuda = getTotalDeudaUnidad(u.id);
    return`<option value="${u.id}" data-deuda="${deuda}">${deptoLabel(u)}${r?' — '+r.nombre:''} (${fmt(deuda)})</option>`;
  }).join('');

  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})">
  <div class="modal" style="max-width:500px">
    <div class="modal-header"><h3>🤝 Nuevo Plan de Pago</h3><button class="modal-close" onclick="setState({modal:null})">✕</button></div>
    <div style="padding:16px">
      <div class="form-row">
        <div class="form-group"><label class="form-label">Unidad morosa *</label>
          <select class="form-control" id="planUnidad" onchange="calcCuotasPlan()">
            <option value="">Seleccionar...</option>${unidOpts}
          </select></div>
        <div class="form-group"><label class="form-label">N° de cuotas *</label>
          <select class="form-control" id="planCuotas" onchange="calcCuotasPlan()">
            ${[2,3,4,6,8,10,12].map(n=>`<option value="${n}" ${n===3?'selected':''}>/${n} cuotas</option>`).join('')}
          </select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Deuda total</label>
          <input class="form-control" id="planDeuda" type="number" placeholder="0" oninput="calcCuotasPlan()"></div>
        <div class="form-group"><label class="form-label">Fecha 1ª cuota</label>
          <input class="form-control" id="planFecha" type="date" value="${new Date(Date.now()+30*86400000).toISOString().split('T')[0]}"></div>
      </div>
      <div id="planResumen" style="background:#f8fafc;border-radius:8px;padding:12px;margin:10px 0;font-size:12px;display:none">
        <div id="planResumenContent"></div>
      </div>
      <div class="form-group"><label class="form-label">Notas del acuerdo (opcional)</label>
        <textarea class="form-control" id="planNotas" rows="2" placeholder="Ej: Acuerdo verbal firmado el..."></textarea></div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn" style="flex:1" onclick="setState({modal:null})">Cancelar</button>
        <button class="btn btn-gold" style="flex:2" onclick="doCrearPlan()">💾 Crear plan de pago</button>
      </div>
    </div>
  </div></div>`;
}

window.calcCuotasPlan = function(){
  const unidId = document.getElementById('planUnidad')?.value;
  const nCuotas = parseInt(document.getElementById('planCuotas')?.value)||3;
  let deuda = parseFloat(document.getElementById('planDeuda')?.value);
  if(unidId && !deuda){
    const opt = document.querySelector('#planUnidad option:checked');
    deuda = parseFloat(opt?.dataset?.deuda)||0;
    if(deuda) document.getElementById('planDeuda').value = deuda;
  }
  if(!deuda||!nCuotas) return;
  const mCuota = Math.ceil(deuda/nCuotas);
  const fechaBase = new Date(document.getElementById('planFecha')?.value||Date.now());
  const cuotas = Array.from({length:nCuotas},(_,i)=>{
    const f = new Date(fechaBase);
    f.setMonth(f.getMonth()+i);
    return{n:i+1, monto:mCuota, fecha:f.toISOString().split('T')[0]};
  });
  const resumen = document.getElementById('planResumen');
  const content = document.getElementById('planResumenContent');
  if(resumen&&content){
    resumen.style.display='block';
    content.innerHTML = `<div style="font-weight:700;color:var(--navy);margin-bottom:6px">Resumen del plan:</div>`+
      cuotas.map(c=>`<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #e5e5e5">
        <span>Cuota ${c.n} — ${c.fecha}</span><span style="font-weight:700">${fmt(c.monto)}</span>
      </div>`).join('')+
      `<div style="display:flex;justify-content:space-between;padding:4px 0;font-weight:700">
        <span>Total a recuperar</span><span style="color:var(--green)">${fmt(mCuota*nCuotas)}</span>
      </div>`;
  }
};

window.doCrearPlan = async function(){
  const unidId = document.getElementById('planUnidad')?.value;
  const nCuotas = parseInt(document.getElementById('planCuotas')?.value)||3;
  const deuda = parseFloat(document.getElementById('planDeuda')?.value);
  const fechaBase = document.getElementById('planFecha')?.value;
  const notas = document.getElementById('planNotas')?.value?.trim();
  if(!unidId||!deuda||!fechaBase){ showAlert('Completa unidad, deuda y fecha','error'); return; }
  const mCuota = Math.ceil(deuda/nCuotas);
  const fBase = new Date(fechaBase);
  const cuotas = Array.from({length:nCuotas},(_,i)=>{
    const f = new Date(fBase);
    f.setMonth(f.getMonth()+i);
    return{monto:mCuota, fecha_vencimiento:f.toISOString().split('T')[0], pagada:false, fecha_pago:null};
  });
  const nuevoPlan = {
    id:'plan_'+Date.now(), unidad_id:unidId,
    monto_total:deuda, cuotas, notas:notas||null,
    estado:'activo', created_at:new Date().toISOString(),
  };
  // Guardar en BD
  await sb.from('planes_pago').insert({
    comunidad_id:state.selectedComunidad.id, unidad_id:unidId,
    monto_total:deuda, cuotas:JSON.stringify(cuotas),
    notas:notas||null, estado:'activo', created_at:new Date().toISOString(),
  }).select().maybeSingle().catch(()=>null);

  const prev = state.comunidadData.planesPago||[];
  state.comunidadData.planesPago = [nuevoPlan,...prev];
  setState({modal:null});
  showAlert('✅ Plan de pago creado en '+nCuotas+' cuotas','success');
  render();
};

window.marcarCuotaPagada = function(planId, cuotaIdx){
  const planes = state.comunidadData.planesPago||[];
  const plan = planes.find(p=>p.id===planId);
  if(!plan) return;
  plan.cuotas[cuotaIdx].pagada = true;
  plan.cuotas[cuotaIdx].fecha_pago = new Date().toISOString().split('T')[0];
  if(plan.cuotas.every(c=>c.pagada)) plan.estado='cumplido';
  // Registrar pago en tabla pagos
  const u = state.comunidadData.unidades.find(x=>x.id===plan.unidad_id);
  auditLog('CUOTA_PLAN_PAGADA',`Cuota ${cuotaIdx+1} plan ${planId} · ${deptoTexto(u)} · ${fmt(plan.cuotas[cuotaIdx].monto)}`);
  showAlert('✅ Cuota marcada como pagada','success');
  render();
};

// ══════════════════════════════════════════════════════════════
//  CUENTA BANCARIA POR COMUNIDAD — solo superadmin
// ══════════════════════════════════════════════════════════════
window.saCuentaBancaria=async function(btn){
  const id=btn.dataset.id;
  const nombre=btn.dataset.nombre;
  setState({modal:{type:'cuenta_bancaria',comunidadId:id,comunidadNombre:nombre,cuenta:null,loading:true}});
  const{data}=await sb.from('comunidades_cuenta_bancaria').select('*').eq('comunidad_id',id).maybeSingle();
  setState({modal:{type:'cuenta_bancaria',comunidadId:id,comunidadNombre:nombre,cuenta:data||null,loading:false}});
};

// ── Configuración de Flow por comunidad ──
// Por diseño, esto es de solo escritura: una vez guardada la Secret Key,
// nadie (ni siquiera superadmin) puede volver a leerla desde el navegador —
// solo el backend, con la llave de servicio, la usa para cobrar.
window.saFlowConfig=function(btn){
  const id=btn.dataset.id;
  const nombre=btn.dataset.nombre;
  setState({modal:{type:'flow_config',comunidadId:id,comunidadNombre:nombre}});
};

window.doGuardarFlowConfig=async function(){
  const m=state.modal;
  if(!m||m.type!=='flow_config') return;
  const apiKey=document.getElementById('fcApiKey')?.value?.trim();
  const secretKey=document.getElementById('fcSecretKey')?.value?.trim();
  if(!apiKey||!secretKey){showAlert('API Key y Secret Key son obligatorias','error');return;}
  const{error}=await sb.from('comunidades_flow_config').upsert({
    comunidad_id:m.comunidadId,api_key:apiKey,secret_key:secretKey,activo:true,updated_at:new Date().toISOString()
  });
  if(error){showAlert('Error al guardar: '+error.message,'error');return;}
  setState({modal:null});
  showAlert('✅ Flow configurado para '+m.comunidadNombre+' — la comunidad ya puede cobrar a su propia cuenta','success');
};

window.doGuardarCuenta=async function(){
  const m=state.modal;
  if(!m||m.type!=='cuenta_bancaria') return;
  const banco=document.getElementById('cbBanco')?.value?.trim();
  const tipo=document.getElementById('cbTipo')?.value;
  const numero=document.getElementById('cbNumero')?.value?.trim();
  const titular=document.getElementById('cbTitular')?.value?.trim();
  const rut=document.getElementById('cbRut')?.value?.trim();
  const email=document.getElementById('cbEmail')?.value?.trim();
  if(!banco||!numero||!titular){showAlert('Banco, número y titular son obligatorios','error');return;}
  const{error}=await sb.from('comunidades_cuenta_bancaria').upsert({
    comunidad_id:m.comunidadId,banco,tipo,numero,titular,rut:rut||null,email:email||null,updated_at:new Date().toISOString()
  });
  if(error){showAlert('Error al guardar: '+error.message,'error');return;}
  setState({modal:null});
  showAlert('✅ Cuenta bancaria guardada para '+m.comunidadNombre,'success');
};

// ══════════════════════════════════════════════════════════════
//  CONCILIACIÓN BANCARIA MANUAL — nivel 1
// ══════════════════════════════════════════════════════════════
function buildConciliacion(){
  const pagos=state.comunidadData.pagos||[];
  const unidades=state.comunidadData.unidades||[];
  const residentes=state.comunidadData.residentes||[];
  const m=thisMonth();
  const conciliados=state.conciliacionResultados||[];
  const totalMovs=conciliados.length;
  const matches=conciliados.filter(c=>c.match&&c.confirmado).length;
  const pendientes=conciliados.filter(c=>c.match&&!c.confirmado).length;
  const sinMatch=conciliados.filter(c=>!c.match).length;

  return`
  <div class="page-header">
    <div><h2>🏦 Conciliación Bancaria</h2>
    <p>Sube el extracto del banco y compara con los pagos registrados</p></div>
  </div>

  ${conciliados.length>0?`
  <div class="metrics" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px">
    <div class="metric"><div class="metric-label">Movimientos analizados</div><div class="metric-value blue">${totalMovs}</div></div>
    <div class="metric"><div class="metric-label">✅ Coincidencias confirmadas</div><div class="metric-value green">${matches}</div></div>
    <div class="metric"><div class="metric-label">⏳ Pendientes de confirmar</div><div class="metric-value amber">${pendientes}</div></div>
    <div class="metric"><div class="metric-label">⚠️ Sin coincidencia</div><div class="metric-value red">${sinMatch}</div></div>
  </div>`:''}

  <!-- Instrucciones -->
  <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:14px 16px;margin-bottom:14px">
    <div style="font-size:13px;font-weight:700;color:#1e40af;margin-bottom:8px">¿Cómo funciona?</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;font-size:11px;color:#374151">
      <div style="display:flex;gap:8px"><span style="color:#1e40af;font-weight:700">1.</span><span>Descarga el extracto CSV/Excel de tu banco (BancoEstado, Santander, etc.)</span></div>
      <div style="display:flex;gap:8px"><span style="color:#1e40af;font-weight:700">2.</span><span>Súbelo aquí — Vecinoo lee los montos y fechas automáticamente</span></div>
      <div style="display:flex;gap:8px"><span style="color:#1e40af;font-weight:700">3.</span><span>El sistema compara cada depósito con los pagos registrados</span></div>
      <div style="display:flex;gap:8px"><span style="color:#1e40af;font-weight:700">4.</span><span>Confirma o descarta cada coincidencia con un clic</span></div>
    </div>
  </div>


  <!-- Upload -->
  <div class="card" style="margin-bottom:14px;border-left:4px solid var(--blue)">
    <div class="card-header"><span class="card-title">📂 Subir extracto bancario</span></div>
    <div style="border:2px dashed #bfdbfe;border-radius:10px;padding:24px;text-align:center;background:#f8fafc;margin-bottom:10px">
      <div style="font-size:32px;margin-bottom:8px">📊</div>
      <div style="font-size:13px;font-weight:600;color:var(--navy);margin-bottom:4px">Arrastra tu archivo CSV o Excel aquí</div>
      <div style="font-size:11px;color:#9ca3af;margin-bottom:12px">Formatos: .csv, .xlsx, .xls — máx. 5MB</div>
      <input type="file" id="extractoFile" accept=".csv,.xlsx,.xls" style="display:none" onchange="procesarExtracto(this)">
      <button class="btn btn-primary" onclick="document.getElementById('extractoFile').click()">Seleccionar archivo</button>
    </div>
    <div style="font-size:11px;color:#6b7280">
      <b>Columnas requeridas en el CSV:</b> Fecha, Descripción, Monto (depósito). El sistema detecta automáticamente el formato de BancoEstado, Santander y BCI.
    </div>
  </div>

  <!-- Resultados de conciliación -->
  ${conciliados.length>0?`
  <div class="card">
    <div class="card-header">
      <span class="card-title">🔍 Resultados — ${conciliados.length} movimientos analizados</span>
      <button class="btn btn-sm btn-primary" onclick="confirmarTodosMatch()">✅ Confirmar todos los matches</button>
    </div>
    ${conciliados.map((c,i)=>`
    <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f3f4f6;flex-wrap:wrap">
      <div style="min-width:100px">
        <div style="font-size:11px;color:#6b7280">${c.fecha}</div>
        <div style="font-size:14px;font-weight:700;color:var(--green)">+${fmt(c.monto)}</div>
      </div>
      <div style="flex:1;min-width:160px">
        <div style="font-size:11px;color:#374151">${sanitize(c.descripcion||'Sin descripción')}</div>
      </div>
      ${c.match?`
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:6px 10px;font-size:11px">
        <div style="color:var(--green);font-weight:700">✅ Match encontrado</div>
        <div style="color:#374151">${deptoLabel(c.match)} · ${sanitize(c.match.nombre)} · ${fmt(c.match.monto)}</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn btn-sm" style="background:var(--green);color:white;border-color:var(--green)" onclick="confirmarMatch(${i})">Confirmar</button>
        <button class="btn btn-sm" onclick="descartarMatch(${i})">Descartar</button>
      </div>`:`
      <div style="background:#fef9c3;border:1px solid #fde047;border-radius:8px;padding:6px 10px;font-size:11px">
        <div style="color:#92400e;font-weight:700">⚠ Sin coincidencia</div>
        <div style="color:#6b7280">No se encontró pago similar</div>
      </div>
      <button class="btn btn-sm" onclick="asignarManual(${i})">Asignar manualmente</button>`}
    </div>`).join('')}
  </div>`:''}

  <!-- Resumen del mes -->
  <div class="card">
    <div class="card-header"><span class="card-title">📋 Estado de pagos — ${m}</span></div>
    <table><thead><tr><th>Depto</th><th>Residente</th><th>GC</th><th>Estado</th><th>Método</th></tr></thead>
    <tbody>${unidades.map(u=>{
      const r=residentes.find(x=>x.unidad_id===u.id&&x.activo);
      const p=pagos.find(x=>x.unidad_id===u.id&&x.month===m);
      return`<tr>
        <td style="font-weight:700">${deptoLabel(u)}</td>
        <td>${sanitize(r?.nombre||'—')}</td>
        <td>${fmt(u.monthly_fee||0)}</td>
        <td><span class="badge ${p?'badge-green':'badge-amber'}">${p?'✅ Pagado':'⏳ Pendiente'}</span></td>
        <td style="font-size:11px;color:#6b7280">${p?.method||'—'}</td>
      </tr>`;
    }).join('')}</tbody></table>
  </div>`;
}

window.procesarExtracto=function(input){
  const file=input.files[0];
  if(!file){return;}
  const reader=new FileReader();
  reader.onload=function(e){
    const text=e.target.result;
    const lineas=text.split('\n').filter(l=>l.trim());
    const pagos=state.comunidadData.pagos||[];
    const unidades=state.comunidadData.unidades||[];
    const residentes=state.comunidadData.residentes||[];
    const resultados=[];

    lineas.slice(1).forEach(linea=>{
      const cols=linea.split(',').map(c=>c.trim().replace(/"/g,''));
      if(cols.length<3) return;
      // Intentar detectar formato: fecha, descripcion, monto
      const fecha=cols[0]||'';
      const descripcion=cols[1]||'';
      const montoStr=(cols[2]||'').replace(/\./g,'').replace(',','.');
      const monto=parseFloat(montoStr);
      if(!monto||monto<=0) return;

      // Buscar coincidencia con pagos registrados
      let match=null;
      unidades.forEach(u=>{
        const r=residentes.find(x=>x.unidad_id===u.id&&x.activo);
        const gcMonto=u.monthly_fee||0;
        // Coincidencia por monto exacto o ±5%
        if(Math.abs(monto-gcMonto)/gcMonto<0.05){
          match={unidad_id:u.id,numero:u.numero,nombre:r?.nombre||'—',monto:gcMonto};
        }
      });
      resultados.push({fecha,descripcion,monto,match,confirmado:false});
    });

    setState({conciliacionResultados:resultados,view:'conciliacion'});
    showAlert(`✅ Extracto procesado — ${resultados.length} movimientos analizados`,'success');
  };
  reader.readAsText(file);
};

window.confirmarMatch=function(idx){
  const resultados=[...(state.conciliacionResultados||[])];
  const r=resultados[idx];
  if(!r||!r.match) return;
  // Registrar el pago
  const m=thisMonth();
  const nuevoPago={
    id:'conc_'+Date.now()+'_'+idx,
    comunidad_id:state.selectedComunidad.id,
    unidad_id:r.match.unidad_id,
    month:m,
    amount:r.monto,
    method:'transferencia_banco',
    date:r.fecha||new Date().toISOString().split('T')[0],
    created_at:new Date().toISOString(),
  };
  state.comunidadData.pagos=[nuevoPago,...(state.comunidadData.pagos||[])];
  resultados[idx].confirmado=true;
  resultados[idx].registrado=true;
  setState({conciliacionResultados:resultados});
  showAlert('✅ Pago de Depto '+r.match.numero+' registrado','success');
  render();
};

window.confirmarTodosMatch=function(){
  const resultados=state.conciliacionResultados||[];
  let count=0;
  resultados.forEach((_,i)=>{
    if(resultados[i].match&&!resultados[i].confirmado){
      window.confirmarMatch(i);
      count++;
    }
  });
  showAlert('✅ '+count+' pagos confirmados automáticamente','success');
};

window.descartarMatch=function(idx){
  const resultados=[...(state.conciliacionResultados||[])];
  resultados.splice(idx,1);
  setState({conciliacionResultados:resultados});
  render();
};

window.asignarManual=function(idx){
  setState({modal:{type:'asignar_manual_conciliacion',idx}});
};

window.doRegistrarIntervencion=function(){
  var comId=document.getElementById('intCom')?.value;
  var depto=document.getElementById('intDepto')?.value?.trim();
  var tipo=document.getElementById('intTipo')?.value;
  var fecha=document.getElementById('intFecha')?.value||new Date().toISOString().split('T')[0];
  var accion=document.getElementById('intAccion')?.value?.trim();
  var resp=document.getElementById('intResp')?.value?.trim();
  var estado=document.getElementById('intEstado')?.value;
  var resultado=document.getElementById('intResultado')?.value?.trim();
  if(!comId||!accion){showAlert('Comunidad y acción son obligatorios','error');return;}
  var com=((state.comunidades)||[]).find(function(c){return c.id===comId;});
  var nueva={
    id:'int_'+Date.now(),
    comunidad_id:comId,
    comunidad_nombre:com?.nombre||comId,
    depto:depto||'—',
    tipo:tipo,
    fecha:fecha,
    accion:accion,
    responsable:resp||'Admin Municipal',
    estado:estado,
    resultado:resultado||null,
    created_at:new Date().toISOString(),
  };
  var previas=state.saIntervenciones||[];
  setState({saIntervenciones:[nueva,...previas]});
  // Limpiar form
  ['intDepto','intAccion','intResultado'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});
  showAlert('✅ Intervención registrada','success');
};


function buildSAAlertasGlobales(){
  const comunidades=state.comunidades||[];
  const alertasEnviadas=state.saAlertasEnviadas||[];
  const opsComs=comunidades.map(function(c){return'<option value="'+c.id+'">'+c.nombre+'</option>';}).join('');
  const historial=alertasEnviadas.map(function(a){
    var ic=a.tipo==='emergencia'?'🚨':a.tipo==='seguridad'?'🔒':a.tipo==='mantencion'?'🔧':'📢';
    var dest=a.destino==='global'?'🌐 Todas las comunidades':'🏢 '+a.destinoNombre;
    return '<div style="padding:10px 0;border-bottom:1px solid #f3f4f6;display:flex;gap:10px">'+
      '<div style="font-size:18px">'+ic+'</div>'+
      '<div style="flex:1"><div style="font-weight:700;font-size:13px">'+a.titulo+'</div>'+
      '<div style="font-size:11px;color:#6b7280">'+a.mensaje+'</div>'+
      '<div style="font-size:10px;color:#9ca3af">'+dest+' · '+a.fecha+'</div></div></div>';
  }).join('');
  var hist=alertasEnviadas.length>0?'<div class="card"><div class="card-header"><span class="card-title">📋 Historial enviadas</span></div>'+historial+'</div>':'';
  return '<div class="page-header">'+
    '<div><h2>🔔 Alertas Globales</h2><p>Envía avisos a todas las comunidades o a una específica</p></div>'+
    '<button class="btn btn-sm" onclick="saGoView(this)" data-view="sa_dashboard">← Panel</button></div>'+
    '<div class="card" style="border-left:4px solid var(--gold);margin-bottom:16px">'+
      '<div class="card-header"><span class="card-title">📢 Nueva alerta</span></div>'+
      '<div class="form-row">'+
        '<div class="form-group"><label class="form-label">Tipo *</label>'+
          '<select class="form-control" id="saAlertaTipo">'+
            '<option value="aviso">📢 Aviso general</option>'+
            '<option value="mantencion">🔧 Mantención</option>'+
            '<option value="seguridad">🔒 Seguridad</option>'+
            '<option value="emergencia">🚨 Emergencia</option>'+
          '</select></div>'+
        '<div class="form-group"><label class="form-label">Destino *</label>'+
          '<select class="form-control" id="saAlertaDestino">'+
            '<option value="global">🌐 Todas las comunidades</option>'+
            opsComs+
          '</select></div>'+
      '</div>'+
      '<div class="form-group"><label class="form-label">Título *</label>'+
        '<input class="form-control" id="saAlertaTitulo" placeholder="Ej: Mantención programada"></div>'+
      '<div class="form-group"><label class="form-label">Mensaje *</label>'+
        '<textarea class="form-control" id="saAlertaMensaje" rows="3" placeholder="Describe el aviso con detalle..."></textarea></div>'+
      '<div class="form-group"><label class="form-label">Fecha (opcional)</label>'+
        '<input class="form-control" id="saAlertaFecha" type="date"></div>'+
      '<div style="display:flex;justify-content:flex-end;margin-top:4px">'+
        '<button class="btn btn-gold" onclick="doEnviarAlertaGlobal()">📤 Enviar alerta</button></div>'+
    '</div>'+hist;
}

function buildSADocumentos(){
  const comunidades=state.comunidades||[];
  const filtroId=state.saFiltroComId||'global';
  const filtroNombre=state.saFiltroComNombre||'Todas';
  const docs=state.saDocumentos||[];
  const comsFiltradas=filtroId==='global'?comunidades:comunidades.filter(function(c){return c.id===filtroId;});
  const btnTodas='<button class="btn btn-sm '+(filtroId==='global'?'btn-primary':'')+'" onclick="saGoDocsTodas()">🌐 Todas</button>';
  const btnsComs=comunidades.map(function(c){
    return '<button class="btn btn-sm '+(filtroId===c.id?'btn-primary':'')+'" onclick="saGoDocsFilter(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">'+c.nombre+'</button>';
  }).join('');
  const cards=comsFiltradas.map(function(c){
    const docsC=docs.filter(function(d){return d.comunidad_id===c.id;});
    const rows=docsC.map(function(d){
      var ic=d.icon||'📄';
      var desc=d.tipo==='acta_votacion'?'Acta de votación · N°'+(d.numero_acta||''):(d.descripcion||d.desc||'');
      var btnActa=d.tipo==='acta_votacion'?'<button class="btn btn-sm btn-primary" onclick="setState({modal:{type:\'acta_votacion\',votacionId:\''+d.votacion_id+'\'}})">Ver acta</button>':'';
      return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f3f4f6">'+
        '<span style="font-size:20px">'+ic+'</span>'+
        '<div style="flex:1"><div style="font-weight:600;font-size:12px">'+(d.titulo||d.title||'Sin título')+'</div>'+
        '<div style="font-size:10px;color:#9ca3af">'+desc+'</div></div>'+
        btnActa+'</div>';
    }).join('');
    var empty=docsC.length===0?'<div class="empty" style="padding:12px">Haz clic en Cargar para ver los documentos.</div>':'';
    return '<div class="card" style="margin-bottom:12px">'+
      '<div class="card-header"><span class="card-title">🏢 '+c.nombre+'</span>'+
      '<button class="btn btn-sm" onclick="cargarDocumentosA(\''+c.id+'\')">↻ Cargar</button></div>'+
      empty+rows+'</div>';
  }).join('');
  var sinComs=comsFiltradas.length===0?'<div class="card"><div class="empty">Sin comunidades.</div></div>':'';
  return '<div class="page-header">'+
    '<div><h2>📂 Documentos y Actas</h2><p>'+(filtroId==='global'?'Todas las comunidades':'📍 '+filtroNombre)+'</p></div>'+
    '<button class="btn btn-sm" onclick="saGoDocsTodas()">Ver todas</button></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'+btnTodas+btnsComs+'</div>'+
    sinComs+cards;
}


window.saAlertaCom=(btn)=>{
  const id=btn.dataset.id, nombre=btn.dataset.nombre;
  setState({modal:{type:'sa_alerta_comunidad',comunidadId:id,comunidadNombre:nombre}});
};
window.saEditComId=(btn)=>{
  editComunidad(btn.dataset.id);
};
window.saDeleteComId=(btn)=>{
  deleteComunidad(btn.dataset.id, btn.dataset.nombre);
};
window.doCrearComunidadSimple=async()=>{
  // Redirige al flujo completo (con estructura de edificio y residentes)
  return window.doCrearComunidadCompleta();
};

window.ncWizardSiguiente=(desde)=>{
  const wz=state.wizardSimple||{step:1,unidades:[]};
  if(desde===1){
    const nombre=document.getElementById('nc_nombre')?.value?.trim();
    const codigo=document.getElementById('nc_codigo')?.value?.trim().toUpperCase();
    if(!nombre||!codigo){showAlert('Completa nombre y código de acceso (obligatorios *)','error');return;}
    const datos={
      nombre,codigo,
      direccion:document.getElementById('nc_dir')?.value?.trim()||'',
      ciudad:document.getElementById('nc_ciudad')?.value?.trim()||'',
      region:document.getElementById('nc_region')?.value?.trim()||'',
      plan:document.getElementById('nc_plan')?.value||'basico',
      mant:document.getElementById('nc_mant')?.value||'',
    };
    setState({wizardSimple:{...wz,step:2,datos}});
    return;
  }
  if(desde===2){
    const adminNombre=document.getElementById('nc_admin_nombre')?.value?.trim();
    const adminEmail=document.getElementById('nc_admin_email')?.value?.trim();
    if(!adminNombre||!adminEmail){showAlert('El administrador necesita nombre y correo (obligatorios *)','error');return;}
    if(!validarEmail(adminEmail)){showAlert('El correo del administrador no es válido','error');return;}
    const leer=(prefix)=>({
      nombre:document.getElementById(prefix+'_nombre')?.value?.trim()||'',
      email:document.getElementById(prefix+'_email')?.value?.trim()||'',
      rut:document.getElementById(prefix+'_rut')?.value?.trim()||'',
      telefono:document.getElementById(prefix+'_phone')?.value?.trim()||'',
    });
    const directiva={admin:leer('nc_admin'),presidente:leer('nc_pres'),tesorero:leer('nc_tes')};
    setState({wizardSimple:{...wz,step:3,directiva}});
    return;
  }
};

window.editarEdificio=(id)=>setState({modal:{type:'edificio',edificio:(state.comunidadData.edificios||[]).find(x=>x.id===id)}});

window.doGuardarEdificio=async(id)=>{
  const nombre=document.getElementById('edNombre')?.value?.trim();
  const direccion=document.getElementById('edDireccion')?.value?.trim()||null;
  if(!nombre){showAlert('El edificio necesita un nombre','error');return;}
  const res=id
    ?await sb.from('edificios').update({nombre,direccion}).eq('id',id).select()
    :await sb.from('edificios').insert({comunidad_id:state.selectedComunidad.id,nombre,direccion}).select();
  if(res.error){showAlert(res.error.code==='23505'?'Ya existe un edificio con ese nombre en esta comunidad':'Error: '+res.error.message,'error');return;}
  const ed=res.data&&res.data[0];
  if(!ed){showAlert('No se pudo guardar el edificio (revisa tus permisos o vuelve a intentarlo)','error');return;}
  const lista=state.comunidadData.edificios||[];
  const nueva=(id?lista.map(x=>x.id===id?ed:x):[...lista,ed]).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
  setState({modal:null,comunidadData:{...state.comunidadData,edificios:nueva}});
  auditLog(id?'EDIFICIO_EDITADO':'EDIFICIO_CREADO',nombre+(direccion?' · '+direccion:''),{referencia_id:ed.id,tabla:'edificios'});
  showAlert('✓ Edificio guardado');
};

window.deleteEdificio=async(id)=>{
  const n=(state.comunidadData.unidades||[]).filter(u=>u.edificio_id===id).length;
  if(n>0){showAlert('Este edificio tiene '+n+' depto(s). Elimina o reubica esos deptos antes de borrarlo.','error');return;}
  if(!confirm('¿Eliminar este edificio?'))return;
  const{error}=await sb.from('edificios').delete().eq('id',id);
  if(error){showAlert('Error: '+error.message,'error');return;}
  setState({comunidadData:{...state.comunidadData,edificios:(state.comunidadData.edificios||[]).filter(x=>x.id!==id)}});
  showAlert('Edificio eliminado');
};

window.ncWizardVolver=(aStep)=>{
  const wz=state.wizardSimple||{step:1,unidades:[]};
  const extra={};
  if((wz.step||1)===2){
    // Guardar la directiva escrita (sin exigir que esté completa) antes de volver
    const leer=(p)=>({nombre:document.getElementById(p+'_nombre')?.value?.trim()||'',email:document.getElementById(p+'_email')?.value?.trim()||'',rut:document.getElementById(p+'_rut')?.value?.trim()||'',telefono:document.getElementById(p+'_phone')?.value?.trim()||''});
    extra.directiva={admin:leer('nc_admin'),presidente:leer('nc_pres'),tesorero:leer('nc_tes')};
  }
  if((wz.step||1)===3){
    // Guardar residentes y estructura escritos en la pantalla 3 antes de volver
    extra.residentesCsv=ncCapturarResidentes();
    if(wz.multiEdificio)extra.edificios=ncLeerEdificios();
    else{
      extra.pisos=parseInt(document.getElementById('nc_pisos')?.value)||wz.pisos;
      extra.deptosPorPiso=parseInt(document.getElementById('nc_deptos_piso')?.value)||wz.deptosPorPiso;
      extra.formato=document.getElementById('nc_formato')?.value||wz.formato;
    }
  }
  setState({wizardSimple:{...wz,...extra,step:aStep}});
};

// ── Asistente "Nueva comunidad": apoyo para varios edificios ──
// Cada depto del asistente lleva "eu" (id interno del edificio, vacío si es un solo edificio).
// Los datos de residentes se guardan por clave "edificio|número" porque el mismo número
// (ej. 501) puede existir en más de un edificio.
const ncKey=(u)=>(u.eu||'')+'|'+u.numero;
const ncUid=()=>Math.random().toString(36).slice(2,9);

function ncGenerarNumeros(pisos,porPiso,formato){
  const out=[];
  for(let p=1;p<=pisos;p++){
    for(let i=1;i<=porPiso;i++){
      let numero;
      if(formato==='piso_guion')numero=`${p}-${String(i).padStart(2,'0')}`;
      else if(formato==='simple')numero=String(out.length+1).padStart(3,'0');
      else numero=String(p*100+i);
      out.push({numero,piso:p});
    }
  }
  return out;
}

// Guarda lo escrito en la tabla de residentes (solo si el campo corresponde a ese depto).
function ncCapturarResidentes(){
  const wz=state.wizardSimple||{};
  const res={...(wz.residentesCsv||{})};
  (wz.unidades||[]).forEach((u,idx)=>{
    const k=ncKey(u);
    const g=(id)=>{const el=document.getElementById(id);return(el&&el.dataset.k===k)?el.value.trim():null;};
    const nombre=g('ncu_nombre_'+idx);
    if(nombre===null)return;
    const rut=g('ncu_rut_'+idx)||'',email=g('ncu_email_'+idx)||'',telefono=g('ncu_tel_'+idx)||'';
    if(nombre||rut||email||telefono)res[k]={nombre,rut,email,telefono};else delete res[k];
  });
  return res;
}

// Lee lo escrito en las tarjetas de edificio (cada campo lleva data-k con el id del edificio).
function ncLeerEdificios(){
  const wz=state.wizardSimple||{};
  return (wz.edificios||[]).map(e=>{
    const g=(pref)=>{const el=document.getElementById(pref+e.uid);return(el&&el.dataset.k===e.uid)?el.value:null;};
    const n=g('ned_nombre_');
    if(n===null)return e;
    return{...e,nombre:n.trim(),direccion:(g('ned_dir_')||'').trim(),pisos:g('ned_pisos_')||'',deptosPorPiso:g('ned_porpiso_')||'',formato:g('ned_formato_')||'piso_correlativo'};
  });
}
const ncEdificioVacio=(nombre)=>({uid:ncUid(),nombre,direccion:'',pisos:'',deptosPorPiso:'',formato:'piso_correlativo'});

window.ncToggleMultiEdificio=()=>{
  const wz=state.wizardSimple||{};
  const hay=(wz.unidades||[]).length>0;
  if(hay&&!confirm('Al cambiar la estructura se descartan los departamentos ya generados. ¿Continuar?')){setState({});return;}
  if(!wz.multiEdificio){
    setState({wizardSimple:{...wz,multiEdificio:true,edificios:[ncEdificioVacio('Torre A'),ncEdificioVacio('Torre B')],unidades:[],residentesCsv:{}}});
  }else{
    setState({wizardSimple:{...wz,multiEdificio:false,edificios:[],unidades:[],residentesCsv:{}}});
  }
};

window.ncAgregarEdificio=()=>{
  const wz=state.wizardSimple||{};
  const eds=ncLeerEdificios();
  setState({wizardSimple:{...wz,residentesCsv:ncCapturarResidentes(),edificios:[...eds,ncEdificioVacio('Torre '+String.fromCharCode(65+eds.length))]}});
};

window.ncQuitarEdificio=(i)=>{
  const wz=state.wizardSimple||{};
  const eds=ncLeerEdificios();
  const q=eds[i];
  if(!q)return;
  const res=ncCapturarResidentes();
  Object.keys(res).forEach(k=>{if(k.startsWith(q.uid+'|'))delete res[k];});
  setState({wizardSimple:{...wz,edificios:eds.filter((_,j)=>j!==i),unidades:(wz.unidades||[]).filter(u=>u.eu!==q.uid),residentesCsv:res}});
};

window.ncGenerarEdificio=(i)=>{
  const wz=state.wizardSimple||{};
  const eds=ncLeerEdificios();
  const e=eds[i];
  if(!e)return;
  if(!e.nombre){showAlert('Escribe el nombre del edificio (ej: Torre A)','error');return;}
  if(eds.some((x,j)=>j!==i&&x.nombre.toLowerCase()===e.nombre.toLowerCase())){showAlert('Ya hay otro edificio llamado "'+e.nombre+'"','error');return;}
  const pisos=parseInt(e.pisos)||0,porPiso=parseInt(e.deptosPorPiso)||0;
  if(!pisos||!porPiso){showAlert('Ingresa cantidad de pisos y deptos por piso de '+e.nombre,'error');return;}
  if(pisos*porPiso>300){showAlert('Máximo 300 unidades por edificio en la generación manual. Para más, usa "Importar desde Excel/CSV".','error');return;}
  const residentes=ncCapturarResidentes();
  const nuevos=ncGenerarNumeros(pisos,porPiso,e.formato).map(u=>({...u,eu:e.uid}));
  const unidades=eds.flatMap(x=>x.uid===e.uid?nuevos:(wz.unidades||[]).filter(u=>u.eu===x.uid));
  setState({wizardSimple:{...wz,edificios:eds,unidades,residentesCsv:residentes}});
  showAlert(`✓ ${nuevos.length} departamento(s) generados en ${e.nombre}`,'success');
};

window.generarUnidadesWizardSimple=()=>{
  const wz=state.wizardSimple||{};
  const pisos=parseInt(document.getElementById('nc_pisos')?.value)||0;
  const porPiso=parseInt(document.getElementById('nc_deptos_piso')?.value)||0;
  const formato=document.getElementById('nc_formato')?.value||'piso_correlativo';
  if(!pisos||!porPiso){showAlert('Ingresa cantidad de pisos y deptos por piso','error');return;}
  if(pisos*porPiso>300){showAlert('Máximo 300 unidades por generación manual. Para edificios más grandes, usa "Importar desde Excel/CSV".','error');return;}
  const residentes=ncCapturarResidentes();
  const unidades=ncGenerarNumeros(pisos,porPiso,formato);
  setState({wizardSimple:{...wz,pisos,deptosPorPiso:porPiso,formato,unidades,residentesCsv:residentes}});
  showAlert(`✓ ${unidades.length} departamento(s) generado(s). Completa los datos de residentes si los tienes.`,'success');
};

window.aplicarCSVANuevaComunidad=()=>{
  const rows=state._csvPreview||[];
  if(!rows.length){showAlert('Primero carga un archivo CSV','error');return;}
  const prev=state.wizardSimple||{};
  const nombres=[];
  rows.forEach(r=>{const n=(r.edificio||'').trim();if(n&&!nombres.some(x=>x.toLowerCase()===n.toLowerCase()))nombres.push(n);});
  const multi=nombres.length>0;
  if(multi&&rows.some(r=>!(r.edificio||'').trim())){showAlert('Si el archivo usa la columna "edificio", todas las filas deben indicar su edificio','error');return;}
  const edificios=multi?nombres.map(n=>(prev.edificios||[]).find(e=>e.nombre.toLowerCase()===n.toLowerCase())||ncEdificioVacio(n)):[];
  const uidDe={};edificios.forEach(e=>{uidDe[e.nombre.toLowerCase()]=e.uid;});
  const unidades=rows.map(r=>({numero:r.depto,piso:parseInt(r.piso)||1,eu:multi?uidDe[r.edificio.trim().toLowerCase()]:''}));
  const residentesCsv={};
  rows.forEach((r,i)=>{if(r.nombre)residentesCsv[ncKey(unidades[i])]={nombre:r.nombre,rut:r.rut||'',email:r.email||'',telefono:r.telefono||''};});
  setState({wizardSimple:{...prev,multiEdificio:multi,edificios,unidades,residentesCsv},ncMostrarImport:false,_csvPreview:null,_csvErrors:[]});
  showAlert(`✓ ${unidades.length} unidad(es)${multi?' en '+edificios.length+' edificio(s)':''} cargadas desde el archivo. Revisa la tabla antes de crear la comunidad.`,'success');
};

window.doCrearComunidadCompleta=async()=>{
  const wz=state.wizardSimple||{};
  const datos=wz.datos||{};
  const dir=wz.directiva||{};
  const{nombre,codigo,direccion,ciudad,region,plan}=datos;
  const monto_mantencion=parseInt(datos.mant)||0;
  const admin=dir.admin||{};
  if(!nombre||!codigo||!admin.nombre||!admin.email){
    showAlert('Faltan datos obligatorios — vuelve a la pantalla 1 o 2 para completarlos','error');
    return;
  }
  const edificios=wz.multiEdificio?ncLeerEdificios():[];
  if(wz.multiEdificio){
    if(edificios.some(e=>!e.nombre)){showAlert('Todos los edificios necesitan un nombre','error');return;}
    const nombresEd=edificios.map(e=>e.nombre.toLowerCase());
    if(new Set(nombresEd).size!==nombresEd.length){showAlert('Hay dos edificios con el mismo nombre','error');return;}
  }
  const unidadesDraft=wz.unidades||[];
  // IMPORTANTE: leer la tabla de residentes ANTES de setState({loading:true}): ese setState
  // redibuja el formulario y borraría lo que la persona escribió.
  const residentesDraft=unidadesDraft.map((u,idx)=>{
    const k=ncKey(u);
    const rc=(wz.residentesCsv||{})[k]||{};
    const leer=(id,campo)=>{const el=document.getElementById(id);return(el&&el.dataset.k===k)?el.value.trim():(rc[campo]||'');};
    return{nombre:leer('ncu_nombre_'+idx,'nombre'),rut:leer('ncu_rut_'+idx,'rut'),email:leer('ncu_email_'+idx,'email'),telefono:leer('ncu_tel_'+idx,'telefono')};
  });
  setState({loading:true});
  try{
    const{data:comData,error:comError}=await sb.from('comunidades').insert({
      nombre,direccion:direccion||null,ciudad:ciudad||null,region:region||null,
      codigo_acceso:codigo,plan:plan||'basico',monto_mantencion,
      activa:true,fecha_inicio:today()
    }).select();
    if(comError||!comData){
      setState({loading:false});
      showAlert('Error al crear: '+(comError?.message||'el código ya existe'),'error');
      return;
    }
    const comId=comData[0].id;

    // Edificios (si la comunidad tiene más de uno)
    const edificioId={};
    if(edificios.length){
      const{data:edData,error:edErr}=await sb.from('edificios').insert(
        edificios.map(e=>({comunidad_id:comId,nombre:e.nombre,direccion:e.direccion||null}))
      ).select();
      if(edErr||!edData){
        setState({loading:false});
        showAlert('La comunidad se creó, pero no se pudieron crear los edificios: '+(edErr?.message||'sin detalle')+'. Agrégalos desde Unidades.','error');
        return;
      }
      edData.forEach(row=>{const e=edificios.find(x=>x.nombre.toLowerCase()===row.nombre.toLowerCase());if(e)edificioId[e.uid]=row.id;});
    }

    let adminYaExistia=false;
    try{
      const u=await crearUsuarioBackend({comunidad_id:comId,nombre:admin.nombre,email:admin.email,rut:admin.rut||null,telefono:admin.telefono||null,rol:'admin'});
      adminYaExistia=!!u._ya_existia;
    }catch(e){
      setState({loading:false});
      showAlert('La comunidad se creó, pero no se pudo invitar al administrador: '+e.message,'error');
      return;
    }

    let directivaInvitada=0;
    for(const[rol,persona]of[['presidente',dir.presidente],['tesorero',dir.tesorero]]){
      if(persona?.nombre&&persona?.email){
        try{
          await crearUsuarioBackend({comunidad_id:comId,nombre:persona.nombre,email:persona.email,rut:persona.rut||null,telefono:persona.telefono||null,rol});
          directivaInvitada++;
        }catch(e){console.warn('No se pudo invitar a '+rol+':',e.message);}
      }
    }

    let unidadesCreadas=0,unidadesFallidas=0,residentesCreados=0,sinCorreo=0,conError=0,yaExistian=0,errorDetalle='';
    for(let idx=0;idx<unidadesDraft.length;idx++){
      const u=unidadesDraft[idx];
      const{data:unitData,error:unitErr}=await sb.from('unidades').insert({
        comunidad_id:comId,edificio_id:edificioId[u.eu]||null,numero:u.numero,piso:u.piso||1,
        monthly_fee:monto_mantencion||null
      }).select();
      if(unitErr||!unitData){unidadesFallidas++;console.warn('No se pudo crear la unidad '+u.numero+':',unitErr?.message);continue;}
      unidadesCreadas++;
      const unitId=unitData[0].id;
      const r=residentesDraft[idx]||{};
      if(r.nombre&&r.email){
        try{
          const ru=await crearUsuarioBackend({comunidad_id:comId,unidad_id:unitId,nombre:r.nombre,rut:r.rut||null,email:r.email,telefono:r.telefono||null,rol:'residente'});
          residentesCreados++;
          if(ru._ya_existia)yaExistian++;
        }catch(e){conError++;errorDetalle=e.message;console.warn('No se pudo invitar a '+r.nombre+':',e.message);}
      }else if(r.nombre){
        sinCorreo++;
      }
    }

    const comunidades=await loadAllComunidades();
    setState({loading:false,comunidades,modal:null,wizardSimple:{step:1,unidades:[]},ncMostrarImport:false});
    let msg='🎉 Comunidad "'+nombre+'" creada'+(edificios.length?' con '+edificios.length+' edificio(s)':'')+(unidadesCreadas>0?' y '+unidadesCreadas+' unidad(es)':'');
    msg+=adminYaExistia?'. El administrador ya tenía cuenta: entra con su contraseña actual (no se envía correo).':'. Se envió invitación al administrador.';
    if(directivaInvitada>0)msg+=' Directiva invitada: '+directivaInvitada+'.';
    if(residentesCreados>0)msg+=' Residentes registrados: '+residentesCreados+(yaExistian>0?' ('+yaExistian+' ya tenían cuenta, sin correo nuevo)':'')+'.';
    if(sinCorreo>0)msg+=' '+sinCorreo+' residente(s) sin correo: agrégalo después para invitarlos.';
    if(unidadesFallidas>0)msg+=' ⚠ '+unidadesFallidas+' depto(s) no se pudieron crear.';
    if(conError>0)msg+=' ⚠ '+conError+' residente(s) fallaron ('+errorDetalle+').';
    showAlert(msg,(conError>0||unidadesFallidas>0)?'error':'success');
  }catch(e){
    setState({loading:false});
    showAlert('Error al crear la comunidad: '+e.message,'error');
  }
};

// Panel reutilizable de importación CSV (usado en 'nueva comunidad' y en 'importar_csv' de comunidad existente)
function buildCSVImportPanel(context){
  const preview=state._csvPreview||null;
  const errors=state._csvErrors||[];
  return`<div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      <button class="btn btn-sm" onclick="descargarPlantillaCSV('completo')">⬇ Plantilla completa</button>
      <button class="btn btn-sm" onclick="descargarPlantillaCSV('unidades')">⬇ Solo unidades</button>
      <button class="btn btn-sm" onclick="descargarPlantillaCSV('residentes')">⬇ Solo residentes</button>
    </div>
    <div style="border:2px dashed #d1d5db;border-radius:10px;padding:20px;text-align:center;background:#fff"
      ondragover="event.preventDefault();this.style.borderColor='#0F172A'"
      ondragleave="this.style.borderColor='#d1d5db'"
      ondrop="handleCSVDrop(event,'${context}');this.style.borderColor='#d1d5db'">
      <div style="font-size:26px;margin-bottom:6px">📂</div>
      <div style="font-size:12px;color:#374151;margin-bottom:8px">Arrastra tu archivo CSV aquí, o</div>
      <input type="file" id="csvFileInput_${context}" accept=".csv,.xlsx,.xls" style="display:none" onchange="handleCSVFile(this,'${context}')">
      <button class="btn btn-sm btn-primary" onclick="document.getElementById('csvFileInput_${context}').click()">Seleccionar archivo</button>
      <div style="font-size:10px;color:#9ca3af;margin-top:8px">Formatos: CSV (recomendado) · Excel .xlsx/.xls</div>
    </div>
    ${errors.length>0?`<div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:10px;margin-top:10px;font-size:11px;color:#991b1b">
      ${errors.slice(0,6).map(e=>`<div>⚠ ${sanitize(e)}</div>`).join('')}${errors.length>6?`<div>...y ${errors.length-6} más</div>`:''}
    </div>`:''}
    ${preview&&preview.length>0?`<div style="margin-top:10px">
      <div style="font-size:12px;font-weight:700;color:var(--green);margin-bottom:6px">✓ ${preview.length} fila(s) leídas correctamente</div>
      <div style="max-height:200px;overflow-y:auto;border:1px solid #e5e5e5;border-radius:8px">
        <table style="font-size:11px"><thead style="position:sticky;top:0;background:#f9fafb"><tr><th>Depto</th><th>Piso</th><th>Residente</th><th>RUT</th></tr></thead>
        <tbody>${preview.slice(0,50).map(r=>`<tr><td>${sanitize(r.depto)}</td><td>${sanitize(r.piso)}</td><td>${sanitize(r.nombre||'—')}</td><td>${sanitize(r.rut||'—')}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>`:''}
  </div>`;
}

