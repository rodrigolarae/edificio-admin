// Vecinoo — Mi cuenta, mis pagos, ventanas modales y eventos. (Archivo 7 de 12; index.html los carga en orden.)
function buildMyAccount(){
  const m=thisMonth();
  const u=state.comunidadData.unidades.find(x=>x.id===state.currentUser?.unidad_id);
  const r=state.currentUser;
  if(!u||!r)return`<div class="page-header"><h2>Mi Cuenta</h2></div><div class="card"><div class="empty">No tienes una unidad asignada. Contacta al administrador.</div></div>`;

  const pagosU=state.comunidadData.pagos.filter(p=>p.unidad_id===u.id);
  const pagoMes=pagosU.find(p=>p.month===m);
  const multas=state.comunidadData.multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente');
  const totalMultas=multas.reduce((s,f)=>s+f.amount,0);
  const base=u.monthly_fee||0;
  const totalAPagar=base+totalMultas;
  const deuda=calcDeudaAcumulada(u.id);
  const alDia=pagoMes&&deuda.mesesSinPagar===0;
  const alertas=(state.comunidadData.alertas||[]).filter(a=>a.status==='activa').slice(0,3);
  const activeVot=(state.comunidadData.votaciones||[]).filter(v=>v.estado==='activa').length;

  // Estado de pago visual
  const estadoPago=pagoMes?'pagado':deuda.tieneDeudaHistorica?'moroso':'pendiente';
  const estadoConfig={
    pagado:  {bg:'#f0fdf4',border:'var(--green)',icon:'✅',label:'Al día',color:'var(--green)',sub:'Tu pago de este mes está registrado'},
    pendiente:{bg:'#fffbeb',border:'#d97706',icon:'⏳',label:'Pendiente',color:'#d97706',sub:`Vence el 10 de ${new Date().toLocaleDateString('es-CL',{month:'long'})}`},
    moroso:  {bg:'#fef2f2',border:'var(--red)',icon:'🔴',label:'Con deuda',color:'var(--red)',sub:`Tienes ${deuda.mesesSinPagar} mes(es) sin pagar`},
  };
  const ec=estadoConfig[estadoPago];

  return`
  <div class="page-header">
    <div><h2>Mi Cuenta</h2><p>${deptoLabel(u)}${u.piso?' · Piso '+u.piso:''} · ${sanitize(state.selectedComunidad?.nombre||'')}</p></div>
  </div>

  <!-- ── ESTADO DE PAGO — elemento más prominente ── -->
  <div style="background:${ec.bg};border:2px solid ${ec.border};border-radius:12px;padding:20px;margin-bottom:16px;text-align:center">
    <div style="font-size:40px;margin-bottom:6px">${ec.icon}</div>
    <div style="font-size:20px;font-weight:800;color:${ec.color}">${ec.label}</div>
    <div style="font-size:13px;color:#6b7280;margin-top:4px">${ec.sub}</div>
    ${!pagoMes?`
    <div style="margin-top:16px;padding:14px;background:white;border-radius:10px;border:1px solid #e5e5e5">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:13px;color:#374151">GC base del mes</span>
        <span style="font-size:16px;font-weight:800;color:var(--navy)">${fmt(base)}</span>
      </div>
      ${multas.length>0?`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:13px;color:var(--red)">⚠ Multas pendientes (${multas.length})</span>
        <span style="font-size:14px;font-weight:700;color:var(--red)">+${fmt(totalMultas)}</span>
      </div>`:''}
      ${deuda.mesesSinPagar>0?`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:13px;color:var(--red)">Meses anteriores sin pagar</span>
        <span style="font-size:14px;font-weight:700;color:var(--red)">+${fmt(deuda.totalDeuda)}</span>
      </div>`:''}
      <div style="border-top:1px solid #e5e5e5;padding-top:10px;display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:15px;font-weight:700;color:var(--navy)">Total a pagar</span>
        <span style="font-size:22px;font-weight:800;color:${ec.color}">${fmt(deuda.mesesSinPagar>0?totalAPagar+deuda.totalDeuda:totalAPagar)}</span>
      </div>
    </div>
    <button class="btn btn-primary btn-block" style="margin-top:12px;padding:14px;font-size:15px;font-weight:700;border-radius:10px" onclick="doIniciarPago()">
      💳 Pagar ahora con Flow.cl
    </button>
    <button class="btn btn-sm" style="margin-top:8px;width:100%;border-color:#9ca3af;color:#9ca3af" onclick="doNotificarPago()">
      📤 Solo notificar transferencia manual
    </button>
    <div style="font-size:11px;color:#9ca3af;margin-top:6px">Transfiere y luego notifica — el admin confirmará tu pago</div>`:`
    <div style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;color:var(--green)">
      <span>Registrado el ${fmtD(pagoMes.date)} · ${fmt(pagoMes.amount)} · ${pagoMes.method||'Transferencia'}</span>
    </div>
    <button class="btn btn-sm" style="margin-top:10px" onclick="setState({view:'my_payments'})">Ver todos mis comprobantes →</button>`}
  </div>

  <!-- ── ALERTAS ACTIVAS ── -->
  ${alertas.length>0?`
  <div class="card" style="margin-bottom:12px">
    <div class="card-header">
      <span class="card-title">🔔 Avisos de tu comunidad</span>
      <button class="btn btn-sm" onclick="setState({view:'community'})">Ver todos</button>
    </div>
    ${alertas.map(a=>`
    <div style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #f3f4f6">
      <span style="font-size:16px">${a.tipo==='emergencia'?'🚨':a.tipo==='seguridad'?'🔒':a.tipo==='mantencion'?'🔧':'📢'}</span>
      <div><div style="font-size:12px;font-weight:700">${sanitize(a.titulo)}</div>
      <div style="font-size:11px;color:#6b7280">${sanitize(a.descripcion||'')}</div></div>
    </div>`).join('')}
  </div>`:''}

  <!-- ── HISTORIAL DE DEUDA (últimos 6 meses) ── -->
  ${(()=>{
    const mesesChart=(deuda.mesesDeuda||[]).slice(-6).map(md=>({mes:md.mes.slice(5),total:md.total}));
    if(mesesChart.length===0)return'';
    const maxDeuda=Math.max(1,...mesesChart.map(d=>d.total));
    return`
    <div class="card" style="margin-bottom:12px">
      <div class="card-header"><span class="card-title">📊 Historial de deuda (últimos meses)</span></div>
      <div class="debt-chart">
        ${mesesChart.map(d=>`
          <div class="bar-col">
            <div class="bar" style="height:${Math.max(4,(d.total/maxDeuda)*100)}%;background:${d.total>0?'var(--red)':'var(--green)'}">
              ${d.total>0?`<span class="bar-value" style="color:var(--red)">${fmt(d.total)}</span>`:''}
            </div>
            <div class="bar-label">${d.mes}</div>
          </div>`).join('')}
      </div>
    </div>`;
  })()}

  <!-- ── DATOS DE LA UNIDAD ── -->
  <div class="card" style="margin-bottom:12px">
    <div class="card-header"><span class="card-title">🏠 Tu unidad</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">
        <div style="font-size:18px;font-weight:800;color:var(--navy)">${u.sqm||'—'}</div>
        <div style="font-size:10px;color:#6b7280">Metros²</div>
      </div>
      <div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">
        <div style="font-size:14px;font-weight:700;color:var(--navy)">${u.parking?'E'+u.parking_num:'—'}</div>
        <div style="font-size:10px;color:#6b7280">Estacionamiento</div>
      </div>
      <div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">
        <div style="font-size:14px;font-weight:700;color:var(--navy)">${u.storage?'B'+(u.storage_num||''):'—'}</div>
        <div style="font-size:10px;color:#6b7280">Bodega</div>
      </div>
    </div>
  </div>

  <!-- ── ACCIONES RÁPIDAS ── -->
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px">
    <button class="btn" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#f9fafb;border:1px solid #e5e5e5" onclick="setState({view:'my_payments'})">
      <span style="font-size:20px">🧾</span><span style="font-size:12px;font-weight:600">Mis comprobantes</span>
    </button>
    <button class="btn" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#f9fafb;border:1px solid #e5e5e5" onclick="setState({view:'votaciones'})">
      <span style="font-size:20px">🗳️</span><span style="font-size:12px;font-weight:600">Votaciones ${activeVot>0?`(${activeVot})`:''}activas</span>
    </button>
    <button class="btn" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#f9fafb;border:1px solid #e5e5e5" onclick="setState({view:'reservas'})">
      <span style="font-size:20px">🗓️</span><span style="font-size:12px;font-weight:600">Reservar espacio</span>
    </button>
    <button class="btn" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#f9fafb;border:1px solid #e5e5e5" onclick="setState({view:'balance'})">
      <span style="font-size:20px">📊</span><span style="font-size:12px;font-weight:600">Balance comunidad</span>
    </button>
  </div>`;
}


function buildMyPayments(){
  const u=state.currentUser;
  const myP=u?state.comunidadData.pagos.filter(p=>p.usuario_id===u.id):[];
  return`
  <div class="page-header"><h2>Mis Comprobantes</h2></div>
  <div class="card">
    ${myP.length===0?'<div class="empty">Sin comprobantes</div>':
    `<table><thead><tr><th>Mes</th><th>Total</th><th>Método</th><th>Fecha</th><th></th></tr></thead>
    <tbody>${myP.map(p=>`<tr><td><b>${p.month}</b></td><td class="green" style="font-weight:700">${fmt(p.amount)}</td><td><span class="badge badge-blue">${p.method}</span></td><td>${fmtD(p.date)}</td><td><button class="btn btn-sm btn-primary" onclick="viewReceipt('${p.id}')">⬇ Comprobante</button></td></tr>`).join('')}</tbody></table>`}
  </div>`;
}

// Boucher de pago mejorado con número de operación único
function buildBoucherPago(pago, residente, unidad){
  const numOp = pago.operacion_ref || ('OP-'+String(pago.id||'').slice(-6).toUpperCase().padStart(6,'0'));
  const ahora = new Date();
  const fecha = pago.date ? new Date(pago.date).toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'}) : ahora.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'});
  const hora = ahora.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'});
  const com = state.selectedComunidad;

  return`
  <div style="background:#fff;border:2px solid #0F172A;border-radius:10px;overflow:hidden;max-width:460px;margin:0 auto;font-family:Arial,Helvetica,sans-serif">
    <!-- Header -->
    <div style="background:#0F172A;color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-size:14px;font-weight:800;letter-spacing:.5px">COMPROBANTE DE PAGO</div>
        <div style="font-size:10px;color:#94A3B8;margin-top:2px">${sanitize(com?.nombre||'Vecinoo')}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:13px;font-weight:800">Veci<span style="color:#E6B800">noo</span></div>
        <div style="font-size:9px;color:#94A3B8">vecinoo.cl</div>
      </div>
    </div>

    <!-- Estado pagado -->
    <div style="background:#E6B800;padding:10px 20px;display:flex;justify-content:space-between;align-items:center">
      <span style="font-weight:800;font-size:13px;color:#0F172A">✅ PAGO REGISTRADO</span>
      <span style="font-size:11px;font-weight:700;color:#0F172A">N° ${numOp}</span>
    </div>

    <!-- Monto -->
    <div style="padding:16px 20px;text-align:center;border-bottom:2px dashed #e5e5e5">
      <div style="font-size:10px;color:#6b7280;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">Monto pagado</div>
      <div style="font-size:36px;font-weight:900;color:#0F172A">${fmt(pago.amount||0)}</div>
      <div style="font-size:11px;color:#6b7280">Período ${pago.month||thisMonth()}</div>
    </div>

    <!-- Detalles -->
    <div style="padding:14px 20px">
      ${[
        ['Residente', residente?.nombre||'—'],
        ['Departamento', unidad?`${deptoLabel(unidad)} · Piso ${unidad.piso}`:'—'],
        ['Método de pago', pago.method||'—'],
        ['Fecha', fecha],
        ['Hora de registro', hora+' hrs.'],
        pago.operacion_ref?['Ref. operación', pago.operacion_ref]:null
      ].filter(Boolean).map(([k,v])=>`
        <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f3f4f6;font-size:12px">
          <span style="color:#6b7280">${k}</span>
          <span style="font-weight:600">${v}</span>
        </div>`).join('')}
    </div>

    <!-- Footer -->
    <div style="background:#f3f4f6;padding:10px 20px;border-top:2px solid #E6B800;font-size:10px;color:#6b7280;display:flex;justify-content:space-between">
      <span>Vecinoo — vecinoo.cl</span>
      <span>Emitido el ${fecha} · ${hora}</span>
    </div>
  </div>`;
}


// ═══════════════════════════════════
//  MODALES
// ═══════════════════════════════════
function buildModal(){
  const m=state.modal;
  if(!m)return'';
  if(m.type==='acta_votacion') return buildActaVotacionModal(m.votacionId);
  if(m.type==='nueva_reserva') return buildModalNuevaReserva(m.espacioId||'sala');
  if(m.type==='nuevo_mantenimiento') return buildModalMantenimiento(null);
  if(m.type==='editar_mantenimiento') return buildModalMantenimiento(m.mant);
  if(m.type==='analisis_contrato') return buildModalAnalisisContrato(m.mant);
  if(m.type==='ficha_deuda') return buildModalFichaDeuda(m.unitId);
  if(m.type==='analisis_global_ia') return buildModalAnalisisGlobalIA();
  if(m.type==='demo_nuevo_evento_cal'){
    const comsOpts=(state.comunidades||[]).map(function(c){return '<option>'+c.nombre+'</option>';}).join('');
    return '<div class="modal-overlay" id="modalOverlay"><div class="modal" style="max-width:460px">'+
      '<div class="modal-header"><span class="modal-title">📅 Nuevo evento — Calendario municipal</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>'+
      '<div class="form-row">'+
        '<div class="form-group"><label class="form-label">Fecha *</label><input class="form-control" type="date"></div>'+
        '<div class="form-group"><label class="form-label">Tipo</label><select class="form-control"><option>Reunión</option><option>Asamblea</option><option>Mantención</option><option>Cobro</option><option>Vencimiento</option><option>Cierre contable</option></select></div>'+
      '</div>'+
      '<div class="form-group"><label class="form-label">Título *</label><input class="form-control" placeholder="Ej: Asamblea ordinaria — Las Lilas"></div>'+
      '<div class="form-group"><label class="form-label">Descripción</label><textarea class="form-control" rows="2"></textarea></div>'+
      '<div class="form-group"><label class="form-label">Aplica a</label><select class="form-control"><option value="global">🌐 Todas las comunidades</option>'+comsOpts+'</select></div>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">'+
        '<button class="btn" onclick="setState({modal:null})">Cancelar</button>'+
        '<button class="btn btn-gold" onclick="setState({modal:null});showAlert(&quot;Evento agregado&quot;,&quot;success&quot;)">Guardar evento</button>'+
      '</div></div></div>';
  }
  // Modal confirmar pago Flow
if(m.type==='nuevo_plan') return buildModalNuevoPlan();

if(m.type==='cuenta_bancaria'){
  if(m.loading){
    return`<div class="modal-overlay"><div class="modal" style="max-width:480px"><div style="padding:32px;text-align:center"><span class="spinner"></span> Cargando...</div></div></div>`;
  }
  const cb=m.cuenta||{};
  const bancos=['BancoEstado','Banco de Chile','Santander','BCI','Scotiabank','Itaú','Security','Consorcio','Ripley','Falabella','BICE','Otro'];
  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})">
  <div class="modal" style="max-width:480px">
    <div class="modal-header">
      <h3>🏦 Cuenta bancaria — ${m.comunidadNombre}</h3>
      <button class="modal-close" onclick="setState({modal:null})">✕</button>
    </div>
    <div style="padding:16px">
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:11px;color:#065f46">
        🔒 Solo visible para el superadmin. No se muestra a admins ni residentes.
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Banco *</label>
          <select class="form-control" id="cbBanco">
            ${bancos.map(b=>"<option value='"+b+"'"+(cb.banco===b?" selected":"")+">"+b+"</option>").join("")}
          </select></div>
        <div class="form-group"><label class="form-label">Tipo de cuenta</label>
          <select class="form-control" id="cbTipo">
            ${["Cuenta corriente","Cuenta vista","Cuenta RUT","Chequera electrónica"].map(t=>"<option value='"+t+"'"+(cb.tipo===t?" selected":"")+">"+t+"</option>").join("")}
          </select></div>
      </div>
      <div class="form-group"><label class="form-label">N° de cuenta *</label>
        <input class="form-control" id="cbNumero" placeholder="00000000000" value="${cb.numero||""}"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Titular *</label>
          <input class="form-control" id="cbTitular" placeholder="Nombre o razón social" value="${cb.titular||""}"></div>
        <div class="form-group"><label class="form-label">RUT titular</label>
          <input class="form-control" id="cbRut" placeholder="12.345.678-9" value="${cb.rut||""}"></div>
      </div>
      <div class="form-group"><label class="form-label">Email notificaciones de pago</label>
        <input class="form-control" id="cbEmail" type="email" placeholder="admin@edificio.cl" value="${sanitize(cb.email||"")}"></div>
      ${cb.numero?'<div style="background:#fffbeb;border:1px solid #fde047;border-radius:8px;padding:8px 12px;font-size:11px;color:#92400e;margin-bottom:10px">⚠️ Cuenta ya configurada. Si la cambias actualiza Flow también.</div>':""}
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn" style="flex:1" onclick="setState({modal:null})">Cancelar</button>
        <button class="btn btn-primary" style="flex:2;background:var(--green)" onclick="doGuardarCuenta()">💾 Guardar cuenta</button>
      </div>
    </div>
  </div></div>`;
}

if(m.type==='edificio'){
  const e=m.edificio||{};
  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})"><div class="modal" style="max-width:460px">
    <div class="modal-header"><span class="modal-title">${e.id?'✏️ Editar edificio':'+ Agregar edificio'}</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
    <div class="form-group"><label class="form-label">Nombre *</label><input class="form-control" id="edNombre" placeholder="Ej: Torre A" value="${sanitize(e.nombre||'')}"></div>
    <div class="form-group"><label class="form-label">Dirección</label><input class="form-control" id="edDireccion" placeholder="Av. Principal 1234" value="${sanitize(e.direccion||'')}"></div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn" onclick="setState({modal:null})">Cancelar</button><button class="btn btn-primary" onclick="doGuardarEdificio('${sanitize(e.id||'')}')">Guardar</button></div>
  </div></div>`;
}

if(m.type==='flow_config'){
  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})">
  <div class="modal" style="max-width:480px">
    <div class="modal-header">
      <h3>💳 Configurar Flow — ${m.comunidadNombre}</h3>
      <button class="modal-close" onclick="setState({modal:null})">✕</button>
    </div>
    <div style="padding:16px">
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:11px;color:#065f46">
        🔒 Por seguridad, una vez guardada la Secret Key no se vuelve a mostrar aquí — ni siquiera a ti. Si necesitas cambiarla, simplemente ingresa una nueva.
      </div>
      <p style="font-size:12px;color:#64748b;margin-bottom:14px">
        Cada comunidad debe tener su propia cuenta en <a href="https://www.flow.cl" target="_blank">flow.cl</a> (con su propia cuenta bancaria registrada). Encuentras el API Key y Secret Key en tu panel de Flow → Mis datos → Integraciones.
      </p>
      <div class="form-group"><label class="form-label">API Key *</label>
        <input class="form-control" id="fcApiKey" placeholder="Ej: 1F90971E-8276-4715-97FF-2BLG5030EE3B"></div>
      <div class="form-group"><label class="form-label">Secret Key *</label>
        <input class="form-control" id="fcSecretKey" type="password" placeholder="Secret Key de Flow"></div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn" style="flex:1" onclick="setState({modal:null})">Cancelar</button>
        <button class="btn btn-primary" style="flex:2;background:#0ea5e9" onclick="doGuardarFlowConfig()">💾 Guardar</button>
      </div>
    </div>
  </div></div>`;
}

if(m.type==='confirmar_pago'){
  const{montoBase,cargoPlatf,montoTotal,mes,unidad,comunidad}=m;
  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})">
  <div class="modal" style="max-width:420px">
    <div class="modal-header"><h3>💳 Confirmar pago</h3><button class="modal-close" onclick="setState({modal:null})">✕</button></div>
    <div style="padding:16px">
      <div style="background:#f8fafc;border-radius:10px;padding:14px;margin-bottom:14px">
        <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:10px">${deptoLabel(unidad)} · ${sanitize(comunidad.nombre)}</div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #e5e5e5;font-size:12px">
          <span style="color:#6b7280">GC ${mes} + deuda</span><span style="font-weight:600">${fmt(montoBase)}</span>
        </div>
        ${cargoPlatf>0?`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #e5e5e5;font-size:12px">
          <span style="color:#6b7280">Cargo pago digital (${FLOW_CONFIG.cargoPlataformaPct}%)</span><span style="color:#d97706;font-weight:600">+${fmt(cargoPlatf)}</span>
        </div>`:''}
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px;font-weight:800">
          <span>Total a pagar</span><span style="color:var(--navy)">${fmt(montoTotal)}</span>
        </div>
      </div>
      <div style="font-size:11px;color:#9ca3af;margin-bottom:14px;line-height:1.5">
        Serás redirigido a <b>Flow.cl</b> para pagar con tarjeta de crédito, débito o transferencia bancaria. El cargo digital es por el uso de la pasarela de pago.
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn" style="flex:1" onclick="setState({modal:null})">Cancelar</button>
        <button class="btn btn-primary" style="flex:2;background:#1E3A8A;font-size:14px;font-weight:700" onclick="doConfirmarPago()">
          💳 Ir a pagar → Flow.cl
        </button>
      </div>
      <div style="text-align:center;margin-top:10px">
        <span style="font-size:11px;color:#9ca3af">¿Sin tarjeta? </span>
        <button onclick="setState({modal:null});doNotificarPago();" style="background:transparent;border:none;color:var(--blue);font-size:11px;cursor:pointer;font-family:inherit;text-decoration:underline">
          Notificar transferencia manual
        </button>
      </div>
    </div>
  </div></div>`;
}

// Modal instrucciones Flow (sandbox)
if(m.type==='instrucciones_flow'){
  return`<div class="modal-overlay" onclick="if(event.target===this)setState({modal:null})">
  <div class="modal" style="max-width:500px">
    <div class="modal-header"><h3>⚙️ Configurar Flow.cl</h3><button class="modal-close" onclick="setState({modal:null})">✕</button></div>
    <div style="padding:16px">
      <div style="background:#fffbeb;border:1px solid #fde047;border-radius:8px;padding:12px;margin-bottom:14px;font-size:12px;color:#92400e">
        ⚠️ El pago real requiere API keys de Flow.cl. Actualmente en modo demo.
      </div>
      <div style="font-size:13px;font-weight:700;margin-bottom:10px;color:var(--navy)">Pasos para activar el pago:</div>
      ${['1. Crea cuenta en flow.cl (gratis)',
         '2. Obtén tus API Keys (sandbox y producción)',
         '3. Crea Edge Function en Vercel: /api/flow-crear-orden',
         '4. Reemplaza TU_API_KEY_FLOW en el código',
         '5. Crea tabla pagos_flow en Supabase'].map((s,i)=>`
      <div style="display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-bottom:1px solid #f3f4f6;font-size:12px">
        <div style="width:20px;height:20px;border-radius:50%;background:var(--navy);color:white;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0">${i+1}</div>
        <span style="color:#374151">${s}</span>
      </div>`).join('')}
      <div style="margin-top:16px;display:flex;gap:8px">
        <a href="https://www.flow.cl" target="_blank" class="btn btn-primary" style="flex:1;text-align:center;text-decoration:none">Ir a Flow.cl →</a>
        <button class="btn" style="flex:1" onclick="setState({modal:null})">Cerrar</button>
      </div>
    </div>
  </div></div>`;
}

if(m.type==='sa_alerta_comunidad'){
    return '<div class="modal-overlay" id="modalOverlay"><div class="modal" style="max-width:460px">'+
      '<div class="modal-header"><span class="modal-title">🔔 Alerta para '+m.comunidadNombre+'</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>'+
      '<div class="form-group"><label class="form-label">Tipo</label>'+
        '<select class="form-control" id="saAlertaTipoM">'+
          '<option value="aviso">📢 Aviso general</option>'+
          '<option value="mantencion">🔧 Mantención</option>'+
          '<option value="seguridad">🔒 Seguridad</option>'+
          '<option value="emergencia">🚨 Emergencia</option>'+
        '</select></div>'+
      '<div class="form-group"><label class="form-label">Título *</label>'+
        '<input class="form-control" id="saAlertaTituloM" placeholder="Ej: Corte de agua programado"></div>'+
      '<div class="form-group"><label class="form-label">Mensaje *</label>'+
        '<textarea class="form-control" id="saAlertaMensajeM" rows="3" placeholder="Detalle del aviso..."></textarea></div>'+
      '<div class="form-group"><label class="form-label">Fecha</label>'+
        '<input class="form-control" id="saAlertaFechaM" type="date"></div>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">'+
        '<button class="btn" onclick="setState({modal:null})">Cancelar</button>'+
        '<button class="btn btn-gold" onclick="doEnviarAlertaComunidadModal(\''+m.comunidadId+'\',\''+m.comunidadNombre+'\')">📤 Enviar</button>'+
      '</div>'+
    '</div></div>';
  }
  if(m.type==='confirm'){
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal" style="max-width:400px">
      <div class="modal-header"><span class="modal-title">⚠️ Confirmar</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
      <p style="font-size:13px;margin-bottom:18px;line-height:1.6">${sanitize(m.message)}</p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="setState({modal:null})">Cancelar</button><button class="btn btn-danger" onclick="${m.onConfirm}">Confirmar</button></div>
    </div></div>`;
  }
  if(m.type==='manage_resident'){
    const r=m.resident;
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal" style="max-width:420px">
      <div class="modal-header"><span class="modal-title">🔑 Restablecer clave — ${sanitize(r.nombre)}</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
      <div style="background:#f0f4ff;border-radius:8px;padding:12px;margin-bottom:14px;font-size:12px;border-left:3px solid var(--gold)">
        <div style="font-weight:700">${sanitize(r.nombre)}</div>
        <div style="color:#6b7280">${sanitize(r.rut||'')} · ${sanitize(r.email||'')}</div>
        <div style="margin-top:8px;color:#6b7280;font-size:11px">Por seguridad, la clave actual no se puede visualizar. Solo puedes definir una nueva.</div>
      </div>
      <div class="form-group"><label class="form-label">Nueva clave *</label><input class="form-control" id="mrNuevaClave" type="text"></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-primary" onclick="resetResidentClave('${r.id}')">Guardar nueva clave</button>
        <button class="btn" onclick="setState({modal:null})">Cancelar</button>
      </div>
    </div></div>`;
  }
  if(m.type==='nueva_comunidad_simple'){
    const wz=state.wizardSimple||{step:1,unidades:[]};
    const step=wz.step||1;
    const datos=wz.datos||{};
    const dir=wz.directiva||{admin:{},presidente:{},tesorero:{}};
    const unidadesDraft=wz.unidades||[];
    // Lee lo que la persona ya escribió en pantalla (evita perderlo si la pantalla se redibuja)
    const val=(id,fallback)=>sanitize(document.getElementById(id)?.value??fallback??'');
    const cerrar=`setState({modal:null,wizardSimple:{step:1,unidades:[]}})`;

    const pasos=`
      <div style="display:flex;gap:6px;margin-bottom:18px">
        ${[1,2,3].map(n=>`<div style="flex:1;text-align:center;padding:6px 4px;border-radius:8px;font-size:11px;font-weight:700;background:${step===n?'#0F172A':'#f1f5f9'};color:${step===n?'#fff':'#64748b'}">${n===1?'1. Ubicación':n===2?'2. Directiva':'3. Unidades'}</div>`).join('')}
      </div>`;
    const cabecera=(titulo)=>`<div class="modal-header"><span class="modal-title">${titulo}</span><button class="close-btn" onclick="${cerrar}" aria-label="Cerrar">×</button></div>`;

    // ───────── PASO 1: ubicación ─────────
    if(step===1){
      const selRegion=document.getElementById('nc_region')?.value??datos.region??'';
      const selComuna=document.getElementById('nc_ciudad')?.value??datos.ciudad??'';
      const selPlan=document.getElementById('nc_plan')?.value||datos.plan||'basico';
      return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal modal-lg" style="max-width:920px">
      ${cabecera('+ Nueva comunidad')}
      ${pasos}
      <div class="section-div">Datos de la comunidad</div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Nombre *</label><input class="form-control" id="nc_nombre" placeholder="Ej: Edificio Los Almendros" value="${val('nc_nombre',datos.nombre)}"></div>
        <div class="form-group"><label class="form-label">Código de acceso *</label><input class="form-control" id="nc_codigo" placeholder="Ej: ALMENDROS" style="text-transform:uppercase" value="${val('nc_codigo',datos.codigo)}"></div>
      </div>
      <div class="form-group"><label class="form-label">Dirección</label><input class="form-control" id="nc_dir" placeholder="Av. Principal 1234" value="${val('nc_dir',datos.direccion)}"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Región</label>
          <select class="form-control" id="nc_region" onchange="actualizarComunas('nc_region','nc_ciudad')">${opcionesRegion(selRegion)}</select>
        </div>
        <div class="form-group"><label class="form-label">Comuna</label>
          <select class="form-control" id="nc_ciudad">${opcionesComuna(selRegion,selComuna)}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Plan</label>
          <select class="form-control" id="nc_plan">
            <option value="basico" ${selPlan==='basico'?'selected':''}>Básico</option>
            <option value="profesional" ${selPlan==='profesional'?'selected':''}>Profesional</option>
            <option value="enterprise" ${selPlan==='enterprise'?'selected':''}>Enterprise</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Mantención mensual ($)</label><input class="form-control" id="nc_mant" type="number" placeholder="35000" value="${val('nc_mant',datos.mant)}"></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px">
        <button class="btn btn-primary" style="font-weight:700" onclick="ncWizardSiguiente(1)">Siguiente →</button>
        <button class="btn" onclick="${cerrar}">Cancelar</button>
      </div>
    </div></div>`;
    }

    // ───────── PASO 2: directiva ─────────
    if(step===2){
      const campo=(prefix,d,label,requerido)=>`
      <div class="section-div">${label}${requerido?' *':' (opcional — puedes agregarlo después)'}</div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Nombre${requerido?' *':''}</label><input class="form-control" id="${prefix}_nombre" placeholder="Nombre completo" value="${val(prefix+'_nombre',d.nombre)}"></div>
        <div class="form-group"><label class="form-label">Email${requerido?' *':''}</label><input class="form-control" id="${prefix}_email" type="email" placeholder="correo@ejemplo.cl" value="${val(prefix+'_email',d.email)}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">RUT</label><input class="form-control" id="${prefix}_rut" placeholder="12.345.678-9" oninput="formatRutInput(this)" value="${val(prefix+'_rut',d.rut)}"></div>
        <div class="form-group"><label class="form-label">Teléfono</label><input class="form-control" id="${prefix}_phone" placeholder="+56 9..." value="${val(prefix+'_phone',d.telefono)}"></div>
      </div>`;
      return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal modal-lg" style="max-width:920px">
      ${cabecera('+ Nueva comunidad — '+sanitize(datos.nombre||''))}
      ${pasos}
      <p style="font-size:12px;color:#64748b;margin-bottom:4px">A cada persona con correo se le enviará una invitación para definir su propia contraseña.</p>
      ${campo('nc_admin',dir.admin||{},'Administrador',true)}
      ${campo('nc_pres',dir.presidente||{},'Presidente')}
      ${campo('nc_tes',dir.tesorero||{},'Tesorero')}
      <div style="display:flex;gap:8px;margin-top:14px">
        <button class="btn" onclick="ncWizardVolver(1)">← Volver</button>
        <button class="btn btn-primary" style="font-weight:700" onclick="ncWizardSiguiente(2)">Siguiente →</button>
      </div>
    </div></div>`;
    }

    // ───────── PASO 3: edificios, deptos y residentes ─────────
    const multi=!!wz.multiEdificio;
    const edificios=wz.edificios||[];
    const lvE=(pref,e,fb)=>{const el=document.getElementById(pref+e.uid);return sanitize((el&&el.dataset.k===e.uid)?el.value:(fb??''));};
    const lvR=(id,u,fb)=>{const el=document.getElementById(id);return sanitize((el&&el.dataset.k===ncKey(u))?el.value:(fb||''));};
    const nombreEd=(uid)=>sanitize((edificios.find(e=>e.uid===uid)||{}).nombre||'');
    const formatos=(sel)=>`
      <option value="piso_correlativo" ${(sel||'piso_correlativo')==='piso_correlativo'?'selected':''}>Piso+correlativo (101, 102, 201...)</option>
      <option value="piso_guion" ${sel==='piso_guion'?'selected':''}>Piso-correlativo (1-01, 1-02, 2-01...)</option>
      <option value="simple" ${sel==='simple'?'selected':''}>Numeración simple (001, 002, 003...)</option>`;

    const estructura=multi?`
      ${edificios.map((e,i)=>{
        const n=unidadesDraft.filter(u=>u.eu===e.uid).length;
        const fEl=document.getElementById('ned_formato_'+e.uid);
        return`<div style="border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;background:#fbfdff">
          <div class="form-row">
            <div class="form-group"><label class="form-label">Nombre del edificio *</label><input class="form-control" id="ned_nombre_${e.uid}" data-k="${e.uid}" placeholder="Ej: Torre A" value="${lvE('ned_nombre_',e,e.nombre)}"></div>
            <div class="form-group"><label class="form-label">Dirección de este edificio</label><input class="form-control" id="ned_dir_${e.uid}" data-k="${e.uid}" placeholder="Av. Principal 1234" value="${lvE('ned_dir_',e,e.direccion)}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Cantidad de pisos</label><input class="form-control" id="ned_pisos_${e.uid}" data-k="${e.uid}" type="number" min="1" value="${lvE('ned_pisos_',e,e.pisos)}"></div>
            <div class="form-group"><label class="form-label">Deptos por piso</label><input class="form-control" id="ned_porpiso_${e.uid}" data-k="${e.uid}" type="number" min="1" value="${lvE('ned_porpiso_',e,e.deptosPorPiso)}"></div>
          </div>
          <div class="form-group"><label class="form-label">Formato de numeración</label>
            <select class="form-control" id="ned_formato_${e.uid}" data-k="${e.uid}">${formatos((fEl&&fEl.dataset.k===e.uid)?fEl.value:e.formato)}</select>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="btn btn-dark btn-sm" onclick="ncGenerarEdificio(${i})">🏗️ Generar deptos de este edificio</button>
            ${edificios.length>1?`<button class="btn btn-sm btn-danger" onclick="ncQuitarEdificio(${i})">Quitar edificio</button>`:''}
            <span style="font-size:11px;color:${n>0?'#065f46':'#94a3b8'}">${n>0?n+' depto(s) generados':'Aún sin deptos'}</span>
          </div>
        </div>`;}).join('')}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <button class="btn btn-sm" onclick="ncAgregarEdificio()">+ Agregar otro edificio</button>
        <button class="btn btn-gold btn-sm" onclick="setState({ncMostrarImport:!state.ncMostrarImport})">📂 Importar desde Excel/CSV</button>
      </div>`:`
      <div class="form-row">
        <div class="form-group"><label class="form-label">Cantidad de pisos *</label><input class="form-control" id="nc_pisos" type="number" min="1" value="${val('nc_pisos',wz.pisos||1)}"></div>
        <div class="form-group"><label class="form-label">Deptos por piso *</label><input class="form-control" id="nc_deptos_piso" type="number" min="1" value="${val('nc_deptos_piso',wz.deptosPorPiso||1)}"></div>
      </div>
      <div class="form-group"><label class="form-label">Formato de numeración</label>
        <select class="form-control" id="nc_formato">${formatos(document.getElementById('nc_formato')?.value||wz.formato)}</select>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px">
        <button class="btn btn-dark" onclick="generarUnidadesWizardSimple()">🏗️ Generar departamentos</button>
        <button class="btn btn-gold" onclick="setState({ncMostrarImport:!state.ncMostrarImport})">📂 Importar desde Excel/CSV</button>
      </div>`;

    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal modal-lg" style="max-width:920px">
      ${cabecera('+ Nueva comunidad — '+sanitize(datos.nombre||''))}
      ${pasos}
      <div class="section-div">Estructura</div>
      <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:13px;font-weight:600;margin-bottom:12px;color:#0F172A">
        <input type="checkbox" ${multi?'checked':''} onchange="ncToggleMultiEdificio()" style="margin-top:3px">
        <span>Esta comunidad tiene más de un edificio o torre, con direcciones distintas y gastos compartidos
          <span style="display:block;font-weight:400;font-size:11px;color:#64748b">Así el depto 501 de la Torre A no se confunde con el 501 de la Torre B, y los gastos se reparten entre todos.</span></span>
      </label>
      ${estructura}
      ${unidadesDraft.length>0?`<p style="font-size:12px;color:#065f46;margin-bottom:10px">${unidadesDraft.length} unidad(es) generada(s). Completa los datos del residente si ya los tienes — puedes dejarlos en blanco y agregarlos después.</p>`:''}

      ${state.ncMostrarImport?`
      <div style="background:#f8fafc;border:1px solid #e5e5e5;border-radius:8px;padding:12px;margin-bottom:12px">
        <div style="font-size:12px;color:#374151;margin-bottom:8px">Sube un Excel/CSV con las unidades y residentes. Si tu comunidad tiene varios edificios, usa la columna "edificio" (déjala vacía si es uno solo). Descarga la plantilla si no tienes el formato.</div>
        ${buildCSVImportPanel('nueva_comunidad')}
        ${(state._csvPreview&&state._csvPreview.length>0)?`<button class="btn btn-success btn-sm" style="margin-top:8px" onclick="aplicarCSVANuevaComunidad()">✅ Usar estos ${state._csvPreview.length} registro(s)</button>`:''}
      </div>`:''}

      ${unidadesDraft.length>0?`
      <div style="max-height:320px;overflow-y:auto;border:1px solid #e5e5e5;border-radius:8px;margin-bottom:12px">
        <table style="font-size:11px">
          <thead style="position:sticky;top:0;background:#f9fafb;z-index:1"><tr>
            ${multi?'<th>Edificio</th>':''}<th>Depto</th><th>Piso</th><th>Nombre residente</th><th>RUT</th><th>Email</th><th>Teléfono</th>
          </tr></thead>
          <tbody>
            ${unidadesDraft.map((u,idx)=>{
              const k=ncKey(u);
              const rc=(wz.residentesCsv&&wz.residentesCsv[k])||{};
              return`<tr>
              ${multi?`<td style="white-space:nowrap">${nombreEd(u.eu)}</td>`:''}
              <td style="font-weight:700;white-space:nowrap">${sanitize(u.numero)}</td>
              <td style="white-space:nowrap">P${u.piso}</td>
              <td><input class="form-control" style="font-size:11px;padding:5px 8px" id="ncu_nombre_${idx}" data-k="${sanitize(k)}" placeholder="Opcional" value="${lvR('ncu_nombre_'+idx,u,rc.nombre)}"></td>
              <td><input class="form-control" style="font-size:11px;padding:5px 8px" id="ncu_rut_${idx}" data-k="${sanitize(k)}" placeholder="12.345.678-9" value="${lvR('ncu_rut_'+idx,u,rc.rut)}"></td>
              <td><input class="form-control" style="font-size:11px;padding:5px 8px" id="ncu_email_${idx}" data-k="${sanitize(k)}" placeholder="correo@ejemplo.cl" value="${lvR('ncu_email_'+idx,u,rc.email)}"></td>
              <td><input class="form-control" style="font-size:11px;padding:5px 8px" id="ncu_tel_${idx}" data-k="${sanitize(k)}" placeholder="+56 9..." value="${lvR('ncu_tel_'+idx,u,rc.telefono)}"></td>
            </tr>`;}).join('')}
          </tbody>
        </table>
      </div>`:`
      <div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;padding:14px;margin-bottom:12px;font-size:12px;color:#6b7280;text-align:center">
        ${multi?'Completa los datos de cada edificio y haz clic en "Generar deptos de este edificio".':'Ingresa pisos y deptos por piso, luego haz clic en "Generar departamentos" para completar los datos de cada residente.'}
      </div>`}

      <div style="display:flex;gap:8px;margin-top:4px">
        <button class="btn" onclick="ncWizardVolver(2)">← Volver</button>
        ${state.loading?`<div class="loading"><span class="spinner"></span>Creando...</div>`:`<button class="btn btn-gold" style="font-weight:700" onclick="doCrearComunidadCompleta()">✅ Crear comunidad${unidadesDraft.length>0?' ('+unidadesDraft.length+' unidades)':''}</button>`}
      </div>
    </div></div>`;
  }

  if(m.type==='edit_comunidad'){
    const c=m.comunidad;
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal">
      <div class="modal-header"><span class="modal-title">Editar — ${sanitize(c.nombre)}</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
      <div class="form-group"><label class="form-label">Nombre</label><input class="form-control" id="ec_nombre" value="${sanitize(c.nombre)}"></div>
      <div class="form-row"><div class="form-group"><label class="form-label">Región</label><select class="form-control" id="ec_region" onchange="actualizarComunas('ec_region','ec_ciudad')">${opcionesRegion(document.getElementById('ec_region')?.value??c.region??'')}</select></div><div class="form-group"><label class="form-label">Comuna</label><select class="form-control" id="ec_ciudad">${opcionesComuna(document.getElementById('ec_region')?.value??c.region??'',document.getElementById('ec_ciudad')?.value??c.ciudad??'')}</select></div></div>
      <div class="form-group"><label class="form-label">Dirección</label><input class="form-control" id="ec_dir" value="${sanitize(c.direccion||'')}"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Plan</label><select class="form-control" id="ec_plan"><option value="basico" ${c.plan==='basico'?'selected':''}>Básico</option><option value="profesional" ${c.plan==='profesional'?'selected':''}>Profesional</option><option value="enterprise" ${c.plan==='enterprise'?'selected':''}>Enterprise</option></select></div>
        <div class="form-group"><label class="form-label">Mantención/mes ($)</label><input class="form-control" id="ec_mant" type="number" value="${c.monto_mantencion||0}"></div>
      </div>
      <div class="form-group"><label class="form-label">Implementación ($)</label><input class="form-control" id="ec_impl" type="number" value="${c.monto_implementacion||0}" style="max-width:200px"></div>
      <div class="form-group"><label class="form-label">Notas</label><textarea class="form-control" id="ec_notas" rows="2">${sanitize(c.notas||'')}</textarea></div>
      <div style="display:flex;gap:8px;margin-top:4px">
        <button class="btn btn-primary" onclick="saveEditComunidad('${c.id}')">Guardar</button>
        <button class="btn btn-warning" onclick="toggleComunidad('${c.id}',${c.activa})">${c.activa?'Desactivar':'Activar'}</button>
        <button class="btn btn-danger" onclick="deleteComunidad('${c.id}','${sanitize(c.nombre).replace(/'/g,"\\'")}')">🗑 Eliminar</button>
        <button class="btn" onclick="setState({modal:null})">Cancelar</button>
      </div>
    </div></div>`;
  }
  if(m.type==='edit_unit'){
    const u=m.unit;
    const estacs=state.comunidadData.estacionamientos||[];
    const bods=state.comunidadData.bodegas||[];
    const estacAsig=estacs.find(e=>e.unidad_id===u.id);
    const bodAsig=bods.find(b=>b.unidad_id===u.id);
    const estacLibres=estacs.filter(e=>!e.unidad_id||e.unidad_id===u.id);
    const bodLibres=bods.filter(b=>!b.unidad_id||b.unidad_id===u.id);
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal">
      <div class="modal-header"><span class="modal-title">✏️ Editar ${deptoLabel(u)}</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
      <div class="form-row-3">
        <div class="form-group"><label class="form-label">N° Depto</label><input class="form-control" id="eu_number" value="${sanitize(u.numero)}"></div>
        <div class="form-group"><label class="form-label">Piso</label><input class="form-control" id="eu_floor" type="number" value="${u.piso||''}"></div>
        <div class="form-group"><label class="form-label">m²</label><input class="form-control" id="eu_sqm" type="number" value="${u.sqm||''}"></div>
      </div>
      <div class="form-group"><label class="form-label">GC mensual ($) — dejar en 0 si aún no se define</label><input class="form-control" id="eu_fee" type="number" value="${u.monthly_fee||0}" style="max-width:200px"></div>
      ${estacLibres.length>0?`<div class="form-group"><label class="form-label">Estacionamiento asignado</label>
        <select class="form-control" id="eu_estac">
          <option value="">Sin estacionamiento</option>
          ${estacLibres.map(e=>`<option value="${e.id}" ${estacAsig?.id===e.id?'selected':''}>${sanitize(e.numero)}</option>`).join('')}
        </select>
      </div>`:''}
      ${bodLibres.length>0?`<div class="form-group"><label class="form-label">Bodega asignada</label>
        <select class="form-control" id="eu_bodega">
          <option value="">Sin bodega</option>
          ${bodLibres.map(b=>`<option value="${b.id}" ${bodAsig?.id===b.id?'selected':''}>${sanitize(b.numero)}</option>`).join('')}
        </select>
      </div>`:''}
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn btn-primary" onclick="saveEditUnit('${u.id}')">Guardar</button>
        <button class="btn" onclick="setState({modal:null})">Cancelar</button>
      </div>
    </div></div>`;
  }
  if(m.type==='receipt'){
    const p=m.payment;
    const r=state.comunidadData.residentes.find(x=>x.id===p.usuario_id);
    const u=state.comunidadData.unidades.find(x=>x.id===p.unidad_id);
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal">
      <div class="modal-header"><span class="modal-title">✅ Comprobante de Pago</span><button class="close-btn" onclick="setState({modal:null})" aria-label="Cerrar">×</button></div>
      ${buildBoucherPago(p,r,u)}
      <div style="margin-top:14px;display:flex;gap:8px;justify-content:center">
        <button class="btn btn-primary" onclick="window.print()">🖨 Imprimir</button>
        <button class="btn btn-success" onclick="descargarBoucher('${p.id}')">⬇ Descargar PDF</button>
        <button class="btn" onclick="setState({modal:null})">Cerrar</button>
      </div>
    </div></div>`;
  }
  if(m.type==='liquidacion'){
    const w=m.worker;const liq=calcLiquidacion(w);
    const mes=new Date().toLocaleDateString('es-CL',{month:'long',year:'numeric'});
    return`<div class="modal-overlay" id="modalOverlay"><div class="modal modal-lg">
      <div class="modal-header"><span class="modal-title">Liquidación de Sueldo</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>
      <div class="receipt">
        <div class="receipt-header"><div style="margin-bottom:4px">${LOGO_ICON_HTML}</div><p style="color:#6b7280;margin-top:4px">Liquidación — ${mes}</p></div>
        <div class="receipt-row"><span style="color:#6b7280">Trabajador</span><span style="font-weight:700">${sanitize(w.nombre)}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">RUT</span><span>${w.rut}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">Cargo</span><span>${w.rol}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">AFP / Salud</span><span>${w.afp_type} / ${w.health_type}</span></div>
        <div style="height:6px"></div>
        <div class="receipt-row" style="font-weight:700"><span>Sueldo bruto</span><span>${fmt(liq.bruto)}</span></div>
        <div class="receipt-row"><span style="color:var(--red)">AFP (${(liq.afpPct*100).toFixed(2)}%)</span><span style="color:var(--red)">-${fmt(liq.afp)}</span></div>
        <div class="receipt-row"><span style="color:var(--red)">Salud</span><span style="color:var(--red)">-${fmt(liq.salud)}</span></div>
        <div class="receipt-row"><span style="color:var(--red)">Seg. cesantía (0.6%)</span><span style="color:var(--red)">-${fmt(liq.segCes)}</span></div>
        <div class="receipt-row"><span style="color:var(--red)">Imp. 2° categoría</span><span style="color:var(--red)">-${fmt(liq.imp)}</span></div>
        <div class="receipt-total"><span>LÍQUIDO A PAGAR</span><span style="color:var(--green)">${fmt(liq.liquido)}</span></div>
        <div style="margin-top:10px;background:#f9fafb;padding:10px;border-radius:6px;border-left:3px solid var(--gold)">
          <div class="receipt-row"><span>SIS empleador (1.54%)</span><span>${fmt(liq.sis)}</span></div>
          <div class="receipt-row" style="font-weight:700"><span>Costo total empleador</span><span>${fmt(liq.bruto+liq.sis)}</span></div>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:center"><button class="btn btn-primary" onclick="window.print()">🖨 Imprimir</button><button class="btn" onclick="setState({modal:null})">Cerrar</button></div>
    </div></div>`;
  }
  if(m.type==='boleta'){
    const w=m.worker;const bruto=w.gross_salary||0;const ret=Math.round(bruto*0.1525);
    const mes=new Date().toLocaleDateString('es-CL',{month:'long',year:'numeric'});
    return`<div class="modal-overlay" id="modalOverlay"><div class="modal">
      <div class="modal-header"><span class="modal-title">Boleta de Honorarios</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>
      <div class="receipt">
        <div class="receipt-header"><div style="margin-bottom:4px">${LOGO_ICON_HTML}</div><p style="color:#6b7280;margin-top:4px">Boleta de Honorarios — ${mes}</p></div>
        <div class="receipt-row"><span style="color:#6b7280">Prestador</span><span style="font-weight:700">${sanitize(w.nombre)}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">RUT</span><span>${w.rut}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">Servicio</span><span>${w.rol}</span></div>
        <div style="height:6px"></div>
        <div class="receipt-row" style="font-weight:700"><span>Honorario bruto</span><span>${fmt(bruto)}</span></div>
        <div class="receipt-row"><span style="color:var(--red)">Retención 15.25%</span><span style="color:var(--red)">-${fmt(ret)}</span></div>
        <div class="receipt-total"><span>LÍQUIDO A PAGAR</span><span style="color:var(--green)">${fmt(bruto-ret)}</span></div>
        <div style="margin-top:10px;font-size:10px;color:#9ca3af;text-align:center">Retención vigente desde 01/01/2026 — Art. 74 LIR</div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:center"><button class="btn btn-primary" onclick="window.print()">🖨 Imprimir</button><button class="btn" onclick="setState({modal:null})">Cerrar</button></div>
    </div></div>`;
  }
  if(m.type==='finiquito'){
    const w=m.worker;const type=m.finType||'renuncia';const lastDay=m.lastDay||today();
    const fin=calcFiniquito(w,type,lastDay);
    return`<div class="modal-overlay" id="modalOverlay"><div class="modal modal-lg">
      <div class="modal-header"><span class="modal-title">Cálculo de Finiquito</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>
      <div class="form-row" style="margin-bottom:12px">
        <div class="form-group"><label class="form-label">Tipo</label>
          <select class="form-control" id="finType" onchange="updateFiniquito('${w.id}')">
            <option value="renuncia" ${type==='renuncia'?'selected':''}>Renuncia voluntaria</option>
            <option value="despido" ${type==='despido'?'selected':''}>Despido Art. 161</option>
            <option value="mutuo" ${type==='mutuo'?'selected':''}>Mutuo acuerdo</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Último día trabajado</label>
          <input class="form-control" id="finLastDay" type="date" value="${lastDay}" onchange="updateFiniquito('${w.id}')">
        </div>
      </div>
      <div class="receipt">
        <div class="receipt-header"><div style="margin-bottom:4px">${LOGO_ICON_HTML}</div><p style="color:#6b7280;margin-top:4px">Finiquito de Trabajo</p></div>
        <div class="receipt-row"><span style="color:#6b7280">Trabajador</span><span style="font-weight:700">${sanitize(w.nombre)}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">Cargo</span><span>${w.rol}</span></div>
        <div class="receipt-row"><span style="color:#6b7280">Antigüedad</span><span>${fin.years} años ${fin.months} meses</span></div>
        <div style="height:6px"></div>
        <div class="receipt-row"><span>Días proporcionales</span><span>${fmt(fin.dias)}</span></div>
        <div class="receipt-row"><span>Vacaciones proporcionales</span><span>${fmt(fin.vac)}</span></div>
        ${type==='despido'?`<div class="receipt-row"><span>Indemnización</span><span>${fmt(fin.ind)}</span></div>`:''}
        <div class="receipt-total"><span>TOTAL FINIQUITO</span><span style="color:var(--navy)">${fmt(fin.total)}</span></div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:center">
        <button class="btn btn-primary" onclick="window.print()">🖨 Imprimir</button>
        <button class="btn btn-danger" onclick="confirmarFiniquito('${w.id}')">Confirmar desvinculación</button>
        <button class="btn" onclick="setState({modal:null})">Cerrar</button>
      </div>
    </div></div>`;
  }
  if(m.type==='importar_csv'){
    const preview=state._csvPreview||null;
    const errors=state._csvErrors||[];
    const hasData=preview&&preview.length>0&&errors.length===0;
    return`<div class="modal-overlay" id="modalOverlay" role="dialog" aria-modal="true"><div class="modal modal-lg">
      <div class="modal-header">
        <span class="modal-title">📂 Importar unidades y residentes desde CSV</span>
        <button class="close-btn" onclick="setState({modal:null,_csvPreview:null,_csvErrors:[]})" aria-label="Cerrar">×</button>
      </div>
      ${buildCSVImportPanel('modal')}
      ${hasData?`
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e5e7eb;display:flex;justify-content:flex-end;gap:8px">
        <button class="btn" onclick="setState({modal:null,_csvPreview:null,_csvErrors:[]})">Cancelar</button>
        ${state.loading?`<div class="loading"><span class="spinner"></span>Importando...</div>`:`<button class="btn btn-gold" style="font-weight:700" onclick="aplicarCSVExistente('${m.comunidadId}')">🚀 Importar ${preview.length} filas a BD</button>`}
      </div>`:''}
    </div></div>`;
  }
  if(m.type==='inventario'){
    return buildInventarioModal(m.comunidadId,m.comunidadNombre);
  }
  if(m.type==='liq_individual'){
    return buildLiqIndividual(m.mes);
  }
  if(m.type==='liq_residente'){
    return buildLiqResidenteModal(m.residenteId,m.mes);
  }
  return'';
}

function buildLiqResidenteModal(residenteId,mes){
  const{unidades,residentes,pagos,gastos,multas,estacionamientos,bodegas}=state.comunidadData;
  const com=state.selectedComunidad;
  const r=residentes.find(x=>x.id===residenteId);
  const u=unidades.find(x=>x.id===r?.unidad_id);
  const estac=estacionamientos?.find(e=>e.unidad_id===u?.id);
  const bod=bodegas?.find(b=>b.unidad_id===u?.id);
  const gastosM=gastos.filter(g=>g.month===mes);
  const totalSqm=unidades.reduce((s,x)=>s+(x.sqm||0),0);
  const gc=u?.monthly_fee||0;
  const pf=multas.filter(f=>f.unidad_id===r?.unidad_id&&f.status==='pendiente'&&f.month===mes);
  const finesAmt=pf.reduce((s,f)=>s+f.amount,0);
  const pagado=pagos.find(p=>p.unidad_id===r?.unidad_id&&p.month===mes);
  const pct=totalSqm>0&&u?.sqm?((u.sqm/totalSqm)*100).toFixed(2):'—';
  const totalEgresos=gastosM.reduce((s,g)=>s+g.amount,0);
  const totalIngresos=pagos.filter(p=>p.month===mes).reduce((s,p)=>s+p.amount,0);
  const saldoCaja=totalIngresos-totalEgresos;
  return`<div class="modal-overlay" id="modalOverlay"><div class="modal modal-lg" style="max-width:680px;max-height:95vh;overflow-y:auto">
    <div class="modal-header">
      <span class="modal-title">📄 Liquidación — ${sanitize(r?.nombre||'')}</span>
      <div style="display:flex;gap:6px">
        <button class="btn btn-sm btn-primary" onclick="window.print()">🖨 Imprimir</button>
        <button class="close-btn" onclick="setState({modal:null})">×</button>
      </div>
    </div>
    <div class="liq-gc" id="liqIndividual">
      <!-- Header -->
      <div class="liq-gc-header">
        <div class="liq-gc-header-left">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
            ${LOGO_SVG.replace('viewBox','style="width:32px;height:32px" viewBox')}
            <div>
              <h2 style="font-size:15px;font-weight:900;color:#F8FAFC;margin:0">LIQUIDACIÓN DE GASTOS COMUNES</h2>
              <p style="font-size:10px;color:#94A3B8;margin:0">Período: ${mes}</p>
            </div>
          </div>
          <div style="font-size:12px;font-weight:700;color:#F8FAFC">${sanitize(com?.nombre||'')}</div>
          <div style="font-size:10px;color:#94A3B8">${sanitize(com?.direccion||'')} ${com?.ciudad?'· '+com.ciudad:''}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:9px;color:#E6B800;font-weight:600">Fecha de emisión</div>
          <div style="font-size:12px;font-weight:700;color:#fff">${new Date().toLocaleDateString('es-CL')}</div>
        </div>
      </div>
      <div class="liq-gc-body">
        <!-- Datos residente -->
        <div class="liq-gc-info-grid" style="margin-bottom:14px">
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">Residente</div><div class="liq-gc-info-val">${sanitize(r?.nombre||'—')}</div></div>
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">RUT</div><div class="liq-gc-info-val">${r?.rut||'—'}</div></div>
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">Unidad</div><div class="liq-gc-info-val">${deptoLabel(u)} · Piso ${u?.piso||'—'}</div></div>
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">Prorrateo</div><div class="liq-gc-info-val">${pct}%</div></div>
          ${estac?`<div class="liq-gc-info-cell"><div class="liq-gc-info-label">Estacionamiento</div><div class="liq-gc-info-val">${estac.numero}</div></div>`:''}
          ${bod?`<div class="liq-gc-info-cell"><div class="liq-gc-info-label">Bodega</div><div class="liq-gc-info-val">${bod.numero}</div></div>`:''}
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">Mes de cobro</div><div class="liq-gc-info-val">${mes}</div></div>
          <div class="liq-gc-info-cell"><div class="liq-gc-info-label">Estado</div><div class="liq-gc-info-val">${pagado?'✅ Pagado':'⚠️ Pendiente'}</div></div>
        </div>
        <!-- Total destacado -->
        <div class="liq-gc-destacado">
          <div><div class="liq-gc-destacado-label">TOTAL A PAGAR</div><div style="font-size:10px;color:#0F172A;opacity:.7">GC + multas del período</div></div>
          <div class="liq-gc-destacado-val">${gc?fmt(gc+finesAmt):'Sin GC definido'}</div>
        </div>
        <!-- Detalle cobros -->
        <div class="liq-gc-section">
          <div class="liq-gc-section-title">DETALLE DE COBROS</div>
          <table class="liq-gc-table">
            <tbody>
              <tr><td>Gasto común mensual</td><td style="text-align:right;font-weight:700">${gc?fmt(gc):'Sin definir'}</td></tr>
              ${pf.map(f=>`<tr style="background:#fef2f2"><td>Multa: ${f.reason}</td><td style="text-align:right;font-weight:700;color:var(--red)">${fmt(f.amount)}</td></tr>`).join('')}
              <tr class="total-row"><td>TOTAL A PAGAR</td><td style="text-align:right">${gc?fmt(gc+finesAmt):'—'}</td></tr>
            </tbody>
          </table>
        </div>
        <!-- Resumen comunidad -->
        <div class="liq-gc-section">
          <div class="liq-gc-section-title">EGRESOS DE LA COMUNIDAD — ${mes}</div>
          <table class="liq-gc-table">
            <tbody>
              ${gastosM.map(g=>`<tr><td>${g.icon} ${g.label}</td><td style="color:#6b7280;font-size:10px">${g.description||''}</td><td style="text-align:right">${fmt(g.amount)}</td></tr>`).join('')}
              ${gastosM.length===0?`<tr><td colspan="3" style="text-align:center;color:#9ca3af;padding:16px">Sin gastos registrados</td></tr>`:''}
              <tr class="subtotal"><td colspan="2"><b>Total egresos</b></td><td style="text-align:right">${fmt(totalEgresos)}</td></tr>
            </tbody>
          </table>
        </div>
        <!-- Saldo -->
        <div class="liq-gc-saldo-grid">
          <div class="liq-gc-saldo-card"><div class="liq-gc-saldo-label">Total ingresos</div><div class="liq-gc-saldo-val" style="color:var(--green)">${fmt(totalIngresos)}</div></div>
          <div class="liq-gc-saldo-card"><div class="liq-gc-saldo-label">Total egresos</div><div class="liq-gc-saldo-val" style="color:var(--red)">${fmt(totalEgresos)}</div></div>
          <div class="liq-gc-saldo-card"><div class="liq-gc-saldo-label">Saldo en caja</div><div class="liq-gc-saldo-val" style="color:${saldoCaja>=0?'var(--green)':'var(--red)'}">${fmt(saldoCaja)}</div></div>
        </div>
        <div class="liq-gc-obs">
          Estimado/a <b>${sanitize(r?.nombre||'')}</b>, se adjunta la liquidación de gastos comunes correspondiente al período <b>${mes}</b>.<br>
          Para consultas contacte a la administración.<br><br>
          ${sanitize(com?.nombre||'')} · Emitido por <b>Vecinoo</b> · vecinoo.cl
        </div>
      </div>
      <div class="liq-gc-footer">
        <div><div class="liq-gc-footer-brand">Veci<span>noo</span></div><div style="font-size:10px;color:#6b7280">Todo tu edificio, en orden.</div></div>
        <div style="font-size:10px;color:#6b7280">Emisión: ${new Date().toLocaleDateString('es-CL')} · Período: ${mes}</div>
      </div>
    </div>
  </div></div>`;
}
function buildInventarioModal(comunidadId, comNombre){
  // Cargar datos en tiempo real
  const{unidades,estacionamientos,bodegas}=state.comunidadData;
  const estLibres=estacionamientos?.filter(e=>!e.unidad_id)||[];
  const bodLibres=bodegas?.filter(b=>!b.unidad_id)||[];
  return`<div class="modal-overlay" id="modalOverlay"><div class="modal modal-lg">
    <div class="modal-header"><span class="modal-title">🏠 Inventario — ${comNombre}</span><button class="close-btn" onclick="setState({modal:null})">×</button></div>
    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">
      <span class="badge badge-blue">🏠 ${unidades.length} deptos</span>
      <span class="badge badge-blue">🅿️ ${estacionamientos?.length||0} estac. (${estLibres.length} libres)</span>
      <span class="badge badge-amber">📦 ${bodegas?.length||0} bodegas (${bodLibres.length} libres)</span>
    </div>
    <div style="max-height:60vh;overflow-y:auto">
      ${unidades.map(u=>{
        const estac=estacionamientos?.find(e=>e.unidad_id===u.id);
        const bodega=bodegas?.find(b=>b.unidad_id===u.id);
        const res=state.comunidadData.residentes.find(r=>r.unidad_id===u.id);
        return`<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #f3f4f6;flex-wrap:wrap">
          <span style="font-weight:700;min-width:80px">${deptoLabel(u)}</span>
          <span style="font-size:11px;color:#6b7280;min-width:40px">P${u.piso}</span>
          ${res?`<span class="badge badge-green">${sanitize(res.nombre)}</span>`:'<span class="badge badge-gray">Libre</span>'}
          ${u.monthly_fee?`<span class="badge badge-blue">${fmt(u.monthly_fee)}</span>`:'<span style="font-size:11px;color:#9ca3af">Sin GC</span>'}
          ${estac?`<span class="badge badge-blue">🅿️ ${estac.numero}</span>`:'<span style="font-size:11px;color:#9ca3af">Sin estac.</span>'}
          ${bodega?`<span class="badge badge-amber">📦 ${bodega.numero}</span>`:'<span style="font-size:11px;color:#9ca3af">Sin bodega</span>'}
          <button class="btn btn-sm" onclick="setState({modal:{type:'edit_unit',unit:${JSON.stringify(u).replace(/"/g,'&quot;')}}})">✏️</button>
        </div>`;
      }).join('')}
    </div>
    <div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end">
      <button class="btn btn-sm btn-primary" id="btnAddUnitModal">+ Agregar depto</button>
      <button class="btn" onclick="setState({modal:null})">Cerrar</button>
    </div>
  </div></div>`;
}

// ═══════════════════════════════════
//  EVENTOS
// ═══════════════════════════════════
function attachEvents(){
  document.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>{
    const v=btn.dataset.view;
    setState({view:v});
    limpiarBadgeNav(v);
  }));

  // Auto-focus en campos de login según paso activo
  setTimeout(()=>{
    const emailInput = document.getElementById('emailInput');
    if(emailInput && (state.loginStep === 10 || state.loginStep === 3)) emailInput.focus();
  }, 50);

  // Unidades
  document.getElementById('btnAddUnit')?.addEventListener('click',()=>toggleForm('unitForm'));
  document.getElementById('btnCancelUnit')?.addEventListener('click',()=>toggleForm('unitForm',false));
  document.getElementById('btnSaveUnit')?.addEventListener('click',async()=>{
    const number=document.getElementById('uNumber').value.trim();
    const floor=document.getElementById('uFloor').value;
    const sqm=document.getElementById('uSqm').value;
    const personas=document.getElementById('uPersonas')?.value||null;
    if(!number||!floor){showAlert('Completa N° depto y piso','error');return;}
    const edificioId=document.getElementById('uEdificio')?.value||null;
    const{data,error}=await sb.from('unidades').insert({
      comunidad_id:state.selectedComunidad.id,edificio_id:edificioId,numero:number,piso:parseInt(floor),
      sqm:sqm?parseFloat(sqm):null,monthly_fee:state.selectedComunidad.monto_mantencion||null,
      personas_hogar:personas?parseInt(personas):null
    }).select();
    if(error){showAlert(error.code==='23505'?'Ya existe un depto con ese número en este edificio':'Error: '+error.message,'error');return;}
    auditLog('UNIDAD_CREADA',`${deptoTexto(data[0])} · P${data[0].piso} · ${data[0].sqm||'?'}m²`,{referencia_id:data[0].id,tabla:'unidades'});
    setState({comunidadData:{...state.comunidadData,unidades:[...state.comunidadData.unidades,...data]}});
    showAlert('✓ Departamento agregado');
  });

  // Residentes
  document.getElementById('btnAddResident')?.addEventListener('click',()=>toggleForm('residentForm'));
  document.getElementById('btnCancelResident')?.addEventListener('click',()=>toggleForm('residentForm',false));
  document.getElementById('btnSaveResident')?.addEventListener('click',async()=>{
    const nombre=document.getElementById('rName').value.trim();
    const unitId=document.getElementById('rUnit').value;
    const email=document.getElementById('rEmail').value?.trim();
    const rol=document.getElementById('rRole').value;
    if(!nombre||!unitId||!email){showAlert('Completa nombre, unidad y correo (obligatorios)','error');return;}
    // Validaciones de formato
    const rutInput=document.getElementById('rRut').value?.trim();
    if(rutInput&&!validarRUT(rutInput)){showAlert('RUT inválido — verifica el dígito verificador','error');return;}
    if(!validarEmail(email)){showAlert('Email inválido — verifica el formato','error');return;}
    let usuario;
    try{
      usuario=await crearUsuarioBackend({
        comunidad_id:state.selectedComunidad.id,
        unidad_id:unitId,
        nombre,
        email,
        rut:document.getElementById('rRut').value||null,
        telefono:document.getElementById('rPhone').value||null,
        rol
      });
    }catch(e){showAlert('Error: '+e.message,'error');return;}
    const _uNew=state.comunidadData.unidades.find(u=>u.id===usuario.unidad_id);
    auditLog('RESIDENTE_CREADO',`${usuario.nombre} · ${deptoTexto(_uNew)} · Rol: ${usuario.rol}`,{referencia_id:usuario.id,tabla:'usuarios'});
    setState({comunidadData:{...state.comunidadData,residentes:[...state.comunidadData.residentes,usuario]}});
    showAlert('Residente registrado — le enviamos un correo de invitación');
  });

  // Pagos
  document.getElementById('btnAddPayment')?.addEventListener('click',()=>toggleForm('paymentForm'));
  document.getElementById('btnCancelPayment')?.addEventListener('click',()=>toggleForm('paymentForm',false));
  document.getElementById('btnSavePayment')?.addEventListener('click',async(e)=>{
    const btn=e.currentTarget; if(btn.disabled)return; btn.disabled=true; btn.textContent='Procesando...';
    const userId=document.getElementById('pResident').value;
    const amount=document.getElementById('pAmount').value;
    const date=document.getElementById('pDate').value;
    const method=document.getElementById('pMethod').value;
    if(!userId||!amount||!date){showAlert('Completa campos','error');btn.disabled=false;btn.textContent='✓ Registrar y emitir comprobante';return;}
    const r=state.comunidadData.residentes.find(x=>x.id===userId);
    const curM=date.substr(0,7);
    // Verificar pago duplicado
    const yaExiste=state.comunidadData.pagos.some(p=>p.usuario_id===userId&&p.month===curM);
    if(yaExiste){if(!confirm(`⚠ Ya existe un pago de ${sanitize(r?.nombre)} para ${curM}. ¿Registrar de todas formas?`)){btn.disabled=false;btn.textContent='✓ Registrar y emitir comprobante';return;}}
    const pf=getPendingFines(r?.unidad_id,curM);
    const finesAmt=pf.reduce((s,f)=>s+f.amount,0);
    const{data,error}=await sb.from('pagos').insert({comunidad_id:state.selectedComunidad.id,unidad_id:r?.unidad_id,usuario_id:userId,amount:parseInt(amount),base_amount:parseInt(amount)-finesAmt,date,method,month:curM,registrado_por:state.currentUser?.nombre||'Admin'}).select();
    if(error){showAlert('Error al registrar pago','error');btn.disabled=false;btn.textContent='✓ Registrar y emitir comprobante';return;}
    if(pf.length>0){await sb.from('multas').update({status:'pagada'}).in('id',pf.map(f=>f.id));const multas=state.comunidadData.multas.map(f=>pf.find(x=>x.id===f.id)?{...f,status:'pagada'}:f);setState({comunidadData:{...state.comunidadData,multas}});}
    const _rPago=state.comunidadData.residentes.find(x=>x.id===data[0].usuario_id);
  const _uPago=state.comunidadData.unidades.find(x=>x.id===data[0].unidad_id);
  auditLog('PAGO_REGISTRADO',`${deptoTexto(_uPago)} · ${sanitize(_rPago?.nombre||'—')} · ${fmt(data[0].amount)} · ${data[0].method}`,{referencia_id:data[0].id,tabla:'pagos'});
  setState({comunidadData:{...state.comunidadData,pagos:[...data,...state.comunidadData.pagos]},modal:{type:'receipt',payment:data[0]}});
    const residentePago=state.comunidadData.residentes.find(x=>x.id===userId);
    const unidadPago=state.comunidadData.unidades.find(x=>x.id===r?.unidad_id);
    emailComprobantePago(data[0],residentePago,unidadPago,state.selectedComunidad);
    btn.disabled=false;btn.textContent='✓ Registrar y emitir comprobante';
  });

  // Multas
  document.getElementById('btnAddFine')?.addEventListener('click',()=>toggleForm('fineForm'));
  document.getElementById('btnCancelFine')?.addEventListener('click',()=>toggleForm('fineForm',false));
  document.getElementById('btnSaveFine')?.addEventListener('click',async()=>{
    const sel=document.getElementById('fResident').value;
    const amount=document.getElementById('fAmount').value;
    const reason=document.getElementById('fReason').value.trim();
    const date=document.getElementById('fDate').value;
    const month=document.getElementById('fMonth').value;
    if(!sel||!amount||!reason){showAlert('Completa campos','error');return;}
    const[userId,unitId]=sel.split('|');
    const{data,error}=await sb.from('multas').insert({comunidad_id:state.selectedComunidad.id,unidad_id:unitId,usuario_id:userId,amount:parseInt(amount),reason,date,month,status:'pendiente'}).select();
    if(error){showAlert('Error','error');return;}
    const _uMul=state.comunidadData.unidades.find(u=>u.id===data[0].unidad_id);
    const _rMul=state.comunidadData.residentes.find(r=>r.id===data[0].usuario_id);
    auditLog('MULTA_APLICADA',`${deptoTexto(_uMul)} · ${sanitize(_rMul?.nombre||'—')} · ${fmt(data[0].amount)} · Motivo: ${data[0].reason}`,{referencia_id:data[0].id,tabla:'multas'});
    setState({comunidadData:{...state.comunidadData,multas:[...data,...state.comunidadData.multas]}});
    showAlert('Multa aplicada');
    notifLocal('Nueva multa aplicada',`Se ha registrado una multa de ${fmt(parseInt(document.getElementById('fAmount')?.value)||0)}.`,'⚠️');
    // Email multa
    const[multaUserId]=sel.split('|');
    const residenteMulta = state.comunidadData.residentes.find(x=>x.id===multaUserId);
    emailMulta(data[0], residenteMulta, state.selectedComunidad);
  });

  // Trabajadores
  document.getElementById('btnAddWorker')?.addEventListener('click',()=>toggleForm('workerForm'));
  document.getElementById('btnCancelWorker')?.addEventListener('click',()=>toggleForm('workerForm',false));
  document.getElementById('btnSaveWorker')?.addEventListener('click',async()=>{
    const nombre=document.getElementById('wName').value.trim();
    const rut=document.getElementById('wRut').value.trim();
    const rol=document.getElementById('wRole').value.trim();
    const tipo=document.getElementById('wType').value;
    const gross_salary=parseInt(document.getElementById('wSalary').value)||0;
    const start_date=document.getElementById('wStart').value;
    if(!nombre||!rut||!rol){showAlert('Completa campos','error');return;}
    const afp_type=tipo==='contrato'?document.getElementById('wAfp').value:'';
    const health_type=tipo==='contrato'?document.getElementById('wHealth').value:'';
    const{data,error}=await sb.from('trabajadores').insert({comunidad_id:state.selectedComunidad.id,nombre,rut,rol,tipo,gross_salary,start_date,afp_type,health_type,health_amount:health_type==='Isapre'?parseInt(document.getElementById('wIsapreAmt')?.value||0):0,activo:true}).select();
    if(error){showAlert('Error','error');return;}
    auditLog('TRABAJADOR_CREADO',`${data[0].nombre} · ${data[0].rol} · ${data[0].tipo}`,{referencia_id:data[0].id,tabla:'trabajadores'});
    setState({comunidadData:{...state.comunidadData,trabajadores:[...state.comunidadData.trabajadores,...data]}});showAlert('Trabajador agregado');
  });

  // Votaciones
  document.getElementById('btnAddVotacion')?.addEventListener('click',()=>toggleForm('votacionForm'));
  document.getElementById('btnCancelVotacion')?.addEventListener('click',()=>toggleForm('votacionForm',false));
  document.getElementById('btnAddOpcion')?.addEventListener('click',()=>{
    const c=document.getElementById('opcionesContainer');if(!c)return;
    const d=document.createElement('div');d.style.marginBottom='8px';
    d.innerHTML=`<input class="form-control opcion-input" placeholder="Nueva opción">`;
    c.appendChild(d);
  });
  document.getElementById('btnSaveVotacion')?.addEventListener('click',async()=>{
    const titulo=document.getElementById('vTitulo').value.trim();
    const desc=document.getElementById('vDesc').value;
    const inicio=document.getElementById('vInicio').value;
    const cierre=document.getElementById('vCierre').value;
    const opciones=[...document.querySelectorAll('.opcion-input')].map(i=>i.value.trim()).filter(Boolean);
    if(!titulo||!cierre||opciones.length<2){showAlert('Completa título, fecha de cierre y al menos 2 opciones','error');return;}
    const{data,error}=await sb.from('votaciones').insert({comunidad_id:state.selectedComunidad.id,titulo,descripcion:desc,opciones:JSON.stringify(opciones),fecha_inicio:inicio||today(),fecha_cierre:cierre,estado:'activa',creada_por:state.currentUser?.nombre||'Admin'}).select();
    if(error){showAlert('Error','error');return;}
    setState({comunidadData:{...state.comunidadData,votaciones:[...data,...state.comunidadData.votaciones]}});
    showAlert('Votación publicada');toggleForm('votacionForm',false);
    notifLocal('Nueva votación activa',`"${document.getElementById('vTitulo')?.value||'Votación'}" ya está disponible.`,'🗳️');
    // Email a todos los residentes
    emailNuevaVotacion(data[0], state.comunidadData.residentes, state.selectedComunidad);
  });

  // Alertas
  document.getElementById('btnAddAlert')?.addEventListener('click',()=>toggleForm('alertForm'));
  document.getElementById('btnCancelAlert')?.addEventListener('click',()=>toggleForm('alertForm',false));
  document.getElementById('btnSaveAlert')?.addEventListener('click',async()=>{
    const titulo=document.getElementById('aTitle').value.trim();
    const tipo=document.getElementById('aType').value;
    const descripcion=document.getElementById('aDesc').value;
    if(!titulo){showAlert('Ingresa un título','error');return;}
    const full=isFullAccess();
    const residentSel=full?document.getElementById('aResident')?.value:'';
    const usuario_id=residentSel||state.currentUser?.id||null;
    const unidad_id=usuario_id?state.comunidadData.residentes.find(r=>r.id===usuario_id)?.unidad_id:null;
    const{data,error}=await sb.from('alertas').insert({comunidad_id:state.selectedComunidad.id,tipo,titulo,descripcion,usuario_id,unidad_id,date:today(),time:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}),status:'activa'}).select();
    if(error){showAlert('Error','error');return;}
    setState({comunidadData:{...state.comunidadData,alertas:[...data,...state.comunidadData.alertas]}});
    showAlert('Alerta enviada');
    // Email alerta — si es para todos (sin residente específico) envía a toda la comunidad
    const destAlerta = residentSel
      ? state.comunidadData.residentes.filter(r=>r.id===residentSel)
      : state.comunidadData.residentes;
    emailAlerta(data[0], destAlerta, state.selectedComunidad);
  });

  // Gastos
  document.getElementById('btnSaveExpense')?.addEventListener('click',async()=>{
    const amount=document.getElementById('eAmount')?.value;
    const date=document.getElementById('eDate')?.value;
    if(!amount||!date){showAlert('Completa campos','error');return;}
    const cat=EXPENSE_CATS.find(c=>c.id===state.selectedCat);
    const{data,error}=await sb.from('gastos').insert({comunidad_id:state.selectedComunidad.id,cat_id:cat.id,label:cat.label,icon:cat.icon,prorate:cat.prorate,amount:parseInt(amount),date,description:document.getElementById('eDesc')?.value||'',month:date.substr(0,7)}).select();
    if(error){showAlert('Error','error');return;}
    auditLog('GASTO_REGISTRADO',`${data[0].icon||''} ${data[0].label} · ${fmt(data[0].amount)} · ${data[0].description||''}`,{referencia_id:data[0].id,tabla:'gastos'});
    setState({comunidadData:{...state.comunidadData,gastos:[...data,...state.comunidadData.gastos]},selectedCat:null});showAlert('Gasto registrado');
  });

  // Cambiar clave
  document.getElementById('btnCambiarClave')?.addEventListener('click',async()=>{
    const actual=document.getElementById('pwActual').value;
    const nueva=document.getElementById('pwNueva').value;
    const confirm=document.getElementById('pwConfirm').value;
    if(!actual||!nueva||!confirm){showAlert('Completa todos los campos','error');return;}
    if(nueva.length<8){showAlert('La nueva clave debe tener al menos 8 caracteres','error');return;}
    if(nueva!==confirm){showAlert('Las claves no coinciden','error');return;}
    // Verifica la clave actual re-autenticando contra Supabase Auth (nunca se compara en el navegador)
    const{data:{session}}=await sb.auth.getSession();
    const email=session?.user?.email;
    if(!email){showAlert('Tu sesión expiró, vuelve a iniciar sesión','error');return;}
    const{error:errVerif}=await sb.auth.signInWithPassword({email,password:actual});
    if(errVerif){showAlert('La clave actual es incorrecta','error');return;}
    const{error}=await sb.auth.updateUser({password:nueva});
    if(error){showAlert('Error al actualizar la contraseña','error');return;}
    showAlert('Clave cambiada exitosamente ✓');
    ['pwActual','pwNueva','pwConfirm'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  });

  // Configuración
  document.getElementById('btnSaveSettings')?.addEventListener('click',async()=>{
    const nombre=document.getElementById('bName').value.trim();
    const ciudad=document.getElementById('bCity').value.trim();
    const direccion=document.getElementById('bAddr').value.trim();
    const gc_default=parseInt(document.getElementById('bGcDefault')?.value)||null;
    const fondo_reserva_pct=Math.min(50,Math.max(0,parseFloat(document.getElementById('bFondoPct')?.value)||0));
    const estac_visita=Math.min(50,Math.max(0,parseInt(document.getElementById('bEstacVisita')?.value)||0));
    const _oldSet=state.selectedComunidad||{};
    await sb.from('comunidades').update({nombre,ciudad,direccion,gc_default,fondo_reserva_pct,estac_visita}).eq('id',state.selectedComunidad.id);
    const _diffSet=changeDiff(_oldSet,{nombre,ciudad,direccion,gc_default,fondo_reserva_pct,estac_visita},[
      {key:'nombre',label:'Nombre'},{key:'ciudad',label:'Ciudad'},
      {key:'gc_default',label:'GC default',fmt:v=>fmt(Number(v)||0)},
      {key:'fondo_reserva_pct',label:'Fondo',fmt:v=>`${v}%`},
      {key:'estac_visita',label:'Estac. visita'}
    ]);
    setState({selectedComunidad:{...state.selectedComunidad,nombre,ciudad,direccion,gc_default,fondo_reserva_pct,estac_visita}});
    if(_diffSet!=='Sin cambios')auditLog('CONFIG_GUARDADA',_diffSet,{tabla:'comunidades'});
    showAlert('Configuración guardada');
  });

  document.getElementById('reportMonth')?.addEventListener('change',function(){setState({reportMonth:this.value});});
  document.getElementById('modalOverlay')?.addEventListener('click',function(e){if(e.target===this)setState({modal:null});});
  attachPaymentResidenteEvent();

  // Botón agregar depto desde modal inventario
  document.getElementById('btnAddUnitModal')?.addEventListener('click',async()=>{
    const numero=prompt('N° del departamento:');
    const piso=prompt('Piso:');
    if(!numero||!piso){return;}
    const{data,error}=await sb.from('unidades').insert({comunidad_id:state.selectedComunidad?.id||state.modal?.comunidadId,numero,piso:parseInt(piso),monthly_fee:null}).select();
    if(error){showAlert('Error: '+error.message,'error');return;}
    setState({comunidadData:{...state.comunidadData,unidades:[...state.comunidadData.unidades,...data]}});showAlert('Depto agregado');
  });
}

