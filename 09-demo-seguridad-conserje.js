// Vecinoo — Calendario, modo demo, seguridad, métricas y conserje. (Archivo 9 de 12; index.html los carga en orden.)
function buildCalendarioComunidad(){
  const full=isFullAccess();
  const eventos=state.demoCalendarioComunidad||[];
  const alertas=(state.comunidadData?.alertas||[]).filter(function(a){return a.date&&a.status==='activa';});
  const hoy=today();
  const tipoColor={cobro:'var(--green)',aviso:'var(--navy)',mantencion:'#d97706',reunion:'#7c3aed',votacion:'#0891b2',asamblea:'#dc2626',seguridad:'#374151'};
  const todosEvts=[].concat(
    eventos,
    alertas.map(function(a){return{id:'a_'+a.id,fecha:a.date,titulo:a.titulo,desc:a.descripcion,tipo:a.tipo||'aviso',icon:a.tipo==='mantencion'?'🔧':a.tipo==='seguridad'?'🔒':'📢'};})
  ).sort(function(a,b){return a.fecha.localeCompare(b.fecha);});
  const proximos=todosEvts.filter(function(e){return e.fecha>=hoy;});
  const pasados=todosEvts.filter(function(e){return e.fecha<hoy;});
  const rowsProx=proximos.map(function(e){
    var bg=e.fecha===hoy?'#fef9c3':'#f0f4ff';
    var hoyBadge=e.fecha===hoy?'<span class="badge badge-red" style="font-size:9px">HOY</span>':'';
    var tc=tipoColor[e.tipo]||'#e5e5e5';
    var fechaStr=new Date(e.fecha+'T12:00:00').toLocaleDateString('es-CL',{day:'2-digit',month:'short'});
    return '<div style="display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #f3f4f6">'+
      '<div style="text-align:center;background:'+bg+';border-radius:8px;padding:6px 10px;min-width:52px;flex-shrink:0">'+
        '<div style="font-size:18px">'+(e.icon||'📅')+'</div>'+
        '<div style="font-size:10px;font-weight:700;color:var(--navy);margin-top:2px">'+fechaStr+'</div>'+
      '</div>'+
      '<div style="flex:1">'+
        '<div style="font-weight:700;font-size:13px">'+e.titulo+' '+hoyBadge+'</div>'+
        '<div style="font-size:11px;color:#6b7280;margin-top:2px">'+(e.desc||'')+'</div>'+
        (e.tipo?'<span style="background:'+tc+'22;color:'+tc+';font-size:10px;font-weight:700;padding:2px 7px;border-radius:8px;margin-top:4px;display:inline-block">'+e.tipo+'</span>':'')+
      '</div>'+
    '</div>';
  }).join('');
  var rowsPas=pasados.slice(0,5).map(function(e){
    return '<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #f9f9f9;opacity:.5">'+
      '<span style="font-size:16px">'+(e.icon||'✓')+'</span>'+
      '<div><div style="font-size:12px;font-weight:600;color:#374151">'+e.titulo+'</div>'+
      '<div style="font-size:10px;color:#9ca3af">'+new Date(e.fecha+'T12:00:00').toLocaleDateString('es-CL')+'</div></div></div>';
  }).join('');
  var btnAgregar=full?'<button class="btn btn-gold" onclick="setState({view:\'community\'})">+ Agregar evento</button>':'';
  var notaDemo=state.isDemo?(full?
    '<div class="card" style="border-left:4px solid var(--gold);padding:12px 16px;margin-bottom:10px"><div style="font-size:12px;color:#374151">📌 <b>Admin/Presidente:</b> Crea eventos desde Alertas — notifican a todos los residentes.</div></div>':
    '<div class="card" style="border-left:4px solid var(--green);padding:12px 16px;margin-bottom:10px"><div style="font-size:12px;color:#374151">📌 Como <b>Residente</b> ves todos los eventos de tu comunidad aquí.</div></div>'):'';
  return '<div class="page-header"><div><h2>📅 Calendario Comunitario</h2><p>Eventos, cobros y mantenciones del edificio</p></div>'+btnAgregar+'</div>'+
    notaDemo+
    (proximos.length===0&&pasados.length===0?'<div class="card"><div class="empty">Sin eventos registrados.</div></div>':'')+
    (proximos.length>0?'<div class="card" style="margin-bottom:12px"><div class="card-header"><span class="card-title">🔜 Próximos ('+proximos.length+')</span></div>'+rowsProx+'</div>':'')+
    (pasados.length>0?'<div class="card"><div class="card-header"><span class="card-title" style="color:#9ca3af">📁 Pasados</span></div>'+rowsPas+'</div>':'');
}

window.activarModoDemo=()=>{
  setState({screen:'demo_selector'});
};

window.activarDemoRol=(rol)=>{
  if(rol==='superadmin'){_activarDemoSuperAdmin();return;}
  const m=thisMonth();
  const hoy=today();
  const mesAnterior=(()=>{const d=new Date();d.setMonth(d.getMonth()-1);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;})();
  const mesDosAtras=(()=>{const d=new Date();d.setMonth(d.getMonth()-2);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;})();
  _activarDemoComunidad(rol,m,hoy,mesAnterior,mesDosAtras);
};

function _activarDemoSuperAdmin(){
  const hoy=today();
  const d3=new Date(Date.now()+3*864e5).toISOString().split('T')[0];
  const d7=new Date(Date.now()+7*864e5).toISOString().split('T')[0];
  const d14=new Date(Date.now()+14*864e5).toISOString().split('T')[0];
  const d21=new Date(Date.now()+21*864e5).toISOString().split('T')[0];
  const d28=new Date(Date.now()+28*864e5).toISOString().split('T')[0];
  const demoComunidades=[
    {id:'demo1',nombre:'Edificio Los Almendros',direccion:'Av. Providencia 1234',ciudad:'Santiago',region:'RM',codigo_acceso:'ALMENDROS',activa:true,monto_mantencion:89000,unidades_count:42,morosos:3,cobro_pct:92},
    {id:'demo2',nombre:'Condominio Las Lilas',direccion:'Calle Las Lilas 456',ciudad:'Providencia',region:'RM',codigo_acceso:'LILAS2025',activa:true,monto_mantencion:72000,unidades_count:28,morosos:1,cobro_pct:96},
    {id:'demo3',nombre:'Edificio Central Park',direccion:'Av. Vitacura 789',ciudad:'Vitacura',region:'RM',codigo_acceso:'CPARK',activa:true,monto_mantencion:110000,unidades_count:64,morosos:5,cobro_pct:88},
    {id:'demo4',nombre:'Torres del Parque',direccion:'Los Leones 321',ciudad:'Las Condes',region:'RM',codigo_acceso:'TPARQUE',activa:true,monto_mantencion:95000,unidades_count:36,morosos:2,cobro_pct:94},
    {id:'demo5',nombre:'Conjunto Horizonte',direccion:'Gran Avenida 1500',ciudad:'San Miguel',region:'RM',codigo_acceso:'HORIZONTE',activa:false,monto_mantencion:55000,unidades_count:18,morosos:0,cobro_pct:100},
  ];
  const demoCalendario=[
    {id:'cal1',fecha:hoy,titulo:'Reunión mensual — Los Almendros',desc:'Revisión de cuentas y gastos.',tipo:'reunion',comunidad:'Edificio Los Almendros',alcance:'comunidad'},
    {id:'cal2',fecha:d3,titulo:'Vencimiento póliza Mapfre — Central Park',desc:'Renovar seguro incendio y sismo.',tipo:'vencimiento',comunidad:'Edificio Central Park',alcance:'comunidad'},
    {id:'cal3',fecha:d7,titulo:'Inspección SEC — Los Almendros',desc:'Revisión instalaciones eléctricas.',tipo:'inspeccion',comunidad:'Edificio Los Almendros',alcance:'comunidad'},
    {id:'cal4',fecha:d7,titulo:'Cobro mensual — todas las comunidades',desc:'Fecha límite pago gastos comunes.',tipo:'cobro',comunidad:'Todas',alcance:'global'},
    {id:'cal5',fecha:d14,titulo:'Asamblea ordinaria — Torres del Parque',desc:'Aprobación presupuesto 2025-2026.',tipo:'asamblea',comunidad:'Torres del Parque',alcance:'comunidad'},
    {id:'cal6',fecha:d21,titulo:'Mantención ascensor — Las Lilas',desc:'Técnico OTIS. Ascensor fuera de servicio 9-13h.',tipo:'mantencion',comunidad:'Condominio Las Lilas',alcance:'comunidad'},
    {id:'cal7',fecha:d28,titulo:'Cierre contable — todas las comunidades',desc:'Cierre de mes y generación de informes.',tipo:'cierre',comunidad:'Todas',alcance:'global'},
  ];
  // Intervenciones demo para mostrar el sistema
  const demoIntervenciones=[
    {id:'int1',comunidad_id:'demo1',comunidad_nombre:'Edificio Los Almendros',depto:'302',tipo:'contacto',fecha:new Date(Date.now()-5*864e5).toISOString().split('T')[0],accion:'Contacto telefónico a residente moroso. Se informó deuda de 3 meses.',responsable:'Rodrigo Fuentes',estado:'pendiente',resultado:null,created_at:new Date(Date.now()-5*864e5).toISOString()},
    {id:'int2',comunidad_id:'demo3',comunidad_nombre:'Edificio Central Park',depto:'501',tipo:'visita',fecha:new Date(Date.now()-10*864e5).toISOString().split('T')[0],accion:'Visita en terreno. Familia en situación vulnerable. Se acordó plan de pago.',responsable:'Rodrigo Fuentes',estado:'resuelto',resultado:'Acuerdo de pago en 6 cuotas. Primer pago el 15 del mes.',created_at:new Date(Date.now()-10*864e5).toISOString()},
    {id:'int3',comunidad_id:'demo2',comunidad_nombre:'Condominio Las Lilas',depto:'104',tipo:'acuerdo',fecha:new Date(Date.now()-15*864e5).toISOString().split('T')[0],accion:'Acuerdo de pago firmado. Deuda total: $246.000 en 3 cuotas.',responsable:'Rodrigo Fuentes',estado:'resuelto',resultado:'Pagó primera cuota. Seguimiento en 30 días.',created_at:new Date(Date.now()-15*864e5).toISOString()},
    {id:'int4',comunidad_id:'demo3',comunidad_nombre:'Edificio Central Park',depto:'208',tipo:'contacto',fecha:new Date(Date.now()-2*864e5).toISOString().split('T')[0],accion:'No responde llamadas. Se dejó aviso escrito en puerta.',responsable:'Rodrigo Fuentes',estado:'sin_respuesta',resultado:null,created_at:new Date(Date.now()-2*864e5).toISOString()},
  ];

  setState({screen:'superadmin',view:'sa_dashboard',isDemo:true,isSuperAdmin:true,demoRol:'superadmin',
    comunidades:demoComunidades,demoCalendario,
    saIntervenciones:demoIntervenciones,
    currentUser:{id:'sa1',nombre:'Rodrigo Fuentes',rol:'superadmin',email:'rodrigo@vecinoo.cl'}});
  showAlert('🏙️ Demo Admin Municipal — Panel Municipal con 5 comunidades','success');
}

function _activarDemoComunidad(rol,m,hoy,mesAnterior,mesDosAtras){
  const demoUnidades=[
    {id:'d1',numero:'101',piso:1,sqm:52,monthly_fee:88000,parking:true,parking_num:'E1',storage:false},
    {id:'d2',numero:'102',piso:1,sqm:48,monthly_fee:82000,parking:false,storage:true,storage_num:'B1'},
    {id:'d3',numero:'201',piso:2,sqm:65,monthly_fee:105000,parking:true,parking_num:'E2',storage:true,storage_num:'B2'},
    {id:'d4',numero:'202',piso:2,sqm:48,monthly_fee:82000,parking:false,storage:false},
    {id:'d5',numero:'301',piso:3,sqm:52,monthly_fee:88000,parking:true,parking_num:'E3',storage:false},
    {id:'d6',numero:'302',piso:3,sqm:48,monthly_fee:82000,parking:false,storage:false},
    {id:'d7',numero:'401',piso:4,sqm:72,monthly_fee:115000,parking:true,parking_num:'E4',storage:true,storage_num:'B3'},
    {id:'d8',numero:'402',piso:4,sqm:48,monthly_fee:82000,parking:false,storage:false},
  ];
  const demoResidentes=[
    {id:'r1',nombre:'María González',rol:'admin',unidad_id:null,rut:'12.345.678-9',email:'mgonzalez@demo.cl',phone:'+56912345678',activo:true,clave:'admin123'},
    {id:'r2',nombre:'Carlos Muñoz',rol:'residente',unidad_id:'d2',rut:'11.222.333-4',email:'cmunoz@demo.cl',phone:'+56987654321',activo:true,clave:'demo123'},
    {id:'r3',nombre:'Ana Pérez',rol:'tesorero',unidad_id:'d3',rut:'13.456.789-0',email:'aperez@demo.cl',phone:'+56911223344',activo:true,clave:'demo123'},
    {id:'r4',nombre:'Luis Torres',rol:'residente',unidad_id:'d4',rut:'14.567.890-1',email:'ltorres@demo.cl',activo:true,clave:'demo123'},
    {id:'r5',nombre:'Patricia Silva',rol:'presidente',unidad_id:'d5',rut:'15.678.901-2',email:'psilva@demo.cl',activo:true,clave:'demo123'},
    {id:'r6',nombre:'Roberto Castro',rol:'residente',unidad_id:'d6',rut:'16.789.012-3',email:'rcastro@demo.cl',activo:true,clave:'demo123'},
    {id:'r7',nombre:'Carmen López',rol:'residente',unidad_id:'d7',rut:'17.890.123-4',email:'clopez@demo.cl',activo:true,clave:'demo123'},
    {id:'r8',nombre:'Claudia Vega',rol:'residente',unidad_id:'d8',rut:'18.901.234-5',email:'cvega@demo.cl',activo:false,clave:'demo123'},
    {id:'r9',nombre:'Pedro Rojas',rol:'conserje',unidad_id:null,rut:'19.012.345-6',email:'projas@demo.cl',activo:true,phone:'+56912345678'},
  ];
  const demoPagos=[
    {id:'p1',usuario_id:'r1',unidad_id:'d1',amount:88000,base_amount:88000,date:hoy,month:m,method:'Transferencia',registrado_por:'María González'},
    {id:'p2',usuario_id:'r3',unidad_id:'d3',amount:105000,base_amount:105000,date:hoy,month:m,method:'Transferencia',registrado_por:'María González'},
    {id:'p3',usuario_id:'r5',unidad_id:'d5',amount:88000,base_amount:88000,date:hoy,month:m,method:'Efectivo',registrado_por:'María González'},
    {id:'p4',usuario_id:'r7',unidad_id:'d7',amount:115000,base_amount:115000,date:hoy,month:m,method:'Transferencia',registrado_por:'María González'},
    {id:'p5',usuario_id:'r6',unidad_id:'d6',amount:82000,base_amount:82000,date:hoy,month:m,method:'Transferencia',registrado_por:'María González'},
    {id:'p6',usuario_id:'r2',unidad_id:'d2',amount:82000,base_amount:82000,date:`${mesAnterior}-28`,month:mesAnterior,method:'Transferencia',registrado_por:'María González'},
    {id:'p7',usuario_id:'r4',unidad_id:'d4',amount:82000,base_amount:82000,date:`${mesAnterior}-15`,month:mesAnterior,method:'Efectivo',registrado_por:'María González'},
    {id:'p8',usuario_id:'r1',unidad_id:'d1',amount:88000,base_amount:88000,date:`${mesAnterior}-10`,month:mesAnterior,method:'Transferencia',registrado_por:'María González'},
    {id:'p9',usuario_id:'r2',unidad_id:'d2',amount:82000,base_amount:82000,date:`${mesDosAtras}-20`,month:mesDosAtras,method:'Transferencia',registrado_por:'María González'},
    {id:'p10',usuario_id:'r3',unidad_id:'d3',amount:105000,base_amount:105000,date:`${mesDosAtras}-18`,month:mesDosAtras,method:'Transferencia',registrado_por:'María González'},
  ];
  const demoGastos=[
    {id:'e1',cat_id:'limpieza',label:'Aseo y limpieza',icon:'🧹',amount:320000,date:hoy,month:m,description:'Empresa CleanPro — mensual',prorate:true},
    {id:'e2',cat_id:'electricidad',label:'Electricidad áreas comunes',icon:'💡',amount:85000,date:hoy,month:m,description:'CGE — factura',prorate:true},
    {id:'e3',cat_id:'agua',label:'Agua potable',icon:'💧',amount:42000,date:hoy,month:m,description:'Sanitaria — consumo',prorate:true},
    {id:'e4',cat_id:'mantenimiento',label:'Mantención ascensor',icon:'🛗',amount:95000,date:hoy,month:m,description:'OTIS Chile — contrato mensual',prorate:false},
    {id:'e5',cat_id:'seguro',label:'Seguro incendio y sismo',icon:'🛡️',amount:58000,date:`${mesAnterior}-15`,month:mesAnterior,description:'Mapfre Chile',prorate:false},
    {id:'e6',cat_id:'limpieza',label:'Aseo y limpieza',icon:'🧹',amount:320000,date:`${mesAnterior}-01`,month:mesAnterior,description:'CleanPro — mensual',prorate:true},
    {id:'e7',cat_id:'jardineria',label:'Jardinería',icon:'🌿',amount:65000,date:`${mesAnterior}-10`,month:mesAnterior,description:'Verde Total SpA',prorate:false},
  ];
  const demoMultas=[
    {id:'m1',unidad_id:'d6',usuario_id:'r6',amount:30000,reason:'Ruido excesivo después de las 22:00h',date:`${mesAnterior}-20`,month:mesAnterior,status:'pendiente'},
    {id:'m2',unidad_id:'d8',usuario_id:'r8',amount:15000,reason:'Mascotas en área común sin correa',date:`${mesDosAtras}-12`,month:mesDosAtras,status:'pagada'},
    {id:'m3',unidad_id:'d4',usuario_id:'r4',amount:20000,reason:'Uso indebido de estacionamiento de visitas',date:hoy,month:m,status:'pendiente'},
  ];
  const demoTrabajadores=[
    {id:'w1',nombre:'Pedro Álvarez',rut:'10.111.222-3',rol:'Conserje',tipo:'tiempo_completo',gross_salary:680000,afp_type:'Habitat',health_type:'Fonasa',activo:true,start_date:'2023-01-01'},
    {id:'w2',nombre:'Rosa Contreras',rut:'11.222.333-5',rol:'Aseo',tipo:'tiempo_parcial',gross_salary:420000,afp_type:'Capital',health_type:'Fonasa',activo:true,start_date:'2023-06-15'},
  ];
  const demoAlertas=[
    {id:'a1',tipo:'mantencion',titulo:'Mantención ascensor programada',descripcion:'Ascensor fuera de servicio el próximo miércoles de 9:00 a 13:00.',date:new Date(Date.now()+7*864e5).toISOString().split('T')[0],time:'08:00',status:'activa'},
    {id:'a2',tipo:'aviso',titulo:'Cobro gastos comunes — vence el 10',descripcion:'Último día de pago sin recargo. Transferencia a cuenta del edificio.',date:hoy,time:'09:00',status:'activa'},
    {id:'a3',tipo:'seguridad',titulo:'Actualización código de acceso',descripcion:'Nuevo código puerta estacionamiento: 4512*',date:hoy,time:'14:30',status:'activa'},
    {id:'a4',tipo:'aviso',titulo:'Reunión de comité',descripcion:'Reunión ordinaria el día 15 a las 19:00 en sala de reuniones.',date:new Date(Date.now()+10*864e5).toISOString().split('T')[0],time:'19:00',status:'activa'},
  ];
  const demoVotaciones=[
    {id:'v1',titulo:'Presupuesto pintura fachada 2025',descripcion:'Se propone pintar la fachada con presupuesto de $4.800.000.',opciones:JSON.stringify(['Aprobar','Rechazar','Posponer para 2026']),fecha_inicio:mesAnterior+'-01',fecha_cierre:new Date(Date.now()+15*864e5).toISOString().split('T')[0],estado:'activa',creada_por:'Patricia Silva'},
    {id:'v2',titulo:'Cámara de seguridad en entrada peatonal',descripcion:'Instalar cámara IP. Costo mensual $18.000 por unidad.',opciones:JSON.stringify(['Aprobar','Rechazar']),fecha_inicio:mesDosAtras+'-01',fecha_cierre:mesAnterior+'-28',estado:'cerrada',creada_por:'Ana Pérez'},
  ];
  const demoVotos=[
    {id:'vt1',votacion_id:'v1',usuario_id:'r1',opcion:'Aprobar',fecha:hoy},
    {id:'vt2',votacion_id:'v1',usuario_id:'r3',opcion:'Aprobar',fecha:hoy},
    {id:'vt3',votacion_id:'v1',usuario_id:'r5',opcion:'Posponer para 2026',fecha:hoy},
    {id:'vt4',votacion_id:'v2',usuario_id:'r1',opcion:'Aprobar',fecha:`${mesAnterior}-20`},
    {id:'vt5',votacion_id:'v2',usuario_id:'r2',opcion:'Aprobar',fecha:`${mesAnterior}-18`},
    {id:'vt6',votacion_id:'v2',usuario_id:'r3',opcion:'Aprobar',fecha:`${mesAnterior}-15`},
    {id:'vt7',votacion_id:'v2',usuario_id:'r5',opcion:'Aprobar',fecha:`${mesAnterior}-10`},
    {id:'vt8',votacion_id:'v2',usuario_id:'r6',opcion:'Rechazar',fecha:`${mesAnterior}-05`},
  ];
  const demoEstac=[
    {id:'es1',numero:'E1',unidad_id:'d1'},{id:'es2',numero:'E2',unidad_id:'d3'},
    {id:'es3',numero:'E3',unidad_id:'d5'},{id:'es4',numero:'E4',unidad_id:'d7'},
    {id:'es5',numero:'E5',unidad_id:null},{id:'es6',numero:'E6',unidad_id:null},
  ];
  const demoBodegas=[
    {id:'bo1',numero:'B1',unidad_id:'d2'},{id:'bo2',numero:'B2',unidad_id:'d3'},
    {id:'bo3',numero:'B3',unidad_id:'d7'},{id:'bo4',numero:'B4',unidad_id:null},
  ];
  const demoMantenimientos=[
    {id:'mt1',nombre:'OTIS Chile — Ascensores',tipo:'ascensor',proveedor:'OTIS Chile S.A.',rut_proveedor:'96.500.000-1',monto:95000,frecuencia:'mensual',start_date:'2024-01-01',end_date:'2025-12-31',ultimo_servicio:`${mesAnterior}-15`,proximo_servicio:new Date(Date.now()+7*864e5).toISOString().split('T')[0],activo:true,descripcion:'Mantención preventiva mensual'},
    {id:'mt2',nombre:'CleanPro — Aseo',tipo:'aseo',proveedor:'CleanPro SpA',rut_proveedor:'77.654.321-K',monto:320000,frecuencia:'mensual',start_date:'2023-06-01',end_date:'2025-05-31',ultimo_servicio:hoy,proximo_servicio:new Date(Date.now()+30*864e5).toISOString().split('T')[0],activo:true,descripcion:'Aseo diario áreas comunes'},
  ];
  const demoDocumentos=[
    {id:'doc1',comunidad_id:'demo',icon:'📄',titulo:'Acta — Cámara entrada peatonal',carpeta:'actas',tipo:'acta_votacion',numero_acta:'VOT-2503',fecha_emision:new Date().toISOString(),emitida_por:'Ana Pérez',votacion_id:'v2'},
    {id:'doc2',comunidad_id:'demo',icon:'📜',titulo:'Reglamento de Copropiedad',descripcion:'Normas vigentes del edificio — versión 2024'},
    {id:'doc3',comunidad_id:'demo',icon:'🔧',titulo:'Contrato OTIS — Ascensores',descripcion:'Contrato mantención vigente 2025'},
    {id:'doc4',comunidad_id:'demo',icon:'🛡️',titulo:'Póliza seguro Mapfre',descripcion:'Seguro incendio y sismo — vence dic 2025'},
  ];
  const demoReservas=[
    {id:'res1',comunidad_id:'demo',usuario_id:'r2',unidad_id:'d2',espacio_id:'sala',fecha:new Date(Date.now()+7*864e5).toISOString().split('T')[0],hora_inicio:'14:00',hora_fin:'18:00',personas:20,descripcion:'Cumpleaños familiar',estado:'confirmada'},
    {id:'res2',comunidad_id:'demo',usuario_id:'r6',unidad_id:'d7',espacio_id:'quincho',fecha:new Date(Date.now()+14*864e5).toISOString().split('T')[0],hora_inicio:'13:00',hora_fin:'19:00',personas:12,descripcion:'Reunión familiar',estado:'pendiente'},
  ];
  const demoAuditLogs=[
    // Ingresos — pagos GC
    {id:'al1',accion:'PAGO_REGISTRADO',detalle:'Depto 101 · María González · $88.000 · Transferencia · Concepto: GC '+m,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-1*3600000).toISOString(),referencia_id:'p1',tabla:'pagos'},
    {id:'al2',accion:'PAGO_REGISTRADO',detalle:'Depto 201 · Ana Pérez · $105.000 · Transferencia · Concepto: GC '+m,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-2*3600000).toISOString(),referencia_id:'p2',tabla:'pagos'},
    {id:'al3',accion:'PAGO_REGISTRADO',detalle:'Depto 301 · Patricia Silva · $88.000 · Efectivo · Concepto: GC '+m,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-3*3600000).toISOString(),referencia_id:'p3',tabla:'pagos'},
    {id:'al4',accion:'PAGO_REGISTRADO',detalle:'Depto 401 · Carmen López · $115.000 · Transferencia · Concepto: GC '+m,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-4*3600000).toISOString(),referencia_id:'p4',tabla:'pagos'},
    {id:'al5',accion:'PAGO_REGISTRADO',detalle:'Depto 302 · Roberto Castro · $82.000 · Transferencia · Concepto: GC '+m,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-5*3600000).toISOString(),referencia_id:'p5',tabla:'pagos'},
    // Egresos — gastos
    {id:'al6',accion:'GASTO_REGISTRADO',detalle:'🧹 Aseo y limpieza · $320.000 · CleanPro SpA · Concepto: Aseo mensual áreas comunes',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-6*3600000).toISOString(),referencia_id:'e1',tabla:'gastos'},
    {id:'al7',accion:'GASTO_REGISTRADO',detalle:'💡 Electricidad áreas comunes · $85.000 · CGE · Concepto: Factura mensual',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-7*3600000).toISOString(),referencia_id:'e2',tabla:'gastos'},
    {id:'al8',accion:'GASTO_REGISTRADO',detalle:'💧 Agua potable · $42.000 · Sanitaria · Concepto: Consumo mensual',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-8*3600000).toISOString(),referencia_id:'e3',tabla:'gastos'},
    {id:'al9',accion:'GASTO_REGISTRADO',detalle:'🛗 Mantención ascensor · $95.000 · OTIS Chile · Concepto: Contrato mensual',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-9*3600000).toISOString(),referencia_id:'e4',tabla:'gastos'},
    // Multas
    {id:'al10',accion:'MULTA_APLICADA',detalle:'Depto 302 · Roberto Castro · $30.000 · Motivo: Ruido excesivo después de las 22:00h',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-10*3600000).toISOString(),referencia_id:'m1',tabla:'multas'},
    {id:'al11',accion:'MULTA_APLICADA',detalle:'Depto 202 · Luis Torres · $20.000 · Motivo: Uso indebido de estacionamiento de visitas',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-11*3600000).toISOString(),referencia_id:'m3',tabla:'multas'},
    // Mes anterior
    {id:'al12',accion:'PAGO_REGISTRADO',detalle:'Depto 102 · Carlos Muñoz · $82.000 · Transferencia · Concepto: GC '+mesAnterior,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-864e5).toISOString(),referencia_id:'p6',tabla:'pagos'},
    {id:'al13',accion:'PAGO_REGISTRADO',detalle:'Depto 202 · Luis Torres · $82.000 · Efectivo · Concepto: GC '+mesAnterior,usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-864e5-3600000).toISOString(),referencia_id:'p7',tabla:'pagos'},
    {id:'al14',accion:'GASTO_REGISTRADO',detalle:'🛡️ Seguro incendio y sismo · $58.000 · Mapfre Chile · Concepto: Prima mensual',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-864e5-7200000).toISOString(),referencia_id:'e5',tabla:'gastos'},
    {id:'al15',accion:'MULTA_APLICADA',detalle:'Depto 402 · Claudia Vega · $15.000 · Motivo: Mascotas en área común sin correa',usuario_nombre:'María González',usuario_rol:'Administrador Externo',created_at:new Date(Date.now()-2*864e5).toISOString(),referencia_id:'m2',tabla:'multas'},
  ];
  const d3c=new Date(Date.now()+3*864e5).toISOString().split('T')[0];
  const d7c=new Date(Date.now()+7*864e5).toISOString().split('T')[0];
  const d10c=new Date(Date.now()+10*864e5).toISOString().split('T')[0];
  const d15c=new Date(Date.now()+15*864e5).toISOString().split('T')[0];
  const d20c=new Date(Date.now()+20*864e5).toISOString().split('T')[0];
  const demoCalendarioComunidad=[
    {id:'cc1',fecha:hoy,titulo:'Cobro gastos comunes — mes en curso',desc:'Fecha límite pago GC.',tipo:'cobro',icon:'💰'},
    {id:'cc2',fecha:d3c,titulo:'Corte de agua — 08:00 a 12:00',desc:'Sanitaria realizará mantención.',tipo:'aviso',icon:'💧'},
    {id:'cc3',fecha:d7c,titulo:'Mantención ascensor OTIS',desc:'Ascensor fuera de servicio 9-13h.',tipo:'mantencion',icon:'🛗'},
    {id:'cc4',fecha:d10c,titulo:'Reunión de comité',desc:'Revisión de cuentas.',tipo:'reunion',icon:'📋'},
    {id:'cc5',fecha:d15c,titulo:'Cierre votación — Pintura fachada',desc:'Último día para votar.',tipo:'votacion',icon:'🗳️'},
    {id:'cc6',fecha:d20c,titulo:'Asamblea ordinaria anual',desc:'Elección de comité, aprobación presupuesto.',tipo:'asamblea',icon:'🏛️'},
  ];
  const usuariosPorRol={
    admin:{id:'r1',nombre:'María González',rol:'admin',unidad_id:null,email:'mgonzalez@demo.cl',clave:'admin123'},
    presidente:{id:'r5',nombre:'Patricia Silva',rol:'presidente',unidad_id:'d5',email:'psilva@demo.cl',clave:'demo123'},
    conserje:{id:'r9',nombre:'Pedro Rojas',rol:'conserje',unidad_id:null,email:'projas@demo.cl',clave:'demo123'},
    tesorero:{id:'r3',nombre:'Ana Pérez',rol:'tesorero',unidad_id:'d3',email:'aperez@demo.cl',clave:'demo123'},
    residente:{id:'r2',nombre:'Carlos Muñoz',rol:'residente',unidad_id:'d2',email:'cmunoz@demo.cl',clave:'demo123'},
  };
  const msgsPorRol={
    admin:'🏢 Demo Administrador — control total de Los Almendros.',
    presidente:'🏛️ Demo Presidente — gobierno y finanzas.',
    tesorero:'💼 Demo Tesorero — gestión financiera.',
    residente:'🏠 Demo Residente — portal de Carlos Muñoz.',
    conserje:'🔑 Demo Conserje — control de acceso y visitas de Pedro Rojas.',
  };
  const viewPorRol={admin:'dashboard',presidente:'dashboard',tesorero:'dashboard',residente:'my_account',conserje:'conserje_dashboard'};
  const currentUser=usuariosPorRol[rol]||usuariosPorRol.admin;
  setState({
    screen:'app',view:viewPorRol[rol]||'dashboard',isDemo:true,demoRol:rol,
    selectedComunidad:{id:'demo',nombre:'Edificio Los Almendros',direccion:'Av. Providencia 1234',ciudad:'Santiago',codigo_acceso:'DEMO2025',activa:true,monto_mantencion:89000},
    currentUser,perfilesRut:[],perfilActivo:0,
    conserjeVisitas:rol==='conserje'?[{id:'vis_demo1',unidad_id:'d2',nombre_visitante:'Juan Pérez',hora_entrada:'09:30',hora_salida:'10:15',motivo:'Familiar',rut_visitante:null,fecha:new Date().toISOString().split('T')[0],created_at:new Date().toISOString()},{id:'vis_demo2',unidad_id:'d5',nombre_visitante:'Empresa Mantención',hora_entrada:'11:00',hora_salida:null,motivo:'Técnico ascensor',rut_visitante:null,fecha:new Date().toISOString().split('T')[0],created_at:new Date().toISOString()}]:[],
    conserjeEstac:rol==='conserje'?[{id:'estac_demo1',numero:1,patente:'BBJK45',unidad_id:'d3',hora_entrada:'10:30',hora_salida:null,fecha:new Date().toISOString().split('T')[0]}]:[],
    demoCalendarioComunidad,
    comunidadData:{unidades:demoUnidades,residentes:demoResidentes,pagos:demoPagos,gastos:demoGastos,
      multas:demoMultas,trabajadores:demoTrabajadores,alertas:demoAlertas,documentos:demoDocumentos,
      votaciones:demoVotaciones,votos:demoVotos,estacionamientos:demoEstac,bodegas:demoBodegas,
      reservas:demoReservas,mantenimientos:demoMantenimientos,auditLogs:demoAuditLogs}
  });
  showAlert(msgsPorRol[rol]||'🎯 Modo demo activo','success');
}


// ── Seguridad: rate limiting y bloqueo por intentos fallidos ──
const _loginAttempts={};
const _MAX_ATTEMPTS=5;
const _LOCK_MS=15*60*1000; // 15 minutos

function _getLockKey(scope){return`login_${scope}_${state.selectedComunidad?.id||'sa'}`;}

function _checkLock(scope){
  const key=_getLockKey(scope);
  const rec=_loginAttempts[key];
  if(!rec)return false;
  if(Date.now()<rec.until){
    const mins=Math.ceil((rec.until-Date.now())/60000);
    showAlert(`Demasiados intentos. Espera ${mins} min.`,'error');
    return true;
  }
  delete _loginAttempts[key];
  return false;
}

function _registerFail(scope){
  const key=_getLockKey(scope);
  if(!_loginAttempts[key])_loginAttempts[key]={count:0,until:0};
  _loginAttempts[key].count++;
  if(_loginAttempts[key].count>=_MAX_ATTEMPTS){
    _loginAttempts[key].until=Date.now()+_LOCK_MS;
    showAlert('Cuenta bloqueada 15 min por múltiples intentos fallidos.','error');
  }else{
    const left=_MAX_ATTEMPTS-_loginAttempts[key].count;
    showAlert(`Clave incorrecta. ${left} intento${left!==1?'s':''} restante${left!==1?'s':''}.`,'error');
  }
}

function _clearFail(scope){delete _loginAttempts[_getLockKey(scope)];}

// Hash SHA-256 del lado cliente (para comparar con hash almacenado en BD)
async function _sha256(text){
  const enc=new TextEncoder();
  const buf=await crypto.subtle.digest('SHA-256',enc.encode(text));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

// Sanitiza texto para prevenir XSS al renderizar en innerHTML
// ── Validadores de inputs ──
function debounce(fn, ms=300){
  let timer;
  return function(...args){clearTimeout(timer);timer=setTimeout(()=>fn.apply(this,args),ms);};
}

function validarRUT(rut){
  if(!rut)return false;
  const clean=rut.replace(/[^0-9kK]/g,'').toUpperCase();
  if(clean.length<8)return false;
  const dv=clean.slice(-1);
  const body=clean.slice(0,-1);
  let sum=0;let mul=2;
  for(let i=body.length-1;i>=0;i--){sum+=parseInt(body[i])*mul;mul=mul===7?2:mul+1;}
  const exp=(11-sum%11)%11;
  const calc=exp===10?'K':exp===11?'0':String(exp);
  return calc===dv;
}
function validarEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email||'');
}
function validarMonto(v){
  const n=Number(String(v||'0').replace(/\./g,'').replace(/,/g,'.'));
  return !isNaN(n)&&n>=0;
}

function sanitize(str){
  if(str==null)return'';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// Timeout de sesión: 2 horas de inactividad
let _sessionTimer=null;
function _resetSessionTimer(){
  if(_sessionTimer)clearTimeout(_sessionTimer);
  if(state.screen!=='login'){
    _sessionTimer=setTimeout(()=>{
      showAlert('Sesión expirada por inactividad.','error');
      setTimeout(()=>window.logout(),2500);
    },2*60*60*1000);
  }
}
['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,_resetSessionTimer,{passive:true}));

// Cerrar modal con tecla Escape
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && state.modal) {
    setState({modal: null});
  }
});

// window.doSuperLogin ya no es necesario: el acceso de superadmin usa
// el mismo window.doLogin() (correo + contraseña) que el resto de los roles.
// Se deja como alias por compatibilidad con cualquier referencia antigua.
window.doSuperLogin=window.doLogin;

window.doEnviarAlertaComunidadModal=async(comunidadId,comunidadNombre)=>{
  const tipo=document.getElementById('saAlertaTipoM')?.value||'aviso';
  const titulo=document.getElementById('saAlertaTituloM')?.value?.trim();
  const mensaje=document.getElementById('saAlertaMensajeM')?.value?.trim();
  const fecha=document.getElementById('saAlertaFechaM')?.value||today();
  if(!titulo||!mensaje){showAlert('Título y mensaje son obligatorios','error');return;}
  setState({loading:true});
  try{
    const{error}=await sb.from('alertas').insert({
      comunidad_id:comunidadId,tipo,titulo,descripcion:mensaje,
      date:fecha,time:'08:00',status:'activa'
    });
    if(error)throw error;
    const nueva={tipo,titulo,mensaje,destino:comunidadId,destinoNombre:comunidadNombre,fecha:new Date().toLocaleDateString('es-CL')};
    setState({loading:false,modal:null,saAlertasEnviadas:[nueva,...(state.saAlertasEnviadas||[])]});
    showAlert('✅ Alerta enviada a '+comunidadNombre,'success');
  }catch(e){setState({loading:false});showAlert('Error al enviar','error');console.error(e);}
};

window.cargarDocumentosA=async(comunidadId)=>{
  setState({loading:true});
  try{
    const{data,error}=await sb.from('documentos').select('*').eq('comunidad_id',comunidadId).order('created_at',{ascending:false});
    if(error)throw error;
    const docsPrev=state.saDocumentos||[];
    const docsOtras=docsPrev.filter(d=>d.comunidad_id!==comunidadId);
    setState({loading:false,saDocumentos:[...(data||[]),...docsOtras]});
    showAlert('Documentos cargados','success');
  }catch(e){setState({loading:false});showAlert('Error al cargar documentos','error');console.error(e);}
};

window.cargarDocumentosS=window.cargarDocumentosA;

// ==================== NUEVAS MÉTRICAS AVANZADAS (POLÍTICAS PÚBLICAS) ====================
function predecirRiesgoMora(unitId) {
  const pagos = state.comunidadData.pagos.filter(p => p.unidad_id === unitId);
  if (pagos.length < 3) return { riesgo: "insuficiente", mensaje: "No hay historial suficiente", color: "gray" };
  const ultimos = pagos.sort((a,b) => b.month.localeCompare(a.month)).slice(0,6);
  const mesesUltimos = ultimos.map(p => p.month.slice(5));
  const mesesEsperados = [];
  const d = new Date();
  for (let i = 0; i < 6; i++) {
    const fecha = new Date(d.getFullYear(), d.getMonth() - i, 1);
    mesesEsperados.push(String(fecha.getMonth()+1).padStart(2,'0'));
  }
  let atrasos = 0;
  for (let i = 0; i < mesesEsperados.length; i++) if (!mesesUltimos.includes(mesesEsperados[i])) atrasos++;
  if (atrasos >= 3) return { riesgo: "alto", mensaje: "Ya acumula 3+ meses sin pagar", color: "red" };
  if (atrasos === 2) return { riesgo: "medio", mensaje: "Riesgo de caer en mora crónica", color: "orange" };
  return { riesgo: "bajo", mensaje: "Historial de pagos estable", color: "green" };
}

function calcIVC() {
  const{unidades,residentes,multas,auditLogs}=state.comunidadData;
  const hac = calcHacinamiento(unidades);
  const rot = calcRotacion(residentes, auditLogs);
  const conf = calcConflictos(multas, unidades);
  const morosidad = unidades.filter(u => esUnidadMorosa(u.id)).length / Math.max(unidades.length,1);
  let puntos = 0;
  const pesosHac = { optimo:0, moderado:10, critico:20, severo:25 };
  puntos += pesosHac[hac.nivel] || 0;
  const pesosRot = { estable:0, moderada:10, alta:20, critica:25 };
  puntos += pesosRot[rot.nivel] || 0;
  const pesosConf = { bajo:0, moderado:10, alto:20, critico:25 };
  puntos += pesosConf[conf.nivel] || 0;
  puntos += Math.round(morosidad * 25);
  return Math.min(100, puntos);
}

function getConflictosPorPiso() {
  const { unidades, multas } = state.comunidadData;
  const porPiso = {};
  unidades.forEach(u => { porPiso[u.piso] = { deptos: 0, multas: 0, multados: new Set() }; });
  multas.forEach(m => {
    const u = unidades.find(x => x.id === m.unidad_id);
    if (u) {
      if(!porPiso[u.piso]) porPiso[u.piso] = { deptos:0, multas:0, multados: new Set() };
      porPiso[u.piso].deptos++;
      porPiso[u.piso].multas++;
      porPiso[u.piso].multados.add(m.unidad_id);
    }
  });
  const resultado = Object.entries(porPiso).map(([piso, data]) => ({
    piso: parseInt(piso),
    densidadMultas: data.multas / Math.max(data.deptos,1),
    unidadesConflictivas: data.multados.size
  }));
  return resultado.sort((a,b) => b.densidadMultas - a.densidadMultas);
}

let benchmarkDataGlobal = { region: "RM", promedioMorosidad: 12.5, promedioHacinamiento: 0.06, promedioRotacion: 18, promedioConflictos: 0.5 };
function getBenchmark() {
  const unidades = state.comunidadData.unidades;
  const morosidadActual = unidades.filter(u => esUnidadMorosa(u.id)).length / Math.max(unidades.length,1) * 100;
  const hac = calcHacinamiento(unidades);
  const rot = calcRotacion(state.comunidadData.residentes, state.comunidadData.auditLogs);
  const conf = calcConflictos(state.comunidadData.multas, unidades);
  return {
    morosidad: { actual: morosidadActual.toFixed(1), benchmark: benchmarkDataGlobal.promedioMorosidad, mejor: morosidadActual < benchmarkDataGlobal.promedioMorosidad },
    hacinamiento: { actual: hac.valor ? hac.valor.toFixed(2) : "N/D", benchmark: benchmarkDataGlobal.promedioHacinamiento, mejor: (hac.valor||99) < benchmarkDataGlobal.promedioHacinamiento },
    rotacion: { actual: rot.rotacionPct, benchmark: benchmarkDataGlobal.promedioRotacion, mejor: rot.rotacionPct < benchmarkDataGlobal.promedioRotacion },
    conflictos: { actual: conf.densidad, benchmark: benchmarkDataGlobal.promedioConflictos, mejor: conf.densidad < benchmarkDataGlobal.promedioConflictos }
  };
}

function getRecomendaciones() {
  const rec = [];
  const unidades = state.comunidadData.unidades;
  const morosos = unidades.filter(u => esUnidadMorosa(u.id));
  const conflictosPiso = getConflictosPorPiso();
  const hac = calcHacinamiento(unidades);
  const ivc = calcIVC();
  if (morosos.length > 5) rec.push('🔴 Hay '+morosos.length+' morosos. Programa una reunión con ellos o envía un recordatorio masivo.');
  if (conflictosPiso[0]?.densidadMultas > 1.5) rec.push('⚠️ El piso '+conflictosPiso[0].piso+' concentra muchos conflictos. Sugiere mediación vecinal.');
  if (hac.nivel === 'critico' || hac.nivel === 'severo') rec.push('📦 Hacinamiento crítico. Deriva el caso a la DIDECO para evaluación de subsidio habitacional.');
  if (ivc > 70) rec.push('🚨 El Índice de Vulnerabilidad es alto ('+ivc+'/100). Se recomienda intervención social prioritaria.');
  if (rec.length === 0) rec.push('✅ Todo en orden. Mantén el seguimiento mensual de pagos y revisa las alertas de mantenimiento.');
  return rec.slice(0,4);
}

window.exportarInformePoliticas = () => {
  const com = state.selectedComunidad;
  const unidades = state.comunidadData.unidades;
  const residentes = state.comunidadData.residentes;
  const hac = calcHacinamiento(unidades);
  const rot = calcRotacion(residentes, state.comunidadData.auditLogs);
  const conf = calcConflictos(state.comunidadData.multas, unidades);
  const ivc = calcIVC();
  const morosidad = unidades.filter(u => esUnidadMorosa(u.id)).length / Math.max(unidades.length,1) * 100;
  const deudaTotal = unidades.reduce((s,u) => s + getTotalDeudaUnidad(u.id), 0);
  const html = '<!DOCTYPE html><html><head><meta charset="UTF-8">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; connect-src \'self\' https://ymeydrtkhqhdwjwgfpfx.supabase.co; img-src \'self\' data: blob:; font-src \'self\';">'+
    '<title>Informe comunitario - '+sanitize(com.nombre)+'</title>'+
    '<style>body{font-family:Arial;padding:20px} h1{color:#0F172A} table{border-collapse:collapse;width:100%} th,td{border:1px solid #ccc;padding:8px}</style></head><body>'+
    '<h1>Informe de Diagnóstico Comunitario</h1>'+
    '<p><b>Comunidad:</b> '+sanitize(com.nombre)+' - '+sanitize(com.direccion||'')+'<br><b>Fecha:</b> '+new Date().toLocaleDateString('es-CL')+'<br><b>Unidades totales:</b> '+unidades.length+'<br><b>Residentes activos:</b> '+residentes.length+'</p>'+
    '<h2>Indicadores de Vulnerabilidad</h2>'+
    '<table><tr><th>Indicador</th><th>Valor</th><th>Nivel</th></tr>'+
    '<tr><td>Índice de Vulnerabilidad Comunitaria (IVC)</td><td>'+ivc+'/100</td><td>'+(ivc<30?'Bajo':ivc<60?'Medio':'Alto')+'</td></tr>'+
    '<tr><td>Hacinamiento</td><td>'+(hac.valor ? hac.valor+' p/m²' : 'N/D')+'</td><td>'+hac.label+'</td></tr>'+
    '<tr><td>Rotación de residentes</td><td>'+rot.rotacionPct+'% anual</td><td>'+rot.label+'</td></tr>'+
    '<tr><td>Densidad de conflictos</td><td>'+conf.densidad+' multas/unidad</td><td>'+conf.label+'</td></tr>'+
    '<tr><td>Tasa de morosidad</td><td>'+morosidad.toFixed(1)+'%</td><td>'+(morosidad>15?'Crítica':morosidad>8?'Alta':'Moderada')+'</td></tr>'+
    '<tr><td>Deuda total acumulada</td><td colspan="2">'+fmt(deudaTotal)+'</td></tr>'+
    '</table>'+
    '<h2>Recomendaciones para políticas públicas</h2>'+
    '<ul>'+
    (hac.nivel==='critico'?'<li>⚠️ Alta densidad de hacinamiento. Programa de ampliación de viviendas o subsidio de arriendo.</li>':'')+
    (rot.nivel==='alta'?'<li>🔄 Rotación elevada. Implementar taller de mediación vecinal y estabilización de arriendos.</li>':'')+
    (conf.nivel==='alto'?'<li>⚖️ Conflictos recurrentes. Instalar oficina de convivencia comunitaria.</li>':'')+
    (morosidad>15?'<li>💰 Morosidad crítica. Programa de renegociación de deudas y asistencia financiera.</li>':'')+
    '</ul>'+
    '<p style="margin-top:30px">Documento generado por Vecinoo – plataforma de gestión comunitaria.</p></body></html>';
  const win = window.open();
  if(win){win.document.write(html);win.document.close();win.print();}
  else showAlert('Activa las ventanas emergentes para imprimir el informe','error');
};

window.exportarDatosAnonimos = () => {
  const unidades = state.comunidadData.unidades;
  const residentes = state.comunidadData.residentes;
  const data = {
    fecha_exportacion: new Date().toISOString(),
    comunidad: state.selectedComunidad.nombre,
    comuna: state.selectedComunidad.ciudad,
    indicadores: {
      ivc: calcIVC(),
      hacinamiento: calcHacinamiento(unidades),
      rotacion: calcRotacion(residentes, state.comunidadData.auditLogs||[]),
      conflictos: calcConflictos(state.comunidadData.multas, unidades),
      morosidad_pct: (unidades.filter(u => esUnidadMorosa(u.id)).length / Math.max(unidades.length,1) * 100).toFixed(1),
      deuda_total: unidades.reduce((s,u) => s + getTotalDeudaUnidad(u.id), 0),
    },
    distribucion_pisos: getConflictosPorPiso()
  };
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'datos_anonimos_'+state.selectedComunidad.id+'.json';
  a.click();
  URL.revokeObjectURL(url);
  showAlert('Datos anonimizados exportados. Puedes compartir este archivo con la municipalidad.','success');
};

// ══════════════════════════════════════════════════════════════
//  ROL CONSERJE / MAYORDOMO
// ══════════════════════════════════════════════════════════════
function buildConserje(){
  const{unidades,residentes,alertas,multas,mantenimientos,paquetes}=state.comunidadData;
  const hoy=new Date().toLocaleDateString("es-CL",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  const visitas=state.conserjeVisitas||[];
  const estacs=state.comunidadData?.estacionamientosVisita||[];
  const pqs=paquetes||[];
  const visitasHoy=visitas.filter(v=>v.fecha===new Date().toISOString().split("T")[0]);
  const estacOcupados=estacs.filter(e=>!e.hora_salida);
  const paquetesPendientes=pqs.filter(p=>p.estado==='pendiente').length;
  const alertasActivas=(alertas||[]).filter(a=>a.status==="activa").length;
  const mantPendientes=(mantenimientos||[]).filter(m=>!m.completed).length;
  return`
  <div class="page-header">
    <div><h2>🏢 Panel del Conserje</h2><p>${hoy}</p></div>
    <button class="btn btn-primary" onclick="setState({view:'conserje_visitas'})">🔔 Registrar visita</button>
  </div>
  <div class="metrics" style="grid-template-columns:repeat(5,1fr)">
    <div class="metric" style="cursor:pointer" onclick="setState({view:'conserje_visitas'})">
      <div class="metric-label">Visitas hoy</div><div class="metric-value blue">${visitasHoy.length}</div>
    </div>
    <div class="metric" style="cursor:pointer" onclick="setState({view:'conserje_estac'})">
      <div class="metric-label">Estac. ocupados</div>
      <div class="metric-value ${estacOcupados.length>0?"amber":"green"}">${estacOcupados.length}</div>
    </div>
    <div class="metric" style="cursor:pointer" onclick="setState({view:'conserje_paquetes'})">
      <div class="metric-label">📦 Paquetes pend.</div>
      <div class="metric-value ${paquetesPendientes>0?"gold":"green"}">${paquetesPendientes}</div>
    </div>
    <div class="metric"><div class="metric-label">Alertas activas</div>
      <div class="metric-value ${alertasActivas>0?"red":"green"}">${alertasActivas}</div>
    </div>
    <div class="metric"><div class="metric-label">Mantenciones pend.</div>
      <div class="metric-value amber">${mantPendientes}</div>
    </div>
  </div>
  <div class="card" style="margin-bottom:12px">
    <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:10px">Acciones rápidas</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <button class="btn btn-primary" onclick="setState({view:'conserje_visitas'})">🔔 Nueva visita</button>
      <button class="btn" style="border-color:var(--gold);color:var(--gold2)" onclick="setState({view:'conserje_estac'})">🚗 Estacionamiento</button>
      <button class="btn" style="border-color:#7c3aed;color:#7c3aed" onclick="setState({view:'conserje_paquetes'})">📦 Paquetería</button>
      <button class="btn" onclick="setState({view:'emision_gc'})">📄 Ver / imprimir GC</button>
      <button class="btn" style="border-color:var(--red);color:var(--red)" onclick="setState({view:'community'})">📢 Enviar alerta</button>
    </div>
  </div>
  <div class="grid-2">
  <div class="card" style="margin-bottom:12px">
    <div class="card-header"><span class="card-title">🔔 Últimas visitas</span>
      <button class="btn btn-sm" onclick="setState({view:'conserje_visitas'})">Ver todas</button>
    </div>
    ${visitas.length===0?'<div class="empty">Sin visitas registradas.</div>':
      visitas.slice(0,4).map(v=>{
        const u=unidades.find(x=>x.id===v.unidad_id);
        return`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3f4f6">
          <div style="font-size:20px">👤</div>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:700">${sanitize(v.nombre_visitante)}</div>
            <div style="font-size:11px;color:#6b7280">${deptoLabel(u)} · ${sanitize(v.hora_entrada)}</div>
          </div>
          <span class="badge ${v.hora_salida?"badge-green":"badge-amber"}">${v.hora_salida?"Salió":"En edificio"}</span>
        </div>`;
      }).join("")}
  </div>
  <div class="card" style="margin-bottom:12px">
    <div class="card-header"><span class="card-title">📦 Paquetes recientes</span>
      <button class="btn btn-sm" onclick="setState({view:'conserje_paquetes'})">Ver todos</button>
    </div>
    ${pqs.length===0?'<div class="empty">Sin paquetes registrados.</div>':
      pqs.slice(0,4).map(p=>{
        const u=unidades.find(x=>x.id===p.unidad_id);
        const estLabel={pendiente:'Pendiente',entregado:'Entregado',retirado:'Retirado'}[p.estado]||p.estado;
        const estBadge={pendiente:'badge-amber',entregado:'badge-blue',retirado:'badge-gray'}[p.estado]||'badge-gray';
        return`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3f4f6">
          <div style="font-size:20px">📦</div>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:700">${sanitize(p.proveedor||'Paquete')}</div>
            <div style="font-size:11px;color:#6b7280">${deptoLabel(u)} · ${fmtD(p.fecha)}</div>
          </div>
          <span class="badge ${estBadge}">${estLabel}</span>
        </div>`;
      }).join("")}
  </div>
  </div>
  ${estacOcupados.length>0?`<div class="card">
    <div class="card-header"><span class="card-title">🚗 Estacionamientos ocupados</span></div>
    ${estacOcupados.map(e=>{
      const u=unidades.find(x=>x.id===e.unidad_id);
      return`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6">
        <div><div style="font-size:12px;font-weight:700">Est. ${sanitize(e.numero)}</div>
        <div style="font-size:11px;color:#6b7280">${sanitize(e.hora_entrada)}${e.patente?" · "+sanitize(e.patente):""}</div></div>
        <button class="btn btn-sm btn-primary" onclick="conserjeEstacSalida(this)" data-id="${e.id}">Registrar salida</button>
      </div>`;
    }).join("")}
  </div>`:""}`;
}

function buildConserjeVisitas(){
  const{unidades,residentes}=state.comunidadData;
  const visitas=state.conserjeVisitas||[];
  const unidOpts=unidades.map(u=>{
    const r=residentes.find(x=>x.unidad_id===u.id&&x.activo);
    return`<option value="${u.id}">${deptoLabel(u)}${r?" — "+r.nombre:""}</option>`;
  }).join("");
  return`
  <div class="page-header">
    <div><h2>🔔 Registro de Visitas</h2><p>Notifica al residente y deja registro escrito</p></div>
    <button class="btn btn-sm" onclick="saGoView(this)" data-view="conserje_dashboard">← Panel</button>
  </div>
  <div class="card" style="border-left:4px solid var(--gold);margin-bottom:14px">
    <div class="card-header"><span class="card-title">+ Nueva visita</span></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Depto visitado *</label>
        <select class="form-control" id="visitaUnidad"><option value="">Seleccionar...</option>${unidOpts}</select></div>
      <div class="form-group"><label class="form-label">Nombre del visitante *</label>
        <input class="form-control" id="visitaNombre" placeholder="Nombre completo"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Hora entrada</label>
        <input class="form-control" id="visitaHora" type="time" value="${new Date().toTimeString().slice(0,5)}"></div>
      <div class="form-group"><label class="form-label">Motivo (opcional)</label>
        <input class="form-control" id="visitaMotivo" placeholder="Ej: familiar, delivery..."></div>
    </div>
    <div class="form-group"><label class="form-label">RUT visitante (opcional)</label>
      <input class="form-control" id="visitaRut" placeholder="12.345.678-9"></div>
    <div style="display:flex;gap:12px;justify-content:flex-end;align-items:center;margin-top:8px;flex-wrap:wrap">
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#374151;cursor:pointer">
        <input type="checkbox" id="visitaNotificar" checked style="width:14px;height:14px">
        Notificar al residente en la app
      </label>
      <button class="btn btn-gold" onclick="doRegistrarVisita()">🔔 Registrar visita</button>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><span class="card-title">Historial de visitas</span>
      <span style="font-size:11px;color:#9ca3af">${visitas.length} registros</span>
    </div>
    ${visitas.length===0?'<div class="empty">Sin visitas registradas.</div>':
    "<table><thead><tr><th>Visitante</th><th>Depto</th><th>Entrada</th><th>Salida</th><th>Motivo</th><th>Acción</th></tr></thead><tbody>"+
    visitas.sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(v=>{
      const u=unidades.find(x=>x.id===v.unidad_id);
      return`<tr>
        <td style="font-weight:700">${sanitize(v.nombre_visitante)}</td>
        <td>${deptoLabel(u)}</td>
        <td>${v.hora_entrada}</td>
        <td>${v.hora_salida||"<span style='color:#d97706'>Aún dentro</span>"}</td>
        <td style="font-size:11px;color:#6b7280">${sanitize(v.motivo||"—")}</td>
        <td>${!v.hora_salida?`<button class="btn btn-sm" onclick="conserjeVisitaSalida(this)" data-id="${v.id}">Registrar salida</button>`:""}</td>
      </tr>`;
    }).join("")+"</tbody></table>"}
  </div>`;
}

function buildConserjeEstac(){
  const estacs=state.comunidadData?.estacionamientosVisita||[];
  const totalEst=state.selectedComunidad?.estac_visita??5;
  const ocupados=estacs.filter(e=>!e.hora_salida);
  const libres=Math.max(0,totalEst-ocupados.length);
  const unidades=state.comunidadData?.unidades||[];
  const puedeGestionar=isFullAccess()||isConserje();
  return`
  <div class="page-header">
    <div><h2>🚗 Estacionamientos de Visita</h2>
    <p>${ocupados.length} ocupados · ${libres} disponibles</p></div>
    <button class="btn btn-sm" onclick="saGoView(this)" data-view="${isConserje()?'conserje_dashboard':'dashboard'}">← Panel</button>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
    ${Array.from({length:totalEst},(_,i)=>{
      const e=estacs.find(x=>x.numero===(i+1)&&!x.hora_salida);
      return`<div style="background:${e?"#fef2f2":"#f0fdf4"};border:2px solid ${e?"var(--red)":"var(--green)"};border-radius:10px;padding:12px 16px;min-width:110px;text-align:center">
        <div style="font-size:28px">${e?"🚗":"⬜"}</div>
        <div style="font-size:12px;font-weight:700;color:${e?"var(--red)":"var(--green)"}">Est. ${i+1}</div>
        <div style="font-size:10px;color:#6b7280">${e?sanitize(e.patente||"Sin patente"):"Libre"}</div>
        ${e&&puedeGestionar?`<button class="btn btn-sm" style="margin-top:6px;font-size:10px;border-color:var(--red);color:var(--red)" onclick="conserjeEstacSalida(this)" data-id="${e.id}">Salida</button>`:""}
      </div>`;
    }).join("")}
  </div>
  ${puedeGestionar?`<div class="card" style="border-left:4px solid var(--gold);margin-bottom:14px">
    <div class="card-header"><span class="card-title">+ Registrar entrada</span></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">N° Estacionamiento *</label>
        <select class="form-control" id="estacNum">
          ${Array.from({length:totalEst},(_,i)=>{
            const ocp=estacs.some(x=>x.numero===(i+1)&&!x.hora_salida);
            return`<option value="${i+1}" ${ocp?"disabled":""}>Est. ${i+1} ${ocp?"(ocupado)":"(libre)"}</option>`;
          }).join("")}
        </select></div>
      <div class="form-group"><label class="form-label">Patente (opcional)</label>
        <input class="form-control" id="estacPatente" placeholder="AABB12" style="text-transform:uppercase"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Depto que visita</label>
        <select class="form-control" id="estacUnidad">
          <option value="">Seleccionar...</option>
          ${unidades.map(u=>`<option value="${u.id}">${deptoLabel(u)}</option>`).join("")}
        </select></div>
      <div class="form-group"><label class="form-label">Hora entrada</label>
        <input class="form-control" id="estacHora" type="time" value="${new Date().toTimeString().slice(0,5)}"></div>
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px">
      <button class="btn btn-gold" onclick="doRegistrarEstac()">🚗 Registrar entrada</button>
    </div>
  </div>`:''}
  <div class="card">
    <div class="card-header"><span class="card-title">Registro del día</span></div>
    ${estacs.length===0?'<div class="empty">Sin registros hoy.</div>':
    "<table><thead><tr><th>Est.</th><th>Patente</th><th>Depto</th><th>Entrada</th><th>Salida</th></tr></thead><tbody>"+
    [...estacs].sort((a,b)=>(b.hora_entrada||'').localeCompare(a.hora_entrada||'')).map(e=>{
      const u=unidades.find(x=>x.id===e.unidad_id);
      return`<tr>
        <td style="font-weight:700">Est. ${sanitize(e.numero)}</td>
        <td>${sanitize(e.patente||"—")}</td>
        <td>${u?deptoLabel(u):"—"}</td>
        <td>${sanitize(e.hora_entrada)}</td>
        <td>${e.hora_salida?sanitize(e.hora_salida):"<span style='color:#d97706'>En est.</span>"}</td>
      </tr>`;
    }).join("")+"</tbody></table>"}
  </div>`;
}

function buildConserjePaquetes(){
  const paquetes=state.comunidadData?.paquetes||[];
  const unidades=state.comunidadData?.unidades||[];
  const pendientes=paquetes.filter(p=>p.estado==='pendiente').length;
  const estadoLabel={pendiente:'Pendiente',entregado:'Entregado en depto',retirado:'Retirado por residente'};
  const estadoBadge={pendiente:'badge-amber',entregado:'badge-blue',retirado:'badge-gray'};
  return`
  <div class="page-header">
    <div><h2>📦 Paquetería</h2><p>${pendientes} pendiente${pendientes!==1?'s':''} de entrega</p></div>
    <button class="btn btn-sm" onclick="saGoView(this)" data-view="conserje_dashboard">← Panel</button>
  </div>
  <div class="card" style="border-left:4px solid var(--gold);margin-bottom:14px">
    <div class="card-header"><span class="card-title">+ Registrar paquete</span></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Depto destinatario *</label>
        <select class="form-control" id="paqueteUnidad">
          <option value="">Seleccionar...</option>
          ${unidades.map(u=>`<option value="${u.id}">${deptoLabel(u)}</option>`).join('')}
        </select></div>
      <div class="form-group"><label class="form-label">Proveedor / Empresa *</label>
        <input class="form-control" id="paqueteProveedor" placeholder="Ej: Correos de Chile, Amazon, Falabella..."></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">N° de seguimiento (opcional)</label>
        <input class="form-control" id="paqueteTracking" placeholder="Tracking / guía"></div>
      <div class="form-group"><label class="form-label">Observaciones (opcional)</label>
        <input class="form-control" id="paqueteObs" placeholder="Ej: caja grande, requiere firma..."></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;gap:10px">
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#374151;cursor:pointer">
        <input type="checkbox" id="paqueteNotificar" checked style="width:14px;height:14px">
        Notificar al residente en la app
      </label>
      <button class="btn btn-gold" onclick="doRegistrarPaquete()">📦 Registrar paquete</button>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><span class="card-title">Historial de paquetes</span>
      <span style="font-size:11px;color:#9ca3af">${paquetes.length} registros</span>
    </div>
    ${paquetes.length===0?'<div class="empty">Sin paquetes registrados.</div>':
    '<table><thead><tr><th>Depto</th><th>Proveedor</th><th>Tracking</th><th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead><tbody>'+
    paquetes.map(p=>{
      const u=unidades.find(x=>x.id===p.unidad_id);
      return`<tr>
        <td style="font-weight:700">${deptoLabel(u)}</td>
        <td>${sanitize(p.proveedor||'—')}</td>
        <td style="font-size:11px;color:#6b7280">${sanitize(p.tracking||'—')}</td>
        <td>${fmtD(p.fecha)}</td>
        <td><span class="badge ${estadoBadge[p.estado]||'badge-gray'}">${estadoLabel[p.estado]||p.estado}</span></td>
        <td>
          ${p.estado==='pendiente'?`<button class="btn btn-sm btn-primary" onclick="marcarPaqueteEntregado('${p.id}')">Marcar entregado</button>`:''}
          ${p.estado==='entregado'?`<button class="btn btn-sm btn-success" onclick="marcarPaqueteRetirado('${p.id}')">Marcar retirado</button>`:''}
        </td>
      </tr>`;
    }).join('')+'</tbody></table>'}
  </div>`;
}

function buildConserjeGC(){
  const{unidades,residentes,pagos}=state.comunidadData;
  const m=thisMonth();
  return`
  <div class="page-header">
    <div><h2>📄 GC por Departamento</h2><p>Solo lectura — imprime el GC que necesites</p></div>
    <button class="btn btn-sm" onclick="saGoView(this)" data-view="conserje_dashboard">← Panel</button>
  </div>
  <div class="card">
    <table><thead><tr><th>Depto</th><th>Residente</th><th>GC base</th><th>Estado</th><th>Imprimir</th></tr></thead>
    <tbody>${unidades.map(u=>{
      const r=residentes.find(x=>x.unidad_id===u.id&&x.activo);
      const pago=pagos.find(p=>p.unidad_id===u.id&&p.month===m);
      return`<tr>
        <td style="font-weight:700">${deptoLabel(u)}</td>
        <td>${sanitize(r?.nombre||"—")}</td>
        <td style="font-weight:700">${fmt(u.monthly_fee||0)}</td>
        <td><span class="badge ${pago?"badge-green":"badge-amber"}">${pago?"✅ Pagado":"⏳ Pendiente"}</span></td>
        <td><button class="btn btn-sm" onclick="imprimirGCConserje('${u.id}')">🖨️ Imprimir</button></td>
      </tr>`;
    }).join("")}</tbody></table>
  </div>`;
}

// ── Helpers ──
window.doRegistrarVisita=function(){
  const unidId=document.getElementById("visitaUnidad")?.value;
  const nombre=document.getElementById("visitaNombre")?.value?.trim();
  const hora=document.getElementById("visitaHora")?.value||new Date().toTimeString().slice(0,5);
  const motivo=document.getElementById("visitaMotivo")?.value?.trim();
  const rut=document.getElementById("visitaRut")?.value?.trim();
  const notif=document.getElementById("visitaNotificar")?.checked;
  if(!unidId||!nombre){showAlert("Depto y nombre del visitante son obligatorios","error");return;}
  const nueva={id:"vis_"+Date.now(),unidad_id:unidId,nombre_visitante:nombre,
    hora_entrada:hora,hora_salida:null,motivo:motivo||null,rut_visitante:rut||null,
    fecha:new Date().toISOString().split("T")[0],created_at:new Date().toISOString()};
  const prev=state.conserjeVisitas||[];
  setState({conserjeVisitas:[nueva,...prev]});
  if(notif){
    const u=state.comunidadData.unidades.find(x=>x.id===unidId);
    const nuevaAlerta={id:"alerta_vis_"+Date.now(),comunidad_id:state.selectedComunidad.id,
      titulo:"Visita para Depto "+(u?.numero||""),
      descripcion:nombre+" llegó a visitarte"+(motivo?" ("+motivo+")":"")+" a las "+hora+".",
      tipo:"visita",status:"activa",created_at:new Date().toISOString()};
    state.comunidadData.alertas=[nuevaAlerta,...(state.comunidadData.alertas||[])];
  }
  ["visitaNombre","visitaMotivo","visitaRut"].forEach(id=>{const el=document.getElementById(id);if(el)el.value="";});
  showAlert("✅ Visita registrada"+(notif?" y residente notificado":""),"success");
  render();
};

// ── Estacionamientos de visita (guardado real en Supabase) ──
window.doRegistrarEstac=async function(){
  const num=document.getElementById("estacNum")?.value;
  const patente=document.getElementById("estacPatente")?.value?.trim().toUpperCase();
  const unidId=document.getElementById("estacUnidad")?.value;
  const hora=document.getElementById("estacHora")?.value||new Date().toTimeString().slice(0,5);
  if(!num){showAlert("Selecciona un estacionamiento","error");return;}
  const{data,error}=await sb.from('estacionamientos_visita').insert({
    comunidad_id:state.selectedComunidad.id,numero:parseInt(num),patente:patente||null,
    unidad_id:unidId||null,hora_entrada:hora,hora_salida:null,fecha:today()
  }).select();
  if(error){showAlert("Error al registrar: "+error.message,"error");return;}
  const estacionamientosVisita=[...data,...(state.comunidadData.estacionamientosVisita||[])];
  const el=document.getElementById("estacPatente");if(el)el.value="";
  setState({comunidadData:{...state.comunidadData,estacionamientosVisita}});
  showAlert("✅ Entrada registrada","success");
};

window.conserjeVisitaSalida=function(btn){
  const id=btn.dataset.id;
  const hora=new Date().toTimeString().slice(0,5);
  setState({conserjeVisitas:(state.conserjeVisitas||[]).map(v=>v.id===id?{...v,hora_salida:hora}:v)});
  showAlert("✅ Salida registrada a las "+hora,"success");render();
};

window.conserjeEstacSalida=async function(btn){
  const id=btn.dataset.id;
  const hora=new Date().toTimeString().slice(0,5);
  const{error}=await sb.from('estacionamientos_visita').update({hora_salida:hora}).eq('id',id);
  if(error){showAlert("Error: "+error.message,"error");return;}
  const estacionamientosVisita=(state.comunidadData.estacionamientosVisita||[]).map(e=>e.id===id?{...e,hora_salida:hora}:e);
  setState({comunidadData:{...state.comunidadData,estacionamientosVisita}});
  showAlert("✅ Salida estacionamiento a las "+hora,"success");
};

// ── Paquetería (guardado real en Supabase) ──
window.doRegistrarPaquete=async function(){
  const unidadId=document.getElementById('paqueteUnidad')?.value;
  const proveedor=document.getElementById('paqueteProveedor')?.value?.trim();
  const tracking=document.getElementById('paqueteTracking')?.value?.trim();
  const obs=document.getElementById('paqueteObs')?.value?.trim();
  const notificar=document.getElementById('paqueteNotificar')?.checked;
  if(!unidadId||!proveedor){showAlert('Completa depto y proveedor','error');return;}
  const{data,error}=await sb.from('paquetes').insert({
    comunidad_id:state.selectedComunidad.id,unidad_id:unidadId,proveedor,
    tracking:tracking||null,observaciones:obs||null,fecha:today(),estado:'pendiente'
  }).select();
  if(error){showAlert('Error al registrar: '+error.message,'error');return;}
  const paquetes=[...data,...(state.comunidadData.paquetes||[])];
  if(notificar){
    const u=state.comunidadData.unidades.find(x=>x.id===unidadId);
    await sb.from('alertas').insert({
      comunidad_id:state.selectedComunidad.id,tipo:'aviso',
      titulo:'📦 Paquete para Depto '+(u?.numero||''),
      descripcion:`Tienes un paquete de ${proveedor}${tracking?' (N° '+tracking+')':''} en conserjería.`,
      date:today(),time:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}),status:'activa'
    });
  }
  ['paqueteProveedor','paqueteTracking','paqueteObs'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  setState({comunidadData:{...state.comunidadData,paquetes}});
  showAlert('✅ Paquete registrado'+(notificar?' y residente notificado':''),'success');
};
window.marcarPaqueteEntregado=async function(id){
  const{error}=await sb.from('paquetes').update({estado:'entregado'}).eq('id',id);
  if(error){showAlert('Error: '+error.message,'error');return;}
  const paquetes=(state.comunidadData.paquetes||[]).map(p=>p.id===id?{...p,estado:'entregado'}:p);
  setState({comunidadData:{...state.comunidadData,paquetes}});
  showAlert('✅ Paquete marcado como entregado','success');
};
window.marcarPaqueteRetirado=async function(id){
  const{error}=await sb.from('paquetes').update({estado:'retirado'}).eq('id',id);
  if(error){showAlert('Error: '+error.message,'error');return;}
  const paquetes=(state.comunidadData.paquetes||[]).map(p=>p.id===id?{...p,estado:'retirado'}:p);
  setState({comunidadData:{...state.comunidadData,paquetes}});
  showAlert('✅ Paquete retirado por el residente','success');
};


window.imprimirGCConserje=function(unidId){
  const u=(state.comunidadData.unidades||[]).find(x=>x.id===unidId);
  const r=(state.comunidadData.residentes||[]).find(x=>x.unidad_id===unidId&&x.activo);
  const com=state.selectedComunidad;
  const m=thisMonth();
  const multas=(state.comunidadData.multas||[]).filter(x=>x.unidad_id===unidId&&x.status==="pendiente");
  const totalMultas=multas.reduce((s,x)=>s+x.amount,0);
  const total=(u?.monthly_fee||0)+totalMultas;
  const html="<!DOCTYPE html><html><head><meta charset='UTF-8'><title>GC Depto "+sanitize(u?.numero)+"</title>"+
    "<style>body{font-family:Arial;padding:30px;max-width:500px;margin:0 auto}h1{color:#0F172A;font-size:20px}.row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}.total{font-weight:700;font-size:16px}.footer{margin-top:30px;font-size:11px;color:#9ca3af;text-align:center}</style>"+
    "</head><body>"+
    "<h1>Liquidación de Gastos Comunes</h1>"+
    "<p><b>"+sanitize(com?.nombre||"")+"</b><br>"+sanitize(com?.direccion||"")+"</p>"+
    "<p>Departamento: <b>"+sanitize(u?.numero||"")+"</b>"+(r?" · "+sanitize(r.nombre):"")+"<br>Período: <b>"+sanitize(m)+"</b><br>Fecha: "+new Date().toLocaleDateString("es-CL")+"</p>"+
    "<div class='row'><span>GC Base</span><span>"+fmt(u?.monthly_fee||0)+"</span></div>"+
    multas.map(x=>"<div class='row'><span>Multa: "+sanitize(x.reason||"Infracción")+"</span><span>"+fmt(x.amount)+"</span></div>").join("")+
    "<div class='row total'><span>TOTAL A PAGAR</span><span>"+fmt(total)+"</span></div>"+
    "<div class='footer'>Documento generado por Vecinoo · vecinoo.cl · "+new Date().toLocaleString("es-CL")+"</div>"+
    "</body></html>";
  const win=window.open("","_blank","width=600,height=700");
  if(win){win.document.write(html);win.document.close();win.print();}
  else showAlert("Activa las ventanas emergentes para imprimir","error");
};

// ══════════════════════════════════════════════════════════════
//  SISTEMA DE PAGO — FLOW.CL
// ══════════════════════════════════════════════════════════════

