// Vecinoo — Correos, notificaciones, asistente local y reservas. (Archivo 11 de 12; index.html los carga en orden.)
// ── Plantilla base HTML para todos los emails ──
function emailBase({titulo, preheader='', cuerpo, cta_texto='', cta_url='', com}){
  const nombreCom = com?.nombre || 'Tu comunidad';
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://ymeydrtkhqhdwjwgfpfx.supabase.co; img-src 'self' data: blob:; font-src 'self';">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo}</title></head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">

  <!-- Header -->
  <div style="background:#0F172A;border-radius:12px 12px 0 0;padding:20px 28px;display:flex;justify-content:space-between;align-items:center">
    <div>
      <div style="font-size:20px;font-weight:800;color:#F8FAFC;letter-spacing:-0.5px">Veci<span style="color:#E6B800">noo</span></div>
      <div style="font-size:10px;color:#94A3B8;margin-top:2px">${nombreCom}</div>
    </div>
    <div style="width:36px;height:36px;background:#E6B800;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px">🏢</div>
  </div>

  <!-- Body -->
  <div style="background:#ffffff;padding:28px;border-left:1px solid #e5e5e5;border-right:1px solid #e5e5e5">
    <h2 style="margin:0 0 16px;font-size:18px;font-weight:700;color:#0F172A">${titulo}</h2>
    ${cuerpo}
    ${cta_texto?`
    <div style="text-align:center;margin-top:24px">
      <a href="${cta_url||'https://vecinoo.cl'}" style="background:#E6B800;color:#0F172A;padding:12px 28px;border-radius:8px;font-weight:800;font-size:14px;text-decoration:none;display:inline-block">${cta_texto}</a>
    </div>`:''}
  </div>

  <!-- Footer -->
  <div style="background:#f9fafb;border:1px solid #e5e5e5;border-top:2px solid #E6B800;border-radius:0 0 12px 12px;padding:14px 28px;font-size:11px;color:#9ca3af;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
    <span>Vecinoo — vecinoo.cl</span>
    <span>${nombreCom}</span>
  </div>

</div>
</body></html>`;
}

// ── EMAIL 1: Bienvenida al registrar residente ──
async function emailBienvenida(residente, unidad, clave, com){
  if(!residente?.email) return;
  const html = emailBase({
    titulo: `¡Bienvenido/a a ${sanitize(com?.nombre||'tu comunidad')}!`,
    com,
    cuerpo:`
      <p style="color:#374151;line-height:1.6;margin:0 0 14px">Hola <b>${sanitize(residente.nombre)}</b>, tu cuenta en Vecinoo ha sido creada correctamente.</p>
      <div style="background:#f8fafc;border:1px solid #e5e5e5;border-left:4px solid #E6B800;border-radius:8px;padding:16px;margin-bottom:16px">
        <div style="font-size:12px;color:#6b7280;margin-bottom:8px;font-weight:600;text-transform:uppercase;letter-spacing:.05em">Tus datos de acceso</div>
        <div style="margin-bottom:6px;font-size:13px"><span style="color:#6b7280">Comunidad:</span> <b>${sanitize(com?.nombre||'')}</b></div>
        <div style="margin-bottom:6px;font-size:13px"><span style="color:#6b7280">Departamento:</span> <b>${deptoLabel(unidad)} · Piso ${unidad?.piso||'—'}</b></div>
        <div style="margin-bottom:6px;font-size:13px"><span style="color:#6b7280">Clave inicial:</span> <b style="background:#fef3c7;padding:2px 8px;border-radius:4px;font-family:monospace">${clave}</b></div>
      </div>
      <p style="color:#6b7280;font-size:12px;line-height:1.5;margin:0">Por seguridad, te recomendamos cambiar tu clave al ingresar por primera vez desde <b>Mi Cuenta → Cambiar clave</b>.</p>`,
    cta_texto: 'Ingresar a Vecinoo →',
    cta_url: 'https://vecinoo.cl'
  });
  await sendEmail({to:residente.email, subject:`Bienvenido/a a Vecinoo — ${sanitize(com?.nombre||'')}`, html});
}

// ── EMAIL 2: Comprobante de pago ──
async function emailComprobantePago(pago, residente, unidad, com){
  if(!residente?.email) return;
  const numOp = pago.operacion_ref || ('OP-'+String(pago.id||'').slice(-6).toUpperCase().padStart(6,'0'));
  const html = emailBase({
    titulo: '✅ Pago de Gasto Común registrado',
    com,
    cuerpo:`
      <p style="color:#374151;line-height:1.6;margin:0 0 16px">Hola <b>${sanitize(residente.nombre)}</b>, tu pago ha sido registrado exitosamente.</p>
      <div style="background:#f0fdf4;border:1px solid #a7f3d0;border-radius:8px;padding:16px;margin-bottom:16px">
        <div style="font-size:24px;font-weight:900;color:#065f46;margin-bottom:4px">${fmt(pago.amount||0)}</div>
        <div style="font-size:12px;color:#16a34a">Período ${pago.month} · N° ${numOp}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        ${[
          ['Departamento', `${deptoLabel(unidad)} · Piso ${unidad?.piso||'—'}`],
          ['Método de pago', pago.method||'—'],
          ['Fecha', pago.date ? new Date(pago.date).toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'}) : '—'],
          ['N° de operación', numOp],
        ].map(([k,v])=>`<tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6">${k}</td><td style="padding:7px 0;font-weight:600;text-align:right;border-bottom:1px solid #f3f4f6">${v}</td></tr>`).join('')}
      </table>`,
    cta_texto: 'Ver comprobante en Vecinoo',
    cta_url: 'https://vecinoo.cl'
  });
  await sendEmail({to:residente.email, subject:`Comprobante GC ${pago.month} — ${sanitize(com?.nombre||'')}`, html});
}

// ── EMAIL 3: Notificación de multa ──
async function emailMulta(multa, residente, com){
  if(!residente?.email) return;
  const html = emailBase({
    titulo: '⚠️ Nueva multa registrada en tu cuenta',
    com,
    cuerpo:`
      <p style="color:#374151;line-height:1.6;margin:0 0 16px">Hola <b>${sanitize(residente.nombre)}</b>, se ha registrado una multa en tu cuenta.</p>
      <div style="background:#fff1f2;border:1px solid #fca5a5;border-left:4px solid #dc2626;border-radius:8px;padding:16px;margin-bottom:16px">
        <div style="font-size:22px;font-weight:900;color:#991b1b;margin-bottom:6px">${fmt(multa.amount||0)}</div>
        <div style="font-size:13px;color:#374151"><b>Motivo:</b> ${multa.reason||'—'}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:4px">Período: ${multa.month||'—'} · Fecha: ${fmtD(multa.date)}</div>
      </div>
      <p style="color:#6b7280;font-size:12px;line-height:1.5;margin:0">Este monto se sumará a tu próximo pago de GC. Si tienes consultas, contáctate con la administración.</p>`,
    cta_texto: 'Ver mi cuenta',
    cta_url: 'https://vecinoo.cl'
  });
  await sendEmail({to:residente.email, subject:`Multa registrada — ${sanitize(com?.nombre||'')}`, html});
}

// ── EMAIL 4: Nueva votación (masivo a todos los residentes con email) ──
async function emailNuevaVotacion(votacion, residentes, com){
  const conEmail = residentes.filter(r=>r.email && r.email.includes('@'));
  if(conEmail.length === 0) return;
  let opciones = votacion.opciones||[];
  if(typeof opciones==='string'){try{opciones=JSON.parse(opciones);}catch(e){opciones=[];}}
  const opcionesHtml = Array.isArray(opciones)
    ? opciones.map(o=>`<li style="padding:4px 0;color:#374151">${o}</li>`).join('')
    : '';
  for(const r of conEmail){
    const html = emailBase({
      titulo: '🗳️ Nueva votación disponible',
      com,
      cuerpo:`
        <p style="color:#374151;line-height:1.6;margin:0 0 14px">Hola <b>${sanitize(r.nombre)}</b>, hay una nueva votación en tu comunidad que requiere tu participación.</p>
        <div style="background:#f8fafc;border:1px solid #e5e5e5;border-left:4px solid #E6B800;border-radius:8px;padding:16px;margin-bottom:16px">
          <div style="font-size:15px;font-weight:700;color:#0F172A;margin-bottom:8px">${sanitize(votacion.titulo)}</div>
          ${votacion.descripcion?`<p style="font-size:13px;color:#6b7280;margin:0 0 10px">${sanitize(votacion.descripcion)}</p>`:''}
          <div style="font-size:12px;color:#6b7280;margin-bottom:6px"><b>Opciones:</b></div>
          <ul style="margin:0;padding-left:18px;font-size:13px">${opcionesHtml}</ul>
          <div style="margin-top:10px;font-size:12px;color:#6b7280">📅 Cierre: <b>${fmtD(votacion.fecha_cierre||votacion.fecha_cierre_dt)}</b></div>
        </div>
        <p style="color:#6b7280;font-size:12px;line-height:1.5;margin:0">Tu voto es anónimo y se registra directamente en la plataforma.</p>`,
      cta_texto: 'Ir a votar →',
      cta_url: 'https://vecinoo.cl'
    });
    await sendEmail({to:r.email, subject:`Nueva votación: ${sanitize(votacion.titulo)} — ${sanitize(com?.nombre||'')}`, html});
    // Pequeño delay para no saturar la API
    await new Promise(res=>setTimeout(res,120));
  }
}

// ── EMAIL 5: Alerta / aviso de la comunidad ──
async function emailAlerta(alerta, destinatarios, com){
  const conEmail = destinatarios.filter(r=>r.email && r.email.includes('@'));
  if(conEmail.length === 0) return;
  const iconos = {urgente:'🚨',info:'ℹ️',warning:'⚠️',mantencion:'🔧'};
  const icono = iconos[alerta.tipo] || '🔔';
  for(const r of conEmail){
    const html = emailBase({
      titulo:`${icono} ${sanitize(alerta.titulo)}`,
      com,
      cuerpo:`
        <p style="color:#374151;line-height:1.6;margin:0 0 14px">Hola <b>${sanitize(r.nombre)}</b>, la administración de tu comunidad tiene un aviso importante.</p>
        <div style="background:#f8fafc;border:1px solid #e5e5e5;border-left:4px solid #0F172A;border-radius:8px;padding:16px;margin-bottom:16px">
          <div style="font-size:13px;color:#374151;line-height:1.6">${sanitize(alerta.descripcion||'')}</div>
          <div style="margin-top:10px;font-size:11px;color:#9ca3af">Emitido el ${fmtD(alerta.date)} a las ${alerta.time||''} hrs.</div>
        </div>`,
      cta_texto: 'Ver en Vecinoo',
      cta_url: 'https://vecinoo.cl'
    });
    await sendEmail({to:r.email, subject:`Aviso comunidad: ${sanitize(alerta.titulo)} — ${sanitize(com?.nombre||'')}`, html});
    await new Promise(res=>setTimeout(res,120));
  }
}

// ── EMAIL 6: Confirmación de reserva ──
async function emailReservaConfirmada(reserva, residente, estado, com){
  if(!residente?.email) return;
  const esp = ESPACIOS_DEFAULT.find(e=>e.id===reserva.espacio_id)||{nombre:reserva.espacio_id,icon:'🏢'};
  const confirmada = estado === 'confirmada';
  const html = emailBase({
    titulo: confirmada ? '✅ Reserva confirmada' : '❌ Reserva cancelada',
    com,
    cuerpo:`
      <p style="color:#374151;line-height:1.6;margin:0 0 14px">Hola <b>${sanitize(residente.nombre)}</b>, tu reserva ha sido <b>${confirmada?'confirmada':'cancelada'}</b>.</p>
      <div style="background:${confirmada?'#f0fdf4':'#fff1f2'};border:1px solid ${confirmada?'#a7f3d0':'#fca5a5'};border-radius:8px;padding:16px;margin-bottom:16px">
        <div style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:8px">${esp.icon} ${sanitize(esp.nombre)}</div>
        ${[
          ['Fecha', fmtD(reserva.fecha)],
          ['Horario', `${reserva.hora_inicio} – ${reserva.hora_fin} hrs.`],
          ['Personas', reserva.personas||'—'],
        ].map(([k,v])=>`<div style="font-size:13px;margin-bottom:4px"><span style="color:#6b7280">${k}:</span> <b>${v}</b></div>`).join('')}
      </div>
      ${!confirmada?`<p style="color:#6b7280;font-size:12px">Si tienes dudas, comunícate con la administración.</p>`:''}`,
    cta_texto: 'Ver mis reservas',
    cta_url: 'https://vecinoo.cl'
  });
  await sendEmail({to:residente.email, subject:`Reserva ${confirmada?'confirmada':'cancelada'} — ${sanitize(esp.nombre)} ${fmtD(reserva.fecha)}`, html});
}

async function initPushNotifications(){
  if(!('serviceWorker' in navigator)||!('PushManager' in window))return;
  if(Notification.permission==='denied')return;
  try{
    // Solo registrar si sw.js existe en el servidor
    const swCheck = await fetch('/sw.js',{method:'HEAD'}).catch(()=>null);
    if(!swCheck||!swCheck.ok)return; // sw.js no está en el servidor, omitir silenciosamente
    let reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if(!reg) reg = await navigator.serviceWorker.register('/sw.js');
    const perm = await Notification.requestPermission();
    if(perm !== 'granted') return;
    const{data:{session}}=await sb.auth.getSession();
    const userId = session?.user?.id;
    if(userId){
      await sb.from('push_subscriptions').upsert({
        usuario_id: userId,
        comunidad_id: state.selectedComunidad?.id,
        updated_at: new Date().toISOString()
      }, {onConflict:'usuario_id'});
    }
  }catch(e){ console.warn('Push no disponible:', e); }
}

function urlBase64ToUint8Array(base64String){
  const padding='='.repeat((4-base64String.length%4)%4);
  const base64=(base64String+padding).replace(/-/g,'+').replace(/_/g,'/');
  const raw=window.atob(base64);
  return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
}

// Notificación local (sin servidor) — funciona siempre que el usuario haya dado permiso
function notifLocal(title, body, icon='💬'){
  if(Notification.permission==='granted'){
    new Notification(`${icon} ${title}`, {body, icon:'/icon-192.png', badge:'/icon-192.png'});
  }
}

// Disparadores de notificación integrados en las acciones existentes
function checkVotacionesActivas(){
  const activas = state.comunidadData.votaciones.filter(v=>v.estado==='activa');
  activas.forEach(v=>{
    const cierre = new Date(v.fecha_cierre||v.fecha_cierre_dt);
    const horasLeft = (cierre - new Date()) / 36e5;
    if(horasLeft > 0 && horasLeft <= 24){
      notifLocal('Votación por cerrar', `"${sanitize(v.titulo)}" cierra en menos de 24 horas.`, '🗳️');
    }
  });
}

function checkGCVencimiento(){
  const u = state.currentUser;
  if(!u) return;
  const unit = state.comunidadData.unidades.find(x=>x.id===u.unidad_id);
  if(!unit?.monthly_fee) return;
  const paid = state.comunidadData.pagos.some(p=>p.usuario_id===u.id&&p.month===thisMonth());
  if(!paid){
    const hoy = new Date().getDate();
    if(hoy >= 25){ // Avisar desde el día 25
      notifLocal('GC pendiente', `Tu gasto común de ${thisMonth()} aún no está registrado.`, '💰');
    }
  }
}

// Disparar verificaciones al cargar datos
function runNotifChecks(){
  if(!state.currentUser || state.screen !== 'app') return;
  setTimeout(()=>{ checkVotacionesActivas(); checkGCVencimiento(); }, 2000);
}

// ════════════════════════════════════════════════════════════════
//  MÓDULO 2 — BALANCE PÚBLICO + PAGO GC CON BOUCHER
// ════════════════════════════════════════════════════════════════

function buildBalancePublico(){
  const m = thisMonth();
  const {totalIn, totalOut, balance, paidUnits, occupied, morose} = getMetrics(m);
  const pct = Math.round(paidUnits.size / Math.max(occupied.length,1)*100);
  const gastosCat = state.comunidadData.gastos.filter(g=>g.month===m);
  const catTotals = {};
  gastosCat.forEach(g=>{ catTotals[g.label||g.categoria||'Otros'] = (catTotals[g.label||g.categoria||'Otros']||0) + g.amount; });
  const catEntries = Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);

  return`
  <div class="page-header">
    <div><h2>🏦 Balance de la comunidad</h2><p>Transparencia financiera — ${m}</p></div>
  </div>

  <!-- Métricas principales -->
  <div class="metrics">
    <div class="metric">
      <div class="metric-label">Ingresos GC</div>
      <div class="metric-value green">${fmt(totalIn)}</div>
      <div style="font-size:10px;color:#6b7280;margin-top:3px">${paidUnits.size} deptos pagados</div>
    </div>
    <div class="metric">
      <div class="metric-label">Egresos</div>
      <div class="metric-value red">${fmt(totalOut)}</div>
      <div style="font-size:10px;color:#6b7280;margin-top:3px">${gastosCat.length} gastos registrados</div>
    </div>
    <div class="metric">
      <div class="metric-label">Saldo disponible</div>
      <div class="metric-value ${balance>=0?'green':'red'}">${fmt(balance)}</div>
      <div style="font-size:10px;color:#6b7280;margin-top:3px">${balance>=0?'✓ Superávit':'⚠ Déficit'}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Cobro del mes</div>
      <div class="metric-value blue">${pct}%</div>
      <div style="font-size:10px;color:#6b7280;margin-top:3px">${morose.length} pendientes</div>
    </div>
  </div>

  <!-- Barra de cobro -->
  <div class="card">
    <div class="card-header"><span class="card-title">📊 Estado de cobros — ${m}</span></div>
    <div style="display:flex;justify-content:space-between;font-size:11px;color:#6b7280;margin-bottom:6px">
      <span>${paidUnits.size} pagados de ${occupied.length} unidades ocupadas</span>
      <span style="font-weight:700;color:${pct>=80?'var(--green)':'var(--red)'}">${pct}%</span>
    </div>
    <div class="progress-bar" style="height:10px">
      <div class="progress-fill" style="width:${pct}%;background:${pct>=80?'var(--green)':'#d97706'}"></div>
    </div>
  </div>

  <!-- Desglose de gastos -->
  <div class="card">
    <div class="card-header"><span class="card-title">📉 Desglose de egresos — ${m}</span></div>
    ${catEntries.length===0
      ? '<div class="empty">Sin gastos registrados este mes</div>'
      : catEntries.map(([cat,amt])=>{
          const pctCat = totalOut>0?Math.round(amt/totalOut*100):0;
          return`<div style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
              <span>${cat}</span>
              <span style="font-weight:700">${fmt(amt)} <span style="color:#6b7280;font-weight:400">(${pctCat}%)</span></span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pctCat}%;background:var(--navy)"></div></div>
          </div>`;
        }).join('')}
    <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:2px solid #e5e5e5;font-weight:800;font-size:13px;margin-top:4px">
      <span>Total egresos</span><span class="red">${fmt(totalOut)}</span>
    </div>
  </div>

  <!-- Historial mensual simplificado (últimos 6 meses) -->
  <div class="card">
    <div class="card-header"><span class="card-title">📈 Historial últimos 6 meses</span></div>
    ${buildMiniHistorial()}
  </div>`;
}

function buildMiniHistorial(){
  const meses=[];
  for(let i=5;i>=0;i--){
    const d=new Date(); d.setMonth(d.getMonth()-i);
    const mes=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const ingr=state.comunidadData.pagos.filter(p=>p.month===mes).reduce((s,p)=>s+p.amount,0);
    const egr=state.comunidadData.gastos.filter(g=>g.month===mes).reduce((s,g)=>s+g.amount,0);
    meses.push({mes,ingr,egr,bal:ingr-egr});
  }
  return`<table><thead><tr><th>Período</th><th>Ingresos</th><th>Egresos</th><th>Saldo</th></tr></thead>
  <tbody>${meses.map(m=>`<tr>
    <td style="font-weight:600">${m.mes}</td>
    <td class="green" style="font-weight:600">${fmt(m.ingr)}</td>
    <td class="red">${fmt(m.egr)}</td>
    <td style="font-weight:700" class="${m.bal>=0?'green':'red'}">${fmt(m.bal)}</td>
  </tr>`).join('')}</tbody></table>`;
}

// ════════════════════════════════════════════════════════════════
//  MÓDULO 3 — ASISTENTE IA (Claude API)
// ════════════════════════════════════════════════════════════════

function buildAsistenteIA(){
  const msgs = state.chatMsgs||[];
  return`
  <div class="page-header">
    <div><h2>🤖 Asistente Vecinoo</h2><p>Pregúntame sobre tu comunidad</p></div>
  </div>
  <div class="card" style="padding:0;overflow:hidden">
    <!-- Chat history -->
    <div id="chatHistory" style="height:380px;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f8fafc">
      ${msgs.length===0?`
        <div style="margin:auto;text-align:center;color:#94a3b8">
          <div style="font-size:40px;margin-bottom:8px">🤖</div>
          <div style="font-weight:600;font-size:13px;color:#64748b">Hola, soy tu asistente Vecinoo</div>
          <div style="font-size:12px;margin-top:4px">Puedo responder preguntas sobre tu comunidad</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:14px">
            ${['¿Cuánto debo este mes?','¿Hay votaciones activas?','¿Cuál es el balance de la comunidad?','¿Tengo multas pendientes?','¿Cuándo fue el último pago?']
              .map(q=>`<button class="btn btn-sm" style="font-size:11px" onclick="enviarPreguntaIA('${q}')">${q}</button>`).join('')}
          </div>
        </div>`
      : msgs.map(m=>`
        <div style="display:flex;justify-content:${m.role==='user'?'flex-end':'flex-start'}">
          <div style="max-width:80%;padding:10px 14px;border-radius:${m.role==='user'?'14px 14px 2px 14px':'14px 14px 14px 2px'};background:${m.role==='user'?'var(--navy)':'#fff'};color:${m.role==='user'?'#fff':'#1a1a1a'};font-size:13px;line-height:1.5;border:${m.role==='user'?'none':'1px solid #e5e5e5'};${m.role==='assistant'?'box-shadow:0 1px 3px rgba(0,0,0,.06)':''}">
            ${m.content}
          </div>
        </div>`).join('')}
      ${state.chatLoading?`
        <div style="display:flex;justify-content:flex-start">
          <div style="padding:10px 14px;border-radius:14px 14px 14px 2px;background:#fff;border:1px solid #e5e5e5;font-size:13px;color:#6b7280">
            <span class="spinner"></span>Pensando...
          </div>
        </div>`:''}
    </div>
    <!-- Input -->
    <div style="padding:12px 16px;border-top:1px solid #e5e5e5;background:#fff;display:flex;gap:8px">
      <input class="form-control" id="chatInput" placeholder="Ej: ¿Cuánto debo este mes?" style="font-size:13px"
        onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();enviarChatIA()}">
      <button class="btn btn-primary" onclick="enviarChatIA()" style="white-space:nowrap">Enviar →</button>
    </div>
  </div>
  <div style="font-size:10px;color:#9ca3af;text-align:center;margin-top:8px">
    El asistente tiene acceso al contexto de tu comunidad. No comparte datos fuera de Vecinoo.
  </div>`;
}

function buildContextoIA(){
  const u = state.currentUser;
  const com = state.selectedComunidad;
  const {unidades,residentes,pagos,gastos,multas,votaciones,alertas,mantenimientos} = state.comunidadData;
  const m = thisMonth();
  const {totalIn,totalOut,balance,paidUnits,occupied,morose} = getMetrics(m);
  const myPagos = pagos.filter(p=>p.usuario_id===u?.id);
  const paid = myPagos.some(p=>p.month===m);
  const unit = unidades.find(x=>x.id===u?.unidad_id);
  const gc = unit?.monthly_fee||0;
  const myMultas = multas.filter(f=>f.unidad_id===u?.unidad_id&&f.status==='pendiente');
  const votActivas = votaciones.filter(v=>v.estado==='activa');
  const alertasActivas = alertas.filter(a=>a.status==='activa');
  const mants = mantenimientos||[];
  const hoy = today();
  const mantsVencidos = mants.filter(x=>x.fecha_proximo&&x.fecha_proximo<hoy&&x.estado!=='completado');
  const mantsProximos = mants.filter(x=>x.fecha_proximo&&diasHasta(x.fecha_proximo)>=0&&diasHasta(x.fecha_proximo)<=30&&x.estado!=='completado');
  const mantsContratosPorVencer = mants.filter(x=>x.fecha_vencimiento_contrato&&diasHasta(x.fecha_vencimiento_contrato)>=0&&diasHasta(x.fecha_vencimiento_contrato)<=60);
  const full = isFullAccess();

  return `Eres el asistente inteligente de Vecinoo para la comunidad "${sanitize(com?.nombre||'')}".
${state.isDemo?'NOTA: Estás en modo demo con datos ficticios de ejemplo.':''}
Tienes acceso al contexto real de esta comunidad. Responde de forma amigable, concisa y en español.
Siempre que des montos, usa formato CLP (ej: $125.000).

CONTEXTO ACTUAL:
- Comunidad: ${sanitize(com?.nombre||'')}, ${sanitize(com?.direccion||'')}, ${com?.ciudad||''}
- Usuario: ${sanitize(u?.nombre||'')}, rol: ${u?.rol||''}, ${deptoTexto(unit)} Piso ${unit?.piso||'—'}
- GC mensual de su unidad: ${gc?fmt(gc):'No definido'}
- Estado pago mes ${m}: ${paid?'PAGADO ('+fmt(myPagos.find(p=>p.month===m)?.amount||0)+')':'PENDIENTE'}
- Multas pendientes: ${myMultas.length} (${fmt(myMultas.reduce((s,f)=>s+f.amount,0))})
- Total a pagar este mes: ${fmt(gc + myMultas.reduce((s,f)=>s+f.amount,0))}

FINANZAS DE LA COMUNIDAD (${m}):
- Ingresos GC: ${fmt(totalIn)} (${paidUnits.size}/${occupied.length} unidades pagaron)
- Egresos: ${fmt(totalOut)}
- Balance: ${fmt(balance)}
- Morosos: ${morose.length} deptos (${morose.map(x=>`${deptoLabel(x)}`).join(', ')||'ninguno'})

MANTENIMIENTOS (${mants.length} contratos):
${mants.length===0?'Sin contratos registrados.':[
  mantsVencidos.length>0?`- VENCIDOS (${mantsVencidos.length}): ${mantsVencidos.map(x=>`${sanitize(x.nombre)} — vencio el ${fmtD(x.fecha_proximo)}`).join('; ')}`:null,
  mantsProximos.length>0?`- PROXIMOS 30 DIAS (${mantsProximos.length}): ${mantsProximos.map(x=>`${sanitize(x.nombre)} en ${diasHasta(x.fecha_proximo)} dias`).join('; ')}`:null,
  mantsContratosPorVencer.length>0?`- CONTRATOS POR VENCER (${mantsContratosPorVencer.length}): ${mantsContratosPorVencer.map(x=>`${sanitize(x.nombre)} vence en ${diasHasta(x.fecha_vencimiento_contrato)} dias`).join('; ')}`:null,
  `- Activos: ${mants.filter(x=>x.estado==='activo').map(x=>`${sanitize(x.nombre)} (${x.proveedor||'sin proveedor'}, ${x.monto?fmt(x.monto):'sin monto'}, ${x.periodicidad||'—'})`).join('; ')||'ninguno'}`,
].filter(Boolean).join('\n')}

VOTACIONES ACTIVAS: ${votActivas.length}
${votActivas.map(v=>`- "${sanitize(v.titulo)}" cierra el ${fmtD(v.fecha_cierre||v.fecha_cierre_dt)}`).join('\n')||'(ninguna)'}

ALERTAS ACTIVAS: ${alertasActivas.length}
${alertasActivas.slice(0,3).map(a=>`- [${a.tipo}] ${sanitize(a.titulo)}`).join('\n')||'(ninguna)'}

HISTORIAL PAGOS (últimos 3):
${myPagos.slice(0,3).map(p=>`- ${p.month}: ${fmt(p.amount)} via ${p.method} el ${fmtD(p.date)}`).join('\n')||'Sin pagos registrados'}

Responde solo lo que se te pregunta. Si no tienes datos suficientes, indícalo amablemente.
Para consultas complejas sobre contratos específicos, sugiere usar el botón 🤖 en cada contrato en el módulo Mantenimientos.`;
}

window.enviarPreguntaIA = q => {
  const input = document.getElementById('chatInput');
  if(input) input.value = q;
  enviarChatIA();
};

window.enviarChatIA = async () => {
  const input = document.getElementById('chatInput');
  const texto = input?.value?.trim();
  if(!texto || state.chatLoading) return;
  if(input) input.value = '';

  const msgs = [...(state.chatMsgs||[]), {role:'user', content:sanitize(texto)}];
  setState({chatMsgs:msgs, chatLoading:true});
  setTimeout(()=>{const h=document.getElementById('chatHistory');if(h)h.scrollTop=h.scrollHeight;},50);

  try{
    // Intento via Supabase Edge Function (evita CORS)
    const res = await fetch(`${SUPABASE_URL}/functions/v1/chat-vecinoo`,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${SUPABASE_KEY}`},
      body:JSON.stringify({system:buildContextoIA(),messages:msgs.map(m=>({role:m.role,content:m.content}))})
    });
    if(res.ok){
      const data = await res.json();
      const reply = data.content?.[0]?.text||data.reply||'Sin respuesta.';
      setState({chatMsgs:[...msgs,{role:'assistant',content:reply}],chatLoading:false});
    } else {
      // Fallback local con datos reales de la comunidad
      setState({chatMsgs:[...msgs,{role:'assistant',content:respuestaLocalIA(texto)}],chatLoading:false});
    }
  }catch(e){
    setState({chatMsgs:[...msgs,{role:'assistant',content:respuestaLocalIA(texto)}],chatLoading:false});
  }
  setTimeout(()=>{const h=document.getElementById('chatHistory');if(h)h.scrollTop=h.scrollHeight;},100);
};

// Asistente local inteligente — responde con datos reales sin necesitar IA externa
function respuestaLocalIA(pregunta){
  const u=state.currentUser;
  const com=state.selectedComunidad;
  const{unidades,residentes,pagos,gastos,multas,votaciones,alertas,reservas,mantenimientos}=state.comunidadData;
  const m=thisMonth();
  const{totalIn,totalOut,balance,paidUnits,occupied,morose}=getMetrics(m);
  const unit=unidades.find(x=>x.id===u?.unidad_id);
  const gc=unit?.monthly_fee||0;
  const myPagos=pagos.filter(p=>p.usuario_id===u?.id);
  const paid=myPagos.some(p=>p.month===m);
  const myMultas=multas.filter(f=>f.unidad_id===u?.unidad_id&&f.status==='pendiente');
  const votActivas=votaciones.filter(v=>v.estado==='activa');
  const mants=mantenimientos||[];
  const q=pregunta.toLowerCase();

  // ── Mantenimientos ──
  if(q.includes('manteni')||q.includes('contrato')||q.includes('proveedor')||q.includes('servicio')){
    if(mants.length===0)return'🔧 No hay mantenimientos registrados aún. El administrador puede agregarlos desde el menú "Mantenimientos".';
    const vencidos=mants.filter(x=>x.fecha_proximo&&diasHasta(x.fecha_proximo)<0&&x.estado!=='completado');
    const proximos30=mants.filter(x=>x.fecha_proximo&&diasHasta(x.fecha_proximo)>=0&&diasHasta(x.fecha_proximo)<=30&&x.estado!=='completado');
    let resp=`🔧 <b>Estado de mantenimientos del edificio:</b><br>• Total registrados: <b>${mants.length}</b><br>• Activos: <b>${mants.filter(x=>x.estado==='activo').length}</b>`;
    if(vencidos.length>0)resp+=`<br>• <b style="color:var(--red)">⚠️ Vencidos: ${vencidos.length}</b> — ${vencidos.map(x=>x.nombre).join(', ')}`;
    if(proximos30.length>0)resp+=`<br>• Próximos 30 días: <b>${proximos30.length}</b> — ${proximos30.map(x=>`${sanitize(x.nombre)} (${diasHasta(x.fecha_proximo)}d)`).join(', ')}`;
    return resp;
  }
  if(q.includes('vencido')||q.includes('atras')||q.includes('atrás')||q.includes('urgente')){
    const vencidos=mants.filter(x=>x.fecha_proximo&&diasHasta(x.fecha_proximo)<0&&x.estado!=='completado');
    if(vencidos.length===0)return'✅ No hay mantenimientos vencidos. Todo al día.';
    return`🚨 <b>${vencidos.length} mantenimiento(s) vencido(s):</b><br>${vencidos.map(x=>`• <b>${sanitize(x.nombre)}</b> — venció el ${fmtD(x.fecha_proximo)} (${x.proveedor||'sin proveedor'})`).join('<br>')}`;
  }
  if(q.includes('precio')||q.includes('caro')||q.includes('mercado')||q.includes('costo')||q.includes('cotiz')){
    if(mants.length===0)return'No hay contratos registrados para analizar. Agrega tus contratos en el módulo "Mantenimientos".';
    const conMonto=mants.filter(x=>x.monto>0);
    if(conMonto.length===0)return`Tienes ${mants.length} contrato(s) registrado(s) pero ninguno tiene monto. Edítalos para agregar los montos y poder comparar con el mercado.<br><br>Usa el botón 🤖 en cada contrato para un análisis detallado.`;
    return`💰 Tienes <b>${conMonto.length} contrato(s) con monto definido</b>:<br>${conMonto.map(x=>`• ${sanitize(x.nombre)}: <b>${fmt(x.monto)}</b>/${x.periodicidad||'período'}`).join('<br>')}<br><br>Haz clic en el botón <b>🤖</b> junto a cada contrato para ver la comparación con precios del mercado chileno.`;
  }
  if(q.includes('ascensor')||q.includes('piscina')||q.includes('extintor')||q.includes('bomba')||q.includes('jardin')){
    const tipos={ascensor:'ascensor',piscina:'piscina',extintor:'incendios',bomba:'agua',jardin:'jardineria'};
    const tipo=Object.keys(tipos).find(k=>q.includes(k));
    const cat=tipos[tipo];
    const encontrados=mants.filter(x=>x.categoria===cat||x.nombre.toLowerCase().includes(tipo||''));
    if(encontrados.length===0)return`No hay contratos de ${tipo} registrados.`;
    return`🔧 Contratos de <b>${tipo}</b>:<br>${encontrados.map(x=>`• ${sanitize(x.nombre)} — ${x.proveedor||'sin proveedor'} — ${x.monto?fmt(x.monto):'sin monto'} — próximo: ${x.fecha_proximo?fmtD(x.fecha_proximo):'—'}`).join('<br>')}`;
  }

  // ── Resto de preguntas ──
  if(q.includes('debo')||q.includes('pagar')||q.includes('cuanto')||q.includes('cuánto')||q.includes('deuda')||q.includes('gc')){
    if(paid)return`✅ Ya pagaste tu GC de <b>${m}</b>. Monto: <b>${fmt(myPagos.find(p=>p.month===m)?.amount||0)}</b>. ¡Estás al día!`;
    const total=gc+myMultas.reduce((s,f)=>s+f.amount,0);
    return`💰 Tu GC de <b>${m}</b> está <b>pendiente</b>.<br>• GC base: ${fmt(gc)}${myMultas.length>0?`<br>• Multas: ${fmt(myMultas.reduce((s,f)=>s+f.amount,0))}`:''}.<br>• <b>Total a pagar: ${fmt(total)}</b><br><br>Puedes registrar tu pago desde "Mi Cuenta".`;
  }
  if(q.includes('multa')){
    if(myMultas.length===0)return'✅ No tienes multas pendientes.';
    return`⚠️ Tienes <b>${myMultas.length} multa(s)</b> pendientes por <b>${fmt(myMultas.reduce((s,f)=>s+f.amount,0))}</b>:<br>${myMultas.map(f=>`• ${f.reason} — ${fmt(f.amount)}`).join('<br>')}`;
  }
  if(q.includes('votacion')||q.includes('votación')||q.includes('votar')){
    if(votActivas.length===0)return'📊 No hay votaciones activas en este momento.';
    return`🗳️ Hay <b>${votActivas.length} votación(es) activa(s)</b>:<br>${votActivas.map(v=>`• <b>${sanitize(v.titulo)}</b> — cierra el ${fmtD(v.fecha_cierre||v.fecha_cierre_dt)}`).join('<br>')}`;
  }
  if(q.includes('balance')||q.includes('finanza')||q.includes('ingreso')||q.includes('gasto')){
    return`📊 <b>Balance comunidad ${m}:</b><br>• Ingresos: <b style="color:var(--green)">${fmt(totalIn)}</b><br>• Egresos: <b style="color:var(--red)">${fmt(totalOut)}</b><br>• Saldo: <b style="color:${balance>=0?'var(--green)':'var(--red)'}">${fmt(balance)}</b><br>• ${paidUnits.size}/${occupied.length} unidades han pagado su GC.`;
  }
  if(q.includes('moroso')||q.includes('pendiente')||q.includes('no pag')){
    const morososIA=occupied.filter(u=>esUnidadMorosa(u.id));
    if(morososIA.length===0)return'✅ Todas las unidades están al día (sin deuda histórica).';
    const deudaTotal=morososIA.reduce((s,u)=>s+getTotalDeudaUnidad(u.id),0);
    return`⚠️ <b>${morososIA.length} unidad(es) con deuda</b> (incluyendo meses anteriores):<br>${morososIA.slice(0,5).map(u=>{
      const r=state.comunidadData.residentes.find(x=>x.unidad_id===u.id);
      const d=calcDeudaAcumulada(u.id);
      return`• ${deptoLabel(u)} — ${sanitize(r?.nombre||'—')}: <b>${fmt(d.totalConMesActual)}</b> (${d.mesesSinPagar} mes(es))`;
    }).join('<br>')}${morososIA.length>5?`<br>...y ${morososIA.length-5} más`:''}.<br><b>Deuda total comunidad: ${fmt(deudaTotal)}</b>`;
  }
  if(q.includes('reserva')){
    const misRes=(reservas||[]).filter(r=>r.usuario_id===u?.id&&r.estado!=='cancelada');
    if(misRes.length===0)return'🗓️ No tienes reservas activas. Puedes hacer una desde el menú "Reservas".';
    return`🗓️ Tienes <b>${misRes.length} reserva(s)</b>:<br>${misRes.map(r=>`• ${r.espacio_id} — ${fmtD(r.fecha)} ${r.hora_inicio}–${r.hora_fin} (${r.estado})`).join('<br>')}`;
  }
  if(q.includes('alerta')||q.includes('aviso')){
    const activas=alertas.filter(a=>a.status==='activa');
    if(activas.length===0)return'🔔 No hay alertas activas en este momento.';
    return`🔔 <b>${activas.length} alerta(s) activa(s)</b>:<br>${activas.slice(0,3).map(a=>`• [${a.tipo}] ${sanitize(a.titulo)}`).join('<br>')}`;
  }
  if(q.includes('pago')||q.includes('historial')||q.includes('último')||q.includes('ultimo')){
    if(myPagos.length===0)return'📋 No tienes pagos registrados aún.';
    const last=myPagos[0];
    return`📋 Tu <b>último pago</b>:<br>• Mes: ${last.month}<br>• Monto: ${fmt(last.amount)}<br>• Método: ${last.method}<br>• Fecha: ${fmtD(last.date)}`;
  }
  if(q.includes('departamento')||q.includes('depto')||q.includes('unidad')){
    if(!unit)return'No tengo información de tu unidad asignada.';
    return`🏠 Tu unidad:<br>• ${deptoLabel(unit)} · Piso ${unit.piso}${unit.sqm?`<br>• Superficie: ${unit.sqm}m²`:''}<br>• GC mensual: ${gc?fmt(gc):'No definido'}`;
  }
  if(q.includes('hola')||q.includes('buenas')||q.includes('ayuda')){
    return`👋 ¡Hola <b>${sanitize(u?.nombre||'')}!</b> Soy el asistente de Vecinoo. Puedo responderte sobre:<br>• Tu GC y deudas<br>• Votaciones activas<br>• Balance de la comunidad<br>• Multas pendientes<br>• Reservas y pagos<br>• 🔧 <b>Mantenimientos y contratos</b><br><br>¿En qué te ayudo?`;
  }
  return`🤖 Puedo responder sobre <b>${sanitize(com?.nombre||'tu comunidad')}</b>. Prueba:<br>• ¿Cuánto debo este mes?<br>• ¿Hay mantenimientos vencidos?<br>• ¿Cómo están los contratos?<br>• ¿Cuál es el balance?<br>• ¿Tengo multas pendientes?`;
}

// ════════════════════════════════════════════════════════════════
//  MÓDULO 4 — RESERVAS DE ESPACIOS COMUNES
// ════════════════════════════════════════════════════════════════

const ESPACIOS_DEFAULT = [
  {id:'sala',icon:'🎉',nombre:'Sala de eventos',capacidad:50,duracion_max:8,dias:[0,1,2,3,4,5,6]},
  {id:'quincho',icon:'🔥',nombre:'Quincho / BBQ',capacidad:20,duracion_max:6,dias:[5,6]},
  {id:'gimnasio',icon:'💪',nombre:'Gimnasio',capacidad:10,duracion_max:2,dias:[0,1,2,3,4,5,6]},
  {id:'otro',icon:'🏢',nombre:'Otro espacio',capacidad:15,duracion_max:4,dias:[0,1,2,3,4,5,6]},
];

function buildReservas(){
  const reservas = state.comunidadData.reservas||[];
  const espacios = ESPACIOS_DEFAULT;
  const u = state.currentUser;
  const hoy = today();
  const myRes = reservas.filter(r=>r.usuario_id===u?.id);
  const full = isFullAccess();

  return`
  <div class="page-header">
    <div><h2>🗓️ Reservas de espacios</h2><p>Sala de eventos, quincho, gimnasio</p></div>
    <button class="btn btn-gold" onclick="setState({modal:{type:'nueva_reserva'}})">+ Nueva reserva</button>
  </div>

  <!-- Espacios disponibles -->
  <div class="grid-2" style="margin-bottom:14px">
    ${espacios.map(e=>{
      const resHoy = reservas.filter(r=>r.espacio_id===e.id&&r.fecha===hoy&&r.estado!=='cancelada');
      const libre = resHoy.length===0;
      return`<div class="card" style="border-top:3px solid ${libre?'var(--green)':'var(--gold)'}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div style="font-size:20px">${e.icon}</div>
          <span class="badge ${libre?'badge-green':'badge-amber'}">${libre?'Libre hoy':'Reservado hoy'}</span>
        </div>
        <div style="font-weight:700;font-size:13px;margin-bottom:3px">${sanitize(e.nombre)}</div>
        <div style="font-size:11px;color:#6b7280">Cap. ${e.capacidad} personas · Máx. ${e.duracion_max}h</div>
        <button class="btn btn-sm btn-primary" style="margin-top:10px;width:100%" onclick="setState({modal:{type:'nueva_reserva',espacioId:'${e.id}'}})">
          Reservar
        </button>
      </div>`;
    }).join('')}
  </div>

  <!-- Mis reservas -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">📋 ${full?'Todas las reservas':'Mis reservas'}</span>
    </div>
    ${(full?reservas:myRes).length===0
      ? '<div class="empty">Sin reservas registradas</div>'
      : `<table><thead><tr><th>Espacio</th><th>Fecha</th><th>Horario</th><th>Residente</th><th>Estado</th><th></th></tr></thead>
        <tbody>${(full?[...reservas].sort((a,b)=>a.fecha>b.fecha?1:-1):myRes).slice(0,20).map(r=>{
          const e = espacios.find(x=>x.id===r.espacio_id)||{icon:'🏢',nombre:r.espacio_id};
          const res = state.comunidadData.residentes.find(x=>x.id===r.usuario_id);
          const pasada = r.fecha < hoy;
          return`<tr>
            <td>${e.icon} ${sanitize(e.nombre)}</td>
            <td style="font-weight:600">${fmtD(r.fecha)}</td>
            <td>${r.hora_inicio} – ${r.hora_fin}</td>
            <td>${sanitize(res?.nombre||'—')}</td>
            <td><span class="badge ${r.estado==='confirmada'?'badge-green':r.estado==='cancelada'?'badge-red':'badge-amber'}">${r.estado||'pendiente'}</span></td>
            <td>
              ${!pasada&&r.estado!=='cancelada'&&(r.usuario_id===u?.id||full)?`<button class="btn btn-sm btn-danger" onclick="cancelarReserva('${r.id}')">Cancelar</button>`:''}
              ${full&&r.estado==='pendiente'?`<button class="btn btn-sm btn-success" onclick="confirmarReserva('${r.id}')">✓</button>`:''}
            </td>
          </tr>`;
        }).join('')}</tbody></table>`}
  </div>`;
}

function buildModalNuevaReserva(espacioId){
  const espacios = ESPACIOS_DEFAULT;
  const esp = espacios.find(e=>e.id===espacioId)||espacios[0];
  const reservas = state.comunidadData.reservas||[];
  const mañana = new Date(); mañana.setDate(mañana.getDate()+1);
  const minFecha = mañana.toISOString().split('T')[0];

  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal" style="max-width:480px">
      <div class="modal-header">
        <span class="modal-title">🗓️ Nueva reserva</span>
        <button class="close-btn" onclick="setState({modal:null})">×</button>
      </div>
      <div class="form-group">
        <label class="form-label">Espacio *</label>
        <select class="form-control" id="res_espacio" onchange="setState({modal:{type:'nueva_reserva',espacioId:this.value}})">
          ${espacios.map(e=>`<option value="${e.id}" ${e.id===esp.id?'selected':''}>${e.icon} ${sanitize(e.nombre)}</option>`).join('')}
        </select>
      </div>
      <div style="background:#f0f4ff;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:11px;border-left:3px solid var(--navy)">
        <b>${esp.icon} ${sanitize(esp.nombre)}</b> · Cap. ${esp.capacidad} personas · Máx. ${esp.duracion_max}h por reserva
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Fecha *</label>
          <input class="form-control" id="res_fecha" type="date" min="${minFecha}" value="${minFecha}" onchange="actualizarDisponibilidad()">
        </div>
        <div class="form-group">
          <label class="form-label">N° de personas *</label>
          <input class="form-control" id="res_personas" type="number" min="1" max="${esp.capacidad}" placeholder="Ej: 10">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Hora inicio *</label>
          <select class="form-control" id="res_inicio">
            ${Array.from({length:14},(_,i)=>{const h=8+i;return`<option value="${String(h).padStart(2,'0')}:00">${String(h).padStart(2,'0')}:00</option>`}).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Hora fin *</label>
          <select class="form-control" id="res_fin">
            ${Array.from({length:14},(_,i)=>{const h=9+i;return`<option value="${String(h).padStart(2,'0')}:00">${String(h).padStart(2,'0')}:00</option>`}).join('')}
          </select>
        </div>
      </div>
      <div id="dispInfo" style="font-size:11px;color:#6b7280;margin-bottom:10px"></div>
      <div class="form-group">
        <label class="form-label">Descripción / motivo (opcional)</label>
        <input class="form-control" id="res_desc" placeholder="Ej: Cumpleaños familiar">
      </div>
      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px;font-size:11px;color:#92400e;margin-bottom:14px">
        ℹ️ Las reservas quedan pendientes de confirmación por la administración. Recibirás una notificación cuando sea aprobada.
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-gold" style="font-weight:700" id="btnConfirmarReserva" onclick="guardarReserva()">Solicitar reserva</button>
        <button class="btn" onclick="setState({modal:null})">Cancelar</button>
      </div>
    </div>
  </div>`;
}

window.guardarReserva = async () => {
  const espacio_id = document.getElementById('res_espacio')?.value;
  const fecha = document.getElementById('res_fecha')?.value;
  const hora_inicio = document.getElementById('res_inicio')?.value;
  const hora_fin = document.getElementById('res_fin')?.value;
  const personas = parseInt(document.getElementById('res_personas')?.value)||0;
  const descripcion = document.getElementById('res_desc')?.value||'';

  if(!espacio_id||!fecha||!hora_inicio||!hora_fin){showAlert('Completa todos los campos','error');return;}
  if(hora_fin<=hora_inicio){showAlert('La hora de fin debe ser posterior al inicio','error');return;}

  const esp = ESPACIOS_DEFAULT.find(e=>e.id===espacio_id);
  const hIni=parseInt(hora_inicio),hFin=parseInt(hora_fin);
  if(esp && (hFin-hIni)>esp.duracion_max){showAlert(`Máximo ${esp.duracion_max} horas para este espacio`,'error');return;}
  if(esp && personas>esp.capacidad){showAlert(`Capacidad máxima: ${esp.capacidad} personas`,'error');return;}

  // Verificar conflictos
  const reservas = state.comunidadData.reservas||[];
  const conflicto = reservas.find(r=>
    r.espacio_id===espacio_id && r.fecha===fecha && r.estado!=='cancelada' &&
    !(hora_fin<=r.hora_inicio||hora_inicio>=r.hora_fin)
  );
  if(conflicto){showAlert(`Horario ocupado (${conflicto.hora_inicio}–${conflicto.hora_fin}). Elige otro horario.`,'error');return;}

  const u = state.currentUser;
  const {data,error} = await sb.from('reservas').insert({
    comunidad_id: state.selectedComunidad.id,
    usuario_id: u?.id,
    unidad_id: u?.unidad_id,
    espacio_id, fecha, hora_inicio, hora_fin,
    personas, descripcion,
    estado: 'pendiente',
    created_at: new Date().toISOString()
  }).select();
  if(error){showAlert('Error al guardar reserva: '+error.message,'error');return;}

  const reservasNew = [...(state.comunidadData.reservas||[]),...data];
  setState({comunidadData:{...state.comunidadData,reservas:reservasNew},modal:null});
  showAlert('✅ Reserva solicitada. La administración la confirmará pronto.');
  notifLocal('Reserva solicitada',`${sanitize(esp?.nombre||'')} el ${fmtD(fecha)} ${hora_inicio}–${hora_fin}`,'🗓️');
};

window.confirmarReserva = async id => {
  await sb.from('reservas').update({estado:'confirmada'}).eq('id',id);
  const reservas = (state.comunidadData.reservas||[]).map(r=>r.id===id?{...r,estado:'confirmada'}:r);
  setState({comunidadData:{...state.comunidadData,reservas}});
  showAlert('✅ Reserva confirmada');
  // Email al residente
  const res = reservas.find(r=>r.id===id);
  if(res){
    const residente = state.comunidadData.residentes.find(x=>x.id===res.usuario_id);
    emailReservaConfirmada(res, residente, 'confirmada', state.selectedComunidad);
  }
};

window.cancelarReserva = async id => {
  await sb.from('reservas').update({estado:'cancelada'}).eq('id',id);
  const reservas = (state.comunidadData.reservas||[]).map(r=>r.id===id?{...r,estado:'cancelada'}:r);
  setState({comunidadData:{...state.comunidadData,reservas}});
  showAlert('Reserva cancelada');
  // Email al residente
  const res = reservas.find(r=>r.id===id);
  if(res){
    const residente = state.comunidadData.residentes.find(x=>x.id===res.usuario_id);
    emailReservaConfirmada(res, residente, 'cancelada', state.selectedComunidad);
  }
};

window.actualizarDisponibilidad = () => {
  const espId = document.getElementById('res_espacio')?.value;
  const fecha = document.getElementById('res_fecha')?.value;
  if(!espId||!fecha)return;
  const reservas = (state.comunidadData.reservas||[]).filter(r=>r.espacio_id===espId&&r.fecha===fecha&&r.estado!=='cancelada');
  const el = document.getElementById('dispInfo');
  if(!el)return;
  if(reservas.length===0){
    el.innerHTML='<span style="color:var(--green)">✓ Sin reservas para este día</span>';
  } else {
    el.innerHTML=`<span style="color:#d97706">⚠ Horarios ocupados: ${reservas.map(r=>`${r.hora_inicio}–${r.hora_fin}`).join(', ')}</span>`;
  }
};

/*
  ══════════════════════════════════════════════════════════════════
  MIGRACIÓN DE BASE DE DATOS REQUERIDA (ejecutar en Supabase SQL Editor)
  ══════════════════════════════════════════════════════════════════

  -- 1. Agregar columna clave_hash en usuarios
  ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS clave_hash TEXT;

  -- 2. Migrar claves existentes a SHA-256 (ejecutar desde Node.js o script)
  --    En JS: crypto.subtle.digest('SHA-256', new TextEncoder().encode(clave))
  --    O desde psql con pgcrypto: UPDATE usuarios SET clave_hash = encode(digest(clave,'sha256'),'hex');

  -- 3. Agregar columna clave_hash en superadmin
  ALTER TABLE superadmin ADD COLUMN IF NOT EXISTS clave_hash TEXT;
  -- UPDATE superadmin SET clave_hash = encode(digest(clave,'sha256'),'hex');

  -- 4. Opcional: eliminar columna clave en texto plano cuando todos estén migrados
  -- ALTER TABLE usuarios DROP COLUMN clave;
  -- ALTER TABLE superadmin DROP COLUMN clave;

  -- 5. Row Level Security recomendado:
  -- ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
  -- CREATE POLICY "Solo lectura propia" ON usuarios FOR SELECT USING (id = auth.uid());
  ══════════════════════════════════════════════════════════════════
*/
window.descargarBoucher = pagoId => {
  const p = state.comunidadData.pagos.find(x=>x.id===pagoId);
  if(!p) return;
  const r = state.comunidadData.residentes.find(x=>x.id===p.usuario_id);
  const u = state.comunidadData.unidades.find(x=>x.id===p.unidad_id);
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://ymeydrtkhqhdwjwgfpfx.supabase.co; img-src 'self' data: blob:; font-src 'self';">

    <title>Comprobante GC — ${p.month}</title>
    <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,Helvetica,sans-serif;padding:30px;background:#fff}@media print{body{padding:10px}button{display:none!important}}</style>
  </head><body>${buildBoucherPago(p,r,u)}
  <script>window.onload=()=>setTimeout(()=>window.print(),400);<\/script></body></html>`;
  const win = window.open('','_blank','width=520,height=700');
  if(!win){showAlert('Activa ventanas emergentes para descargar','error');return;}
  win.document.open(); win.document.write(html); win.document.close();
  showAlert('✅ Abre el diálogo → Guardar como PDF','success');
};

// Disparar notificaciones al cargar la app
// ════════════════════════════════════════════════════════════════
//  TIEMPO REAL — Supabase Realtime Channels
// ════════════════════════════════════════════════════════════════
let _realtimeChannels=[];

function initRealtime(){
  const comId=state.selectedComunidad?.id;
  if(!comId||_realtimeChannels.length>0)return;

  const chAlerts=sb.channel(`alertas-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'alertas',filter:`comunidad_id=eq.${comId}`},p=>{
      const alertas=[p.new,...state.comunidadData.alertas];
      setState({comunidadData:{...state.comunidadData,alertas}});
      notifLocal('🔔 Nueva alerta',p.new.titulo,'🔔');
      if(state.view!=='community')mostrarBadgeNav('community');
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'alertas',filter:`comunidad_id=eq.${comId}`},p=>{
      const alertas=state.comunidadData.alertas.map(a=>a.id===p.new.id?p.new:a);
      setState({comunidadData:{...state.comunidadData,alertas}});
    }).subscribe();

  const chVots=sb.channel(`votaciones-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'votaciones',filter:`comunidad_id=eq.${comId}`},p=>{
      const votaciones=[p.new,...state.comunidadData.votaciones];
      setState({comunidadData:{...state.comunidadData,votaciones}});
      notifLocal('🗳️ Nueva votación',p.new.titulo,'🗳️');
      if(state.view!=='votaciones')mostrarBadgeNav('votaciones');
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'votaciones',filter:`comunidad_id=eq.${comId}`},p=>{
      const votaciones=state.comunidadData.votaciones.map(v=>v.id===p.new.id?p.new:v);
      setState({comunidadData:{...state.comunidadData,votaciones}});
    }).subscribe();

  const chVotos=sb.channel(`votos-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'votos'},p=>{
      const esDeEstaCom=state.comunidadData.votaciones.some(v=>v.id===p.new.votacion_id);
      if(!esDeEstaCom)return;
      const yaExiste=state.comunidadData.votos.some(v=>v.id===p.new.id);
      if(yaExiste)return;
      setState({comunidadData:{...state.comunidadData,votos:[...state.comunidadData.votos,p.new]}});
    }).subscribe();

  const chRes=sb.channel(`reservas-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'reservas',filter:`comunidad_id=eq.${comId}`},p=>{
      const reservas=[p.new,...(state.comunidadData.reservas||[])];
      setState({comunidadData:{...state.comunidadData,reservas}});
      if(isFullAccess()){notifLocal('🗓️ Nueva reserva solicitada',`${p.new.espacio_id} — ${p.new.fecha}`,'🗓️');mostrarBadgeNav('reservas');}
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'reservas',filter:`comunidad_id=eq.${comId}`},p=>{
      const reservas=(state.comunidadData.reservas||[]).map(r=>r.id===p.new.id?p.new:r);
      setState({comunidadData:{...state.comunidadData,reservas}});
    }).subscribe();

  const chPagos=sb.channel(`pagos-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'pagos',filter:`comunidad_id=eq.${comId}`},p=>{
      if(state.comunidadData.pagos.some(x=>x.id===p.new.id))return;
      setState({comunidadData:{...state.comunidadData,pagos:[p.new,...state.comunidadData.pagos]}});
      if(isFullAccess()){const res=state.comunidadData.residentes.find(r=>r.id===p.new.usuario_id);notifLocal('💰 Pago recibido',`${sanitize(res?.nombre||'Residente')} — ${fmt(p.new.amount)}`,'💰');}
    }).subscribe();

  const chDocs=sb.channel(`documentos-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'documentos',filter:`comunidad_id=eq.${comId}`},p=>{
      if(state.comunidadData.documentos.some(d=>d.id===p.new.id))return;
      setState({comunidadData:{...state.comunidadData,documentos:[p.new,...state.comunidadData.documentos]}});
      if(p.new.carpeta==='actas'){notifLocal('📄 Nueva acta disponible',p.new.titulo,'📄');mostrarBadgeNav('documents');}
    }).subscribe();

  const chMants=sb.channel(`mantenimientos-${comId}`)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'mantenimientos',filter:`comunidad_id=eq.${comId}`},p=>{
      if((state.comunidadData.mantenimientos||[]).some(m=>m.id===p.new.id))return;
      const mantenimientos=[...(state.comunidadData.mantenimientos||[]),p.new];
      setState({comunidadData:{...state.comunidadData,mantenimientos}});
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'mantenimientos',filter:`comunidad_id=eq.${comId}`},p=>{
      const mantenimientos=(state.comunidadData.mantenimientos||[]).map(m=>m.id===p.new.id?p.new:m);
      setState({comunidadData:{...state.comunidadData,mantenimientos}});
    })
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'mantenimientos'},p=>{
      const mantenimientos=(state.comunidadData.mantenimientos||[]).filter(m=>m.id!==p.old.id);
      setState({comunidadData:{...state.comunidadData,mantenimientos}});
    }).subscribe();

  _realtimeChannels=[chAlerts,chVots,chVotos,chRes,chPagos,chDocs,chMants];
  console.log('✅ Realtime activo — comunidad',comId);
}

function stopRealtime(){
  _realtimeChannels.forEach(ch=>{try{sb.removeChannel(ch);}catch(e){}});
  _realtimeChannels=[];
}

const _navBadges={};
function mostrarBadgeNav(viewId){
  _navBadges[viewId]=(_navBadges[viewId]||0)+1;
  const btn=document.querySelector(`[data-view="${viewId}"]`);
  if(!btn)return;
  let badge=btn.querySelector('.rt-badge');
  if(!badge){
    badge=document.createElement('span');
    badge.className='rt-badge';
    badge.style.cssText='background:#dc2626;color:#fff;border-radius:50%;width:16px;height:16px;font-size:9px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;margin-left:6px';
    btn.appendChild(badge);
  }
  badge.textContent=_navBadges[viewId];
}
function limpiarBadgeNav(viewId){
  delete _navBadges[viewId];
  const btn=document.querySelector(`[data-view="${viewId}"]`);
  if(btn){const b=btn.querySelector('.rt-badge');if(b)b.remove();}
}

// ════════════════════════════════════════════════════════════════
//  MÓDULO MANTENIMIENTOS — Contratos, programación y alertas IA
// ════════════════════════════════════════════════════════════════

const MANT_CATS = [
  {id:'ascensor',    icon:'🛗', label:'Ascensor'},
  {id:'piscina',     icon:'🏊', label:'Piscina'},
  {id:'gas',         icon:'🔥', label:'Gas / Caldera'},
  {id:'electrico',   icon:'⚡', label:'Eléctrico'},
  {id:'agua',        icon:'💧', label:'Agua / Bombas'},
  {id:'cerrajeria',  icon:'🔐', label:'Cerrajería'},
  {id:'jardineria',  icon:'🌿', label:'Jardinería'},
  {id:'limpieza',    icon:'🧹', label:'Limpieza'},
  {id:'pintura',     icon:'🎨', label:'Pintura'},
  {id:'estructura',  icon:'🏗️', label:'Estructura'},
  {id:'incendios',   icon:'🚒', label:'Incendios / Extintores'},
  {id:'otro',        icon:'🔧', label:'Otro'},
];

function buildMantenimientos(){
  const mants = state.comunidadData.mantenimientos||[];
  const hoy = today();
  const full = isFullAccess();

  // Clasificar por estado
  const vencidos  = mants.filter(m=>m.fecha_proximo && m.fecha_proximo < hoy && m.estado!=='completado');
  const proximos  = mants.filter(m=>m.fecha_proximo && m.fecha_proximo >= hoy && diasHasta(m.fecha_proximo)<=30 && m.estado!=='completado');
  const vigentes  = mants.filter(m=>m.estado==='activo' && (!m.fecha_proximo || diasHasta(m.fecha_proximo)>30));
  const completados = mants.filter(m=>m.estado==='completado');

  return`
  <div class="page-header">
    <div><h2>🔧 Mantenimientos</h2><p>Contratos, programación y alertas del edificio</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${full?`<button class="btn btn-purple" onclick="analizarTodosContratosIA()">🤖 Análisis global IA</button>`:''}
      ${full?`<button class="btn btn-gold" onclick="setState({modal:{type:'nuevo_mantenimiento'}})">+ Nuevo mantenimiento</button>`:''}
    </div>
  </div>

  <!-- Alertas críticas -->
  ${vencidos.length>0?`
  <div style="background:#fee2e2;border:1px solid #fca5a5;border-left:4px solid var(--red);border-radius:8px;padding:12px 16px;margin-bottom:12px">
    <div style="font-weight:700;color:#991b1b;margin-bottom:6px">🚨 ${vencidos.length} mantenimiento(s) VENCIDO(S)</div>
    ${vencidos.map(m=>`<div style="font-size:12px;color:#7f1d1d;margin-bottom:3px">• <b>${sanitize(m.nombre)}</b> — venció el ${fmtD(m.fecha_proximo)} (${m.proveedor||'sin proveedor'})</div>`).join('')}
  </div>`:''}

  ${proximos.length>0?`
  <div style="background:#fffbeb;border:1px solid #fde68a;border-left:4px solid var(--gold);border-radius:8px;padding:12px 16px;margin-bottom:12px">
    <div style="font-weight:700;color:#92400e;margin-bottom:6px">⚠️ ${proximos.length} mantenimiento(s) próximo(s) en los próximos 30 días</div>
    ${proximos.map(m=>`<div style="font-size:12px;color:#78350f;margin-bottom:3px">• <b>${sanitize(m.nombre)}</b> — en ${diasHasta(m.fecha_proximo)} día(s) (${fmtD(m.fecha_proximo)})</div>`).join('')}
  </div>`:''}

  <!-- Métricas -->
  <div class="metrics" style="grid-template-columns:repeat(4,1fr);margin-bottom:14px">
    <div class="metric"><div class="metric-label">Total contratos</div><div class="metric-value blue">${mants.length}</div></div>
    <div class="metric"><div class="metric-label">Activos</div><div class="metric-value green">${mants.filter(m=>m.estado==='activo').length}</div></div>
    <div class="metric"><div class="metric-label">Vencidos</div><div class="metric-value red">${vencidos.length}</div></div>
    <div class="metric"><div class="metric-label">Próx. 30 días</div><div class="metric-value amber">${proximos.length}</div></div>
  </div>

  <!-- Tabla de mantenimientos -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">📋 Contratos y mantenciones</span>
    </div>
    ${mants.length===0
      ?`<div class="empty">Sin mantenimientos registrados.<br><span style="font-size:12px">Haz clic en "+ Nuevo mantenimiento" para agregar.</span></div>`
      :`<table>
        <thead><tr>
          <th>Categoría</th><th>Nombre / Servicio</th><th>Proveedor</th>
          <th>Último mant.</th><th>Próximo</th><th>Monto</th><th>Estado</th>
          ${full?'<th></th>':''}
        </tr></thead>
        <tbody>
          ${mants.map(m=>{
            const cat=MANT_CATS.find(c=>c.id===m.categoria)||{icon:'🔧',label:m.categoria||'Otro'};
            const dias=m.fecha_proximo?diasHasta(m.fecha_proximo):null;
            const estadoBadge=m.estado==='completado'
              ?'badge-gray'
              :vencidos.includes(m)?'badge-red'
              :proximos.includes(m)?'badge-amber'
              :'badge-green';
            const estadoLabel=m.estado==='completado'?'Completado'
              :vencidos.includes(m)?'Vencido'
              :proximos.includes(m)?`En ${dias}d`
              :'Vigente';
            return`<tr>
              <td>${cat.icon} <span style="font-size:11px">${cat.label}</span></td>
              <td>
                <div style="font-weight:600">${sanitize(m.nombre)}</div>
                ${m.descripcion?`<div style="font-size:10px;color:#6b7280">${sanitize(m.descripcion).slice(0,60)}</div>`:''}
              </td>
              <td style="font-size:12px">${sanitize(m.proveedor||'—')}</td>
              <td style="font-size:11px;color:#6b7280">${m.fecha_ultimo?fmtD(m.fecha_ultimo):'—'}</td>
              <td style="font-size:11px;font-weight:${vencidos.includes(m)||proximos.includes(m)?'700':'400'};color:${vencidos.includes(m)?'var(--red)':proximos.includes(m)?'#d97706':'inherit'}">
                ${m.fecha_proximo?fmtD(m.fecha_proximo):'—'}
              </td>
              <td style="font-size:12px">${m.monto?fmt(m.monto):'—'}</td>
              <td><span class="badge ${estadoBadge}">${estadoLabel}</span></td>
              ${full?`<td>
                <div style="display:flex;gap:4px">
                  <button class="btn btn-sm btn-purple" onclick="analizarContratoIA('${m.id}')" title="Análisis IA">🤖</button>
                  <button class="btn btn-sm" onclick="editarMantenimiento('${m.id}')">✏️</button>
                  <button class="btn btn-sm btn-success" onclick="completarMantenimiento('${m.id}')" title="Marcar realizado">✓</button>
                  <button class="btn btn-sm btn-danger" onclick="eliminarMantenimiento('${m.id}')">🗑</button>
                </div>
              </td>`:''}
            </tr>`;
          }).join('')}
        </tbody>
      </table>`}
  </div>

  <!-- Historial completados -->
  ${completados.length>0?`
  <div class="card">
    <div class="card-header"><span class="card-title" style="color:#6b7280">✅ Historial completados (${completados.length})</span></div>
    <table><thead><tr><th>Servicio</th><th>Proveedor</th><th>Realizado</th><th>Monto</th></tr></thead>
    <tbody>${completados.slice(0,5).map(m=>`<tr style="opacity:.7">
      <td>${sanitize(m.nombre)}</td>
      <td>${sanitize(m.proveedor||'—')}</td>
      <td>${fmtD(m.fecha_completado||m.fecha_ultimo)}</td>
      <td>${m.monto?fmt(m.monto):'—'}</td>
    </tr>`).join('')}</tbody></table>
  </div>`:''}`;
}

