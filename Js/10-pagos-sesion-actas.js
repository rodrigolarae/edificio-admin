// Vecinoo — Pagos con Flow, sesión, comunidades y actas. (Archivo 10 de 12; index.html los carga en orden.)
// Calcular monto con cargo Vecinoo
function calcMontoConCargo(monto){
  const cargo = Math.round(monto * FLOW_CONFIG.cargoPlataformaPct / 100);
  return { base: monto, cargo, total: monto + cargo };
}

// Iniciar pago en Flow.cl
window.doIniciarPago = async function(monto, planId, cuotaIdx) {
  try {
    checkRateLimit('pago_' + (state.currentUser?.id || 'anon'), 3, 60000);

    const{data:{session}}=await sb.auth.getSession();
    if (!session) {
      showAlert('Debes iniciar sesión para pagar', 'error');
      return;
    }

    const res = await fetch('/api/flow-crear-orden', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + session.access_token
      },
      body: JSON.stringify({
        amount: monto,
        email: state.currentUser?.email,
        orderId: planId ? 'PLAN-' + planId + '-' + cuotaIdx : 'GC-' + Date.now(),
        concepto: 'Gastos Comunes Vecinoo',
        unidadId: state.currentUser?.unidad_id
      })
    });

    const data = await res.json();
    if (!res.ok) {
      showAlert(data.error || 'Error al iniciar pago', 'error');
      return;
    }
    window.location.href = data.url;
  } catch (err) {
    console.error(err);
    showAlert(err.message || 'Error de conexión', 'error');
  }
};
window.doConfirmarPago = async function(){
  const modal = state.modal;
  if(!modal||modal.type!=='confirmar_pago'){ return; }
  setState({modal:null, loading:true});

  const orderId = `VEC-${modal.comunidad.id}-${modal.unidad.id}-${Date.now()}`;

  try {
    // ── KHIPU — pago directo a cuenta del edificio ──
    if(modal.khipuActivo){
      const res = await fetch('/api/khipu-crear-cobro', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          receiverId:    modal.cuentaCom.khipu_receiver_id,
          secret:        modal.cuentaCom.khipu_secret,
          subject:       `GC ${modal.mes} - ${deptoTexto(modal.unidad)} - ${sanitize(modal.comunidad.nombre)}`,
          amount:        modal.montoTotal,
          currency:      'CLP',
          email:         modal.residente.email||'',
          orderId,
          returnUrl:     window.location.origin + '/?pago=exitoso&orden=' + orderId,
          cancelUrl:     window.location.origin + '/?pago=cancelado',
          notifyUrl:     window.location.origin + '/api/khipu-webhook',
          comunidadId:   modal.comunidad.id,
          unidadId:      modal.unidad.id,
          mes:           modal.mes,
          montoBase:     modal.montoBase,
        })
      });
      const data = await res.json();
      if(data.payment_url){
        setState({loading:false});
        window.location.href = data.payment_url;
        return;
      }
      throw new Error(data.error || 'Error al crear cobro Khipu');
    }

    // ── FLOW — fallback si no hay Khipu ──
    if(!FLOW_CONFIG.apiKey || FLOW_CONFIG.apiKey.includes('TU_API_KEY')){
      setState({loading:false});
      _mostrarInstruccionesFlow();
      return;
    }

    const res = await fetch('/api/flow-crear-orden', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        commerceOrder: orderId,
        subject: `GC ${modal.mes} - ${deptoTexto(modal.unidad)} - ${sanitize(modal.comunidad.nombre)}`,
        currency: 'CLP',
        amount: modal.montoTotal,
        email: modal.residente.email,
        urlReturn: FLOW_CONFIG.urlReturn + `?orden=${orderId}`,
        urlConfirmation: FLOW_CONFIG.urlConfirmation,
        comunidadId: modal.comunidad.id,
        unidadId: modal.unidad.id,
        mes: modal.mes,
        montoBase: modal.montoBase,
        cargoPlatf: modal.cargoPlatf,
        emailAdmin: modal.cuentaCom?.email||null,
      })
    });
    const data = await res.json();
    if(data.url && data.token){
      await sb.from('pagos_flow').insert({
        orden_id: orderId, token: data.token,
        comunidad_id: modal.comunidad.id, unidad_id: modal.unidad.id,
        usuario_id: modal.residente.id, mes: modal.mes,
        monto_base: modal.montoBase, cargo_plataforma: modal.cargoPlatf,
        monto_total: modal.montoTotal, status: 'pendiente',
        created_at: new Date().toISOString(),
      }).select().maybeSingle().catch(()=>null);
      setState({loading:false});
      window.location.href = data.url + '?token=' + data.token;
    } else {
      throw new Error(data.error || 'Error al crear orden Flow');
    }
  } catch(e){
    setState({loading:false});
    showAlert('Error al iniciar el pago: '+e.message,'error');
    console.error(e);
  }
};

// Mostrar instrucciones para configurar Flow
function _mostrarInstruccionesFlow(){
  setState({modal:{type:'instrucciones_flow'}});
}

// Notificación manual (fallback sin pasarela)
window.doNotificarPago=async()=>{
  const u=state.comunidadData.unidades.find(x=>x.id===state.currentUser?.unidad_id);
  const r=state.currentUser;
  const com=state.selectedComunidad;
  if(!u||!r||!com){showAlert('Error al obtener datos. Intenta nuevamente.','error');return;}

  const m=thisMonth();
  const multas=state.comunidadData.multas.filter(f=>f.unidad_id===u.id&&f.status==='pendiente');
  const totalMultas=multas.reduce((s,f)=>s+f.amount,0);
  const base=u.monthly_fee||0;
  const deuda=calcDeudaAcumulada(u.id);
  const totalAPagar=base+totalMultas+(deuda.mesesSinPagar>0?deuda.totalDeuda:0);

  setState({loading:true});
  try{
    // 1. Registrar la notificación en la BD
    await sb.from('notificaciones_pago').insert({
      comunidad_id:com.id,
      usuario_id:r.id,
      unidad_id:u.id,
      mes:m,
      monto_declarado:totalAPagar,
      estado:'pendiente_confirmacion',
      created_at:new Date().toISOString(),
    }).select().maybeSingle().catch(()=>null); // tabla opcional — no bloquea si no existe

    // 2. Enviar email al admin de la comunidad
    const admins=state.comunidadData.residentes.filter(x=>x.rol==='admin'&&x.activo&&x.email);
    const emailAdmin=admins[0]?.email||null;

    if(emailAdmin){
      const cuerpo=`Hola,\n\n${sanitize(r.nombre)} del ${deptoTexto(u)} ha notificado el pago de sus gastos comunes.\n\n`+
        `Mes: ${m}\nMonto declarado: $${totalAPagar.toLocaleString('es-CL')}\n`+
        `Comunidad: ${sanitize(com.nombre)}\n\nPor favor confirma el pago en la plataforma.`;
      await fetch('/api/send-email',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          to:emailAdmin,
          subject:`[Vecinoo] Notificación de pago — ${deptoTexto(u)} · ${sanitize(com.nombre)}`,
          text:cuerpo,
        })
      }).catch(()=>null); // No bloquear si el email falla
    }

    // 3. Registrar en auditoría
    await auditLog('PAGO_NOTIFICADO',`${deptoTexto(u)} · ${sanitize(r.nombre)} · $${totalAPagar.toLocaleString('es-CL')} · Mes ${m}`);

    setState({loading:false});
    showAlert(`✅ Notificación enviada al administrador. Confirmarán tu pago en breve.`,'success');

    // 4. Rerender para mostrar estado "pendiente confirmación"
    render();
  }catch(e){
    setState({loading:false});
    showAlert('Error al enviar la notificación. Intenta nuevamente.','error');
    console.error(e);
  }
};

window.logout=async()=>{
  if(_sessionTimer)clearTimeout(_sessionTimer);
  _sessionTimer=null;
  stopRealtime();
  try{await sb.auth.signOut();}catch(e){}
  setState({screen:'login',loginStep:1,superRutOk:false,currentUser:null,selectedComunidad:null,isSuperAdmin:false,isDemo:false,saAlertasEnviadas:[],saDocumentos:[],saFiltroComId:null,saFiltroComNombre:null,saIntervenciones:[],saRiesgoComId:null,saIntComId:null,cuentasBancarias:{},conciliacionResultados:[],conserjeVisitas:[],conserjeEstac:[],chatMsgs:[],chatLoading:false,loginRut:'',loginRutNombre:'',loginRutMatches:[],perfilesRut:[],perfilActivo:0,comunidadData:{unidades:[],residentes:[],pagos:[],gastos:[],multas:[],planesPago:[],trabajadores:[],alertas:[],documentos:[],votaciones:[],votos:[],estacionamientos:[],bodegas:[],reservas:[],mantenimientos:[],auditLogs:[],paquetes:[],estacionamientosVisita:[]}});
};
window.backToSuperAdmin=async()=>{const comunidades=await loadAllComunidades();setState({screen:'superadmin',view:'sa_dashboard',comunidades});};
window.enterComunidad=async id=>{
  setState({loading:true});
  const com=state.comunidades.find(x=>x.id===id);
  const comunidadData=await loadComunidadData(id);
  setState({loading:false,screen:'app',selectedComunidad:com,comunidadData,view:'dashboard',currentUser:{nombre:'Rodrigo (Superadmin)',rol:'admin',id:'superadmin',clave:''},perfilesRut:[],perfilActivo:0});
};

// ═══════════════════════════════════
//  SUPERADMIN ACTIONS
// ═══════════════════════════════════
window.editComunidad=id=>{const c=state.comunidades.find(x=>x.id===id);if(c)setState({modal:{type:'edit_comunidad',comunidad:c}});};
window.saveEditComunidad=async id=>{
  const _oldCom=state.comunidades?.find(x=>x.id===id)||{};
  const updates={nombre:document.getElementById('ec_nombre').value.trim(),region:document.getElementById('ec_region').value||null,ciudad:document.getElementById('ec_ciudad').value.trim(),direccion:document.getElementById('ec_dir').value.trim(),plan:document.getElementById('ec_plan').value,monto_mantencion:parseInt(document.getElementById('ec_mant').value||0),monto_implementacion:parseInt(document.getElementById('ec_impl').value||0),notas:document.getElementById('ec_notas').value};
  const _diff=changeDiff(_oldCom,updates,[
    {key:'nombre',label:'Nombre'},{key:'region',label:'Región'},{key:'ciudad',label:'Comuna'},
    {key:'plan',label:'Plan'},{key:'monto_mantencion',label:'Mantención',fmt:v=>fmt(Number(v)||0)}
  ]);
  await sb.from('comunidades').update(updates).eq('id',id);
  const comunidades=state.comunidades.map(cx=>cx.id===id?{...cx,...updates}:cx);
  if(_diff!=='Sin cambios')auditLog('COMUNIDAD_EDITADA',`${sanitize(updates.nombre)}: ${_diff}`,{referencia_id:id,tabla:'comunidades'});
  setState({comunidades,modal:null});showAlert('Comunidad actualizada');
};
window.toggleComunidad=async(id,activa)=>{
  await sb.from('comunidades').update({activa:!activa}).eq('id',id);
  const comunidades=state.comunidades.map(c=>c.id===id?{...c,activa:!activa}:c);
  setState({comunidades,modal:null});showAlert(activa?'Desactivada':'Activada');
};
window.deleteComunidad=(id,nombre)=>setState({modal:{type:'confirm',message:`⚠️ ¿Eliminar "${nombre}"? Esta acción es IRREVERSIBLE y eliminará TODOS sus datos.`,onConfirm:`doDeleteComunidad('${id}')`}});
window.doDeleteComunidad=async id=>{
  setState({loading:true});
  const{data:vots}=await sb.from('votaciones').select('id').eq('comunidad_id',id);
  if(vots?.length)await sb.from('votos').delete().in('votacion_id',vots.map(v=>v.id));
  for(const t of['votaciones','alertas','multas','gastos','pagos','trabajadores','usuarios','estacionamientos','bodegas','unidades','documentos']){
    await sb.from(t).delete().eq('comunidad_id',id);
  }
  await sb.from('comunidades').delete().eq('id',id);
  const comunidades=state.comunidades.filter(c=>c.id!==id);
  setState({loading:false,comunidades,modal:null});showAlert('Comunidad eliminada');
};
window.gestionarInventario=async id=>{
  setState({loading:true});
  const com=state.comunidades.find(x=>x.id===id);
  const comunidadData=await loadComunidadData(id);
  setState({loading:false,selectedComunidad:com,comunidadData,modal:{type:'inventario',comunidadId:id,comunidadNombre:com?.nombre}});
};

// ═══════════════════════════════════
//  APP ACTIONS
// ═══════════════════════════════════
window.viewReceipt=id=>{const p=state.comunidadData.pagos.find(x=>x.id===id);if(p)setState({modal:{type:'receipt',payment:p}});};
window.viewLiquidacion=id=>setState({modal:{type:'liquidacion',worker:state.comunidadData.trabajadores.find(w=>w.id===id)}});
window.viewBoleta=id=>setState({modal:{type:'boleta',worker:state.comunidadData.trabajadores.find(w=>w.id===id)}});
window.openFiniquito=id=>setState({modal:{type:'finiquito',worker:state.comunidadData.trabajadores.find(w=>w.id===id),finType:'renuncia',lastDay:today()}});
window.updateFiniquito=id=>{const type=document.getElementById('finType')?.value;const lastDay=document.getElementById('finLastDay')?.value;setState({modal:{type:'finiquito',worker:state.comunidadData.trabajadores.find(w=>w.id===id),finType:type,lastDay}});};
window.confirmarFiniquito=async id=>{
  const type=document.getElementById('finType')?.value||'renuncia';
  const lastDay=document.getElementById('finLastDay')?.value||today();
  await sb.from('trabajadores').update({activo:false,end_date:lastDay,end_reason:type}).eq('id',id);
  const trabajadores=state.comunidadData.trabajadores.map(w=>w.id===id?{...w,activo:false,end_date:lastDay}:w);
  auditLog('TRABAJADOR_DESVINCUL',`${state.comunidadData.trabajadores.find(w=>w.id===id)?.nombre||id} desvinculado (finiquito)`,{referencia_id:id,tabla:'trabajadores'});
  setState({comunidadData:{...state.comunidadData,trabajadores},modal:null});showAlert('Trabajador desvinculado');
};
window.desvincularWorker=id=>setState({modal:{type:'confirm',message:'¿Confirmar desvinculación?',onConfirm:`doDesvincular('${id}')`}});
window.doDesvincular=async id=>{
  await sb.from('trabajadores').update({activo:false,end_date:today()}).eq('id',id);
  const trabajadores=state.comunidadData.trabajadores.map(w=>w.id===id?{...w,activo:false}:w);
  setState({comunidadData:{...state.comunidadData,trabajadores},modal:null});showAlert('Trabajador desvinculado');
};
window.deleteWorker=(id,nombre)=>setState({modal:{type:'confirm',message:`¿Eliminar a ${nombre}?`,onConfirm:`doDeleteWorker('${id}')`}});
window.doDeleteWorker=async id=>{
  await sb.from('trabajadores').delete().eq('id',id);
  setState({comunidadData:{...state.comunidadData,trabajadores:state.comunidadData.trabajadores.filter(w=>w.id!==id)},modal:null});showAlert('Eliminado');
};
window.resolveAlert=async id=>{
  await sb.from('alertas').update({status:'resuelta'}).eq('id',id);
  const alertas=state.comunidadData.alertas.map(a=>a.id===id?{...a,status:'resuelta'}:a);
  setState({comunidadData:{...state.comunidadData,alertas}});showAlert('Alerta resuelta');
};
// ─── Eliminar gasto ───
window.deleteGasto=(id,label,mes)=>setState({modal:{type:'confirm',
  message:`⚠️ ¿Eliminar el gasto <b>${label}</b> de <b>${mes}</b>? Esta acción no se puede deshacer.`,
  onConfirm:`doDeleteGasto('${id}')`}});
window.doDeleteGasto=async id=>{
  const _gDel=state.comunidadData.gastos.find(x=>x.id===id);
  const{error}=await sb.from('gastos').delete().eq('id',id);
  if(error){showAlert('Error al eliminar: '+error.message,'error');return;}
  const gastos=state.comunidadData.gastos.filter(g=>g.id!==id);
  setState({comunidadData:{...state.comunidadData,gastos},modal:null});
  showAlert('✓ Gasto eliminado');
};
// ─── Eliminar pago ───
window.deletePago=(id,nombre,mes)=>setState({modal:{type:'confirm',
  message:`⚠️ ¿Eliminar el pago de <b>${nombre}</b> del mes <b>${mes}</b>? Las multas asociadas no se revertirán automáticamente.`,
  onConfirm:`doDeletePago('${id}')`}});
window.doDeletePago=async id=>{
  const _pDel=state.comunidadData.pagos.find(x=>x.id===id);
  const _rDel=state.comunidadData.residentes.find(x=>x.id===_pDel?.usuario_id);
  const _uDel=state.comunidadData.unidades.find(x=>x.id===_pDel?.unidad_id);
  const{error}=await sb.from('pagos').delete().eq('id',id);
  if(error){showAlert('Error al eliminar: '+error.message,'error');return;}
  auditLog('PAGO_ELIMINADO',`${deptoTexto(_uDel)} · ${_pDel?fmt(_pDel.amount):''} · ${_pDel?.month||''}`,{referencia_id:id,tabla:'pagos'});
  const pagos=state.comunidadData.pagos.filter(p=>p.id!==id);
  setState({comunidadData:{...state.comunidadData,pagos},modal:null});
  showAlert('✓ Pago eliminado');
};
window.deleteUnit=id=>setState({modal:{type:'confirm',message:'¿Eliminar esta unidad?',onConfirm:`doDeleteUnit('${id}')`}});
window.doDeleteUnit=async id=>{
  const _uDelN=state.comunidadData.unidades.find(u=>u.id===id);
  await sb.from('unidades').delete().eq('id',id);
  auditLog('UNIDAD_ELIMINADA',`Depto ${_uDelN?.numero||id} eliminada`,{referencia_id:id,tabla:'unidades'});
  setState({comunidadData:{...state.comunidadData,unidades:state.comunidadData.unidades.filter(u=>u.id!==id)},modal:null});showAlert('Eliminada');
};
window.deleteResident=(id,nombre)=>setState({modal:{type:'confirm',message:`¿Eliminar a ${nombre}?`,onConfirm:`doDeleteResident('${id}')`}});
window.doDeleteResident=async id=>{
  const _rDelN=state.comunidadData.residentes.find(r=>r.id===id);
  await sb.from('usuarios').update({activo:false}).eq('id',id);
  auditLog('RESIDENTE_ELIMINADO',`${sanitize(_rDelN?.nombre||id)} · Depto ${state.comunidadData.unidades.find(u=>u.id===_rDelN?.unidad_id)?.numero||'—'}`,{referencia_id:id,tabla:'usuarios'});
  setState({comunidadData:{...state.comunidadData,residentes:state.comunidadData.residentes.filter(r=>r.id!==id)},modal:null});showAlert('Residente eliminado');
};
window.emitirVoto=async(votacionId,opcion)=>{
  const userId=state.currentUser?.id;
  if(!userId){showAlert('Debes iniciar sesión','error');return;}
  const yaVoto=state.comunidadData.votos.find(v=>v.votacion_id===votacionId&&v.usuario_id===userId);
  if(yaVoto){showAlert('Ya has votado','error');return;}
  const r=state.comunidadData.residentes.find(x=>x.id===userId);
  const{data,error}=await sb.from('votos').insert({votacion_id:votacionId,usuario_id:userId,unidad_id:r?.unidad_id||null,opcion_elegida:opcion}).select();
  if(error){showAlert('Error','error');return;}
  setState({comunidadData:{...state.comunidadData,votos:[...state.comunidadData.votos,...data]}});showAlert('✓ Voto registrado');
};
window.cerrarVotacion=async id=>{
  const _vCierre=state.comunidadData.votaciones.find(v=>v.id===id);
  await sb.from('votaciones').update({estado:'cerrada'}).eq('id',id);
  auditLog('VOTACION_CERRADA',`"${sanitize(_vCierre?.titulo||id)}" cerrada`,{referencia_id:id,tabla:'votaciones'});
  const votaciones=state.comunidadData.votaciones.map(v=>v.id===id?{...v,estado:'cerrada'}:v);
  setState({comunidadData:{...state.comunidadData,votaciones}});showAlert('Votación cerrada');
};
window.deleteVotacion=id=>setState({modal:{type:'confirm',message:'¿Eliminar esta votación?',onConfirm:`doDeleteVotacion('${id}')`}});
window.doDeleteVotacion=async id=>{
  await sb.from('votos').delete().eq('votacion_id',id);
  await sb.from('votaciones').delete().eq('id',id);
  setState({comunidadData:{...state.comunidadData,votaciones:state.comunidadData.votaciones.filter(v=>v.id!==id),votos:state.comunidadData.votos.filter(v=>v.votacion_id!==id)},modal:null});showAlert('Eliminada');
};
window.resetResidentClave=async id=>{
  const nueva=document.getElementById('mrNuevaClave')?.value?.trim();
  if(!nueva||nueva.length<4){showAlert('Mínimo 4 caracteres','error');return;}
  const hash=await _sha256(nueva);
  const{error}=await sb.from('usuarios').update({clave_hash:hash,clave:null}).eq('id',id);
  if(error){showAlert('Error: '+error.message,'error');return;}
  const _rClave=state.comunidadData.residentes.find(r=>r.id===id);
  auditLog('CLAVE_CAMBIADA',`Clave de ${sanitize(_rClave?.nombre||id)} fue modificada`,{referencia_id:id,tabla:'usuarios'});
  setState({modal:null});showAlert('Clave actualizada ✓');
};
window.saveEditUnit=async id=>{
  const numero=document.getElementById('eu_number')?.value.trim();
  const piso=parseInt(document.getElementById('eu_floor')?.value);
  const sqm=document.getElementById('eu_sqm')?.value;
  const monthly_fee=parseInt(document.getElementById('eu_fee')?.value)||null;
  if(!numero||!piso){showAlert('Completa campos obligatorios','error');return;}
  const updates={numero,piso,sqm:sqm?parseFloat(sqm):null,monthly_fee:monthly_fee||null};
  const _uOld=state.comunidadData.unidades.find(u=>u.id===id);
  const{error:errEditU}=await sb.from('unidades').update(updates).eq('id',id);
  if(errEditU){showAlert(errEditU.code==='23505'?'Ya existe un depto con ese número en este edificio':'No se pudo guardar: '+errEditU.message,'error');return;}
  if(_uOld&&updates.monthly_fee&&_uOld.monthly_fee!==updates.monthly_fee){
    auditLog('GC_MODIFICADO',`${deptoTexto(_uOld)}: ${fmt(_uOld.monthly_fee||0)} → ${fmt(updates.monthly_fee)}`,{referencia_id:id,tabla:'unidades'});
  }else{
    auditLog('UNIDAD_EDITADA',`Depto ${_uOld?.numero||id} modificada`,{referencia_id:id,tabla:'unidades'});
  }
  // Actualizar estac si corresponde
  const euEstac=document.getElementById('eu_estac');
  const euBodega=document.getElementById('eu_bodega');
  if(euEstac){
    // Des-asignar estac anterior de esta unidad
    await sb.from('estacionamientos').update({unidad_id:null}).eq('unidad_id',id);
    if(euEstac.value){
      await sb.from('estacionamientos').update({unidad_id:id}).eq('id',euEstac.value);
    }
  }
  if(euBodega){
    await sb.from('bodegas').update({unidad_id:null}).eq('unidad_id',id);
    if(euBodega.value){
      await sb.from('bodegas').update({unidad_id:id}).eq('id',euBodega.value);
    }
  }
  // Recargar datos
  const comunidadData=await loadComunidadData(state.selectedComunidad.id);
  setState({comunidadData,modal:null});showAlert('Unidad actualizada');
};
window.onResidentChange=function(sel){
  const r=state.comunidadData.residentes.find(x=>x.id===sel.value);
  const u=r?state.comunidadData.unidades.find(x=>x.id===r.unidad_id):null;
  const curM=today().substr(0,7);
  const pf=r?getPendingFines(r.unidad_id,curM):[];
  const fa=pf.reduce((s,f)=>s+f.amount,0);
  const base=u?.monthly_fee||0;
  const unitInp=document.getElementById('pUnit');const baseInp=document.getElementById('pBase');const finesInp=document.getElementById('pFinesAmt');const amtInp=document.getElementById('pAmount');const finesInfo=document.getElementById('pFinesInfo');
  if(unitInp)unitInp.value=u?`${deptoTexto(u)} · P${u.piso}`:'—';
  if(baseInp)baseInp.value=base||'';
  if(finesInp)finesInp.value=fa;
  if(amtInp)amtInp.value=base+fa||'';
  if(finesInfo){if(pf.length>0){finesInfo.style.display='block';finesInfo.innerHTML=`⚠ Multas pendientes: ${fmt(fa)}`;}else finesInfo.style.display='none';}
};
window.toggleField=id=>{const f=document.getElementById(id);if(f)f.style.display=f.style.display==='none'?'grid':'none';};
window.switchWorkerType=type=>{
  document.getElementById('wType').value=type;
  document.getElementById('wTypeContrato').className='tab-btn'+(type==='contrato'?' active':'');
  document.getElementById('wTypeHonorarios').className='tab-btn'+(type==='honorarios'?' active':'');
  const cf=document.getElementById('contratoFields');if(cf)cf.style.display=type==='contrato'?'block':'none';
};
window.toggleIsapre=()=>{const v=document.getElementById('wHealth')?.value;const f=document.getElementById('isapreFields');if(f)f.style.display=v==='Isapre'?'grid':'none';};
window.updateProrate=()=>{
  const amt=parseInt(document.getElementById('eAmount')?.value||0);
  const prev=document.getElementById('proratePreview');const body=document.getElementById('prorateBody');
  if(!prev||!body)return;
  if(amt>0){prev.style.display='block';body.innerHTML=calcProrate(amt,state.comunidadData.unidades).map(p=>{const u=state.comunidadData.unidades.find(x=>x.id===p.unitId);return`<tr><td>${deptoLabel(u)}</td><td>${p.sqm||0}m²</td><td>${(p.pct*100).toFixed(1)}%</td><td style="font-weight:700;color:var(--navy)">${fmt(p.amount)}</td></tr>`;}).join('');}else prev.style.display='none';
};
window.installPWA=()=>{if(state.installPrompt){state.installPrompt.prompt();state.installPrompt.userChoice.then(()=>setState({installPrompt:null}));}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();setState({installPrompt:e});});

// Pago desde portal residente
window.abrirFormPago=()=>{
  const f=document.getElementById('formPagoResidente');
  if(f)f.style.display=f.style.display==='none'?'block':'none';
  setTimeout(()=>document.getElementById('rp_monto')?.focus(),100);
};

function attachPaymentResidenteEvent(){
  document.getElementById('btnConfirmarPagoResidente')?.addEventListener('click',async(e)=>{
    const btn=e.currentTarget; if(btn.disabled)return; btn.disabled=true; btn.textContent='Procesando...';
    const u=state.currentUser;
    const unit=state.comunidadData.unidades.find(x=>x.id===u?.unidad_id);
    const monto=parseInt(document.getElementById('rp_monto')?.value)||0;
    const fecha=document.getElementById('rp_fecha')?.value||today();
    const metodo=document.getElementById('rp_metodo')?.value||'Transferencia';
    const operacion=document.getElementById('rp_operacion')?.value||'';
    if(!monto){showAlert('Ingresa el monto pagado','error');btn.disabled=false;btn.textContent='✅ Confirmar pago';return;}
    const curM=fecha.substr(0,7);
    // Anti-duplicado
    const yaExiste=state.comunidadData.pagos.some(p=>p.usuario_id===u?.id&&p.month===curM);
    if(yaExiste){showAlert('Ya tienes un pago registrado para este mes.','error');btn.disabled=false;btn.textContent='✅ Confirmar pago';return;}
    const pf=getPendingFines(u?.unidad_id,curM);
    const finesAmt=pf.reduce((s,f)=>s+f.amount,0);
    const{data,error}=await sb.from('pagos').insert({
      comunidad_id:state.selectedComunidad.id,
      unidad_id:u?.unidad_id,
      usuario_id:u?.id,
      amount:monto,
      base_amount:monto-finesAmt,
      date:fecha,
      method:metodo,
      month:curM,
      operacion_ref:operacion
    }).select();
    if(error){showAlert('Error al registrar: '+error.message,'error');btn.disabled=false;btn.textContent='✅ Confirmar pago';return;}
    if(pf.length>0){
      await sb.from('multas').update({status:'pagada'}).in('id',pf.map(f=>f.id));
      const multas=state.comunidadData.multas.map(f=>pf.find(x=>x.id===f.id)?{...f,status:'pagada'}:f);
      state.comunidadData={...state.comunidadData,multas};
    }
    const pagos=[...data,...state.comunidadData.pagos];
    setState({comunidadData:{...state.comunidadData,pagos},modal:{type:'receipt',payment:data[0]}});
    showAlert('✅ Pago registrado correctamente');
    notifLocal('Pago registrado',`Tu GC de ${curM} fue registrado exitosamente.`,'✅');
    const unidadRes=state.comunidadData.unidades.find(x=>x.id===u?.unidad_id);
    emailComprobantePago(data[0],u,unidadRes,state.selectedComunidad);
    btn.disabled=false;btn.textContent='✅ Confirmar pago';
  });
}

window.emitirGCTodos=async(mes)=>{
  showAlert(`✅ Liquidación de ${mes||thisMonth()} registrada. Usa "Imprimir / PDF" para compartir.`,'success');
};
window.enviarGCTodos=window.emitirGCTodos;
window.viewLiqUnidad=(mes)=>{
  setState({modal:{type:'liq_individual',mes:mes||state.gcMes||thisMonth()}});
};
window.verLiqResidente=(residenteId,mes)=>{
  setState({modal:{type:'liq_residente',residenteId,mes}});
};


/* ══════════════════════════════════════════════════
   ACTA DE VOTACIÓN — Generación y descarga PDF
══════════════════════════════════════════════════ */

function buildActaVotacionModal(votacionId){
  const{votaciones,votos,residentes}=state.comunidadData;
  const com=state.selectedComunidad;
  const v=votaciones.find(x=>x.id===votacionId);
  if(!v)return'';

  let opciones=v.opciones||[];
  if(typeof opciones==='string'){try{opciones=JSON.parse(opciones);}catch(e){opciones=[];}}
  if(!Array.isArray(opciones))opciones=[];

  const votosDev=votos.filter(x=>x.votacion_id===votacionId);
  const totalVotos=votosDev.length;
  const totalPosibles=residentes.length;
  const pctParticipacion=totalPosibles>0?Math.round(totalVotos/totalPosibles*100):0;
  const ahora=new Date();
  const fechaEmision=ahora.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'});
  const horaEmision=ahora.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'});
  const numeroActa='VOT-'+String(ahora.getFullYear()).slice(2)+String(ahora.getMonth()+1).padStart(2,'0')+'-'+String(Math.floor(Math.random()*9000)+1000);

  // Calcular resultados y ganador
  const resultados=opciones.map(op=>{
    const n=votosDev.filter(x=>x.opcion_elegida===op).length;
    const pct=totalVotos>0?Math.round(n/totalVotos*100):0;
    return{op,n,pct};
  }).sort((a,b)=>b.n-a.n);

  const ganador=resultados[0];
  const empate=resultados.length>1&&resultados[0].n===resultados[1].n;

  return`<div class="modal-overlay" id="modalOverlay">
    <div class="modal modal-lg" style="max-width:720px;max-height:95vh;overflow-y:auto">
      <div class="modal-header">
        <span class="modal-title">📄 Acta de Votación</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm btn-success" id="btnGuardarActaDoc" onclick="guardarActaEnDocumentos('${votacionId}')" title="Guardar en Documentos">
            💾 Guardar en Documentos
          </button>
          <button class="btn btn-sm btn-primary" onclick="descargarActaPDF('${votacionId}')">⬇ Descargar PDF</button>
          <button class="btn btn-sm" onclick="window.print()">🖨 Imprimir</button>
          <button class="close-btn" onclick="setState({modal:null})">×</button>
        </div>
      </div>

      <!-- Banner si ya fue guardada -->
      ${state.comunidadData.documentos.some(d=>d.votacion_id===votacionId)?`
      <div style="background:#f0fdf4;border:1px solid #a7f3d0;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:12px;color:#065f46;display:flex;align-items:center;gap:8px">
        ✅ <span>Esta acta ya está guardada en <b>Documentos → Actas</b></span>
        <button class="btn btn-sm btn-success" style="margin-left:auto" onclick="setState({modal:null,view:'documents'})">Ver en Documentos →</button>
      </div>`:''}

      <!-- ACTA IMPRIMIBLE -->
      <div class="acta-vot-wrap" id="actaVotacionContent">

        <!-- Header -->
        <div class="acta-vot-header">
          <div>
            <h2>ACTA DE VOTACIÓN</h2>
            <p>${sanitize(com?.nombre||'')} · ${sanitize(com?.direccion||'')}</p>
          </div>
          <div style="text-align:right">
            <div style="font-size:13px;font-weight:800">Veci<span style="color:#E6B800">noo</span></div>
            <div style="font-size:9px;color:#94A3B8">vecinoo.cl</div>
            <div style="font-size:9px;color:#94A3B8;margin-top:4px">N° ${numeroActa}</div>
          </div>
        </div>

        <div class="acta-vot-body">

          <!-- Metadatos -->
          <div class="acta-vot-meta">
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Asunto de la votación</div>
              <div class="acta-vot-meta-val">${sanitize(v.titulo)}</div>
            </div>
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Estado</div>
              <div class="acta-vot-meta-val" style="color:#065f46">✓ Cerrada</div>
            </div>
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Fecha apertura</div>
              <div class="acta-vot-meta-val">${fmtD(v.fecha_inicio||v.fecha_inicio_dt)}</div>
            </div>
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Fecha cierre</div>
              <div class="acta-vot-meta-val">${fmtD(v.fecha_cierre||v.fecha_cierre_dt)}</div>
            </div>
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Fecha de emisión del acta</div>
              <div class="acta-vot-meta-val">${fechaEmision}</div>
            </div>
            <div class="acta-vot-meta-cell">
              <div class="acta-vot-meta-label">Hora de emisión</div>
              <div class="acta-vot-meta-val">${horaEmision} hrs.</div>
            </div>
            ${v.descripcion?`<div class="acta-vot-meta-cell" style="grid-column:span 2">
              <div class="acta-vot-meta-label">Descripción</div>
              <div class="acta-vot-meta-val" style="font-weight:400">${sanitize(v.descripcion)}</div>
            </div>`:''}
          </div>

          <!-- Participación -->
          <div class="acta-vot-section-title">PARTICIPACIÓN</div>
          <div style="margin-bottom:14px"></div>
          <div class="acta-vot-participacion">
            <div class="acta-vot-part-card">
              <div class="acta-vot-part-label">Votantes habilitados</div>
              <div class="acta-vot-part-val">${totalPosibles}</div>
            </div>
            <div class="acta-vot-part-card">
              <div class="acta-vot-part-label">Votos emitidos</div>
              <div class="acta-vot-part-val" style="color:var(--navy)">${totalVotos}</div>
            </div>
            <div class="acta-vot-part-card" style="${pctParticipacion>=50?'border-color:#a7f3d0;background:#f0fdf4':'border-color:#fca5a5;background:#fff1f2'}">
              <div class="acta-vot-part-label">Participación</div>
              <div class="acta-vot-part-val" style="color:${pctParticipacion>=50?'#065f46':'#991b1b'}">${pctParticipacion}%</div>
            </div>
          </div>

          <!-- Resultado destacado -->
          ${totalVotos>0?`<div class="acta-vot-destacado">
            <div>
              <div class="acta-vot-destacado-label">${empate?'RESULTADO: EMPATE TÉCNICO':'RESULTADO FINAL — OPCIÓN GANADORA'}</div>
              <div class="acta-vot-destacado-val">${empate?'Empate entre opciones':ganador.op}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:22px;font-weight:900">${empate?'—':ganador.pct+'%'}</div>
              <div style="font-size:10px;font-weight:600">${empate?'':'('+ganador.n+' votos)'}</div>
            </div>
          </div>`:`<div style="background:#fef3c7;border:1px solid #fbbf24;border-radius:6px;padding:10px 14px;margin-bottom:14px;font-size:12px;color:#92400e;font-weight:600">
            ⚠ Ningún voto fue emitido en esta votación.
          </div>`}

          <!-- Tabla de resultados -->
          <div class="acta-vot-section-title">DESGLOSE DE RESULTADOS</div>
          <div style="margin-bottom:0"></div>
          <table class="acta-vot-result-table">
            <thead><tr><th>#</th><th>Opción</th><th>Votos</th><th>Porcentaje</th><th>Distribución</th></tr></thead>
            <tbody>
              ${resultados.map((r,i)=>`<tr class="${i===0&&!empate&&totalVotos>0?'ganador':''}">
                <td style="color:#6b7280;font-weight:600">${i+1}</td>
                <td style="font-weight:${i===0&&!empate?'700':'400'}">${r.op}</td>
                <td style="font-weight:700;font-size:13px">${r.n}</td>
                <td style="font-weight:700;color:${i===0&&!empate?'#065f46':'#374151'}">${r.pct}%</td>
                <td>
                  <div class="acta-vot-bar-bg">
                    <span class="acta-vot-bar-fill" style="width:${r.pct}%;background:${i===0&&!empate?'#2E766B':'#94A3B8'}"></span>
                  </div>
                </td>
              </tr>`).join('')}
              <tr style="background:#f9fafb;font-weight:700;border-top:2px solid #e5e5e5">
                <td colspan="2" style="font-size:12px">TOTAL VOTOS EMITIDOS</td>
                <td style="font-size:13px">${totalVotos}</td>
                <td>100%</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <!-- Quórum -->
          <div style="background:#f9fafb;border:1px solid #e5e5e5;border-radius:6px;padding:10px 14px;font-size:11px;color:#374151;line-height:1.7;margin-bottom:16px">
            <div style="font-weight:700;margin-bottom:4px">📋 Observaciones del acta</div>
            La presente votación fue realizada de forma digital a través de la plataforma Vecinoo.
            ${pctParticipacion>=50?'Se alcanzó el quórum mínimo del 50% de participación.':'La participación no alcanzó el quórum del 50%. El comité deberá evaluar la validez de la resolución según el reglamento interno de copropiedad.'}
            ${v.creada_por?` Votación creada por: ${v.creada_por}.`:''}
            Los votos son anónimos y fueron registrados individualmente por cada residente habilitado.
          </div>

          <!-- Firmas -->
          <div class="acta-vot-firmas">
            <div class="acta-vot-firma">
              <div class="acta-vot-firma-linea"></div>
              <div class="acta-vot-firma-label">Administrador</div>
              <div style="font-size:9px;color:#9ca3af;margin-top:2px">Nombre y firma</div>
            </div>
            <div class="acta-vot-firma">
              <div class="acta-vot-firma-linea"></div>
              <div class="acta-vot-firma-label">Presidente del Comité</div>
              <div style="font-size:9px;color:#9ca3af;margin-top:2px">Nombre y firma</div>
            </div>
            <div class="acta-vot-firma">
              <div class="acta-vot-firma-linea"></div>
              <div class="acta-vot-firma-label">Tesorero</div>
              <div style="font-size:9px;color:#9ca3af;margin-top:2px">Nombre y firma</div>
            </div>
          </div>

        </div><!-- /body -->

        <!-- Footer -->
        <div class="acta-vot-footer">
          <div class="acta-vot-footer-brand">Veci<span>noo</span> — vecinoo.cl</div>
          <div style="color:#6b7280">Acta N° ${numeroActa} · Emitida el ${fechaEmision} a las ${horaEmision} hrs.</div>
        </div>

      </div><!-- /acta -->
    </div>
  </div>`;
}

window.generarActaVotacion = id => {
  setState({modal:{type:'acta_votacion', votacionId:id}});
};

// Guardar acta en Documentos (sin abrir ventana PDF)
window.guardarActaEnDocumentos = async (votacionId) => {
  const{votaciones,votos,residentes}=state.comunidadData;
  const v=votaciones.find(x=>x.id===votacionId);
  if(!v){showAlert('Votación no encontrada','error');return;}

  // Verificar si ya existe
  const yaGuardada=state.comunidadData.documentos.some(d=>d.votacion_id===votacionId);
  if(yaGuardada){
    showAlert('Esta acta ya está guardada en Documentos','error');
    return;
  }

  const btn=document.getElementById('btnGuardarActaDoc');
  if(btn){btn.disabled=true;btn.textContent='Guardando...';}

  const ahora=new Date();
  const fechaEmision=ahora.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'});
  const nActa='VOT-'+String(ahora.getFullYear()).slice(2)+String(ahora.getMonth()+1).padStart(2,'0')+'-'+String(Math.floor(Math.random()*9000)+1000);

  const votosDev=votos.filter(x=>x.votacion_id===votacionId);
  let opciones=v.opciones||[];
  if(typeof opciones==='string'){try{opciones=JSON.parse(opciones);}catch(e){opciones=[];}}
  const totalVotos=votosDev.length;
  const totalPosibles=residentes.length;
  const pctPart=totalPosibles>0?Math.round(totalVotos/totalPosibles*100):0;

  // Calcular ganador
  const resultados=opciones.map(op=>({op,n:votosDev.filter(x=>x.opcion_elegida===op).length})).sort((a,b)=>b.n-a.n);
  const ganador=resultados[0];
  const empate=resultados.length>1&&resultados[0].n===resultados[1].n;

  const docData={
    comunidad_id: state.selectedComunidad?.id,
    icon: '📄',
    titulo: 'Acta — '+v.titulo,
    title: 'Acta — '+v.titulo,
    descripcion: `Acta N° ${nActa} · Emitida el ${fechaEmision} · ${totalVotos} votos · Participación ${pctPart}%${!empate&&ganador?` · Ganador: "${ganador.op}"` :''}`,
    desc: `Acta de votación emitida el ${fechaEmision}. N° ${nActa}`,
    carpeta: 'actas',
    tipo: 'acta_votacion',
    numero_acta: nActa,
    votacion_id: votacionId,
    fecha_emision: ahora.toISOString(),
    emitida_por: state.currentUser?.nombre||'Admin',
    votos_total: totalVotos,
    participacion_pct: pctPart,
    ganador: empate?'Empate':(ganador?.op||'—'),
  };

  const{data,error}=await sb.from('documentos').insert(docData).select();
  if(btn){btn.disabled=false;btn.textContent='💾 Guardar en Documentos';}

  if(error){
    showAlert('Error al guardar: '+error.message,'error');
    return;
  }
  const documentos=[data[0],...state.comunidadData.documentos];
  setState({comunidadData:{...state.comunidadData,documentos}});
  showAlert('✅ Acta guardada en Documentos → Actas','success');
  // Re-render el modal para mostrar el banner de "ya guardada"
  setTimeout(()=>setState({modal:{type:'acta_votacion',votacionId}}),800);
};


window.descargarActaPDF = async (votacionId) => {
  const{votaciones,votos,residentes}=state.comunidadData;
  const com=state.selectedComunidad;
  const v=votaciones.find(x=>x.id===votacionId);
  if(!v){showAlert('Votación no encontrada','error');return;}

  let opciones=v.opciones||[];
  if(typeof opciones==='string'){try{opciones=JSON.parse(opciones);}catch(e){opciones=[];}}
  if(!Array.isArray(opciones))opciones=[];

  const votosDev=votos.filter(x=>x.votacion_id===votacionId);
  const totalVotos=votosDev.length;
  const totalPosibles=residentes.length;
  const pctPart=totalPosibles>0?Math.round(totalVotos/totalPosibles*100):0;
  const ahora=new Date();
  const fechaEmision=ahora.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'});
  const horaEmision=ahora.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'});
  const nActa='VOT-'+String(ahora.getFullYear()).slice(2)+String(ahora.getMonth()+1).padStart(2,'0')+'-'+String(Math.floor(Math.random()*9000)+1000);
  const fmtFecha=d=>{if(!d)return'--';try{return new Date(d).toLocaleDateString('es-CL');}catch(e){return String(d);}};

  const resultados=opciones.map(op=>{
    const n=votosDev.filter(x=>x.opcion_elegida===op).length;
    const pct=totalVotos>0?Math.round(n/totalVotos*100):0;
    return{op,n,pct};
  }).sort((a,b)=>b.n-a.n);

  const ganador=resultados[0];
  const empate=resultados.length>1&&resultados[0].n===resultados[1].n;

  const filas=resultados.map((r,i)=>{
    const isWinner=i===0&&!empate&&totalVotos>0;
    return '<tr style="background:'+(isWinner?'#f0fdf4':'#fff')+';font-weight:'+(isWinner?'700':'400')+'">'
      +'<td style="padding:7px 10px;border-bottom:1px solid #f5f5f5;color:#6b7280">'+(i+1)+'</td>'
      +'<td style="padding:7px 10px;border-bottom:1px solid #f5f5f5">'+(isWinner?'&#127942; ':'')+sanitize(r.op)+'</td>'
      +'<td style="padding:7px 10px;border-bottom:1px solid #f5f5f5;font-weight:700;font-size:13px">'+r.n+'</td>'
      +'<td style="padding:7px 10px;border-bottom:1px solid #f5f5f5;font-weight:700;color:'+(isWinner?'#065f46':'#374151')+'">'+r.pct+'%</td>'
      +'<td style="padding:7px 10px;border-bottom:1px solid #f5f5f5">'
      +'<div style="height:8px;background:#e5e5e5;border-radius:4px;overflow:hidden;width:100px;display:inline-block">'
      +'<div style="height:100%;width:'+r.pct+'%;background:'+(isWinner?'#2E766B':'#94A3B8')+'"></div></div></td>'
      +'</tr>';
  }).join('');

  const ganadorBox=totalVotos>0
    ?'<div style="background:#E6B800;color:#0F172A;padding:12px 16px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">'
      +'<div><div style="font-size:11px;font-weight:600;margin-bottom:2px">'+(empate?'RESULTADO: EMPATE TÉCNICO':'RESULTADO FINAL — OPCIÓN GANADORA')+'</div>'
      +'<div style="font-size:20px;font-weight:900">'+(empate?'Empate entre opciones':sanitize(ganador.op))+'</div></div>'
      +'<div style="text-align:right"><div style="font-size:24px;font-weight:900">'+(empate?'—':ganador.pct+'%')+'</div>'
      +'<div style="font-size:10px;font-weight:600">'+(empate?'':ganador.n+' votos')+'</div></div></div>'
    :'<div style="background:#fef3c7;border:1px solid #fbbf24;border-radius:6px;padding:10px 14px;font-size:12px;color:#92400e;font-weight:600;margin-bottom:16px">Sin votos emitidos.</div>';

  const descRow=v.descripcion
    ?'<tr><td style="padding:8px 12px;border-right:1px solid #f0f0f0;font-size:11px" colspan="2"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Descripción</div><div>'+sanitize(v.descripcion)+'</div></td></tr>'
    :'';

  const obs='La presente votación fue realizada de forma digital a través de la plataforma Vecinoo. '
    +(pctPart>=50?'Se alcanzó el quórum mínimo del 50% de participación.':'La participación no alcanzó el quórum del 50%. El comité deberá evaluar la validez según el reglamento de copropiedad.')
    +(v.creada_por?' Votación creada por: '+sanitize(v.creada_por)+'.':'')
    +' Los votos son anónimos y fueron registrados individualmente por cada residente habilitado.';

  // ── HTML del acta completo y auto-imprimible ──
  const htmlActa='<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">'
    +'<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; connect-src \'self\' https://ymeydrtkhqhdwjwgfpfx.supabase.co; img-src \'self\' data: blob:; font-src \'self\';">'
    +'<title>Acta — '+sanitize(v.titulo)+' — '+nActa+'</title>'
    +'<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#111;background:#fff;padding:24px}.wrap{max-width:760px;margin:0 auto}table{border-collapse:collapse;width:100%}@media print{body{padding:8px}.no-print{display:none!important}}</style>'
    +'</head><body><div class="wrap">'

    // HEADER
    +'<div style="background:#0F172A;color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:flex-start;border-radius:8px 8px 0 0">'
    +'<div><div style="font-size:16px;font-weight:800;margin-bottom:3px">ACTA DE VOTACIÓN</div>'
    +'<div style="font-size:10px;color:#94A3B8">'+(com?sanitize(com.nombre)+' · '+sanitize(com.direccion||''):'')+'</div></div>'
    +'<div style="text-align:right"><div style="font-size:13px;font-weight:800">Veci<span style="color:#E6B800">noo</span></div>'
    +'<div style="font-size:9px;color:#94A3B8;margin-top:3px">N° '+nActa+'</div></div></div>'

    // BODY
    +'<div style="border:1px solid #e5e5e5;border-top:none;border-radius:0 0 8px 8px;padding:18px 20px">'

    // META TABLE
    +'<table style="border:1px solid #e5e5e5;border-radius:6px;overflow:hidden;margin-bottom:16px">'
    +'<tr><td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;border-right:1px solid #f0f0f0;font-size:11px;width:50%"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Asunto</div><div style="font-weight:700">'+sanitize(v.titulo)+'</div></td>'
    +'<td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;font-size:11px"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Estado</div><div style="font-weight:700;color:#065f46">Cerrada</div></td></tr>'
    +'<tr><td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;border-right:1px solid #f0f0f0;font-size:11px"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Fecha apertura</div><div style="font-weight:700">'+fmtFecha(v.fecha_inicio||v.fecha_inicio_dt)+'</div></td>'
    +'<td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;font-size:11px"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Fecha cierre</div><div style="font-weight:700">'+fmtFecha(v.fecha_cierre||v.fecha_cierre_dt)+'</div></td></tr>'
    +'<tr><td style="padding:8px 12px;border-right:1px solid #f0f0f0;font-size:11px"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Fecha emisión</div><div style="font-weight:700">'+fechaEmision+'</div></td>'
    +'<td style="padding:8px 12px;font-size:11px"><div style="color:#6b7280;font-size:10px;margin-bottom:2px">Hora emisión</div><div style="font-weight:700">'+horaEmision+' hrs.</div></td></tr>'+descRow+'</table>'

    // PARTICIPACION
    +'<div style="background:#0F172A;color:#fff;padding:5px 12px;font-size:10px;font-weight:700;letter-spacing:.04em;margin:0 -20px 12px;padding-left:20px">PARTICIPACIÓN</div>'
    +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px">'
    +'<div style="border:1px solid #e5e5e5;border-radius:6px;padding:10px;text-align:center"><div style="font-size:9px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:3px">Votantes habilitados</div><div style="font-size:22px;font-weight:900">'+totalPosibles+'</div></div>'
    +'<div style="border:1px solid #e5e5e5;border-radius:6px;padding:10px;text-align:center"><div style="font-size:9px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:3px">Votos emitidos</div><div style="font-size:22px;font-weight:900">'+totalVotos+'</div></div>'
    +'<div style="border:1px solid '+(pctPart>=50?'#a7f3d0':'#fca5a5')+';background:'+(pctPart>=50?'#f0fdf4':'#fff1f2')+';border-radius:6px;padding:10px;text-align:center">'
    +'<div style="font-size:9px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:3px">Participación</div>'
    +'<div style="font-size:22px;font-weight:900;color:'+(pctPart>=50?'#065f46':'#991b1b')+'">'+pctPart+'%</div></div></div>'

    +ganadorBox

    // RESULTADOS
    +'<div style="background:#0F172A;color:#fff;padding:5px 12px;font-size:10px;font-weight:700;letter-spacing:.04em;margin:0 -20px 0;padding-left:20px">DESGLOSE DE RESULTADOS</div>'
    +'<table style="margin-bottom:16px"><thead><tr style="background:#f3f4f6">'
    +'<th style="padding:7px 10px;text-align:left;font-size:10px;color:#6b7280;border-bottom:1px solid #e5e5e5">#</th>'
    +'<th style="padding:7px 10px;text-align:left;font-size:10px;color:#6b7280;border-bottom:1px solid #e5e5e5">Opción</th>'
    +'<th style="padding:7px 10px;text-align:left;font-size:10px;color:#6b7280;border-bottom:1px solid #e5e5e5">Votos</th>'
    +'<th style="padding:7px 10px;text-align:left;font-size:10px;color:#6b7280;border-bottom:1px solid #e5e5e5">Porcentaje</th>'
    +'<th style="padding:7px 10px;text-align:left;font-size:10px;color:#6b7280;border-bottom:1px solid #e5e5e5">Distribución</th>'
    +'</tr></thead><tbody>'+filas
    +'<tr style="background:#f9fafb;font-weight:700;border-top:2px solid #e5e5e5">'
    +'<td style="padding:7px 10px" colspan="2">TOTAL VOTOS EMITIDOS</td>'
    +'<td style="padding:7px 10px">'+totalVotos+'</td><td style="padding:7px 10px">100%</td><td></td></tr>'
    +'</tbody></table>'

    // OBSERVACIONES
    +'<div style="background:#f9fafb;border:1px solid #e5e5e5;border-radius:6px;padding:10px 14px;font-size:11px;line-height:1.7;margin-bottom:16px">'
    +'<div style="font-weight:700;margin-bottom:4px">📋 Observaciones del acta</div>'+obs+'</div>'

    // FIRMAS
    +'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:16px;padding-top:14px;border-top:1px solid #e5e5e5">'
    +'<div style="text-align:center"><div style="border-bottom:1.5px solid #111;margin-bottom:5px;height:36px"></div><div style="font-size:9px;color:#6b7280;font-weight:700;text-transform:uppercase">Administrador</div></div>'
    +'<div style="text-align:center"><div style="border-bottom:1.5px solid #111;margin-bottom:5px;height:36px"></div><div style="font-size:9px;color:#6b7280;font-weight:700;text-transform:uppercase">Presidente del Comité</div></div>'
    +'<div style="text-align:center"><div style="border-bottom:1.5px solid #111;margin-bottom:5px;height:36px"></div><div style="font-size:9px;color:#6b7280;font-weight:700;text-transform:uppercase">Tesorero</div></div></div>'

    // FOOTER
    +'<div style="background:#f3f4f6;padding:8px 20px;display:flex;justify-content:space-between;align-items:center;border-top:2px solid #E6B800;font-size:10px;margin:14px -20px -18px">'
    +'<div style="font-weight:800;font-size:12px">Veci<span style="color:#E6B800">noo</span> — vecinoo.cl</div>'
    +'<div style="color:#6b7280">Acta N° '+nActa+' · '+fechaEmision+' · '+horaEmision+' hrs.</div></div>'
    +'</div></div>'
    +'<div class="no-print" style="text-align:center;margin-top:24px;padding-bottom:20px">'
    +'<button onclick="window.print()" style="background:#0F172A;color:#fff;border:none;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;margin-right:10px">🖨️ Imprimir / Guardar PDF</button>'
    +'<button onclick="window.close()" style="background:#e5e5e5;color:#374151;border:none;padding:12px 20px;border-radius:8px;font-size:13px;cursor:pointer">Cerrar</button>'
    +'</div>'
    +'<script>window.onload=function(){setTimeout(function(){window.print();},800);};<\/script>'
    +'</body></html>';

  // ── 1. Abrir ventana de impresión / PDF ──
  const win=window.open('','_blank','width=860,height=1000');
  if(!win){
    showAlert('⚠ Activa las ventanas emergentes en tu navegador (icono en la barra de direcciones)','error');
    return;
  }
  win.document.open();
  win.document.write(htmlActa);
  win.document.close();

  // ── 2. Guardar registro en tabla documentos (carpeta "actas") ──
  try{
    const docData={
      comunidad_id: state.selectedComunidad?.id,
      icon: '📄',
      titulo: 'Acta — '+v.titulo,
      title: 'Acta — '+v.titulo,
      descripcion: 'Acta de votación emitida el '+fechaEmision+'. N° '+nActa,
      desc: 'Acta de votación emitida el '+fechaEmision+'. N° '+nActa,
      carpeta: 'actas',
      tipo: 'acta_votacion',
      numero_acta: nActa,
      votacion_id: votacionId,
      fecha_emision: ahora.toISOString(),
      emitida_por: state.currentUser?.nombre||'Admin',
    };
    const{data:docInserted,error:docErr}=await sb.from('documentos').insert(docData).select();
    if(!docErr && docInserted){
      // Actualizar estado local sin recargar
      const documentos=[docInserted[0],...state.comunidadData.documentos];
      setState({comunidadData:{...state.comunidadData,documentos}});
      showAlert('✅ Acta generada y guardada en Documentos → Actas','success');
    } else {
      console.warn('No se pudo guardar en documentos:', docErr?.message);
      showAlert('✅ Acta generada — usa Ctrl+P para guardar como PDF','success');
    }
  }catch(e){
    console.warn('Error guardando acta en documentos:', e);
    showAlert('✅ Acta generada — usa Ctrl+P para guardar como PDF','success');
  }
};


// ════════════════════════════════════════════════════════════════
//  MÓDULO 1 — NOTIFICACIONES PUSH (Web Push + Service Worker)
// ════════════════════════════════════════════════════════════════

const PUSH_VAPID_PUBLIC = 'YOUR_VAPID_PUBLIC_KEY'; // reemplaza con tu clave VAPID

// ════════════════════════════════════════════════════════════════
//  MÓDULO EMAIL — Resend via /api/send-email (Vercel Function)
//  ⚠️  La API key de Resend NUNCA debe estar en el frontend.
//  Está guardada como variable de entorno RESEND_KEY en Vercel.
// ════════════════════════════════════════════════════════════════

// EMAIL_FROM visible en frontend está bien — no es un secreto
const EMAIL_FROM = 'Vecinoo <notificaciones@vecinoo.cl>';

// sendEmail llama al backend seguro — no expone ninguna key
// ── Cola de emails para reintentos ──
const _emailQueue=[];
let _emailSending=false;

async function _processEmailQueue(){
  if(_emailSending||!_emailQueue.length)return;
  _emailSending=true;
  const job=_emailQueue[0];
  const ok=await _sendEmailDirect(job);
  if(ok){
    _emailQueue.shift();
  }else{
    job.retries=(job.retries||0)+1;
    if(job.retries>=3){
      console.warn('Email descartado tras 3 intentos:',job.to,job.subject);
      _emailQueue.shift();
    }else{
      // Esperar antes de reintentar
      await new Promise(r=>setTimeout(r,2000*job.retries));
    }
  }
  _emailSending=false;
  if(_emailQueue.length)setTimeout(_processEmailQueue,500);
}

async function _sendEmailDirect({to,subject,html}){
  if(!to||!to.includes('@'))return false;
  try{
    const res=await fetch('/api/send-email',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({to,subject,html,from:EMAIL_FROM})
    });
    if(!res.ok){
      const d=await res.json().catch(()=>({}));
      console.warn('Email error:',d.error||res.status,'→',to);
      return false;
    }
    console.info('📧 Email enviado →',to,'|',subject);
    return true;
  }catch(e){
    console.warn('sendEmail error:',e.message);
    return false;
  }
}

async function sendEmail({to, subject, html}){
  if(!to||!to.includes('@')){
    console.warn('Email ignorado — destinatario inválido:',to);
    return false;
  }
  if(state.isDemo){console.info('📧 [DEMO] Email simulado →',to,'|',subject);return true;}
  // Encolar para procesamiento asíncrono (no bloquea la UI)
  _emailQueue.push({to,subject,html,retries:0});
  setTimeout(_processEmailQueue,100);
  return true;
}

