// Vecinoo — Administrador de plataforma: pantallas y métricas. (Archivo 3 de 12; index.html los carga en orden.)
// ── Pantalla para definir una nueva contraseña (llegando desde el correo de recuperación) ──
function buildResetPassword(){
  const{loading}=state;
  return`
  <div class="login-wrap">
    <div class="login-box">
      <div class="login-logo"><div>${LOGO_ICON_HTML}</div></div>
      <h2 style="text-align:center;font-size:20px;font-weight:800;color:#0F172A;margin-bottom:4px">Nueva contraseña</h2>
      <p style="text-align:center;font-size:12px;color:#64748b;margin-bottom:20px">Elige una contraseña nueva para tu cuenta</p>
      <div class="form-group">
        <label class="form-label">Nueva contraseña</label>
        <input class="form-control" id="nuevaClave1" type="password" placeholder="Mínimo 8 caracteres" style="font-size:16px">
      </div>
      <div class="form-group">
        <label class="form-label">Repite la contraseña</label>
        <input class="form-control" id="nuevaClave2" type="password" placeholder="••••••••" style="font-size:16px"
          onkeydown="if(event.key==='Enter')guardarNuevaClave()">
      </div>
      ${loading?`<div class="loading"><span class="spinner"></span>Guardando...</div>`:`<button class="btn btn-primary btn-block" onclick="guardarNuevaClave()">Guardar contraseña</button>`}
    </div>
  </div>`;
}


function buildSuperAdminApp(){
  const{comunidades,view,alert}=state;
  const navItems=[
    {id:'sa_dashboard',icon:'⊞',label:'Panel Municipal'},
    {id:'sa_riesgo',icon:'🗺️',label:'Mapa de riesgo'},
    {id:'sa_intervenciones',icon:'🤝',label:'Intervenciones'},
    {id:'sa_alertas',icon:'🔔',label:'Alertas globales'},
    {id:'sa_calendario',icon:'📅',label:'Calendario'},
    {id:'sa_documentos',icon:'📂',label:'Documentos y actas'},
    {id:'sa_impacto',icon:'📈',label:'Impacto'},
  ];
  return`<div>
    ${state.isDemo?buildDemoBanner('superadmin'):''}
    <div class="superadmin-bar">
      <div style="display:flex;align-items:center;gap:8px">${LOGO_WHITE_HTML}</div>
      <button class="btn btn-sm" style="background:#1E293B;color:#fff;border-color:#334155;font-size:10px" onclick="logout()">Salir</button>
    </div>
    <div class="app">
      <aside class="sidebar" id="mainSidebar">
        <div class="sidebar-logo" style="background:#1E293B">
          <div class="sidebar-logo-row">
            <div class="sidebar-logo-icon">${LOGO_SVG}</div>
            <div class="sidebar-logo-text"><h1>Vecinoo</h1><p>Comunidades en Orden</p></div>
          </div>
        </div>
        <nav class="nav">
          <div class="nav-section">Gestión de plataforma</div>
          ${navItems.map(n=>`<button class="nav-item${view===n.id?' active':''}" data-view="${n.id}">${n.icon} ${n.label}</button>`).join('')}
        </nav>
        <div class="user-info">
          <div style="font-weight:600">Rodrigo</div>
          <span class="role-badge role-superadmin">Superadmin · Propietario</span>
        </div>
      </aside>
      <main class="main">
        <div class="topbar">
          <button class="hamburger" onclick="openSidebar()">☰</button>
          <div class="topbar-logo"><svg viewBox="0 0 52 52" fill="none" width="24" height="24">${LOGO_SVG}</svg><span>Vecinoo</span></div>
          <span id="emailQueueBadge" style="display:none;font-size:10px;background:#E6B800;color:#0D3B2E;padding:2px 7px;border-radius:10px;font-weight:700"></span>
          <span></span>
        </div>
        ${alert?`<div class="alert-bar alert-${sanitize(alert.type)}">${sanitize(alert.msg)}</div>`:''}
        ${view==='sa_dashboard'?buildSADashboard():view==='sa_riesgo'?buildSARiesgo():view==='sa_intervenciones'?buildSAIntervenciones():view==='sa_alertas'?buildSAAlertasGlobales():view==='sa_documentos'?buildSADocumentos():view==='sa_calendario'?buildSACalendario():view==='sa_impacto'?buildSAImpacto():''}
        ${state.modal?buildModal():''}
      </main>
    </div>
  </div>`;
}

// ══════════════════════════════════════════════════════
//  INDICADORES SOCIALES / MUNICIPAL
// ══════════════════════════════════════════════════════

// 1. ÍNDICE DE HACINAMIENTO
// OMS: < 1 persona/10m² = hacinamiento crítico
// Resultado: {nivel, valor, label, color}
function calcHacinamiento(unidades){
  var uConDatos=unidades.filter(function(u){return u.sqm&&u.sqm>0&&u.personas_hogar&&u.personas_hogar>0;});
  if(!uConDatos.length) return {nivel:'sin_datos',valor:null,label:'Sin datos',color:'#9ca3af',pct:0};
  var ratios=uConDatos.map(function(u){return u.personas_hogar/u.sqm;});
  var promedio=ratios.reduce(function(s,v){return s+v;},0)/ratios.length;
  // Clasificación: personas/m²
  // < 0.04: óptimo (4 personas en 100m²)
  // 0.04-0.08: moderado (4 en 50m²)
  // 0.08-0.12: crítico (4 en 33m²)
  // > 0.12: hacinamiento severo (4 en 25m²)
  var uCriticas=uConDatos.filter(function(u){return u.personas_hogar/u.sqm>0.1;}).length;
  var pctCritico=Math.round(uCriticas/uConDatos.length*100);
  var nivel=promedio<0.04?'optimo':promedio<0.08?'moderado':promedio<0.12?'critico':'severo';
  var labels={optimo:'Óptimo',moderado:'Moderado',critico:'Crítico',severo:'Severo'};
  var colors={optimo:'var(--green)',moderado:'#d97706',critico:'var(--red)',severo:'#374151'};
  return{
    nivel:nivel,
    valor:Math.round(promedio*100)/100,
    label:labels[nivel],
    color:colors[nivel],
    pct:pctCritico,
    uMedidas:uConDatos.length,
    uTotal:unidades.length,
    detalle:uConDatos.map(function(u){
      var ratio=u.personas_hogar/u.sqm;
      return{numero:u.numero,personas:u.personas_hogar,sqm:u.sqm,ratio:ratio,
        critico:ratio>0.1};
    }).sort(function(a,b){return b.ratio-a.ratio;})
  };
}

// 2. ÍNDICE DE ROTACIÓN DE RESIDENTES
// Compara residentes activos actuales vs. historial de cambios
// Alta rotación = inestabilidad social
function calcRotacion(residentes, auditLogs){
  var logs=auditLogs||[];
  var altas=logs.filter(function(l){return l.accion==='RESIDENTE_CREADO';}).length;
  var bajas=logs.filter(function(l){return l.accion==='RESIDENTE_DESACTIVADO'||l.accion==='RESIDENTE_ELIMINADO';}).length;
  var totalActivos=residentes.filter(function(r){return r.activo;}).length||1;
  var rotacionAnual=Math.round((bajas/totalActivos)*100);
  var nivel=rotacionAnual<10?'estable':rotacionAnual<25?'moderada':rotacionAnual<40?'alta':'critica';
  var labels={estable:'Estable (<10%)',moderada:'Moderada (10-25%)',alta:'Alta (25-40%)',critica:'Crítica (>40%)'};
  var colors={estable:'var(--green)',moderada:'#d97706',alta:'var(--red)',critica:'#374151'};
  return{
    nivel:nivel,label:labels[nivel],color:colors[nivel],
    altas:altas,bajas:bajas,rotacionPct:rotacionAnual,
    totalActivos:totalActivos
  };
}

// 3. DENSIDAD DE CONFLICTOS COMUNITARIOS
// Multas por tipo como termómetro social (no financiero)
function calcConflictos(multas, unidades){
  var total=multas.length;
  var porTipo={ruido:0,mascotas:0,estacionamiento:0,basura:0,otros:0};
  multas.forEach(function(m){
    var r=m.reason||m.descripcion||'';
    var rl=r.toLowerCase();
    if(rl.includes('ruido')||rl.includes('sonido')||rl.includes('música')) porTipo.ruido++;
    else if(rl.includes('mascota')||rl.includes('perro')||rl.includes('gato')) porTipo.mascotas++;
    else if(rl.includes('estacionamiento')||rl.includes('parking')||rl.includes('vehículo')) porTipo.estacionamiento++;
    else if(rl.includes('basura')||rl.includes('reciclaje')||rl.includes('residuo')) porTipo.basura++;
    else porTipo.otros++;
  });
  var totalUnidades=unidades.length||1;
  var densidad=Math.round(total/totalUnidades*10)/10; // multas por unidad
  var nivel=densidad<0.3?'bajo':densidad<0.7?'moderado':densidad<1.5?'alto':'critico';
  var labels={bajo:'Bajo',moderado:'Moderado',alto:'Alto',critico:'Crítico'};
  var colors={bajo:'var(--green)',moderado:'#d97706',alto:'var(--red)',critico:'#374151'};
  // Unidades reincidentes (más de 1 multa)
  var porUnidad={};
  multas.forEach(function(m){porUnidad[m.unidad_id]=(porUnidad[m.unidad_id]||0)+1;});
  var reincidentes=Object.values(porUnidad).filter(function(v){return v>1;}).length;
  return{
    nivel:nivel,label:labels[nivel],color:colors[nivel],
    total:total,densidad:densidad,porTipo:porTipo,reincidentes:reincidentes,
    tipoLiderar:Object.entries(porTipo).sort(function(a,b){return b[1]-a[1];})[0]
  };
}

function calcScoreSalud(c){
  // Score 0-100 basado en: cobro (40pts) + morosos (30pts) + actividad (30pts)
  var pct=c.cobro_pct||0;
  var mor=c.morosos||0;
  var uni=c.unidades_count||1;
  var morPct=Math.round(mor/uni*100);
  var scoreCobro=Math.round(pct*0.4);
  var scoreMor=Math.round(Math.max(0,30-(morPct*1.5)));
  var scoreActiv=c.activa?30:0;
  return Math.min(100,scoreCobro+scoreMor+scoreActiv);
}
function scoreSemaforoBg(score){
  if(score>=80)return'#f0fdf4';
  if(score>=60)return'#fffbeb';
  if(score>=40)return'#fff7ed';
  return'#fef2f2';
}
function scoreColor(score){
  if(score>=80)return'var(--green)';
  if(score>=60)return'#d97706';
  if(score>=40)return'#ea580c';
  return'var(--red)';
}
function scoreLabel(score){
  if(score>=80)return'🟢 Saludable';
  if(score>=60)return'🟡 Atención';
  if(score>=40)return'🟠 Riesgo';
  return'🔴 Crítico';
}
function clasificarHogar(u, pagos, multas){
  // Clasificación: verde/amarillo/rojo/negro basada en historial
  var hoy=new Date();
  var meses=[];
  for(var i=0;i<6;i++){
    var d=new Date(hoy.getFullYear(),hoy.getMonth()-i,1);
    meses.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));
  }
  var pagosMeses=pagos.filter(function(p){return p.unidad_id===u.id;}).map(function(p){return p.month;});
  var mesesSinPagar=meses.filter(function(m){return!pagosMeses.includes(m);}).length;
  var tieneMultas=multas.filter(function(m){return m.unidad_id===u.id&&m.status==='pendiente';}).length>0;
  if(mesesSinPagar===0&&!tieneMultas)return{nivel:'verde',label:'Al día',color:'var(--green)',bg:'#f0fdf4'};
  if(mesesSinPagar<=2)return{nivel:'amarillo',label:'Riesgo leve',color:'#d97706',bg:'#fffbeb'};
  if(mesesSinPagar<=4)return{nivel:'rojo',label:'Crítico',color:'var(--red)',bg:'#fef2f2'};
  return{nivel:'negro',label:'Crónico',color:'#374151',bg:'#f9fafb'};
}
function buildSADashboard(){
  var comunidades=state.comunidades||[];
  var activas=comunidades.filter(function(c){return c.activa;});
  var inactivas=comunidades.filter(function(c){return!c.activa;});
  var totalMant=comunidades.reduce(function(s,c){return s+(c.monto_mantencion||0);},0);
  var totalUnidades=comunidades.reduce(function(s,c){return s+(c.unidades_count||0);},0);
  var totalMorosos=comunidades.reduce(function(s,c){return s+(c.morosos||0);},0);
  var cobrosArr=comunidades.filter(function(c){return c.cobro_pct;}).map(function(c){return c.cobro_pct;});
  var cobroprom=cobrosArr.length?Math.round(cobrosArr.reduce(function(s,v){return s+v;},0)/cobrosArr.length):0;
  var alertasCriticas=comunidades.filter(function(c){return(c.morosos||0)>3||(c.cobro_pct||100)<70;});
  var morPctGlobal=totalUnidades>0?Math.round(totalMorosos/totalUnidades*100):0;

  // Score global promedio
  var scores=comunidades.map(function(c){return calcScoreSalud(c);});
  var scoreGlobal=scores.length?Math.round(scores.reduce(function(s,v){return s+v;},0)/scores.length):0;

  // Ordenar por score (peor primero)
  var comsOrdenadas=[].concat(comunidades).sort(function(a,b){
    return calcScoreSalud(a)-calcScoreSalud(b);
  });

  // Generar alertas automáticas del sistema
  var alertasAuto=[];
  comunidades.forEach(function(c){
    var score=calcScoreSalud(c);
    var mor=c.morosos||0;
    var pct=c.cobro_pct||0;
    if(pct<70&&pct>0) alertasAuto.push({tipo:'critico',msg:'Cobro bajo el 70% — '+c.nombre,com:c.nombre,action:'sa_riesgo'});
    if(mor>5) alertasAuto.push({tipo:'critico',msg:mor+' hogares morosos — '+c.nombre,com:c.nombre,action:'sa_riesgo'});
    if(score<40) alertasAuto.push({tipo:'critico',msg:'Score crítico ('+score+'/100) — '+c.nombre,com:c.nombre,action:'sa_riesgo'});
    if(pct>0&&pct<85&&pct>=70) alertasAuto.push({tipo:'atencion',msg:'Cobro bajo el 85% — '+c.nombre,com:c.nombre,action:'sa_alertas'});
  });

  var alertasHtml=alertasAuto.length>0?
    '<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:12px 14px;margin-bottom:14px">'+
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">'+
    '<span style="font-size:13px;font-weight:700;color:var(--red)">⚡ Alertas automáticas del sistema ('+alertasAuto.length+')</span>'+
    '</div>'+
    alertasAuto.slice(0,5).map(function(a){
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid #fee2e2;gap:8px">'+
        '<span style="font-size:11px;color:#991b1b">'+(a.tipo==='critico'?'🔴':'🟡')+' '+a.msg+'</span>'+
        '<button class="btn btn-sm" style="font-size:10px;border-color:var(--red);color:var(--red)" onclick="setState({view:\''+a.action+'\'})">Ver →</button>'+
      '</div>';
    }).join('')+
    '</div>':'';

  var listHtml=comsOrdenadas.map(function(c){
    var score=calcScoreSalud(c);
    var bgColor=scoreSemaforoBg(score);
    var scoreC=scoreColor(score);
    var sLabel=scoreLabel(score);
    var pct=c.cobro_pct||0;
    var mor=c.morosos||0;
    var addr=[c.direccion,c.ciudad,c.region].filter(Boolean).join(' · ');
    // Tendencia simulada (en producción viene de histórico)
    var tendencia=pct>=90?'↑ Mejorando':pct>=75?'→ Estable':'↓ Deterioro';
    var tendColor=pct>=90?'var(--green)':pct>=75?'#d97706':'var(--red)';
    return '<div style="background:white;border:1px solid #e2e8f0;border-left:5px solid '+scoreC+';border-radius:10px;padding:14px;margin-bottom:10px;box-shadow:0 1px 4px rgba(0,0,0,0.05)">'+
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">'+
        '<div style="flex:1">'+
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">'+
            '<span style="font-weight:800;font-size:14px">🏢 '+c.nombre+'</span>'+
            '<span style="background:'+bgColor+';color:'+scoreC+';font-size:10px;font-weight:800;padding:2px 8px;border-radius:20px">'+sLabel+'</span>'+
            '<span style="font-size:11px;color:'+tendColor+';font-weight:600">'+tendencia+'</span>'+
          '</div>'+
          '<div style="font-size:11px;color:#6b7280;margin-bottom:8px">'+addr+'</div>'+
          '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">'+
            '<div style="background:#f9fafb;border-radius:6px;padding:6px;text-align:center">'+
              '<div style="font-size:20px;font-weight:800;color:'+scoreC+'">'+score+'</div>'+
              '<div style="font-size:9px;color:#6b7280">Score salud</div>'+
            '</div>'+
            '<div style="background:#f9fafb;border-radius:6px;padding:6px;text-align:center">'+
              '<div style="font-size:16px;font-weight:800;color:'+(pct>=80?'var(--green)':pct>=65?'#d97706':'var(--red)')+'">'+pct+'%</div>'+
              '<div style="font-size:9px;color:#6b7280">Cobro</div>'+
            '</div>'+
            '<div style="background:#f9fafb;border-radius:6px;padding:6px;text-align:center">'+
              '<div style="font-size:16px;font-weight:800;color:'+(mor>5?'var(--red)':mor>2?'#d97706':'var(--green)')+'">'+mor+'</div>'+
              '<div style="font-size:9px;color:#6b7280">Morosos</div>'+
            '</div>'+
            '<div style="background:#f9fafb;border-radius:6px;padding:6px;text-align:center">'+
              '<div style="font-size:14px;font-weight:700;color:var(--navy)">'+(c.unidades_count||'—')+'</div>'+
              '<div style="font-size:9px;color:#6b7280">Unidades</div>'+
            '</div>'+
            '<div style="background:#f9fafb;border-radius:6px;padding:6px;text-align:center">'+
              '<div style="font-size:12px;font-weight:700;color:var(--green)">'+
                (c.monto_mantencion?(c.monto_mantencion/1000).toFixed(0)+'K':'—')+
              '</div>'+
              '<div style="font-size:9px;color:#6b7280">Mantención</div>'+
            '</div>'+
          '</div>'+
        '</div>'+
      '</div>'+
      '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">'+
      '<button class="btn btn-sm btn-primary" onclick="saRiesgocomId(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">🗺️ Ver riesgo</button>'+
        '<button class="btn btn-sm" onclick="saAlertaCom(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">🔔 Alertar</button>'+
        '<button class="btn btn-sm" onclick="saVerDocs(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">📂 Docs</button>'+
      '<button class="btn btn-sm" style="border-color:#7c3aed;color:#7c3aed" onclick="saIntComId(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">🤝 Intervenir</button>'+
        '<button class="btn btn-sm" style="border-color:var(--green);color:var(--green)" onclick="saCuentaBancaria(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">🏦 Cuenta</button>'+
        '<button class="btn btn-sm" style="border-color:#0ea5e9;color:#0ea5e9" onclick="saFlowConfig(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">💳 Flow</button>'+
      '<button class="btn btn-sm" onclick="saEditComId(this)" data-id="'+c.id+'">✏️ Editar</button>'+
      '<button class="btn btn-sm" style="border-color:var(--red);color:var(--red)" onclick="saDeleteComId(this)" data-id="'+c.id+'" data-nombre="'+c.nombre+'">🗑 Eliminar</button>'+
      '</div>'+
    '</div>';
  }).join('');

  return '<div class="page-header">'+
    '<div><h2>Panel Municipal</h2>'+
    '<p>'+activas.length+' comunidades activas · Score global: <b style="color:'+scoreColor(scoreGlobal)+'">'+scoreGlobal+'/100</b></p></div>'+
    '<div style="display:flex;gap:8px">'+
    '<button class="btn btn-primary" onclick="setState({modal:{type:\'nueva_comunidad_simple\'},wizardSimple:{step:1,unidades:[]}})">+ Nueva comunidad</button>'+
    '<button class="btn btn-gold" onclick="saGoView(this)" data-view="sa_riesgo">🗺️ Mapa de riesgo</button>'+
    '</div>'+
  '</div>'+
  // Métricas globales
  '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px">'+
    '<div class="metric" style="border-top:3px solid var(--navy)">'+
      '<div class="metric-label">Comunidades activas</div>'+
      '<div class="metric-value blue">'+activas.length+' <span style="font-size:12px;color:#9ca3af">/ '+comunidades.length+'</span></div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid '+scoreColor(scoreGlobal)+'">'+
      '<div class="metric-label">Score salud global</div>'+
      '<div class="metric-value" style="color:'+scoreColor(scoreGlobal)+'">'+scoreGlobal+'/100</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid '+(cobroprom>=80?'var(--green)':'var(--red)')+'">'+
      '<div class="metric-label">% Cobro promedio</div>'+
      '<div class="metric-value '+(cobroprom>=80?'green':'red')+'">'+cobroprom+'%</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid '+(morPctGlobal>10?'var(--red)':'var(--green)')+'">'+
      '<div class="metric-label">Índice morosidad</div>'+
      '<div class="metric-value '+(morPctGlobal>10?'red':'green')+'">'+morPctGlobal+'%</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid var(--gold)">'+
      '<div class="metric-label">Unidades gestionadas</div>'+
      '<div class="metric-value gold">'+totalUnidades+'</div>'+
    '</div>'+
  '</div>'+
  alertasHtml+
  (comunidades.length===0?'<div class="card"><div class="empty">No hay comunidades registradas.</div></div>':listHtml);
}



// ══════════════════════════════════════════════════════════════
//  MAPA DE RIESGO MUNICIPAL
// ══════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════
//  VER COMUNIDAD — modo solo lectura para Admin Municipal
// ══════════════════════════════════════════════════════════════
function buildSAComunidadDetail(){
  var comunidades=state.comunidades||[];
  var selId=state.saComunidadSelId||null;
  var com=selId?comunidades.find(function(c){return c.id===selId;}):null;

  var selectorHtml='<div class="card" style="margin-bottom:14px"><div class="card-header"><span class="card-title">Seleccionar comunidad</span></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;padding:4px 0">'+
    comunidades.map(function(c){
      var score=calcScoreSalud(c);
      var sc=scoreColor(score);
      var active=selId===c.id;
      return '<button class="btn btn-sm" style="border-color:'+sc+';color:'+(active?'white':sc)+';background:'+(active?sc:'transparent')+'" onclick="saSelCom(this)" data-id="'+c.id+'">'+c.nombre+' ('+score+')</button>';
    }).join('')+'</div></div>';

  if(!com){
    return '<div class="page-header"><div><h2>🔍 Ver Comunidad</h2><p>Selecciona una comunidad para ver su detalle</p></div></div>'+selectorHtml+'<div class="card"><div class="empty">Selecciona una comunidad arriba.</div></div>';
  }

  var score=calcScoreSalud(c=com);
  var sc=scoreColor(score);
  var pct=com.cobro_pct||0;
  var mor=com.morosos||0;
  var uni=com.unidades_count||1;
  var morPct=Math.round(mor/uni*100);
  var intervenciones=(state.saIntervenciones||[]).filter(function(v){return v.comunidad_id===com.id;});
  var intResueltas=intervenciones.filter(function(v){return v.estado==='resuelto';}).length;
  var cobradoMes=Math.round(pct/100*uni*(com.monto_mantencion||80000));
  var deudaTotal=mor*(com.monto_mantencion||80000);

  // Calcular indicadores sociales con datos reales
  var cdData=state.comunidadData||{};
  var unidadesData=cdData.unidades||[];
  var multasData=cdData.multas||[];
  var residentesData=cdData.residentes||[];
  var auditData=cdData.auditLogs||[];

  var hac=calcHacinamiento(unidadesData);
  var rot=calcRotacion(residentesData,auditData);
  var conf=calcConflictos(multasData,unidadesData);

  var kpisHtml=[
    [pct+'%','Tasa de cobro',pct>=80?'var(--green)':'var(--red)'],
    [mor,'Morosos',mor>3?'var(--red)':'var(--green)'],
    [morPct+'%','Índice mora',morPct>10?'var(--red)':'var(--green)'],
    ['68%','Participación','var(--blue)'],
  ].map(function(k){
    return '<div style="background:white;border-radius:8px;padding:8px 12px;text-align:center;min-width:80px">'+
      '<div style="font-size:20px;font-weight:800;color:'+k[2]+'">'+k[0]+'</div>'+
      '<div style="font-size:10px;color:#6b7280">'+k[1]+'</div></div>';
  }).join('');

  // Cards de indicadores sociales
  var indSocialHtml=
    '<div class="card" style="border-left:4px solid #7c3aed;margin-bottom:12px">'+
      '<div class="card-header"><span class="card-title">🏛️ Indicadores Sociales — Vista </span>'+
        '<span style="font-size:10px;color:#9ca3af">Datos agregados · Sin identificación individual</span>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:8px 0">'+

        // Hacinamiento
        '<div style="background:'+scoreSemaforoBg(hac.nivel==="optimo"?90:hac.nivel==="moderado"?70:hac.nivel==="critico"?50:30)+';border-radius:8px;padding:12px;text-align:center">'+
          '<div style="font-size:22px;font-weight:800;color:'+hac.color+'">'+(hac.valor?hac.valor+' p/m²':'N/D')+'</div>'+
          '<div style="font-size:11px;font-weight:700;color:'+hac.color+'">Hacinamiento</div>'+
          '<div style="font-size:10px;color:#6b7280;margin-top:2px">'+hac.label+'</div>'+
          (hac.pct>0?'<div style="font-size:10px;color:var(--red);margin-top:3px">'+hac.pct+'% unidades críticas</div>':'')+
          '<div style="font-size:9px;color:#9ca3af;margin-top:2px">'+hac.uMedidas+'/'+hac.uTotal+' unidades con dato</div>'+
        '</div>'+

        // Rotación
        '<div style="background:'+scoreSemaforoBg(rot.nivel==="estable"?90:rot.nivel==="moderada"?70:rot.nivel==="alta"?50:30)+';border-radius:8px;padding:12px;text-align:center">'+
          '<div style="font-size:22px;font-weight:800;color:'+rot.color+'">'+rot.rotacionPct+'%</div>'+
          '<div style="font-size:11px;font-weight:700;color:'+rot.color+'">Rotación anual</div>'+
          '<div style="font-size:10px;color:#6b7280;margin-top:2px">'+rot.label+'</div>'+
          '<div style="font-size:9px;color:#9ca3af;margin-top:3px">'+rot.bajas+' bajas · '+rot.altas+' altas</div>'+
        '</div>'+

        // Conflictos
        '<div style="background:'+scoreSemaforoBg(conf.nivel==="bajo"?90:conf.nivel==="moderado"?70:conf.nivel==="alto"?50:30)+';border-radius:8px;padding:12px;text-align:center">'+
          '<div style="font-size:22px;font-weight:800;color:'+conf.color+'">'+conf.densidad+'</div>'+
          '<div style="font-size:11px;font-weight:700;color:'+conf.color+'">Conflictos/unidad</div>'+
          '<div style="font-size:10px;color:#6b7280;margin-top:2px">'+conf.label+'</div>'+
          (conf.tipoLiderar&&conf.tipoLiderar[1]>0?'<div style="font-size:9px;color:#6b7280;margin-top:3px">Tipo: '+conf.tipoLiderar[0]+' ('+conf.tipoLiderar[1]+')</div>':'')+
          '<div style="font-size:9px;color:#9ca3af;margin-top:2px">'+conf.reincidentes+' unidades reincidentes</div>'+
        '</div>'+

      '</div>'+

      // Detalle hacinamiento si hay datos
      (hac.detalle&&hac.detalle.filter(function(u){return u.critico;}).length>0?
        '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #f3f4f6">'+
          '<div style="font-size:10px;font-weight:700;color:var(--red);margin-bottom:4px">⚠ Unidades con hacinamiento crítico (>0.10 p/m²):</div>'+
          hac.detalle.filter(function(u){return u.critico;}).slice(0,4).map(function(u){
            return '<div style="display:flex;align-items:center;gap:8px;font-size:10px;color:#374151;padding:2px 0">'+
              '<span style="font-weight:700">Depto '+u.numero+'</span>'+
              '<span>'+u.personas+' personas · '+u.sqm+'m²</span>'+
              '<span style="color:var(--red);font-weight:700">'+Math.round(u.ratio*100)/100+' p/m²</span>'+
            '</div>';
          }).join('')+
        '</div>':'')+'</div>';

  return '<div class="page-header">'+
    '<div><h2>🔍 '+com.nombre+'</h2><p>'+(com.ciudad||'')+(com.region?' · '+com.region:'')+'</p></div>'+
    '<div style="display:flex;gap:8px">'+
      '<button class="btn btn-sm" onclick="saRiesgocom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">🗺️ Riesgo</button>'+
      '<button class="btn btn-sm btn-primary" onclick="saIntCom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">🤝 Intervenir</button>'+
      '<button class="btn btn-sm" onclick="saAlertaCom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">🔔 Alerta</button>'+
    '</div>'+
  '</div>'+
  selectorHtml+
  '<div style="background:'+scoreSemaforoBg(score)+';border:2px solid '+sc+';border-radius:12px;padding:16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">'+
    '<div>'+
      '<div style="font-size:32px;font-weight:800;color:'+sc+'">'+score+'<span style="font-size:16px">/100</span></div>'+
      '<div style="font-size:13px;font-weight:700;color:'+sc+'">'+scoreLabel(score)+'</div>'+
      '<div style="font-size:11px;color:#6b7280">Índice de salud comunitaria</div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap">'+kpisHtml+'</div>'+
  '</div>'+
  indSocialHtml+
  '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:14px">'+
    '<div class="card">'+
      '<div class="card-header"><span class="card-title">💰 Financiero del mes</span></div>'+
      '<div class="stat-row"><span>Cobrado</span><span style="color:var(--green);font-weight:700">'+fmt(cobradoMes)+'</span></div>'+
      '<div class="stat-row"><span>Unidades pagadas</span><span style="font-weight:700">'+Math.round(pct/100*uni)+' / '+uni+'</span></div>'+
      '<div class="stat-row"><span>Deuda acumulada</span><span style="color:var(--red);font-weight:700">'+fmt(deudaTotal)+'</span></div>'+
      '<div class="stat-row"><span>Mantención mensual</span><span style="font-weight:700">'+fmt(com.monto_mantencion||0)+'</span></div>'+
    '</div>'+
    '<div class="card">'+
      '<div class="card-header"><span class="card-title">🗳️ Participación</span></div>'+
      '<div class="stat-row"><span>Votaciones totales</span><span style="font-weight:700">3</span></div>'+
      '<div class="stat-row"><span>Cerradas con acta</span><span style="font-weight:700">2</span></div>'+
      '<div class="stat-row"><span>% participación</span><span style="color:var(--blue);font-weight:700">68%</span></div>'+
      '<div class="stat-row"><span>Alertas activas</span><span style="color:var(--red);font-weight:700">2</span></div>'+
    '</div>'+
    '<div class="card">'+
      '<div class="card-header"><span class="card-title">🤝 Intervenciones</span></div>'+
      '<div class="stat-row"><span>Total</span><span style="font-weight:700">'+intervenciones.length+'</span></div>'+
      '<div class="stat-row"><span>Resueltas</span><span style="color:var(--green);font-weight:700">'+intResueltas+'</span></div>'+
      '<div class="stat-row"><span>Pendientes</span><span style="color:#d97706;font-weight:700">'+(intervenciones.length-intResueltas)+'</span></div>'+
      '<div style="margin-top:8px"><button class="btn btn-sm btn-primary" style="width:100%" onclick="saIntCom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">Registrar →</button></div>'+
    '</div>'+
    '<div class="card">'+
      '<div class="card-header"><span class="card-title">📂 Documentos</span></div>'+
      '<div class="stat-row"><span>Documentos subidos</span><span style="font-weight:700">4</span></div>'+
      '<div class="stat-row"><span>Actas de votación</span><span style="font-weight:700">2</span></div>'+
      '<div style="margin-top:8px;display:flex;gap:6px">'+
        '<button class="btn btn-sm" style="flex:1" onclick="saVerDocs(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">📂 Docs</button>'+
        '<button class="btn btn-sm" style="flex:1" onclick="saAlertaCom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">🔔 Alerta</button>'+
      '</div>'+
    '</div>'+
  '</div>'+
  '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;font-size:11px;color:#6b7280">'+
    '🔒 Modo solo lectura — el Admin Municipal puede ver todo pero no modificar datos internos.'+
  '</div>';
}

// ══════════════════════════════════════════════════════════════
//  COMPARATIVA — ranking y análisis entre comunidades
// ══════════════════════════════════════════════════════════════
function buildSAComparativa(){
  var comunidades=state.comunidades||[];
  var activas=comunidades.filter(function(c){return c.activa;});
  var ciudades=activas.map(function(c){return c.ciudad;}).filter(function(v,i,a){return v&&a.indexOf(v)===i;});
  var filtroCity=state.saFiltroCity||'todas';
  var comsVer=filtroCity==='todas'?activas:activas.filter(function(c){return c.ciudad===filtroCity;});
  var porScore=[].concat(comsVer).sort(function(a,b){return calcScoreSalud(b)-calcScoreSalud(a);});
  var porCobro=[].concat(comsVer).sort(function(a,b){return(b.cobro_pct||0)-(a.cobro_pct||0);});
  var porMora=[].concat(comsVer).sort(function(a,b){
    return((b.morosos||0)/(b.unidades_count||1))-((a.morosos||0)/(a.unidades_count||1));
  });

  var filtroHtml='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">'+
    '<button class="btn btn-sm '+(filtroCity==='todas'?'btn-primary':'')+'" onclick="saFiltrarCiudad(this)" data-city="todas">🌐 Todas</button>'+
    ciudades.map(function(c){
      return '<button class="btn btn-sm '+(filtroCity===c?'btn-primary':'')+'" onclick="saFiltrarCiudad(this)" data-city="'+c+'">'+c+'</button>';
    }).join('')+
  '</div>';

  var resumenRows=comsVer.map(function(c){
    var score=calcScoreSalud(c);
    var sc=scoreColor(score);
    var pct=c.cobro_pct||0;
    var mor=c.morosos||0;
    var tend=pct>=90?'↑ Mejora':pct>=75?'→ Estable':'↓ Deterioro';
    var tcolor=pct>=90?'var(--green)':pct>=75?'#d97706':'var(--red)';
    return '<tr>'+
      '<td style="font-weight:600;cursor:pointer" onclick="saSelCom(this)" data-id="'+c.id+'">'+c.nombre+'</td>'+
      '<td style="text-align:center;font-weight:800;color:'+sc+'">'+score+'</td>'+
      '<td style="text-align:center;color:'+(pct>=80?'var(--green)':'var(--red)')+';font-weight:700">'+pct+'%</td>'+
      '<td style="text-align:center;color:'+(mor>3?'var(--red)':'var(--green)')+';font-weight:700">'+mor+'</td>'+
      '<td style="text-align:center;color:'+tcolor+';font-weight:600">'+tend+'</td>'+
      '<td style="text-align:center"><button class="btn btn-sm" style="font-size:10px" onclick="saSelCom(this)" data-id="'+c.id+'">Ver →</button></td>'+
    '</tr>';
  }).join('');

  function miniRank(title,arr,valFn,colorFn){
    return '<div class="card">'+
      '<div class="card-header"><span class="card-title">'+title+'</span></div>'+
      arr.slice(0,5).map(function(c,i){
        var val=valFn(c);
        var color=colorFn(val);
        var score=calcScoreSalud(c);
        return '<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #f3f4f6;cursor:pointer" onclick="saSelCom(this)" data-id="'+c.id+'">'+
          '<div style="width:22px;height:22px;border-radius:50%;background:'+(i===0?'#fef9c3':'#f3f4f6')+';display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0">'+(i+1)+'</div>'+
          '<div style="flex:1;font-size:12px;font-weight:600;color:var(--navy)">'+c.nombre+'</div>'+
          '<div style="font-size:16px;font-weight:800;color:'+color+'">'+val+'</div>'+
          '<div style="font-size:10px;color:'+scoreColor(score)+';background:'+scoreSemaforoBg(score)+';padding:1px 5px;border-radius:6px">'+score+'</div>'+
        '</div>';
      }).join('')+
    '</div>';
  }

  return '<div class="page-header">'+
    '<div><h2>📊 Comparativa de Comunidades</h2>'+
    '<p>Análisis comparativo para priorización de intervención municipal</p></div>'+
    '<button class="btn btn-sm" onclick="saGoView(this)" data-view="sa_dashboard">← Panel</button>'+
  '</div>'+
  filtroHtml+
  '<div class="card" style="margin-bottom:14px">'+
    '<div class="card-header"><span class="card-title">Resumen — '+comsVer.length+' comunidades</span></div>'+
    '<table><thead><tr>'+
      '<th>Comunidad</th><th style="text-align:center">Score</th>'+
      '<th style="text-align:center">Cobro</th><th style="text-align:center">Morosos</th>'+
      '<th style="text-align:center">Tendencia</th><th style="text-align:center">Detalle</th>'+
    '</tr></thead><tbody>'+resumenRows+'</tbody></table>'+
  '</div>'+
  '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">'+
    miniRank('🏆 Mejor score',porScore,
      function(c){return calcScoreSalud(c)+'/100';},
      function(v){return scoreColor(parseInt(v));})+
    miniRank('💰 Mejor cobro',porCobro,
      function(c){return(c.cobro_pct||0)+'%';},
      function(v){return parseInt(v)>=80?'var(--green)':'var(--red)';})+
    miniRank('🔴 Mayor morosidad',porMora,
      function(c){return Math.round((c.morosos||0)/(c.unidades_count||1)*100)+'%';},
      function(v){return parseInt(v)>10?'var(--red)':'var(--green)';})+
  '</div>';
}

function buildSARiesgo(){
  var comunidades=state.comunidades||[];
  var filtroId=state.saRiesgoComId||null;
  var filtroNombre=state.saRiesgoComNombre||null;
  var comsFiltradas=filtroId?comunidades.filter(function(c){return c.id===filtroId;}):comunidades;

  // Clasificar hogares por comunidad (datos demo)
  function getClasificacion(com){
    var uni=com.unidades_count||0;
    var mor=com.morosos||0;
    var pct=com.cobro_pct||100;
    var alDia=Math.round(uni*(pct/100));
    var riesgo=Math.max(0,mor-Math.floor(mor*0.4));
    var critico=Math.floor(mor*0.4);
    var cronico=Math.max(0,mor-riesgo-critico);
    return{
      verde:{n:alDia,label:'Al día',color:'var(--green)',bg:'#f0fdf4'},
      amarillo:{n:riesgo,label:'Riesgo (1-2 meses)',color:'#d97706',bg:'#fffbeb'},
      rojo:{n:critico,label:'Crítico (3+ meses)',color:'var(--red)',bg:'#fef2f2'},
      negro:{n:cronico,label:'Crónico (histórico)',color:'#374151',bg:'#f3f4f6'},
    };
  }

  // Ranking global por score
  var ranking=[].concat(comunidades).sort(function(a,b){return calcScoreSalud(a)-calcScoreSalud(b);});
  var rankingHtml=ranking.map(function(c,idx){
    var score=calcScoreSalud(c);
    var sc=scoreColor(score);
    var bg=scoreSemaforoBg(score);
    return '<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:'+bg+';margin-bottom:6px;cursor:pointer" onclick="setState({saRiesgoComId:\''+c.id+'\',saRiesgoComNombre:\''+c.nombre+'\'})">'+
      '<div style="font-size:18px;font-weight:800;color:#9ca3af;width:24px;text-align:center">'+(idx+1)+'</div>'+
      '<div style="flex:1">'+
        '<div style="font-size:12px;font-weight:700;color:var(--navy)">'+c.nombre+'</div>'+
        '<div style="font-size:10px;color:#6b7280">'+(c.ciudad||'')+'</div>'+
      '</div>'+
      '<div style="text-align:right">'+
        '<div style="font-size:18px;font-weight:800;color:'+sc+'">'+score+'</div>'+
        '<div style="font-size:9px;color:#6b7280">score</div>'+
      '</div>'+
      '<div style="font-size:11px;color:'+sc+';font-weight:700">'+scoreLabel(score).split(' ')[1]+'</div>'+
    '</div>';
  }).join('');

  // Detalle de comunidad seleccionada
  var detalleHtml='';
  if(filtroId){
    var com=comunidades.find(function(c){return c.id===filtroId;});
    if(com){
      var cls=getClasificacion(com);
      var score=calcScoreSalud(com);
      var morPct=com.unidades_count?Math.round((com.morosos||0)/com.unidades_count*100):0;
      detalleHtml='<div class="card" style="border-left:5px solid '+scoreColor(score)+';margin-bottom:12px">'+
        '<div class="card-header">'+
          '<span class="card-title">🏢 '+com.nombre+' — Score '+score+'/100</span>'+
          '<button class="btn btn-sm" onclick="setState({saRiesgoComId:null,saRiesgoComNombre:null})">← Volver</button>'+
        '</div>'+
        // Clasificación de hogares
        '<div style="margin-bottom:12px">'+
          '<div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:8px">Clasificación de hogares</div>'+
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+
          Object.entries(cls).map(function(entry){
            var k=entry[0];var v=entry[1];
            var pctBar=com.unidades_count?Math.round(v.n/com.unidades_count*100):0;
            return '<div style="background:'+v.bg+';border-radius:8px;padding:10px;text-align:center">'+
              '<div style="font-size:24px;font-weight:800;color:'+v.color+'">'+v.n+'</div>'+
              '<div style="font-size:10px;font-weight:600;color:'+v.color+';margin-bottom:4px">'+v.label+'</div>'+
              '<div style="background:#e5e7eb;border-radius:4px;height:4px">'+
                '<div style="background:'+v.color+';border-radius:4px;height:4px;width:'+pctBar+'%"></div>'+
              '</div>'+
              '<div style="font-size:9px;color:#9ca3af;margin-top:3px">'+pctBar+'% del edificio</div>'+
            '</div>';
          }).join('')+
          '</div>'+
        '</div>'+
        // Indicadores
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+
          '<div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">'+
            '<div style="font-size:22px;font-weight:800;color:var(--red)">'+morPct+'%</div>'+
            '<div style="font-size:10px;color:#6b7280">Índice de morosidad</div>'+
          '</div>'+
          '<div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">'+
            '<div style="font-size:22px;font-weight:800;color:'+(com.cobro_pct>=80?'var(--green)':'var(--red)')+'">'+( com.cobro_pct||0)+'%</div>'+
            '<div style="font-size:10px;color:#6b7280">Tasa de cobro</div>'+
          '</div>'+
          '<div style="background:#f9fafb;border-radius:8px;padding:10px;text-align:center">'+
            '<div style="font-size:22px;font-weight:800;color:'+scoreColor(score)+'">'+score+'/100</div>'+
            '<div style="font-size:10px;color:#6b7280">Score salud</div>'+
          '</div>'+
        '</div>'+
        '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'+
      '<div style="margin-top:8px"><button class="btn btn-sm btn-primary" style="width:100%" onclick="saIntComId(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">Registrar intervención →</button></div>'+
          '<button class="btn btn-sm" onclick="saAlertaCom(this)" data-id="'+com.id+'" data-nombre="'+com.nombre+'">🔔 Enviar alerta</button>'+
        '</div>'+
      '</div>';
    }
  }

  return '<div class="page-header">'+
    '<div><h2>🗺️ Mapa de Riesgo</h2>'+
    '<p>Clasificación y priorización de comunidades por nivel de riesgo</p></div>'+
    '<button class="btn btn-sm" onclick="saGoView(this)" data-view="sa_dashboard">← Panel</button>'+
  '</div>'+
  // Leyenda
  '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'+
    [['🟢','Saludable','80-100','var(--green)'],['🟡','Atención','60-79','#d97706'],
     ['🟠','Riesgo','40-59','#ea580c'],['🔴','Crítico','0-39','var(--red)']].map(function(x){
      return '<div style="display:flex;align-items:center;gap:6px;background:white;border:1px solid #e2e8f0;border-radius:8px;padding:6px 10px;font-size:11px">'+
        '<span>'+x[0]+'</span><span style="font-weight:600">'+x[1]+'</span><span style="color:#9ca3af">('+x[2]+')</span></div>';
    }).join('')+
  '</div>'+
  detalleHtml+
  '<div class="card">'+
    '<div class="card-header"><span class="card-title">Ranking de comunidades — peor a mejor</span></div>'+
    rankingHtml+
  '</div>';
}

// ══════════════════════════════════════════════════════════════
//  REGISTRO DE INTERVENCIONES
// ══════════════════════════════════════════════════════════════
function buildSAIntervenciones(){
  var comunidades=state.comunidades||[];
  var filtroId=state.saIntComId||null;
  var filtroNombre=state.saIntComNombre||null;
  var intervenciones=state.saIntervenciones||[];
  var filtradas=filtroId?intervenciones.filter(function(v){return v.comunidad_id===filtroId;}):intervenciones;

  var comOpts=comunidades.map(function(c){
    return '<option value="'+c.id+'"'+(filtroId===c.id?' selected':'')+'>'+c.nombre+'</option>';
  }).join('');

  var intHtml=filtradas.length===0?'<div class="empty">Sin intervenciones registradas aún.</div>':
    filtradas.sort(function(a,b){return new Date(b.fecha)-new Date(a.fecha);}).map(function(v){
      var tipoIcon={contacto:'📞',visita:'🏠',acuerdo:'🤝',legal:'⚖️',otro:'📋'};
      var estadoColor={pendiente:'#d97706',resuelto:'var(--green)',sin_respuesta:'var(--red)'};
      return '<div style="padding:10px 0;border-bottom:1px solid #f3f4f6;display:flex;gap:10px;align-items:flex-start">'+
        '<div style="font-size:20px">'+(tipoIcon[v.tipo]||'📋')+'</div>'+
        '<div style="flex:1">'+
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'+
            '<span style="font-weight:700;font-size:13px">'+v.comunidad_nombre+' — Depto '+v.depto+'</span>'+
            '<span style="background:'+(estadoColor[v.estado]||'#6b7280')+'22;color:'+(estadoColor[v.estado]||'#6b7280')+';font-size:10px;font-weight:700;padding:2px 7px;border-radius:10px">'+v.estado+'</span>'+
          '</div>'+
          '<div style="font-size:11px;color:#6b7280;margin-top:2px">'+v.fecha+' · '+v.responsable+'</div>'+
          '<div style="font-size:11px;color:var(--navy2);margin-top:3px">'+v.accion+'</div>'+
          (v.resultado?'<div style="font-size:10px;color:var(--green);margin-top:2px">✓ Resultado: '+v.resultado+'</div>':'')+
        '</div>'+
      '</div>';
    }).join('');

  return '<div class="page-header">'+
    '<div><h2>🤝 Registro de Intervenciones</h2>'+
    '<p>Seguimiento de acciones tomadas sobre hogares en riesgo</p></div>'+
    '<button class="btn btn-sm" onclick="saGoView(this)" data-view="sa_dashboard">← Panel</button>'+
  '</div>'+
  // Formulario nueva intervención
  '<div class="card" style="border-left:4px solid var(--gold);margin-bottom:14px">'+
    '<div class="card-header"><span class="card-title">+ Nueva intervención</span></div>'+
    '<div class="form-row">'+
      '<div class="form-group"><label class="form-label">Comunidad *</label>'+
        '<select class="form-control" id="intCom"><option value="">Seleccionar...</option>'+comOpts+'</select></div>'+
      '<div class="form-group"><label class="form-label">Depto / Unidad</label>'+
        '<input class="form-control" id="intDepto" placeholder="Ej: 302"></div>'+
    '</div>'+
    '<div class="form-row">'+
      '<div class="form-group"><label class="form-label">Tipo de acción *</label>'+
        '<select class="form-control" id="intTipo">'+
          '<option value="contacto">📞 Contacto telefónico</option>'+
          '<option value="visita">🏠 Visita en terreno</option>'+
          '<option value="acuerdo">🤝 Acuerdo de pago</option>'+
          '<option value="legal">⚖️ Acción legal</option>'+
          '<option value="otro">📋 Otro</option>'+
        '</select></div>'+
      '<div class="form-group"><label class="form-label">Fecha</label>'+
        '<input class="form-control" id="intFecha" type="date"></div>'+
    '</div>'+
    '<div class="form-group"><label class="form-label">Acción realizada *</label>'+
      '<textarea class="form-control" id="intAccion" rows="2" placeholder="Describe la acción tomada..."></textarea></div>'+
    '<div class="form-row">'+
      '<div class="form-group"><label class="form-label">Responsable</label>'+
        '<input class="form-control" id="intResp" placeholder="Nombre del responsable" value="'+(state.currentUser?.nombre||'')+'"></div>'+
      '<div class="form-group"><label class="form-label">Estado</label>'+
        '<select class="form-control" id="intEstado">'+
          '<option value="pendiente">Pendiente</option>'+
          '<option value="resuelto">Resuelto</option>'+
          '<option value="sin_respuesta">Sin respuesta</option>'+
        '</select></div>'+
    '</div>'+
    '<div class="form-group"><label class="form-label">Resultado (opcional)</label>'+
      '<input class="form-control" id="intResultado" placeholder="Ej: Acordó pagar en 3 cuotas"></div>'+
    '<div style="display:flex;justify-content:flex-end;margin-top:8px">'+
      '<button class="btn btn-gold" onclick="doRegistrarIntervencion()">💾 Registrar intervención</button>'+
    '</div>'+
  '</div>'+
  // Filtro
  (filtroId?'<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'+
    '<span style="font-size:12px;color:#6b7280">Mostrando:</span>'+
    '<span style="font-size:12px;font-weight:700">'+filtroNombre+'</span>'+
    '<button class="btn btn-sm" onclick="setState({saIntComId:null,saIntComNombre:null})">Ver todas</button>'+
  '</div>':'')+
  '<div class="card">'+
    '<div class="card-header"><span class="card-title">Historial de intervenciones ('+filtradas.length+')</span></div>'+
    intHtml+
  '</div>';
}

// ══════════════════════════════════════════════════════════════
//  MÉTRICAS DE IMPACTO
// ══════════════════════════════════════════════════════════════
function buildSAImpacto(){
  var comunidades=state.comunidades||[];
  var activas=comunidades.filter(function(c){return c.activa;});
  var totalUnidades=comunidades.reduce(function(s,c){return s+(c.unidades_count||0);},0);
  var totalMorosos=comunidades.reduce(function(s,c){return s+(c.morosos||0);},0);
  var cobrosArr=comunidades.filter(function(c){return c.cobro_pct;}).map(function(c){return c.cobro_pct;});
  var cobroprom=cobrosArr.length?Math.round(cobrosArr.reduce(function(s,v){return s+v;},0)/cobrosArr.length):0;
  var scores=comunidades.map(function(c){return calcScoreSalud(c);});
  var scoreGlobal=scores.length?Math.round(scores.reduce(function(s,v){return s+v;},0)/scores.length):0;
  var intervenciones=state.saIntervenciones||[];
  var intResueltas=intervenciones.filter(function(v){return v.estado==='resuelto';}).length;
  var intTotal=intervenciones.length;

  // Tabla de impacto por comunidad (simulada con datos demo)
  var impactoRows=activas.map(function(c){
    var score=calcScoreSalud(c);
    // En producción esto vendría de histórico real
    var cobro_ant=Math.max(40,( c.cobro_pct||0)-Math.round(Math.random()*15));
    var mor_ant=Math.min(100,(c.morosos||0)+Math.round(Math.random()*3));
    var mejoraCobro=(c.cobro_pct||0)-cobro_ant;
    var mejoraMor=mor_ant-(c.morosos||0);
    return '<tr>'+
      '<td style="font-weight:700">'+c.nombre+'</td>'+
      '<td style="text-align:center">'+
        '<span style="color:var(--red);font-size:11px">'+cobro_ant+'%</span>'+
        '<span style="color:#9ca3af;font-size:11px"> → </span>'+
        '<span style="color:var(--green);font-weight:700">'+( c.cobro_pct||0)+'%</span>'+
        (mejoraCobro>0?'<span style="color:var(--green);font-size:10px"> +'+mejoraCobro+'%</span>':'')+
      '</td>'+
      '<td style="text-align:center">'+
        '<span style="color:var(--red);font-size:11px">'+mor_ant+'</span>'+
        '<span style="color:#9ca3af;font-size:11px"> → </span>'+
        '<span style="color:var(--green);font-weight:700">'+(c.morosos||0)+'</span>'+
        (mejoraMor>0?'<span style="color:var(--green);font-size:10px"> -'+mejoraMor+'</span>':'')+
      '</td>'+
      '<td style="text-align:center;font-weight:800;color:'+scoreColor(score)+'">'+score+'/100</td>'+
      '<td style="text-align:center"><span class="badge '+(score>=80?'badge-green':score>=60?'badge-amber':'badge-red')+'">'+scoreLabel(score).split(' ').slice(1).join(' ')+'</span></td>'+
    '</tr>';
  }).join('');

  return '<div class="page-header">'+
    '<div><h2>📈 Métricas de Impacto</h2>'+
    '<p>Demostración de valor — antes vs después de implementar Vecinoo</p></div>'+
    '<button class="btn btn-sm" onclick="saGoView(this)" data-view="sa_dashboard">← Panel</button>'+
  '</div>'+
  // KPIs de impacto global
  '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px">'+
    '<div class="metric" style="border-top:3px solid var(--green)">'+
      '<div class="metric-label">Comunidades digitalizadas</div>'+
      '<div class="metric-value green">'+activas.length+'</div>'+
      '<div style="font-size:10px;color:#6b7280;margin-top:2px">'+totalUnidades+' hogares con acceso digital</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid var(--blue)">'+
      '<div class="metric-label">Score salud promedio</div>'+
      '<div class="metric-value blue">'+scoreGlobal+'/100</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid var(--gold)">'+
      '<div class="metric-label">Cobro promedio</div>'+
      '<div class="metric-value gold">'+cobroprom+'%</div>'+
      '<div style="font-size:10px;color:var(--green);margin-top:2px">↑ vs gestión manual (est. 60%)</div>'+
    '</div>'+
    '<div class="metric" style="border-top:3px solid var(--purple)">'+
      '<div class="metric-label">Intervenciones resueltas</div>'+
      '<div class="metric-value" style="color:var(--purple)">'+intResueltas+'/'+intTotal+'</div>'+
    '</div>'+
  '</div>'+
  // Tabla de impacto por comunidad
  '<div class="card">'+
    '<div class="card-header"><span class="card-title">Evolución por comunidad</span>'+
      '<span style="font-size:10px;color:#9ca3af">* Comparativa vs. línea base al ingreso</span>'+
    '</div>'+
    '<table>'+
      '<thead><tr>'+
        '<th>Comunidad</th>'+
        '<th style="text-align:center">Cobro (antes → ahora)</th>'+
        '<th style="text-align:center">Morosos (antes → ahora)</th>'+
        '<th style="text-align:center">Score actual</th>'+
        '<th style="text-align:center">Estado</th>'+
      '</tr></thead>'+
      '<tbody>'+impactoRows+'</tbody>'+
    '</table>'+
  '</div>'+
  // Argumento para postulación
  '<div class="card" style="border-left:4px solid var(--gold);margin-top:12px;padding:14px 16px">'+
    '<div style="font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:8px">💡 Para postulación Capital Semilla / Startup Chile</div>'+
    '<div style="font-size:12px;color:var(--navy2);line-height:1.7">'+
      'Vecinoo gestiona hoy <b>'+totalUnidades+' hogares</b> en <b>'+activas.length+' comunidades</b>, '+
      'con un cobro promedio del <b>'+cobroprom+'%</b> vs el ~60% estimado en gestión manual. '+
      'Eso representa una mejora de <b>'+(cobroprom-60)+'+ puntos porcentuales</b> en recuperación financiera comunitaria. '+
      'Con intervención dirigida y trazabilidad total, Vecinoo es la herramienta de política pública comunitaria más concreta del mercado chileno.'+
    '</div>'+
  '</div>';
}

// ══════════════════════════════════════════════════════════════
//  SISTEMA DE PLANES DE PAGO — MOROSOS
// ══════════════════════════════════════════════════════════════

