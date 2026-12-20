// Vecinoo — Liquidaciones, gastos, multas, trabajadores, banco, informes y exportaciones. (Archivo 6 de 12; index.html los carga en orden.)
// Modal liquidación individual por residente
function buildLiqIndividual(mes){
  const{unidades,residentes,pagos,gastos,multas,estacionamientos,bodegas}=state.comunidadData;
  const com=state.selectedComunidad;
  const gastosM=gastos.filter(g=>g.month===mes);
  const totalSqm=unidades.reduce((s,u)=>s+(u.sqm||0),0);

  return`<div class="modal-overlay" id="modalOverlay"><div class="modal modal-lg" style="max-width:860px">
    <div class="modal-header">
      <span class="modal-title">👤 Liquidación por residente — ${mes}</span>
      <button class="close-btn" onclick="setState({modal:null})">×</button>
    </div>
    <p style="font-size:12px;color:#6b7280;margin-bottom:14px">Selecciona un residente para ver su liquidación individual e imprimirla.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">
      ${residentes.map(r=>{
        const u=unidades.find(x=>x.id===r.unidad_id);
        const pagado=pagos.some(p=>p.unidad_id===r.unidad_id&&p.month===mes);
        const gc=u?.monthly_fee||0;
        const pf=multas.filter(f=>f.unidad_id===r.unidad_id&&f.status==='pendiente'&&f.month===mes).reduce((s,f)=>s+f.amount,0);
        return`<div style="border:1px solid ${pagado?'#a7f3d0':'#fca5a5'};border-radius:8px;padding:10px;background:${pagado?'#f0fdf4':'#fef2f2'}">
          <div style="font-weight:700;font-size:12px">${sanitize(r.nombre)}</div>
          <div style="font-size:11px;color:#6b7280">${deptoLabel(u)}</div>
          <div style="font-size:13px;font-weight:800;color:${pagado?'var(--green)':'var(--red)'};margin-top:4px">${pagado?'✓ Pagado':gc?fmt(gc+pf):'Sin GC'}</div>
          <button class="btn btn-sm ${pagado?'btn-success':'btn-primary'}" style="margin-top:6px;width:100%" onclick="verLiqResidente('${r.id}','${mes}')">
            🖨 Ver liquidación
          </button>
        </div>`;
      }).join('')}
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn" onclick="setState({modal:null})">Cerrar</button></div>
  </div></div>`;
}
function buildExpenses(viewOnly=false){
  const{selectedCat}=state;
  const cat=selectedCat?EXPENSE_CATS.find(c=>c.id===selectedCat):null;
  // Filtro por mes
  const mesesDisp=[...new Set(state.comunidadData.gastos.map(g=>g.month))].sort().reverse();
  const selMesG=state.gastosMes||'todos';
  const gastosFilt=selMesG==='todos'?state.comunidadData.gastos:state.comunidadData.gastos.filter(g=>g.month===selMesG);
  const byCat=EXPENSE_CATS.map(c=>({...c,total:gastosFilt.filter(e=>e.cat_id===c.id).reduce((s,e)=>s+e.amount,0)})).filter(x=>x.total>0);
  const maxVal=Math.max(...byCat.map(x=>x.total),1);
  const totalFiltrado=gastosFilt.reduce((s,g)=>s+g.amount,0);
  return`
  <div class="page-header"><div><h2>${viewOnly?'Gastos Comunes':'Gastos del Edificio'}</h2></div></div>
  ${!viewOnly?`<div class="card">
    <div class="card-title" style="margin-bottom:10px">Selecciona categoría</div>
    <div class="cat-grid">${EXPENSE_CATS.map(c=>`<button class="cat-btn${selectedCat===c.id?' selected':''}" onclick="setState({selectedCat:'${c.id}'})">
      <span class="cat-icon">${c.icon}</span><span>${c.label}</span>${c.prorate?'<span style="font-size:9px;opacity:.7">prorrateo</span>':''}
    </button>`).join('')}</div>
    ${cat?`<div style="background:#f9fafb;border-radius:8px;padding:12px;border:1px solid #e5e5e5">
      <div style="font-size:13px;font-weight:700;margin-bottom:10px">${cat.icon} ${cat.label} ${cat.prorate?'<span class="badge badge-gold">Prorrateo m²</span>':''}</div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Monto ($) *</label><input class="form-control" id="eAmount" type="number" oninput="updateProrate()"></div>
        <div class="form-group"><label class="form-label">Fecha *</label><input class="form-control" id="eDate" type="date" value="${today()}"></div>
      </div>
      <div class="form-group"><label class="form-label">Descripción / N° Factura</label><input class="form-control" id="eDesc"></div>
      ${cat.prorate?`<div id="proratePreview" style="display:none;margin-top:10px"><div style="font-size:11px;font-weight:700;color:var(--navy);margin-bottom:5px">📊 Prorrateo por m²:</div><table><thead><tr><th>Depto</th><th>m²</th><th>%</th><th>A cobrar</th></tr></thead><tbody id="prorateBody"></tbody></table></div>`:''}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-primary" id="btnSaveExpense">Registrar gasto</button>
        <button class="btn" onclick="setState({selectedCat:null})">Cancelar</button>
      </div>
    </div>`:''}
  </div>`:''}

  <!-- Filtro por mes -->
  <div class="card" style="padding:10px 14px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="font-size:12px;font-weight:600;color:#6b7280">Filtrar por mes:</span>
        <select class="form-control" style="width:auto;font-size:12px" onchange="setState({gastosMes:this.value})">
          <option value="todos" ${selMesG==='todos'?'selected':''}>Todos los meses</option>
          ${mesesDisp.map(m=>`<option value="${m}" ${m===selMesG?'selected':''}>${m}</option>`).join('')}
        </select>
      </div>
      <div style="font-size:12px;color:#6b7280">
        ${gastosFilt.length} gasto${gastosFilt.length!==1?'s':''} ·
        <span style="font-weight:700;color:var(--red)">${fmt(totalFiltrado)}</span>
      </div>
    </div>
  </div>

  ${byCat.length>0?`<div class="card"><div class="card-header"><span class="card-title">Por categoría${selMesG!=='todos'?' — '+selMesG:''}</span></div>
    ${byCat.sort((a,b)=>b.total-a.total).map(c=>`<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span>${c.icon} ${c.label}</span><span style="font-weight:700">${fmt(c.total)}</span></div><div class="progress-bar"><div class="progress-fill" style="width:${Math.round(c.total/maxVal*100)}%;background:var(--navy)"></div></div></div>`).join('')}
    <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid #e5e5e5;font-weight:700;font-size:12px;margin-top:4px"><span>Total</span><span class="red">${fmt(totalFiltrado)}</span></div>
  </div>`:''}

  <div class="card"><table><thead><tr><th>Categoría</th><th>Descripción</th><th>Mes</th><th>Fecha</th><th>Monto</th><th>Tipo</th>${!viewOnly?'<th></th>':''}</tr></thead>
  <tbody>${gastosFilt.length===0?`<tr><td colspan="${viewOnly?6:7}" class="empty">Sin gastos${selMesG!=='todos'?' para '+selMesG:''}</td></tr>`:gastosFilt.map(e=>`<tr>
    <td>${e.icon} <b>${e.label}</b></td><td style="color:#6b7280;font-size:11px">${e.description||'—'}</td><td>${e.month}</td>
    <td>${fmtD(e.date)}</td><td style="font-weight:700;color:var(--red)">${fmt(e.amount)}</td>
    <td>${e.prorate?'<span class="badge badge-gold">Prorrateo</span>':'<span class="badge badge-gray">Fijo</span>'}</td>
    ${!viewOnly?`<td><button class="btn btn-sm btn-danger" onclick="deleteGasto('${e.id}','${e.label}','${e.month}')">🗑</button></td>`:''}
  </tr>`).join('')}</tbody></table></div>`;
}

function buildFines(){
  const soloVer=isConserje();
  const{multas,residentes,unidades}=state.comunidadData;
  const curM=thisMonth();
  return`
  <div class="page-header"><div><h2>Multas</h2><p>${multas.filter(f=>f.status==='pendiente').length} pendientes</p></div><button class="btn btn-danger" id="btnAddFine">+ Nueva multa</button></div>
  <div id="fineForm" style="display:none" class="card">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Residente *</label>
        <select class="form-control" id="fResident">
          <option value="">Seleccionar...</option>
          ${residentes.map(r=>{const u=unidades.find(x=>x.id===r.unidad_id);return`<option value="${r.id}|${r.unidad_id}">${deptoLabel(u)} · ${sanitize(r.nombre)}</option>`}).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Monto ($) *</label><input class="form-control" id="fAmount" type="number"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Fecha *</label><input class="form-control" id="fDate" type="date" value="${today()}"></div>
      <div class="form-group"><label class="form-label">Mes</label><input class="form-control" id="fMonth" type="month" value="${curM}"></div>
    </div>
    <div class="form-group"><label class="form-label">Motivo *</label><input class="form-control" id="fReason"></div>
    <div style="display:flex;gap:8px"><button class="btn btn-danger" id="btnSaveFine">Aplicar</button><button class="btn" id="btnCancelFine">Cancelar</button></div>
  </div>
  <div class="card"><table><thead><tr><th>Depto</th><th>Residente</th><th>Motivo</th><th>Mes</th><th>Monto</th><th>Estado</th></tr></thead>
  <tbody>${multas.length===0?`<tr><td colspan="6" class="empty">Sin multas</td></tr>`:multas.map(f=>{
    const r=residentes.find(x=>x.id===f.usuario_id);
    const u=unidades.find(x=>x.id===f.unidad_id);
    return`<tr><td><b>${deptoLabel(u)}</b></td><td>${sanitize(r?.nombre||'—')}</td><td>${f.reason}</td><td>${f.month}</td><td style="font-weight:700;color:var(--red)">${fmt(f.amount)}</td><td><span class="badge ${f.status==='pagada'?'badge-green':'badge-red'}">${f.status==='pagada'?'✓ Pagada':'⚠ Pendiente'}</span></td></tr>`;
  }).join('')}</tbody></table></div>`;
}

function buildWorkers(){
  const{trabajadores}=state.comunidadData;
  const{workerTab}=state;
  const active=trabajadores.filter(w=>w.activo);
  const contrato=active.filter(w=>w.tipo==='contrato');
  const honor=active.filter(w=>w.tipo==='honorarios');
  const desv=trabajadores.filter(w=>!w.activo);
  return`
  <div class="page-header"><div><h2>Trabajadores</h2><p>${active.length} activos</p></div><button class="btn btn-primary" id="btnAddWorker">+ Agregar</button></div>
  <div class="tab-bar">
    <button class="tab-btn${workerTab==='contrato'?' active':''}" onclick="setState({workerTab:'contrato'})">📋 Contrato (${contrato.length})</button>
    <button class="tab-btn${workerTab==='honorarios'?' active':''}" onclick="setState({workerTab:'honorarios'})">📄 Honorarios (${honor.length})</button>
    <button class="tab-btn${workerTab==='desvinculados'?' active':''}" onclick="setState({workerTab:'desvinculados'})">🚪 Desvinculados (${desv.length})</button>
  </div>
  <div id="workerForm" style="display:none" class="card">
    <div class="tab-bar"><button class="tab-btn active" id="wTypeContrato" onclick="switchWorkerType('contrato')">📋 Contrato</button><button class="tab-btn" id="wTypeHonorarios" onclick="switchWorkerType('honorarios')">📄 Honorarios</button></div>
    <input type="hidden" id="wType" value="contrato">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Nombre *</label><input class="form-control" id="wName"></div>
      <div class="form-group"><label class="form-label">RUT *</label><input class="form-control" id="wRut"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Cargo *</label><input class="form-control" id="wRole" placeholder="Conserje"></div>
      <div class="form-group"><label class="form-label">Fecha inicio</label><input class="form-control" id="wStart" type="date" value="${today()}"></div>
    </div>
    <div class="form-group"><label class="form-label">Sueldo / Honorario ($) *</label><input class="form-control" id="wSalary" type="number"></div>
    <div id="contratoFields">
      <div class="form-row">
        <div class="form-group"><label class="form-label">AFP</label><select class="form-control" id="wAfp">${AFP_LIST.map(a=>`<option>${a}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Salud</label><select class="form-control" id="wHealth" onchange="toggleIsapre()"><option>Fonasa</option><option>Isapre</option></select></div>
      </div>
      <div id="isapreFields" style="display:none" class="form-row">
        <div class="form-group"><label class="form-label">Isapre</label><select class="form-control" id="wIsapre">${ISAPRE_LIST.map(i=>`<option>${i}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Monto plan ($)</label><input class="form-control" id="wIsapreAmt" type="number"></div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn btn-primary" id="btnSaveWorker">Guardar</button><button class="btn" id="btnCancelWorker">Cancelar</button></div>
  </div>
  ${workerTab==='contrato'?buildContratoList(contrato):workerTab==='honorarios'?buildHonorariosList(honor):buildDesvinculadosList(desv)}`;
}

function buildContratoList(workers){
  if(!workers.length)return'<div class="card"><div class="empty">Sin trabajadores con contrato</div></div>';
  return workers.map(w=>{
    const liq=calcLiquidacion(w);
    return`<div class="card">
      <div class="card-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar" style="background:#ede9fe;color:#5b21b6">${sanitize(w.nombre.charAt(0))}</div>
          <div><div style="font-weight:700">${sanitize(w.nombre)}</div><div style="font-size:11px;color:#6b7280">${sanitize(w.rol)} · ${sanitize(w.rut)}</div></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
          <button class="btn btn-sm btn-primary" onclick="viewLiquidacion('${w.id}')">Liquidación</button>
          <button class="btn btn-sm btn-danger" onclick="openFiniquito('${w.id}')">Finiquito</button>
          <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border-color:#fca5a5" onclick="deleteWorker('${w.id}','${sanitize(w.nombre)}')">🗑</button>
        </div>
      </div>
      <div class="grid-2">
        <table class="liq-table">
          <tr><td>Sueldo bruto</td><td style="text-align:right;font-weight:700">${fmt(liq.bruto)}</td></tr>
          <tr><td>AFP ${w.afp_type}</td><td style="text-align:right;color:var(--red)">-${fmt(liq.afp)}</td></tr>
          <tr><td>Salud</td><td style="text-align:right;color:var(--red)">-${fmt(liq.salud)}</td></tr>
          <tr><td>Seg. cesantía</td><td style="text-align:right;color:var(--red)">-${fmt(liq.segCes)}</td></tr>
          <tr><td>Imp. 2° cat.</td><td style="text-align:right;color:var(--red)">-${fmt(liq.imp)}</td></tr>
          <tr class="total"><td>Líquido</td><td style="text-align:right;color:var(--green)">${fmt(liq.liquido)}</td></tr>
        </table>
        <table class="liq-table">
          <tr><td>SIS empleador</td><td style="text-align:right">${fmt(liq.sis)}</td></tr>
          <tr><td>Gratificación 25%</td><td style="text-align:right">${fmt(liq.gratif)}</td></tr>
          <tr><td>Costo total</td><td style="text-align:right;font-weight:700">${fmt(liq.bruto+liq.sis)}</td></tr>
        </table>
      </div>
    </div>`;
  }).join('');
}

function buildHonorariosList(workers){
  if(!workers.length)return'<div class="card"><div class="empty">Sin trabajadores a honorarios</div></div>';
  return workers.map(w=>{
    const bruto=w.gross_salary||0;const ret=Math.round(bruto*0.1525);
    return`<div class="card">
      <div class="card-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar" style="background:#fef3c7;color:#92400e">${sanitize(w.nombre.charAt(0))}</div>
          <div><div style="font-weight:700">${sanitize(w.nombre)}</div><div style="font-size:11px;color:#6b7280">${sanitize(w.rol)} · ${sanitize(w.rut)}</div></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
          <button class="btn btn-sm btn-warning" onclick="viewBoleta('${w.id}')">Boleta</button>
          <button class="btn btn-sm btn-danger" onclick="desvincularWorker('${w.id}')">Desvincular</button>
          <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border-color:#fca5a5" onclick="deleteWorker('${w.id}','${sanitize(w.nombre)}')">🗑</button>
        </div>
      </div>
      <table class="liq-table" style="max-width:300px">
        <tr><td>Honorario bruto</td><td style="text-align:right;font-weight:700">${fmt(bruto)}</td></tr>
        <tr><td>Retención 15.25%</td><td style="text-align:right;color:var(--red)">-${fmt(ret)}</td></tr>
        <tr class="total"><td>Líquido</td><td style="text-align:right;color:var(--green)">${fmt(bruto-ret)}</td></tr>
      </table>
    </div>`;
  }).join('');
}

function buildDesvinculadosList(workers){
  if(!workers.length)return'<div class="card"><div class="empty">Sin desvinculados</div></div>';
  return`<div class="card"><table><thead><tr><th>Nombre</th><th>Cargo</th><th>Tipo</th><th>Término</th><th></th></tr></thead>
  <tbody>${workers.map(w=>`<tr>
    <td>${sanitize(w.nombre)}</td><td>${w.rol}</td><td>${w.tipo}</td><td>${fmtD(w.end_date)}</td>
    <td><button class="btn btn-sm btn-danger" onclick="deleteWorker('${w.id}','${sanitize(w.nombre)}')">🗑</button></td>
  </tr>`).join('')}</tbody></table></div>`;
}

function buildBank(){
  const{pagos,gastos,unidades}=state.comunidadData;
  const totalIn=pagos.reduce((s,p)=>s+p.amount,0);
  const totalOut=gastos.reduce((s,g)=>s+g.amount,0);
  const saldoActual=totalIn-totalOut;

  // Historial mensual acumulado (saldo real que va de mes a mes)
  const meses=[...new Set([...pagos.map(p=>p.month),...gastos.map(g=>g.month)])].sort();
  let saldoAcumulado=0;
  const historial=meses.map(m=>{
    const ingr=pagos.filter(p=>p.month===m).reduce((s,p)=>s+p.amount,0);
    const egr=gastos.filter(g=>g.month===m).reduce((s,g)=>s+g.amount,0);
    saldoAcumulado+=ingr-egr;
    return{mes:m,ingr,egr,balance:ingr-egr,saldoAcum:saldoAcumulado};
  });

  // Movimientos detallados (para la tabla)
  const allMovs=[
    ...pagos.map(p=>({...p,_t:'crédito',_desc:`GC ${deptoLabelById(p.unidad_id)}`})),
    ...gastos.map(g=>({...g,_t:'débito',_desc:`${g.icon} ${g.label}`}))
  ].sort((a,b)=>new Date(b.date||b.created_at)-new Date(a.date||a.created_at));

  return`
  <div class="page-header">
    <div><h2>Cuenta Corriente</h2><p>Saldo acumulado de toda la historia</p></div>
    <span class="badge badge-gold">Fintoc próximamente</span>
  </div>

  <div class="metrics" style="grid-template-columns:repeat(3,1fr)">
    <div class="metric"><div class="metric-label">Total ingresos GC</div><div class="metric-value green">${fmt(totalIn)}</div></div>
    <div class="metric"><div class="metric-label">Total egresos</div><div class="metric-value red">${fmt(totalOut)}</div></div>
    <div class="metric" style="border-left:4px solid ${saldoActual>=0?'var(--green)':'var(--red)'}">
      <div class="metric-label">Saldo en caja</div>
      <div class="metric-value ${saldoActual>=0?'green':'red'}">${fmt(saldoActual)}</div>
      <div style="font-size:10px;color:#6b7280;margin-top:3px">${saldoActual>=0?'✓ Superávit acumulado':'⚠ Déficit acumulado'}</div>
    </div>
  </div>

  ${historial.length>0?`
  <div class="card">
    <div class="card-header"><span class="card-title">📈 Historial mensual con saldo acumulado</span></div>
    <div style="overflow-x:auto">
      <table>
        <thead><tr><th>Mes</th><th style="text-align:right">Ingresos</th><th style="text-align:right">Egresos</th><th style="text-align:right">Balance del mes</th><th style="text-align:right">Saldo acumulado</th></tr></thead>
        <tbody>
          ${[...historial].reverse().map(h=>`<tr>
            <td style="font-weight:600">${h.mes}</td>
            <td style="text-align:right;color:var(--green);font-weight:600">${fmt(h.ingr)}</td>
            <td style="text-align:right;color:var(--red)">${fmt(h.egr)}</td>
            <td style="text-align:right;font-weight:600;color:${h.balance>=0?'var(--green)':'var(--red)'}">${h.balance>=0?'+':''}${fmt(h.balance)}</td>
            <td style="text-align:right;font-weight:800;color:${h.saldoAcum>=0?'var(--navy)':'var(--red)'}">
              <span style="background:${h.saldoAcum>=0?'#f0fdf4':'#fef2f2'};padding:2px 8px;border-radius:10px">${fmt(h.saldoAcum)}</span>
            </td>
          </tr>`).join('')}
          <tr style="background:#f9fafb;border-top:2px solid #e5e5e5">
            <td style="font-weight:800">TOTAL</td>
            <td style="text-align:right;font-weight:800;color:var(--green)">${fmt(totalIn)}</td>
            <td style="text-align:right;font-weight:800;color:var(--red)">${fmt(totalOut)}</td>
            <td style="text-align:right;font-weight:800;color:${saldoActual>=0?'var(--green)':'var(--red)'}">${fmt(saldoActual)}</td>
            <td style="text-align:right;font-weight:900;font-size:14px;color:${saldoActual>=0?'var(--green)':'var(--red)'}">
              <span style="background:${saldoActual>=0?'#d1fae5':'#fee2e2'};padding:3px 10px;border-radius:10px">${fmt(saldoActual)}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>`:''}

  <div class="card">
    <div class="card-header"><span class="card-title">Movimientos detallados</span></div>
    <div style="overflow-x:auto">
      <table><thead><tr><th>Fecha</th><th>Descripción</th><th>Tipo</th><th style="text-align:right">Monto</th></tr></thead>
      <tbody>${allMovs.length===0?`<tr><td colspan="4" class="empty">Sin movimientos</td></tr>`:allMovs.slice(0,50).map(m=>`<tr>
        <td>${fmtD(m.date)}</td><td>${m._desc}</td>
        <td><span class="badge ${m._t==='crédito'?'badge-green':'badge-red'}">${m._t}</span></td>
        <td style="text-align:right;font-weight:700;color:${m._t==='crédito'?'var(--green)':'var(--red)'}">
          ${m._t==='crédito'?'+':'-'}${fmt(m.amount)}
        </td>
      </tr>`).join('')}</tbody></table>
    </div>
    ${allMovs.length>50?`<div style="text-align:center;padding:10px;font-size:11px;color:#9ca3af">Mostrando los 50 más recientes de ${allMovs.length} movimientos</div>`:''}
  </div>`;
}

function buildReports(){
  const months=[...new Set([...state.comunidadData.pagos.map(p=>p.month),...state.comunidadData.gastos.map(g=>g.month)])].sort().reverse();
  if(!months.length)months.push(thisMonth());
  const sel=state.reportMonth;
  const tab=state.reportTab;
  const{totalIn,totalOut,balance,morose,mp,me,paidUnits,occupied}=getMetrics(sel);

  // Resumen anual (año actual)
  const anoActual=new Date().getFullYear();
  const mesesAno=Array.from({length:12},(_,i)=>`${anoActual}-${String(i+1).padStart(2,'0')}`);
  const anoData=mesesAno.map(m=>{
    const {totalIn:ti,totalOut:to}=getMetrics(m);
    return{mes:m,ingr:ti,egr:to,bal:ti-to};
  });
  const anoIngr=anoData.reduce((s,x)=>s+x.ingr,0);
  const anoEgr=anoData.reduce((s,x)=>s+x.egr,0);

  // Morosos con deuda acumulada
  const morososConDeuda=occupied.filter(u=>!paidUnits.has(u.id)).map(u=>{
    const res=state.comunidadData.residentes.find(r=>r.unidad_id===u.id);
    const deuda=calcDeudaAcumulada(u.id);
    return{...u,res,deuda};
  }).sort((a,b)=>b.deuda.totalDeuda-a.deuda.totalDeuda);

  return`
  <div class="page-header">
    <div><h2>Informes</h2><p>${sel} · ${anoActual}</p></div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <select class="form-control" style="width:auto" id="reportMonth">${months.map(m=>`<option value="${m}" ${m===sel?'selected':''}>${m}</option>`).join('')}</select>
      <button class="btn btn-success" onclick="exportarCSV()">⬇ CSV</button>
      <button class="btn btn-primary" onclick="exportarBackupJSON()">💾 Backup</button>
      <button class="btn" onclick="window.print()">🖨 Imprimir</button>
    </div>
  </div>

  <div class="tab-bar">
    <button class="tab-btn${tab==='general'?' active':''}" onclick="setState({reportTab:'general'})">📊 Balance mensual</button>
    <button class="tab-btn${tab==='anual'?' active':''}" onclick="setState({reportTab:'anual'})">📅 Resumen anual</button>
    <button class="tab-btn${tab==='morosos'?' active':''}" onclick="setState({reportTab:'morosos'})">⚠️ Morosos${morososConDeuda.length>0?` (${morososConDeuda.length})`:''}</button>
    <button class="tab-btn${tab==='fichas'?' active':''}" onclick="setState({reportTab:'fichas'})">👤 Fichas históricas</button>
    <button class="tab-btn${tab==='unidades'?' active':''}" onclick="setState({reportTab:'unidades'})">🏠 Por unidad</button>
    <button class="tab-btn${tab==='prorate'?' active':''}" onclick="setState({reportTab:'prorate'})">📐 Prorrateo</button>
  </div>

  ${tab==='general'?`
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><span class="card-title">Ingresos — ${sel}</span></div>
      <table><thead><tr><th>Depto</th><th>Residente</th><th>Monto</th><th>Método</th></tr></thead>
      <tbody>${mp.length===0?`<tr><td colspan="4" class="empty">Sin ingresos</td></tr>`:mp.map(p=>`<tr><td><b>${state.comunidadData.unidades.find(u=>u.id===p.unidad_id)?.numero||'—'}</b></td><td>${state.comunidadData.residentes.find(r=>r.id===p.usuario_id)?.nombre||'—'}</td><td class="green" style="font-weight:700">${fmt(p.amount)}</td><td>${p.method}</td></tr>`).join('')}</tbody></table>
      <div style="margin-top:8px;font-weight:700">Total: <span class="green">${fmt(totalIn)}</span></div>
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">Gastos — ${sel}</span></div>
      <table><thead><tr><th>Categoría</th><th>Descripción</th><th>Monto</th></tr></thead>
      <tbody>${me.length===0?`<tr><td colspan="3" class="empty">Sin gastos</td></tr>`:me.map(e=>`<tr><td>${e.icon} ${e.label}</td><td>${e.description||'—'}</td><td class="red" style="font-weight:700">${fmt(e.amount)}</td></tr>`).join('')}</tbody></table>
      <div style="margin-top:8px;font-weight:700">Total: <span class="red">${fmt(totalOut)}</span></div>
    </div>
  </div>
  <div class="card">
    <div class="stat-row"><span>Total ingresos</span><span class="green" style="font-weight:700">${fmt(totalIn)}</span></div>
    <div class="stat-row"><span>Total gastos</span><span class="red" style="font-weight:700">${fmt(totalOut)}</span></div>
    <div class="stat-row"><span>Morosos este mes</span><span class="badge badge-red">${morose.length}</span></div>
    <div class="stat-row" style="font-weight:700;font-size:14px"><span>Saldo neto</span><span class="${balance>=0?'green':'red'}">${fmt(balance)}</span></div>
  </div>`:``}

  ${tab==='anual'?`
  <div class="card">
    <div class="card-header"><span class="card-title">📅 Resumen anual ${anoActual}</span></div>
    <div class="metrics" style="grid-template-columns:repeat(3,1fr);margin-bottom:14px">
      <div class="metric"><div class="metric-label">Ingresos totales ${anoActual}</div><div class="metric-value green">${fmt(anoIngr)}</div></div>
      <div class="metric"><div class="metric-label">Egresos totales ${anoActual}</div><div class="metric-value red">${fmt(anoEgr)}</div></div>
      <div class="metric"><div class="metric-label">Saldo anual</div><div class="metric-value ${anoIngr-anoEgr>=0?'green':'red'}">${fmt(anoIngr-anoEgr)}</div></div>
    </div>
    <table>
      <thead><tr><th>Mes</th><th>Ingresos</th><th>Egresos</th><th>Saldo</th><th>Estado</th></tr></thead>
      <tbody>${anoData.map(x=>`<tr>
        <td style="font-weight:600">${x.mes}</td>
        <td class="green" style="font-weight:600">${x.ingr>0?fmt(x.ingr):'—'}</td>
        <td class="red">${x.egr>0?fmt(x.egr):'—'}</td>
        <td style="font-weight:700" class="${x.bal>=0?'green':'red'}">${x.ingr>0||x.egr>0?fmt(x.bal):'—'}</td>
        <td>${x.ingr>0||x.egr>0?`<span class="badge ${x.bal>=0?'badge-green':'badge-red'}">${x.bal>=0?'Superávit':'Déficit'}</span>`:'<span style="color:#9ca3af;font-size:11px">Sin datos</span>'}</td>
      </tr>`).join('')}
      <tr style="font-weight:800;background:#f9fafb;border-top:2px solid #e5e5e5">
        <td>TOTAL ${anoActual}</td>
        <td class="green">${fmt(anoIngr)}</td>
        <td class="red">${fmt(anoEgr)}</td>
        <td class="${anoIngr-anoEgr>=0?'green':'red'}">${fmt(anoIngr-anoEgr)}</td>
        <td><span class="badge ${anoIngr-anoEgr>=0?'badge-green':'badge-red'}">${anoIngr-anoEgr>=0?'Superávit':'Déficit'}</span></td>
      </tr></tbody>
    </table>
    <div style="margin-top:12px;text-align:right">
      <button class="btn btn-success" onclick="exportarCSVAnual()">⬇ Exportar resumen anual CSV</button>
    </div>
  </div>`:``}

  ${tab==='morosos'?`
  <div class="card">
    <div class="card-header">
      <span class="card-title">⚠️ Morosos — Deuda acumulada</span>
      <button class="btn btn-sm btn-danger" onclick="exportarMorososCSV()">⬇ Exportar para cobro</button>
    </div>
    ${morososConDeuda.length===0
      ?'<div class="empty">✅ No hay morosos en este mes</div>'
      :`<table>
        <thead><tr><th>Depto</th><th>Residente</th><th>Meses sin pagar</th><th>Deuda total</th><th>Detalle</th></tr></thead>
        <tbody>${morososConDeuda.map(u=>`<tr>
          <td style="font-weight:700">${deptoLabel(u)}</td>
          <td>${sanitize(u.res?.nombre||'—')}<br><span style="font-size:10px;color:#6b7280">${u.res?.rut||''}</span></td>
          <td><span class="badge badge-red">${u.deuda.mesesSinPagar} mes(es)</span></td>
          <td style="font-weight:800;color:var(--red);font-size:14px">${fmt(u.deuda.totalDeuda)}</td>
          <td>
            <button class="btn btn-sm btn-primary" onclick="setState({modal:{type:'ficha_deuda',unitId:'${u.id}'}})">Ver ficha</button>
          </td>
        </tr>`).join('')}
        <tr style="font-weight:800;background:#fff1f2;border-top:2px solid var(--red)">
          <td colspan="3">DEUDA TOTAL COMUNIDAD</td>
          <td style="color:var(--red);font-size:15px">${fmt(morososConDeuda.reduce((s,u)=>s+u.deuda.totalDeuda,0))}</td>
          <td></td>
        </tr></tbody>
      </table>`}
  </div>`:``}

  ${tab==='fichas'?`
  <div class="card">
    <div class="card-header"><span class="card-title">👤 Fichas históricas por residente</span></div>
    <div style="margin-bottom:12px">
      <select class="form-control" style="max-width:300px" id="fichaResidenteSel" onchange="setState({fichaResidenteId:this.value})">
        <option value="">— Seleccionar residente —</option>
        ${state.comunidadData.residentes.map(r=>{
          const u=state.comunidadData.unidades.find(x=>x.id===r.unidad_id);
          return`<option value="${r.id}" ${state.fichaResidenteId===r.id?'selected':''}>${sanitize(r.nombre)} — ${deptoLabel(u)}</option>`;
        }).join('')}
      </select>
    </div>
    ${state.fichaResidenteId?buildFichaResidente(state.fichaResidenteId):'<div class="empty">Selecciona un residente para ver su historial completo</div>'}
  </div>`:``}

  ${tab==='unidades'?`<div class="card">${state.comunidadData.unidades.map(u=>{
    const r=state.comunidadData.residentes.find(x=>x.unidad_id===u.id);
    if(!r)return'';
    const paid=paidUnits.has(u.id);
    const pago=state.comunidadData.pagos.find(p=>p.unidad_id===u.id&&p.month===sel);
    const pf=getPendingFines(u.id,sel);
    const finesAmt=pf.reduce((s,f)=>s+f.amount,0);
    const prorateRows=me.filter(e=>e.prorate).map(e=>{const rows=calcProrate(e.amount,state.comunidadData.unidades);const row=rows.find(x=>x.unitId===u.id);return row?{label:e.icon+' '+e.label,amount:row.amount}:null;}).filter(Boolean);
    const totalPro=prorateRows.reduce((s,x)=>s+x.amount,0);
    const gc=u.monthly_fee||0;
    const deudaAcum=calcDeudaAcumulada(u.id);
    return`<div style="border:1px solid #e5e5e5;border-radius:8px;padding:12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div><div style="font-weight:700">🏠 ${deptoLabel(u)} · Piso ${u.piso}</div><div style="font-size:11px;color:#6b7280">${sanitize(r.nombre)}</div></div>
        <div style="display:flex;gap:6px;align-items:center">
          ${deudaAcum.mesesSinPagar>1?`<span class="badge badge-red">⚠ ${deudaAcum.mesesSinPagar} meses</span>`:''}
          <span class="badge ${paid?'badge-green':'badge-red'}">${paid?'✓ Pagado':'⚠ Pendiente'}</span>
        </div>
      </div>
      <table style="font-size:12px;margin-bottom:8px">
        <tr><td style="padding:3px 8px;color:#6b7280">GC mensual</td><td style="padding:3px 8px;font-weight:600">${gc?fmt(gc):'Sin definir'}</td></tr>
        ${finesAmt>0?`<tr><td style="padding:3px 8px;color:var(--red)">Multas</td><td style="padding:3px 8px;color:var(--red)">${fmt(finesAmt)}</td></tr>`:''}
        ${deudaAcum.totalDeuda>0?`<tr><td style="padding:3px 8px;color:var(--red);font-weight:700">Deuda acumulada</td><td style="padding:3px 8px;color:var(--red);font-weight:700">${fmt(deudaAcum.totalDeuda)}</td></tr>`:''}
      </table>
      ${paid&&pago?`<button class="btn btn-sm btn-primary no-print" onclick="viewReceipt('${pago.id}')">⬇ Comprobante</button>`:''}
    </div>`;
  }).join('')}</div>`:``}

  ${tab==='prorate'?`<div class="card">
    ${me.filter(e=>e.prorate).length===0?'<div class="empty">Sin gastos con prorrateo</div>':
    me.filter(e=>e.prorate).map(e=>`<div style="margin-bottom:16px">
      <div style="font-weight:700;margin-bottom:6px">${e.icon} ${e.label} · ${fmt(e.amount)}</div>
      <table><thead><tr><th>Depto</th><th>Residente</th><th>m²</th><th>%</th><th>A cobrar</th></tr></thead>
      <tbody>${calcProrate(e.amount,state.comunidadData.unidades).map(p=>{const u=state.comunidadData.unidades.find(x=>x.id===p.unitId);const r=state.comunidadData.residentes.find(x=>x.unidad_id===p.unitId);return`<tr><td>${deptoLabel(u)}</td><td>${sanitize(r?.nombre||'—')}</td><td>${p.sqm}m²</td><td>${(p.pct*100).toFixed(1)}%</td><td style="font-weight:700;color:var(--navy)">${fmt(p.amount)}</td></tr>`;}).join('')}</tbody></table>
    </div>`).join('')}
  </div>`:``}`;
}

// Ficha histórica de residente
function buildFichaResidente(residenteId){
  const r=state.comunidadData.residentes.find(x=>x.id===residenteId);
  if(!r)return'';
  const u=state.comunidadData.unidades.find(x=>x.id===r.unidad_id);
  const misPagos=state.comunidadData.pagos.filter(p=>p.usuario_id===residenteId).sort((a,b)=>b.month.localeCompare(a.month));
  const mesesPagados=new Set(misPagos.map(p=>p.month));
  const deuda=calcDeudaAcumulada(r.unidad_id);
  const multas=state.comunidadData.multas.filter(f=>f.unidad_id===r.unidad_id);
  const totalPagado=misPagos.reduce((s,p)=>s+p.amount,0);

  // Generar grilla de últimos 12 meses
  const grilla=[];
  for(let i=11;i>=0;i--){
    const d=new Date(); d.setMonth(d.getMonth()-i);
    const mes=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const pago=misPagos.find(p=>p.month===mes);
    grilla.push({mes, pago, pagado:mesesPagados.has(mes)});
  }

  return`
  <div style="background:#f8fafc;border-radius:8px;padding:14px;margin-bottom:14px;border-left:4px solid var(--navy)">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">
      <div>
        <div style="font-weight:800;font-size:15px">${sanitize(r.nombre)}</div>
        <div style="font-size:12px;color:#6b7280">${r.rut||''} ${r.email?'· '+r.email:''}</div>
        <div style="font-size:12px;color:#6b7280">${deptoLabel(u)} · Piso ${u?.piso||'—'} · GC: ${u?.monthly_fee?fmt(u.monthly_fee):'Sin definir'}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:#6b7280">Total pagado histórico</div>
        <div style="font-size:18px;font-weight:800;color:var(--green)">${fmt(totalPagado)}</div>
        ${deuda.totalDeuda>0?`<div style="font-size:13px;font-weight:700;color:var(--red)">Deuda: ${fmt(deuda.totalDeuda)}</div>`:''}
      </div>
    </div>
  </div>

  <!-- Grilla últimos 12 meses -->
  <div style="margin-bottom:14px">
    <div style="font-size:11px;font-weight:700;color:#6b7280;margin-bottom:8px;text-transform:uppercase">Últimos 12 meses</div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">
      ${grilla.map(g=>`<div style="background:${g.pagado?'#f0fdf4':'#fff1f2'};border:1px solid ${g.pagado?'#a7f3d0':'#fca5a5'};border-radius:6px;padding:6px;text-align:center">
        <div style="font-size:9px;color:#6b7280">${g.mes.slice(5)}</div>
        <div style="font-size:12px">${g.pagado?'✅':'❌'}</div>
        ${g.pago?`<div style="font-size:9px;font-weight:600;color:#065f46">${fmt(g.pago.amount).replace('$','')}</div>`:''}
      </div>`).join('')}
    </div>
  </div>

  <!-- Tabla de pagos -->
  <div style="font-size:11px;font-weight:700;color:#6b7280;margin-bottom:6px;text-transform:uppercase">Historial de pagos</div>
  ${misPagos.length===0
    ?'<div style="font-size:12px;color:#9ca3af;padding:8px">Sin pagos registrados</div>'
    :`<table style="margin-bottom:14px"><thead><tr><th>Mes</th><th>Monto</th><th>Método</th><th>Fecha</th><th></th></tr></thead>
    <tbody>${misPagos.map(p=>`<tr>
      <td style="font-weight:600">${p.month}</td>
      <td class="green" style="font-weight:700">${fmt(p.amount)}</td>
      <td><span class="badge badge-blue">${p.method}</span></td>
      <td>${fmtD(p.date)}</td>
      <td><button class="btn btn-sm btn-primary" onclick="viewReceipt('${p.id}')">⬇</button></td>
    </tr>`).join('')}</tbody></table>`}

  <!-- Deuda acumulada -->
  ${deuda.mesesDeuda.length>0?`
  <div style="background:#fff1f2;border:1px solid #fca5a5;border-radius:8px;padding:12px;margin-bottom:14px">
    <div style="font-weight:700;color:#991b1b;margin-bottom:8px">⚠️ Meses sin pagar (${deuda.mesesSinPagar})</div>
    <table><thead><tr><th>Mes</th><th>GC</th><th>Multas</th><th>Total</th></tr></thead>
    <tbody>${deuda.mesesDeuda.map(m=>`<tr>
      <td style="font-weight:600">${m.mes}</td>
      <td>${fmt(m.gc)}</td>
      <td class="red">${m.multas>0?fmt(m.multas):'—'}</td>
      <td style="font-weight:700;color:var(--red)">${fmt(m.total)}</td>
    </tr>`).join('')}
    <tr style="font-weight:800;border-top:2px solid #fca5a5">
      <td colspan="3">DEUDA TOTAL</td>
      <td style="color:var(--red)">${fmt(deuda.totalDeuda)}</td>
    </tr></tbody></table>
  </div>`:''}

  <!-- Multas -->
  ${multas.length>0?`
  <div style="font-size:11px;font-weight:700;color:#6b7280;margin-bottom:6px;text-transform:uppercase">Multas</div>
  <table><thead><tr><th>Mes</th><th>Motivo</th><th>Monto</th><th>Estado</th></tr></thead>
  <tbody>${multas.map(f=>`<tr>
    <td>${f.month}</td>
    <td>${f.reason}</td>
    <td style="font-weight:700">${fmt(f.amount)}</td>
    <td><span class="badge ${f.status==='pagada'?'badge-green':'badge-red'}">${f.status}</span></td>
  </tr>`).join('')}</tbody></table>`:''}`;
}

// ── Exportaciones CSV / JSON ──
window.exportarCSV = () => {
  const{pagos,residentes,unidades,gastos}=state.comunidadData;
  const sel=state.reportMonth;
  const mp=pagos.filter(p=>p.month===sel);
  let csv='Tipo;Mes;Depto;Residente;Monto;Método;Fecha\n';
  mp.forEach(p=>{
    const r=residentes.find(x=>x.id===p.usuario_id);
    const u=unidades.find(x=>x.id===p.unidad_id);
    csv+=`Ingreso;${p.month};${u?.numero||''};${csvSafe(r?.nombre||'')};${p.amount};${p.method};${p.date}\n`;
  });
  const me=gastos.filter(g=>g.month===sel);
  me.forEach(g=>{ csv+=`Gasto;${g.month};;${csvSafe(g.label)};${g.amount};;${g.date}\n`; });
  _downloadFile(`reporte_${sel}.csv`, csv, 'text/csv');
  showAlert('✅ CSV descargado');
};

window.exportarCSVAnual = () => {
  const anoActual=new Date().getFullYear();
  let csv='Mes;Ingresos;Egresos;Saldo\n';
  for(let i=1;i<=12;i++){
    const m=`${anoActual}-${String(i).padStart(2,'0')}`;
    const{totalIn,totalOut}=getMetrics(m);
    csv+=`${m};${totalIn};${totalOut};${totalIn-totalOut}\n`;
  }
  _downloadFile(`resumen_anual_${anoActual}.csv`, csv, 'text/csv');
  showAlert('✅ Resumen anual descargado');
};

window.exportarMorososCSV = () => {
  const{unidades,residentes,pagos,multas}=state.comunidadData;
  const com=state.selectedComunidad;
  const occupied=unidades.filter(u=>residentes.some(r=>r.unidad_id===u.id));
  let csv=`Comunidad: ${csvSafe(com?.nombre||'')}\nFecha: ${new Date().toLocaleDateString('es-CL')}\n\n`;
  csv+='Depto;Piso;Residente;RUT;Meses sin pagar;Deuda total GC;Multas pendientes;DEUDA TOTAL\n';
  occupied.forEach(u=>{
    const r=residentes.find(x=>x.unidad_id===u.id);
    const deuda=calcDeudaAcumulada(u.id);
    if(deuda.totalDeuda===0)return;
    const multasPend=multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente').reduce((s,f)=>s+f.amount,0);
    csv+=`${u.numero};${u.piso};${csvSafe(r?.nombre||'')};${csvSafe(r?.rut||'')};${deuda.mesesSinPagar};${deuda.mesesDeuda.reduce((s,m)=>s+m.gc,0)};${multasPend};${deuda.totalDeuda}\n`;
  });
  _downloadFile(`morosos_${today()}.csv`, csv, 'text/csv');
  showAlert('✅ Nómina de morosos descargada');
};

window.exportarBackupJSON = () => {
  const backup={
    exportado: new Date().toISOString(),
    comunidad: state.selectedComunidad,
    datos: state.comunidadData,
  };
  _downloadFile(`backup_vecinoo_${today()}.json`, JSON.stringify(backup, null, 2), 'application/json');
  showAlert('✅ Backup JSON descargado');
};

function _downloadFile(nombre, contenido, tipo){
  const blob=new Blob([contenido],{type:tipo});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=nombre; a.click();
  URL.revokeObjectURL(url);
}

// Modal ficha de deuda para un residente desde morosos
function buildModalFichaDeuda(unitId){
  const u=state.comunidadData.unidades.find(x=>x.id===unitId);
  const r=state.comunidadData.residentes.find(x=>x.unidad_id===unitId);
  if(!u||!r)return'';
  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal modal-lg" style="max-width:680px">
      <div class="modal-header">
        <span class="modal-title">📋 Ficha de deuda — ${deptoLabel(u)} · ${sanitize(r.nombre)}</span>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-danger" onclick="exportarFichaDeudaPDF('${unitId}')">📄 PDF</button>
          <button class="close-btn" onclick="setState({modal:null})">×</button>
        </div>
      </div>
      ${buildFichaResidente(r.id)}
    </div>
  </div>`;
}

window.exportarFichaDeudaPDF = (unitId) => {
  const u=state.comunidadData.unidades.find(x=>x.id===unitId);
  const r=state.comunidadData.residentes.find(x=>x.unidad_id===unitId);
  const com=state.selectedComunidad;
  const deuda=calcDeudaAcumulada(unitId);
  const html=`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://ymeydrtkhqhdwjwgfpfx.supabase.co; img-src 'self' data: blob:; font-src 'self';">
<title>Ficha deuda — ${sanitize(r?.nombre)}</title>
  <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;font-size:12px;padding:24px;color:#111}table{border-collapse:collapse;width:100%}th,td{padding:6px 10px;border-bottom:1px solid #f0f0f0;text-align:left}th{background:#f3f4f6;font-size:10px;text-transform:uppercase;color:#6b7280}@media print{button{display:none!important}}</style>
  </head><body>
  <div style="background:#0F172A;color:#fff;padding:14px 20px;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;margin-bottom:0">
    <div><div style="font-weight:800;font-size:15px">CERTIFICADO DE DEUDA</div><div style="font-size:10px;color:#94A3B8">${sanitize(com?.nombre||'')}</div></div>
    <div style="font-size:12px;font-weight:800">Veci<span style="color:#E6B800">noo</span></div>
  </div>
  <div style="border:1px solid #e5e5e5;border-top:none;padding:16px 20px">
    <table style="margin-bottom:14px;border:1px solid #e5e5e5"><tr><td style="padding:8px;color:#6b7280">Residente</td><td style="font-weight:700">${sanitize(r?.nombre||'—')}</td><td style="color:#6b7280">RUT</td><td>${r?.rut||'—'}</td></tr>
    <tr><td style="padding:8px;color:#6b7280">Departamento</td><td style="font-weight:700">${deptoLabel(u)} · Piso ${u?.piso||'—'}</td><td style="color:#6b7280">Fecha emisión</td><td>${new Date().toLocaleDateString('es-CL')}</td></tr></table>
    <div style="background:#E6B800;color:#0F172A;padding:10px 16px;border-radius:6px;display:flex;justify-content:space-between;margin-bottom:14px">
      <span style="font-weight:700">DEUDA TOTAL</span>
      <span style="font-size:20px;font-weight:900">${fmt(deuda.totalDeuda)}</span>
    </div>
    <table><thead><tr><th>Período</th><th>GC</th><th>Multas</th><th>Total mes</th></tr></thead>
    <tbody>${deuda.mesesDeuda.map(m=>`<tr><td>${m.mes}</td><td>${fmt(m.gc)}</td><td>${m.multas>0?fmt(m.multas):'—'}</td><td style="font-weight:700">${fmt(m.total)}</td></tr>`).join('')}
    <tr style="font-weight:800;border-top:2px solid #111"><td colspan="3">TOTAL</td><td>${fmt(deuda.totalDeuda)}</td></tr></tbody></table>
    <div style="margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:24px">
      <div style="text-align:center"><div style="border-bottom:1px solid #111;height:36px"></div><div style="font-size:9px;color:#6b7280;text-transform:uppercase">Administrador</div></div>
      <div style="text-align:center"><div style="border-bottom:1px solid #111;height:36px"></div><div style="font-size:9px;color:#6b7280;text-transform:uppercase">Presidente del Comité</div></div>
    </div>
  </div>
  <script>window.onload=()=>setTimeout(()=>window.print(),500);<\/script></body></html>`;
  const win=window.open('','_blank','width=820,height=1000');
  if(!win){showAlert('Activa ventanas emergentes','error');return;}
  win.document.open(); win.document.write(html); win.document.close();
};

function buildVotaciones(){
  const{votaciones,votos,residentes}=state.comunidadData;
  const full=isFullAccess();
  const userId=state.currentUser?.id;
  const activas=votaciones.filter(v=>v.estado==='activa');
  const cerradas=votaciones.filter(v=>v.estado==='cerrada');

  function buildCard(v,readonly=false){
    let opciones=v.opciones||[];
    if(typeof opciones==='string'){try{opciones=JSON.parse(opciones);}catch(e){opciones=[];}}
    if(!Array.isArray(opciones))opciones=[];
    const votosDev=votos.filter(x=>x.votacion_id===v.id);
    const miVoto=votos.find(x=>x.votacion_id===v.id&&x.usuario_id===userId);
    const yaVote=!!miVoto;
    const totalVotos=votosDev.length;
    const mostrar=yaVote||readonly;
    return`<div class="votacion-card">
      <div class="votacion-header">
        <div>
          <div style="font-weight:700;font-size:14px">${sanitize(v.titulo)}</div>
          ${v.descripcion?`<div style="font-size:12px;color:#6b7280;margin-top:3px">${sanitize(v.descripcion)}</div>`:''}
          <div style="font-size:10px;color:#9ca3af;margin-top:5px">Cierre: ${fmtD(v.fecha_cierre)} · ${totalVotos} votos</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <span class="badge ${v.estado==='activa'?'badge-green':'badge-gray'}">${v.estado==='activa'?'✓ Activa':'Cerrada'}</span>
          ${yaVote?`<span class="badge badge-gold">✓ Ya votaste</span>`:''}
          ${full&&v.estado==='activa'?`<button class="btn btn-sm btn-danger" onclick="cerrarVotacion('${v.id}')">Cerrar</button>`:''}
          ${full&&v.estado==='cerrada'?`<button class="btn btn-sm btn-primary" onclick="generarActaVotacion('${v.id}')">📄 Generar Acta</button>`:''}
          ${full?`<button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border-color:#fca5a5" onclick="deleteVotacion('${v.id}')">🗑</button>`:''}
        </div>
      </div>
      ${mostrar?opciones.map(op=>{
        const n=votosDev.filter(x=>x.opcion_elegida===op).length;
        const pct=totalVotos>0?Math.round(n/totalVotos*100):0;
        const esMiVoto=miVoto?.opcion_elegida===op;
        return`<div class="resultado-row">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
            <span style="font-weight:${esMiVoto?'700':'400'}">${esMiVoto?'✓ ':''} ${op}</span>
            <span style="font-weight:700">${n} votos · ${pct}%</span>
          </div>
          <div class="voto-bar"><div class="voto-fill" style="width:${pct}%;background:${esMiVoto?'var(--green)':'var(--navy)'}"></div></div>
        </div>`;
      }).join(''):`<div style="margin-top:8px">
        ${opciones.map(op=>`<div class="opcion-voto" onclick="emitirVoto('${v.id}','${op}')"><span>${op}</span><span style="font-size:11px;color:#6b7280">Votar →</span></div>`).join('')}
        <p style="font-size:10px;color:#9ca3af;margin-top:8px">Voto anónimo · Solo una vez</p>
      </div>`}
      ${(yaVote||readonly)&&totalVotos>0?`<div class="acta-box"><div style="font-size:12px;color:#6b7280">Total: <b>${totalVotos}</b> de <b>${residentes.length}</b> · Participación: <b>${Math.round(totalVotos/Math.max(residentes.length,1)*100)}%</b></div></div>`:''}
    </div>`;
  }

  return`
  <div class="page-header">
    <div><h2>Votaciones</h2><p>${activas.length} activas · ${cerradas.length} cerradas</p></div>
    ${full?`<button class="btn btn-gold" id="btnAddVotacion">🗳️ Nueva votación</button>`:''}
  </div>
  ${full?`<div id="votacionForm" style="display:none" class="card">
    <div class="form-group"><label class="form-label">Título *</label><input class="form-control" id="vTitulo"></div>
    <div class="form-group"><label class="form-label">Descripción</label><textarea class="form-control" id="vDesc" rows="2"></textarea></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Fecha inicio</label><input class="form-control" id="vInicio" type="date" value="${today()}"></div>
      <div class="form-group"><label class="form-label">Fecha cierre *</label><input class="form-control" id="vCierre" type="date"></div>
    </div>
    <div class="section-div">Opciones</div>
    <div id="opcionesContainer">
      <div class="form-row" style="margin-bottom:8px">
        <input class="form-control opcion-input" placeholder="Opción 1 (ej: A favor)">
        <input class="form-control opcion-input" placeholder="Opción 2 (ej: En contra)">
      </div>
    </div>
    <button class="btn btn-sm" id="btnAddOpcion" style="margin-bottom:12px">+ Agregar opción</button>
    <div style="display:flex;gap:8px">
      <button class="btn btn-gold" id="btnSaveVotacion">Publicar votación</button>
      <button class="btn" id="btnCancelVotacion">Cancelar</button>
    </div>
  </div>`:''}
  ${activas.length>0?`<div style="margin-bottom:8px"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:8px">Activas</div>${activas.map(v=>buildCard(v,false)).join('')}</div>`:''}
  ${cerradas.length>0?`<div><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:8px">Cerradas</div>${cerradas.map(v=>buildCard(v,true)).join('')}</div>`:''}
  ${activas.length===0&&cerradas.length===0?`<div class="card"><div class="empty">Sin votaciones</div></div>`:''}`;
}

function buildCommunity(){
  const{alertas,residentes,unidades}=state.comunidadData;
  const full=isFullAccess();
  const ALERT_TYPES=[{id:'ruido',icon:'🔊',label:'Ruido molesto'},{id:'seguridad',icon:'🚨',label:'Seguridad'},{id:'daño',icon:'🔨',label:'Daño'},{id:'aviso',icon:'📢',label:'Aviso'},{id:'emergencia',icon:'🚒',label:'Emergencia'}];
  const typeMap={ruido:'🔊',seguridad:'🚨',daño:'🔨',aviso:'📢',emergencia:'🚒'};
  return`
  <div class="page-header"><div><h2>Alertas Comunitarias</h2><p>${alertas.filter(a=>a.status==='activa').length} activas</p></div><button class="btn btn-danger" id="btnAddAlert">+ Nueva alerta</button></div>
  <div id="alertForm" style="display:none" class="card">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Tipo</label><select class="form-control" id="aType">${ALERT_TYPES.map(t=>`<option value="${t.id}">${t.icon} ${t.label}</option>`).join('')}</select></div>
      ${full?`<div class="form-group"><label class="form-label">Reportado por</label><select class="form-control" id="aResident"><option value="">Administración</option>${residentes.map(r=>`<option value="${r.id}">${sanitize(r.nombre)}</option>`).join('')}</select></div>`:''}
    </div>
    <div class="form-group"><label class="form-label">Título *</label><input class="form-control" id="aTitle"></div>
    <div class="form-group"><label class="form-label">Descripción</label><textarea class="form-control" id="aDesc" rows="2"></textarea></div>
    <div style="display:flex;gap:8px"><button class="btn btn-danger" id="btnSaveAlert">Enviar</button><button class="btn" id="btnCancelAlert">Cancelar</button></div>
  </div>
  ${alertas.length===0?'<div class="card"><div class="empty">Sin alertas</div></div>':alertas.map(a=>{
    const r=residentes.find(x=>x.id===a.usuario_id);
    const u=unidades.find(x=>x.id===a.unidad_id);
    return`<div class="alert-card ${a.tipo==='aviso'?'info':a.tipo==='ruido'?'warning':''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <div style="font-weight:700;font-size:13px">${typeMap[a.tipo]||'📢'} ${sanitize(a.titulo)}</div>
          <div style="font-size:11px;color:#6b7280;margin-top:2px">${sanitize(a.descripcion||'')}</div>
          <div style="font-size:10px;color:#9ca3af;margin-top:3px">${r?`${sanitize(r.nombre)} · ${deptoLabel(u)}`:'Administración'} · ${fmtD(a.date)}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <span class="badge ${a.status==='activa'?'badge-red':'badge-green'}">${a.status}</span>
          ${full&&a.status==='activa'?`<button class="btn btn-sm btn-success" onclick="resolveAlert('${a.id}')">Resolver</button>`:''}
        </div>
      </div>
    </div>`;
  }).join('')}`;
}

function buildDocuments(){
  const{documentos}=state.comunidadData;
  const full=isFullAccess();
  // Separar actas del resto
  const actas=documentos.filter(d=>d.carpeta==='actas'||d.tipo==='acta_votacion');
  const otros=documentos.filter(d=>d.carpeta!=='actas'&&d.tipo!=='acta_votacion');
  const defaults=[
    {icon:'🚨',title:'Plan de Emergencia',desc:'Procedimientos ante emergencias'},
    {icon:'📜',title:'Reglamento de Copropiedad',desc:'Normas del edificio'},
    {icon:'📝',title:'Ficha Ingreso Residente',desc:'Formulario para nuevos residentes'},
    {icon:'📋',title:'Reglamento de Convivencia',desc:'Normas de convivencia'},
    {icon:'🏊',title:'Reglamento Piscina',desc:'Normas piscina y áreas húmedas'},
    {icon:'🅿️',title:'Reglamento Estacionamientos',desc:'Normas estacionamientos'},
  ];
  const docsOtros=otros.length>0?otros:defaults;

  return`
  <div class="page-header">
    <div><h2>📁 Documentos</h2><p>Repositorio de la comunidad</p></div>
  </div>

  ${actas.length>0?`
  <!-- ── CARPETA ACTAS ── -->
  <div class="card" style="border-left:4px solid var(--gold);margin-bottom:16px">
    <div class="card-header">
      <span class="card-title">📄 Actas de Votación <span class="badge badge-gold" style="margin-left:6px">${actas.length}</span></span>
    </div>
    <table>
      <thead><tr><th>Acta</th><th>Descripción</th><th>Emitida por</th><th>Fecha</th><th></th></tr></thead>
      <tbody>
        ${actas.map(d=>`<tr>
          <td><span style="font-weight:700;font-size:11px;font-family:monospace;color:var(--navy)">${d.numero_acta||'—'}</span></td>
          <td style="font-size:12px">${sanitize(d.titulo||d.title||'Acta')}</td>
          <td style="font-size:11px;color:#6b7280">${d.emitida_por||'—'}</td>
          <td style="font-size:11px;color:#6b7280">${d.fecha_emision?new Date(d.fecha_emision).toLocaleDateString('es-CL'):fmtD(d.created_at)}</td>
          <td>
            ${d.votacion_id
              ?`<button class="btn btn-sm btn-primary" onclick="descargarActaPDF('${d.votacion_id}')">📄 Ver acta</button>`
              :`<span class="badge badge-gray">Sin enlace</span>`}
          </td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`:''}

  <!-- ── DOCUMENTOS GENERALES ── -->
  <div class="card-title" style="margin-bottom:10px;font-size:13px;font-weight:700;color:#111">📁 Documentos generales</div>
  <div class="doc-grid">
    ${docsOtros.map(d=>`<div class="doc-card">
      <div class="doc-icon">${sanitize(d.icon||'📄')}</div>
      <div class="doc-title">${sanitize(d.title||d.titulo||'Documento')}</div>
      <div class="doc-desc">${sanitize(d.desc||d.descripcion||'')}</div>
      ${d.url
        ?`<a href="${d.url}" target="_blank" class="btn btn-primary btn-sm">⬇ Descargar</a>`
        :`<button class="btn btn-sm" style="opacity:.5;cursor:not-allowed">Pendiente</button>`}
    </div>`).join('')}
  </div>

  ${full?`
  <div style="margin-top:14px;padding:12px 14px;background:#f0f4ff;border-radius:8px;border-left:3px solid var(--navy);font-size:11px;color:#374151">
    💡 Las actas se generan automáticamente desde <b>Votaciones → Generar Acta</b> y quedan guardadas aquí.
  </div>`:''}`;
}

function buildChangePassword(){
  const u=state.currentUser;
  return`
  <div class="page-header"><h2>Cambiar clave</h2></div>
  <div class="card" style="max-width:440px">
    <div style="margin-bottom:14px;padding:12px;background:#f0f4ff;border-radius:8px;border-left:3px solid var(--gold);font-size:12px">
      <div style="font-weight:700">${sanitize(u?.nombre||'')}</div>
      <div style="color:#6b7280">${sanitize(u?.email||'')}</div>
    </div>
    <div class="form-group"><label class="form-label">Clave actual *</label><input class="form-control" id="pwActual" type="password"></div>
    <div class="form-group"><label class="form-label">Nueva clave *</label><input class="form-control" id="pwNueva" type="password" placeholder="Mínimo 6 caracteres"></div>
    <div class="form-group"><label class="form-label">Confirmar nueva clave *</label><input class="form-control" id="pwConfirm" type="password"></div>
    <button class="btn btn-primary" id="btnCambiarClave">Cambiar clave</button>
  </div>`;
}

function buildSettings(){
  const com=state.selectedComunidad;
  const pct=com?.fondo_reserva_pct||0;
  const gcTotal=state.comunidadData.unidades.reduce((s,u)=>s+(u.monthly_fee||0),0);
  const aporteMensual=Math.round(gcTotal*pct/100);
  return`
  <div class="page-header"><h2>⚙️ Configuración</h2></div>
  <div class="card">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Nombre</label><input class="form-control" id="bName" value="${sanitize(com?.nombre||'')}"></div>
      <div class="form-group"><label class="form-label">Ciudad</label><input class="form-control" id="bCity" value="${sanitize(com?.ciudad||'')}"></div>
    </div>
    <div class="form-group"><label class="form-label">Dirección</label><input class="form-control" id="bAddr" value="${sanitize(com?.direccion||'')}"></div>
    <div class="form-group"><label class="form-label">GC mensual por defecto ($)</label>
      <input class="form-control" id="bGcDefault" type="number" value="${com?.gc_default||''}" placeholder="Sin definir" style="max-width:200px">
      <p style="font-size:10px;color:#6b7280;margin-top:3px">Si lo defines, se aplicará a las unidades sin GC individual</p>
    </div>
    <div class="form-group">
      <label class="form-label">🏦 Fondo de reserva (% del GC)</label>
      <div style="display:flex;align-items:center;gap:10px">
        <input class="form-control" id="bFondoPct" type="number" min="0" max="50" step="1" value="${pct}" style="max-width:120px">
        <span style="font-size:12px;color:#6b7280">%  · La ley recomienda entre 5% y 10%</span>
      </div>
      ${pct>0&&gcTotal>0?`<p style="font-size:10px;color:#0D3B2E;font-weight:600;margin-top:4px">Con ${pct}% actual → acumulas ${fmt(aporteMensual)}/mes en el fondo</p>`:''}
    </div>
    <div class="form-group">
      <label class="form-label">🚗 N° de estacionamientos de visita</label>
      <input class="form-control" id="bEstacVisita" type="number" min="0" max="50" value="${com?.estac_visita??5}" style="max-width:120px">
      <p style="font-size:10px;color:#6b7280;margin-top:3px">Cantidad de cupos disponibles para visitas — el conserje los controla desde "Estac. visita"</p>
    </div>
    <div class="form-group"><label class="form-label">Código (solo lectura)</label><input class="form-control" value="${sanitize(com?.codigo_acceso||'')}" disabled></div>
    ${isFullAccess()?'<button class="btn btn-primary" id="btnSaveSettings">Guardar configuración</button>':''}
  </div>`;
}

