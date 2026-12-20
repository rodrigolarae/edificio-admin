// Vecinoo — Asistente de comunidad, importación CSV, ingreso y sesión. (Archivo 8 de 12; index.html los carga en orden.)
function toggleForm(id,show=null){const f=document.getElementById(id);if(!f)return;f.style.display=show===null?(f.style.display==='none'?'block':'none'):show?'block':'none';}

// ═══════════════════════════════════
//  WIZARD ACTIONS
// ═══════════════════════════════════
window.iniciarWizard=()=>{
  setState({view:'sa_nueva',wizard:{step:1,datos:{},inventario:{deptos:[],estacs:[],bods:[],numDeptos:0,numEstacs:0,numBodegas:0},asignaciones:{}}});
};
window.setWizardStep=step=>{setState({wizard:{...state.wizard,step}});};

window.wizardStep1Next=()=>{
  const datos={
    nombre:document.getElementById('w1_nombre').value.trim(),
    codigo:document.getElementById('w1_codigo').value.trim().toUpperCase(),
    direccion:document.getElementById('w1_dir').value,
    ciudad:document.getElementById('w1_ciudad').value,
    region:document.getElementById('w1_region').value,
    plan:document.getElementById('w1_plan').value,
    impl:parseInt(document.getElementById('w1_impl').value)||0,
    mant:parseInt(document.getElementById('w1_mant').value)||0,
    notas:document.getElementById('w1_notas').value,
    adminNombre:document.getElementById('w1_adminNombre').value.trim(),
    adminEmail:document.getElementById('w1_adminEmail').value.trim(),
    adminPhone:document.getElementById('w1_adminPhone').value,
  };
  if(!datos.nombre||!datos.codigo||!datos.adminNombre||!datos.adminEmail){showAlert('Completa los campos obligatorios (*)','error');return;}
  setState({wizard:{...state.wizard,step:2,datos}});
};

window.wizardGenerarInventario=()=>{
  const numDeptos=parseInt(document.getElementById('w2_deptos').value)||0;
  const numEstacs=parseInt(document.getElementById('w2_estacs').value)||0;
  const numBodegas=parseInt(document.getElementById('w2_bodegas').value)||0;
  if(numDeptos<1){showAlert('Ingresa al menos 1 departamento','error');return;}
  const inv=generarInventario(numDeptos,numEstacs,numBodegas);
  setState({wizard:{...state.wizard,inventario:{...inv,numDeptos,numEstacs,numBodegas}}});
  showAlert(`✓ Inventario generado: ${numDeptos} deptos, ${numEstacs} estac., ${numBodegas} bodegas`);
};

window.toggleAsignacion=(deptoNumero,tipo,itemLabel)=>{
  const asig={...state.wizard.asignaciones};
  if(!asig[deptoNumero])asig[deptoNumero]={estacs:[],bods:[]};
  const list=tipo==='estac'?asig[deptoNumero].estacs:asig[deptoNumero].bods;
  const idx=list.indexOf(itemLabel);
  if(idx>=0)list.splice(idx,1);else list.push(itemLabel);
  setState({wizard:{...state.wizard,asignaciones:asig}});
};

// ═══════════════════════════════════
//  IMPORTACIÓN MASIVA CSV / XLSX
// ═══════════════════════════════════

// ── Columnas esperadas por tipo de plantilla ──
const CSV_COLS_COMPLETO=['edificio','depto','piso','metros_cuadrados','gc_mensual','estacionamiento','bodega','residente_nombre','residente_rut','residente_email','residente_telefono'];
const CSV_COLS_UNIDADES=['edificio','depto','piso','metros_cuadrados','gc_mensual','estacionamiento','bodega'];
const CSV_COLS_RESIDENTES=['edificio','depto','residente_nombre','residente_rut','residente_email','residente_telefono'];

// ── Descarga plantilla CSV ──
window.descargarPlantillaCSV=tipo=>{
  let header,rows,filename;
  if(tipo==='completo'){
    header=CSV_COLS_COMPLETO;
    rows=[
      ['Torre A','101','1','55','120000','E-101','B-101','María González','12.345.678-9','mgonzalez@email.cl','+56912345678'],
      ['Torre A','102','1','48','105000','E-102','','Pedro Soto','9.876.543-2','psoto@email.cl','+56987654321'],
      ['Torre B','101','1','55','120000','','B-201','Ana Muñoz','15.432.198-7','amunoz@email.cl',''],
    ];
    filename='plantilla_completa_vecinoo.csv';
  }else if(tipo==='unidades'){
    header=CSV_COLS_UNIDADES;
    rows=[
      ['Torre A','101','1','55','120000','E-101','B-101'],
      ['Torre A','102','1','48','105000','E-102',''],
      ['Torre B','101','1','55','120000','','B-201'],
    ];
    filename='plantilla_unidades_vecinoo.csv';
  }else{
    header=CSV_COLS_RESIDENTES;
    rows=[
      ['Torre A','101','María González','12.345.678-9','mgonzalez@email.cl','+56912345678'],
      ['Torre B','101','Pedro Soto','9.876.543-2','psoto@email.cl','+56987654321'],
    ];
    filename='plantilla_residentes_vecinoo.csv';
  }
  // BOM para que Excel lo abra en UTF-8 correctamente.
  // Se usa ";" como separador porque Excel en configuración regional de Chile
  // (y la mayoría de Latinoamérica/España) usa la coma como separador decimal,
  // así que espera punto y coma para separar columnas en un CSV.
  const bom='\uFEFF';
  const csv=bom+[header,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const a=document.createElement('a');
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  a.download=filename;
  a.click();
};

// ── Parser CSV puro (sin dependencias) ──
function parseCSVText(text){
  // Normalizar saltos de línea y quitar BOM
  text=text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\r/g,'\n');
  const lines=text.trim().split('\n');
  if(lines.length<2)return{rows:[],headers:[]};
  // Detecta si el archivo viene separado por "," o ";" (Excel en español usa ";")
  const primeraLinea=lines[0];
  const delim=(primeraLinea.split(';').length>=primeraLinea.split(',').length)?';':',';
  const parseRow=line=>{
    const res=[]; let cur=''; let inQ=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(c==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++;}else inQ=!inQ;}
      else if(c===delim&&!inQ){res.push(cur.trim());cur='';}
      else cur+=c;
    }
    res.push(cur.trim());
    return res;
  };
  const headers=parseRow(lines[0]).map(h=>h.toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_]/g,''));
  const rows=[];
  for(let i=1;i<lines.length;i++){
    if(!lines[i].trim())continue;
    const vals=parseRow(lines[i]);
    const obj={};
    headers.forEach((h,idx)=>obj[h]=vals[idx]??'');
    rows.push(obj);
  }
  return{rows,headers};
}

// ── Validar y normalizar filas ──
function validarFilasCSV(rows,headers){
  const errors=[];
  const tieneResidente=headers.some(h=>h.includes('residente')||h==='nombre'||h==='rut');
  const tieneUnidad=headers.includes('depto')||headers.includes('numero')||headers.includes('unidad');

  if(!tieneUnidad&&!tieneResidente){
    errors.push('No se encontraron columnas reconocidas. Usa la plantilla descargable.');
    return{valid:[],errors};
  }

  // Normalizar nombres de columna flexibles
  const col=(row,alts)=>{
    for(const a of alts){if(row[a]!==undefined&&row[a]!=='')return String(row[a]).trim();}
    return '';
  };

  const valid=[];
  const vistos=new Set();
  rows.forEach((row,i)=>{
    const rowNum=i+2; // +2: encabezado es fila 1, datos desde fila 2
    const depto=col(row,['depto','numero','n_depto','departamento','unidad']);
    if(!depto){errors.push(`Fila ${rowNum}: número de depto vacío`);return;}
    const edificio=col(row,['edificio','torre','bloque','edificio_nombre']);
    const claveDepto=edificio.toLowerCase()+'|'+depto;
    if(vistos.has(claveDepto)){errors.push(`Fila ${rowNum}: el depto ${depto} está repetido${edificio?' en '+edificio:''} (se omitió)`);return;}
    vistos.add(claveDepto);

    const piso=col(row,['piso','floor','nivel']);
    const sqm=col(row,['metros_cuadrados','m2','sqm','superficie','metros']);
    const gc=col(row,['gc_mensual','gasto_comun','monthly_fee','gc','gastos_comunes']);
    const estac=col(row,['estacionamiento','parking','estac','estacionamiento_num']);
    const bod=col(row,['bodega','storage','bod','bodega_num']);
    const nombre=col(row,['residente_nombre','nombre','nombre_residente','propietario']);
    const rut=col(row,['residente_rut','rut','rut_residente']);
    const email=col(row,['residente_email','email','correo','email_residente']);
    const telefono=col(row,['residente_telefono','telefono','phone','tel','celular']);
    const clave=col(row,['residente_clave','clave','password','contrasena']);

    // Validaciones de formato
    if(gc&&isNaN(Number(String(gc).replace(/\./g,'').replace(/,/g,'')))){
      errors.push(`Fila ${rowNum} (depto ${depto}): GC mensual debe ser número`);
    }
    if(sqm&&isNaN(Number(sqm))){
      errors.push(`Fila ${rowNum} (depto ${depto}): m² debe ser número`);
    }

    valid.push({edificio,depto,piso:piso||'1',sqm:sqm||'',gc:gc||'0',estac,bod,nombre,rut,email,telefono,clave});
  });

  return{valid,errors};
}

// ── Manejo de archivo subido ──
window.handleCSVFile=async(input,context)=>{
  const file=input.files[0];
  if(!file)return;
  setState({_csvPreview:null,_csvErrors:[]});
  try{
    let text;
    if(file.name.endsWith('.csv')){
      text=await file.text();
    }else{
      // XLSX: usar SheetJS si está disponible, sino avisar
      if(typeof XLSX==='undefined'){
        setState({_csvErrors:['Para archivos Excel, instala el soporte XLSX o usa formato CSV. Guarda tu archivo como CSV desde Excel: Archivo → Guardar como → CSV UTF-8.']});
        return;
      }
      const buf=await file.arrayBuffer();
      const wb=XLSX.read(buf,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      text=XLSX.utils.sheet_to_csv(ws);
    }
    const{rows,headers}=parseCSVText(text);
    if(rows.length===0){setState({_csvErrors:['Archivo vacío o sin datos válidos']});return;}
    const{valid,errors}=validarFilasCSV(rows,headers);
    if(errors.length>0&&valid.length===0){
      setState({_csvErrors:errors});return;
    }
    setState({_csvPreview:valid,_csvErrors:errors});
  }catch(e){
    setState({_csvErrors:['Error al leer el archivo: '+e.message]});
  }
};

window.handleCSVDrop=async(event,context)=>{
  event.preventDefault();
  event.currentTarget.style.borderColor='#d1d5db';
  event.currentTarget.style.background='';
  const file=event.dataTransfer.files[0];
  if(!file)return;
  const input={files:[file],name:file.name};
  await window.handleCSVFile({files:[file],name:file.name},context);
};

// ── Aplicar CSV al wizard (convierte filas en inventario del wizard) ──
window.aplicarCSVAlWizard=()=>{
  const rows=state._csvPreview||[];
  if(!rows.length)return;

  const DEPTOS_POR_PISO=6;
  const deptos=rows.map(r=>{
    const piso=parseInt(r.piso)||Math.ceil(rows.indexOf(r)/DEPTOS_POR_PISO)+1;
    const numero=r.depto;
    const label=`${numero}`;
    return{numero,label,piso,sqm:r.sqm||'',monthly_fee:r.gc||0,estac:r.estac||'',bod:r.bod||''};
  });

  // Estacs y bodegas únicos desde las filas
  const estacSet=new Set(rows.map(r=>r.estac).filter(Boolean));
  const bodSet=new Set(rows.map(r=>r.bod).filter(Boolean));
  const estacs=[...estacSet].map(e=>({label:e,numero:e}));
  const bods=[...bodSet].map(b=>({label:b,numero:b}));

  // Asignaciones automáticas desde el CSV
  const asignaciones={};
  rows.forEach(r=>{
    if(r.estac||r.bod){
      asignaciones[r.depto]={estacs:r.estac?[r.estac]:[],bods:r.bod?[r.bod]:[]};
    }
  });

  // Residentes embebidos en el CSV
  const residentes=rows.filter(r=>r.nombre).map(r=>({
    depto:r.depto,nombre:r.nombre,rut:r.rut,email:r.email,telefono:r.telefono
  }));

  setState({
    wizard:{
      ...state.wizard,
      inventario:{
        ...state.wizard.inventario,
        deptos,estacs,bods,
        numDeptos:deptos.length,numEstacs:estacs.length,numBodegas:bods.length
      },
      asignaciones,
      residentes_csv:residentes, // guardados para crear en wizardCrearComunidad
      csvTab:'manual' // volver a vista manual para mostrar preview
    },
    _csvPreview:null,_csvErrors:[]
  });
  showAlert(`✅ ${deptos.length} unidades cargadas${residentes.length>0?`, ${residentes.length} residentes listos`:''}. Revisa el resumen y continúa.`);
  setWizardStep(3);
};

// ── Importación en comunidad EXISTENTE ──
window.abrirImportacionExistente=comunidadId=>{
  setState({modal:{type:'importar_csv',comunidadId}});
};

window.aplicarCSVExistente=async comunidadId=>{
  const rows=state._csvPreview||[];
  if(!rows.length){showAlert('Primero carga un archivo CSV','error');return;}
  setState({loading:true});
  try{
    const{data:unidades}=await sb.from('unidades').select('id,numero,edificio_id').eq('comunidad_id',comunidadId);
    const unitMap={};
    (unidades||[]).forEach(u=>{unitMap[(u.edificio_id||'')+'|'+u.numero]=u.id;});
    // Edificios ya existentes (por nombre); los que falten se crean al vuelo
    const{data:edifExist}=await sb.from('edificios').select('id,nombre').eq('comunidad_id',comunidadId);
    const edifMap={};
    (edifExist||[]).forEach(e=>{edifMap[e.nombre.toLowerCase()]=e.id;});

    let creadas=0,actualizadas=0,residentes_creados=0,errores=[];

    for(const row of rows){
      // Edificio de la fila (si el archivo lo trae): se busca por nombre y, si no existe, se crea
      let edificioId=null;
      const nomEd=(row.edificio||'').trim();
      if(nomEd){
        edificioId=edifMap[nomEd.toLowerCase()]||null;
        if(!edificioId){
          const{data:nuevoEd,error:errEd}=await sb.from('edificios').insert({comunidad_id:comunidadId,nombre:nomEd}).select();
          if(errEd||!nuevoEd){errores.push(`Edificio ${nomEd}: ${errEd?.message||'no se pudo crear'}`);continue;}
          edificioId=nuevoEd[0].id;
          edifMap[nomEd.toLowerCase()]=edificioId;
        }
      }
      const ukey=(edificioId||'')+'|'+row.depto;
      const etiquetaDepto=(nomEd?nomEd+' · ':'')+'Depto '+row.depto;
      let unitId=unitMap[ukey];

      // Crear unidad si no existe
      if(!unitId){
        const gcNum=Number(String(row.gc||'0').replace(/\./g,'').replace(/,/g,''))||0;
        const sqmNum=Number(row.sqm)||null;
        const{data:newUnit,error}=await sb.from('unidades').insert({
          comunidad_id:comunidadId,edificio_id:edificioId,numero:row.depto,piso:parseInt(row.piso)||1,
          monthly_fee:gcNum,sqm:sqmNum
        }).select();
        if(error){errores.push(`${etiquetaDepto}: ${error.message}`);continue;}
        unitId=newUnit[0].id;
        unitMap[ukey]=unitId;
        creadas++;

        // Crear estac si viene en el CSV
        if(row.estac){
          await sb.from('estacionamientos').upsert({comunidad_id:comunidadId,numero:row.estac,unidad_id:unitId},{onConflict:'comunidad_id,numero'});
        }
        if(row.bod){
          await sb.from('bodegas').upsert({comunidad_id:comunidadId,numero:row.bod,unidad_id:unitId},{onConflict:'comunidad_id,numero'});
        }
      }else{
        // Actualizar GC y m² si vienen en el CSV
        const updates={};
        if(row.gc)updates.monthly_fee=Number(String(row.gc).replace(/\./g,'').replace(/,/g,''))||0;
        if(row.sqm)updates.sqm=Number(row.sqm)||null;
        if(Object.keys(updates).length){
          await sb.from('unidades').update(updates).eq('id',unitId);
          actualizadas++;
        }
      }

      // Crear residente si viene en el CSV y la unidad no tiene uno
      if(row.nombre&&unitId){
        const{data:existing}=await sb.from('usuarios').select('id').eq('comunidad_id',comunidadId).eq('unidad_id',unitId).maybeSingle();
        if(!existing){
          if(row.email){
            try{
              await crearUsuarioBackend({comunidad_id:comunidadId,unidad_id:unitId,nombre:row.nombre,rut:row.rut||null,email:row.email,telefono:row.telefono||null,rol:'residente'});
              residentes_creados++;
            }catch(e){ errores.push(`${row.nombre}: no se pudo invitar (${e.message})`); }
          }else{
            errores.push(`${row.nombre}: sin correo, no se pudo crear su cuenta de acceso`);
          }
        }
      }
    }

    // Recargar datos de la comunidad
    const comunidadData=await loadComunidadData(comunidadId);
    setState({loading:false,comunidadData,modal:null,_csvPreview:null,_csvErrors:[]});
    showAlert(`✅ Importación completa: ${creadas} unidades nuevas, ${actualizadas} actualizadas, ${residentes_creados} residentes creados${errores.length>0?`. ⚠️ ${errores.length} errores.`:'.'}`, creadas>0||residentes_creados>0?'success':'error');
    if(errores.length)console.warn('CSV errores:',errores);
  }catch(e){
    setState({loading:false});
    showAlert('Error durante la importación: '+e.message,'error');
    console.error(e);
  }
};

window.wizardCrearComunidad=async()=>{
  const{datos,inventario,asignaciones}=state.wizard;
  setState({loading:true});
  // 1. Crear comunidad
  const{data:comData,error:comError}=await sb.from('comunidades').insert({
    nombre:datos.nombre,direccion:datos.direccion,ciudad:datos.ciudad,region:datos.region,
    codigo_acceso:datos.codigo,plan:datos.plan,monto_implementacion:datos.impl,
    monto_mantencion:datos.mant,notas:datos.notas,activa:true,fecha_inicio:today()
  }).select();
  if(comError){setState({loading:false});showAlert('Error: el código ya existe','error');return;}
  const comId=comData[0].id;
  // 2. Crear admin (se le invita por correo, no se le asigna una clave)
  try{
    await crearUsuarioBackend({comunidad_id:comId,nombre:datos.adminNombre,email:datos.adminEmail,telefono:datos.adminPhone||null,rol:'admin'});
  }catch(e){
    setState({loading:false});
    showAlert('La comunidad se creó, pero no se pudo invitar al administrador: '+e.message,'error');
    return;
  }
  // 3. Crear departamentos y mapear número → id
  const deptoMap={};
  for(const d of inventario.deptos){
    const gcNum=d.monthly_fee?Number(String(d.monthly_fee).replace(/\./g,'').replace(/,/g,''))||null:null;
    const sqmNum=d.sqm?Number(d.sqm)||null:null;
    const{data}=await sb.from('unidades').insert({comunidad_id:comId,numero:d.numero,piso:parseInt(d.piso)||1,monthly_fee:gcNum,sqm:sqmNum}).select();
    if(data&&data[0])deptoMap[d.numero]=data[0].id;
  }
  // 4. Crear estacionamientos y asignar
  for(const e of inventario.estacs){
    const depto=Object.keys(asignaciones).find(k=>(asignaciones[k].estacs||[]).includes(e.label));
    const unidad_id=depto?deptoMap[depto]:null;
    await sb.from('estacionamientos').insert({comunidad_id:comId,numero:e.label,unidad_id});
    if(unidad_id){await sb.from('unidades').update({parking:true,parking_num:e.label}).eq('id',unidad_id);}
  }
  // 5. Crear bodegas y asignar
  for(const b of inventario.bods){
    const depto=Object.keys(asignaciones).find(k=>(asignaciones[k].bods||[]).includes(b.label));
    const unidad_id=depto?deptoMap[depto]:null;
    await sb.from('bodegas').insert({comunidad_id:comId,numero:b.label,unidad_id});
    if(unidad_id){await sb.from('unidades').update({storage:true,storage_num:b.label}).eq('id',unidad_id);}
  }
  // 6. Crear residentes desde CSV si vinieron con la importación
  const residentes_csv=state.wizard.residentes_csv||[];
  let residentesInvitados=0,residentesSinCorreo=0;
  for(const r of residentes_csv){
    const unitId=deptoMap[r.depto];
    if(!unitId)continue;
    if(r.email){
      try{
        await crearUsuarioBackend({comunidad_id:comId,unidad_id:unitId,nombre:r.nombre,rut:r.rut||null,email:r.email,telefono:r.telefono||null,rol:'residente'});
        residentesInvitados++;
      }catch(e){ residentesSinCorreo++; console.warn('No se pudo invitar a '+r.nombre+':',e.message); }
    }else{
      residentesSinCorreo++;
    }
  }
  const resMsg=residentesInvitados>0?` y ${residentesInvitados} residentes invitados por correo`:'';
  const comunidades=await loadAllComunidades();
  setState({loading:false,comunidades,view:'sa_dashboard',wizard:{step:1,datos:{},inventario:{deptos:[],estacs:[],bods:[]},asignaciones:{},residentes_csv:[]}});
  showAlert(`🎉 Comunidad "${sanitize(datos.nombre)}" creada con ${inventario.deptos.length} deptos${resMsg}`+(residentesSinCorreo>0?` (${residentesSinCorreo} sin correo, agrégalo después para invitarlos)`:''));
};

// ═══════════════════════════════════
//  SIDEBAR / LOGIN
// ═══════════════════════════════════
window.openSidebar=()=>{document.getElementById('mainSidebar')?.classList.add('open');document.getElementById('sidebar-overlay').style.display='block';};
window.closeSidebar=()=>{document.getElementById('mainSidebar')?.classList.remove('open');document.getElementById('sidebar-overlay').style.display='none';};
// ── Formatear RUT visualmente ──
window.formatRutInput=el=>{
  let v=el.value.replace(/[^0-9kK]/g,'').toUpperCase();
  if(v.length>1){
    const dv=v.slice(-1);
    let body=v.slice(0,-1).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
    v=body+'-'+dv;
  }
  el.value=v;
  setState({loginRut:v});
};

// ── Login con Supabase Auth (correo + contraseña) ──
// Sirve tanto para el ingreso normal como para el de administrador de plataforma:
// después de autenticar, cargarSesionActiva() revisa en qué tabla está la persona
// (superadmin, delegados o usuarios) y la lleva a la pantalla que le corresponde.
// ── Llama al backend para crear un usuario e invitarlo por correo ──
// (el navegador nunca crea contraseñas: eso lo hace la persona al recibir el correo)
async function crearUsuarioBackend(payload){
  const{data:{session}}=await sb.auth.getSession();
  if(!session)throw new Error('Tu sesión expiró, vuelve a iniciar sesión');
  const res=await fetch('/api/crear-usuario',{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},
    body:JSON.stringify(payload)
  });
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||'No se pudo crear el usuario');
  return {...data.usuario,_ya_existia:!!data.ya_existia};
}

window.doLogin=async()=>{
  const email=(document.getElementById('emailInput')?.value||'').trim().toLowerCase();
  const clave=(document.getElementById('claveInput')?.value||'').trim();
  if(!email||!clave){showAlert('Ingresa tu correo y tu contraseña','error');return;}
  try {
    checkRateLimit('login_'+email, 5, 15 * 60 * 1000);
  } catch(e) {
    showAlert(e.message, 'error');
    return;
  }
  if(_checkLock('user'))return;
  setState({loading:true});
  try{
    const{data,error}=await sb.auth.signInWithPassword({email,password:clave});
    if(error||!data?.session){
      setState({loading:false});
      _registerFail('user');
      showAlert('Correo o contraseña incorrectos','error');
      return;
    }
    _clearFail('user');
    const ok=await cargarSesionActiva();
    if(!ok){setState({loading:false});}
  }catch(e){setState({loading:false});showAlert('Error al conectar. Verifica tu internet.','error');console.error(e);}
};

// ── Después de iniciar sesión (o al recargar la página con una sesión ya activa):
//    detecta si la cuenta es superadmin, delegado (admin municipal/condominios) o
//    usuario normal (residente/presidente/tesorero/conserje/admin), y arma el estado
//    de la app tal como lo hacía el login antiguo. ──
async function cargarSesionActiva(){
  const{data:{session}}=await sb.auth.getSession();
  if(!session)return false;

  const{data:sa}=await sb.from('superadmin').select('id,nombre').eq('auth_id',session.user.id).maybeSingle();
  if(sa){
    const comunidades=await loadAllComunidades();
    _resetSessionTimer();
    setState({loading:false,screen:'superadmin',isSuperAdmin:true,view:'sa_dashboard',comunidades,currentUser:{...sa,rol:'superadmin'}});
    setTimeout(onAppReady,500);
    return true;
  }

  const{data:del}=await sb.from('delegados').select('id,nombre,rol').eq('auth_id',session.user.id).maybeSingle();
  if(del){
    const comunidades=await loadAllComunidades();
    _resetSessionTimer();
    setState({loading:false,screen:'superadmin',isSuperAdmin:false,isDelegado:true,view:'sa_dashboard',comunidades,currentUser:{...del}});
    setTimeout(onAppReady,500);
    return true;
  }

  const{data:usuarios}=await sb.from('usuarios').select('*').eq('auth_id',session.user.id).eq('activo',true);
  if(usuarios&&usuarios.length){
    const comIds=[...new Set(usuarios.map(u=>u.comunidad_id))];
    const{data:coms}=await sb.from('comunidades').select('*').in('id',comIds);
    const perfiles=usuarios.map(u=>({...u,comunidad:(coms||[]).find(c=>c.id===u.comunidad_id)||null}));

    // Si la persona tiene perfil en más de una comunidad, que elija cuál entrar
    // en vez de mandarla directo a la primera.
    if(perfiles.length>1){
      _resetSessionTimer();
      setState({loading:false,screen:'select_perfil',perfilesRut:perfiles});
      return true;
    }

    const primerPerfil=perfiles[0];
    const comunidadData=await loadComunidadData(primerPerfil.comunidad_id);
    const full=primerPerfil.rol==='admin'||primerPerfil.rol==='presidente'||primerPerfil.rol==='tesorero';
    _resetSessionTimer();
    setState({
      loading:false,screen:'app',
      currentUser:primerPerfil,
      selectedComunidad:primerPerfil.comunidad,
      comunidadData,
      perfilesRut:perfiles,
      perfilActivo:0,
      view:full?'dashboard':'my_account'
    });
    setTimeout(()=>auditLog('SESION_INICIO',`${primerPerfil.nombre} ingresó como ${primerPerfil.rol}`),300);
    setTimeout(onAppReady,1500);
    return true;
  }

  showAlert('Tu cuenta no tiene un perfil asignado todavía. Contacta al administrador.','error');
  await sb.auth.signOut();
  return false;
}

// ── Recuperar contraseña olvidada ──
window.enviarRecuperacion=async()=>{
  const email=(document.getElementById('emailInput')?.value||'').trim().toLowerCase();
  if(!email){showAlert('Escribe tu correo arriba y vuelve a presionar el enlace','error');return;}
  setState({loading:true});
  try{
    const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
    setState({loading:false});
    if(error){showAlert('No se pudo enviar el correo de recuperación','error');return;}
    showAlert('Te enviamos un correo con instrucciones para recuperar tu contraseña','success');
  }catch(e){setState({loading:false});showAlert('Error al conectar. Verifica tu internet.','error');}
};

// ── Definir nueva contraseña (llegando desde el link del correo de recuperación) ──
window.guardarNuevaClave=async()=>{
  const p1=(document.getElementById('nuevaClave1')?.value||'');
  const p2=(document.getElementById('nuevaClave2')?.value||'');
  if(p1.length<8){showAlert('La contraseña debe tener al menos 8 caracteres','error');return;}
  if(p1!==p2){showAlert('Las contraseñas no coinciden','error');return;}
  setState({loading:true});
  try{
    const{error}=await sb.auth.updateUser({password:p1});
    setState({loading:false});
    if(error){showAlert('No se pudo actualizar la contraseña. Vuelve a solicitar el enlace de recuperación.','error');return;}
    showAlert('Contraseña actualizada. Ya puedes iniciar sesión.','success');
    await sb.auth.signOut();
    setState({screen:'login',loginStep:10});
  }catch(e){setState({loading:false});showAlert('Error al conectar. Verifica tu internet.','error');}
};

// ── Entrar a la comunidad elegida en la pantalla de selección inicial ──
window.entrarAPerfil=async idx=>{
  const perfiles=state.perfilesRut||[];
  const p=perfiles[idx];
  if(!p)return;
  setState({loading:true});
  const comunidadData=await loadComunidadData(p.comunidad_id);
  const full=p.rol==='admin'||p.rol==='presidente'||p.rol==='tesorero';
  setState({
    loading:false,screen:'app',
    currentUser:p,
    selectedComunidad:p.comunidad,
    comunidadData,
    perfilActivo:idx,
    view:full?'dashboard':'my_account'
  });
  setTimeout(()=>auditLog('SESION_INICIO',`${p.nombre} ingresó como ${p.rol}`),300);
  setTimeout(onAppReady,1500);
};

function buildSelectPerfil(){
  const perfiles=state.perfilesRut||[];
  const rolLabel={admin:'Administrador',presidente:'Presidente',tesorero:'Tesorero',conserje:'Conserje',residente:'Residente'};
  return`
  <div class="login-wrap">
    <div class="login-box" style="max-width:480px">
      <div class="login-logo"><div>${LOGO_ICON_HTML}</div></div>
      <h2 style="text-align:center;font-size:18px;font-weight:800;color:#0F172A;margin-bottom:4px">¿A cuál comunidad quieres entrar?</h2>
      <p style="text-align:center;font-size:12px;color:#64748b;margin-bottom:20px">Tienes acceso a más de una comunidad con esta cuenta</p>
      ${state.loading?`<div class="loading"><span class="spinner"></span>Cargando...</div>`:
      perfiles.map((p,i)=>{
        const unidad=(p.unidad_id&&state.comunidadData?.unidades||[]).find?.(u=>u.id===p.unidad_id);
        return`<button onclick="entrarAPerfil(${i})" style="width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;cursor:pointer;transition:all .15s" onmouseover="this.style.borderColor='#0F172A'" onmouseout="this.style.borderColor='#e2e8f0'">
          <div style="width:44px;height:44px;border-radius:10px;background:#0F172A;color:#E6B800;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;flex-shrink:0">${sanitize((p.comunidad?.nombre||'?').charAt(0).toUpperCase())}</div>
          <div style="min-width:0;flex:1">
            <div style="font-weight:700;font-size:14px;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sanitize(p.comunidad?.nombre||'Comunidad')}</div>
            <div style="font-size:11px;color:#64748b">${rolLabel[p.rol]||p.rol}${unidad?' · Depto '+sanitize(unidad.numero):''}</div>
          </div>
          <div style="color:#94a3b8;font-size:16px">→</div>
        </button>`;
      }).join('')}
      <div style="text-align:center;margin-top:8px">
        <button onclick="window.logout()" style="background:transparent;border:none;color:#64748b;font-size:12px;cursor:pointer;font-family:inherit">← Cerrar sesión</button>
      </div>
    </div>
  </div>`;
}


window.cambiarPropiedad=async idx=>{
  const perfiles=state.perfilesRut||[];
  if(!perfiles[idx])return;
  setState({loading:true,modal:null});
  const p=perfiles[idx];
  const comunidadData=await loadComunidadData(p.comunidad_id);
  const full=p.rol==='admin'||p.rol==='presidente'||p.rol==='tesorero';
  setState({
    loading:false,
    currentUser:p,
    selectedComunidad:p.comunidad,
    comunidadData,
    perfilActivo:idx,
    view:full?'dashboard':'my_account'
  });
  showAlert(`Cambiado a ${sanitize(p.comunidad?.nombre||'comunidad')}`, 'success');
};

window.selectComunidad=id=>setState({selectedComunidad:state.comunidades.find(x=>x.id===id)});
window.goToSuperAdminLogin=()=>{setState({loginStep:3});setTimeout(()=>document.getElementById('emailInput')?.focus(),100);};

// ════════════════════════════════════════════════════════════
//  MODO DEMO — datos ficticios completos para reuniones
// ════════════════════════════════════════════════════════════

// Guard global: bloquea escrituras a Supabase cuando isDemo=true
const _sbOriginalFrom = sb.from.bind(sb);
sb.from = function(table){
  const query = _sbOriginalFrom(table);
  if(!state.isDemo) return query;
  // En modo demo, interceptar insert/update/delete y devolver respuesta simulada
  const demoResponse = { data: [], error: null };
  return {
    ...query,
    insert: (data) => ({ select: () => Promise.resolve({ data: Array.isArray(data)?data:[data], error: null }), then: (r)=>r({data:Array.isArray(data)?data:[data],error:null}) }),
    update: (data) => ({ eq: () => ({ eq: () => Promise.resolve(demoResponse) }), then: (r)=>r(demoResponse) }),
    delete: () => ({ eq: () => Promise.resolve(demoResponse), in: () => Promise.resolve(demoResponse) }),
    upsert: () => Promise.resolve(demoResponse),
    select: query.select.bind(query),
    eq: query.eq.bind(query),
    order: query.order.bind(query),
  };
};

// ═══════════════════════════════════════════════════════
//  DEMO INTERACTIVA — SELECTOR DE ROLES
// ═══════════════════════════════════════════════════════
function buildDemoSelector(){
  const roles=[
    {id:'superadmin',icon:'🏙️',color:'#0F172A',accent:'#E6B800',badge:'Admin Municipal',
     nombre:'Rodrigo Fuentes',cargo:'Administrador de Plataforma',
     desc:'Supervisión global de todas las comunidades',
     features:['Ve métricas consolidadas de todas las comunidades','Envía alertas globales o por comunidad','Accede al calendario municipal','Ve documentos y actas de todas las comunidades','Sin acceso a gestión operativa interna']},
    {id:'admin',icon:'🏢',color:'#1e40af',accent:'#60a5fa',badge:'Admin de Comunidad',
     nombre:'María González',cargo:'Administradora — Edificio Los Almendros',
     desc:'Control operativo completo de la comunidad',
     features:['Registra pagos, gastos y multas','Gestiona residentes y unidades','Emite liquidaciones GC','Crea alertas y votaciones','Administra trabajadores y contratos']},
    {id:'presidente',icon:'🏛️',color:'#5b21b6',accent:'#a78bfa',badge:'Presidente',
     nombre:'Patricia Silva',cargo:'Presidenta — Edificio Los Almendros',
     desc:'Gobierno y transparencia de la comunidad',
     features:['Dashboard financiero completo','Crea y modera votaciones','Ve informe de morosos','Accede a auditoría de acciones','Ve documentos y actas']},
    {id:'residente',icon:'🏠',color:'#065f46',accent:'#34d399',badge:'Residente',
     nombre:'Carlos Muñoz',cargo:'Depto 102 — Edificio Los Almendros',
     desc:'Portal personal del vecino',
     features:['Ve su estado de cuenta y deuda','Vota en asambleas virtuales','Reserva amenidades','Ve alertas de la comunidad','Consulta balance del edificio']},
     {id:'conserje',icon:'🔑',color:'#1e3a5f',accent:'#38bdf8',badge:'Conserje',
      nombre:'Pedro Rojas',cargo:'Conserje — Edificio Los Almendros',
      desc:'Control de acceso, visitas y estacionamientos',
      features:['Registra visitas y notifica al residente','Controla estacionamientos de visita','Ve GC e imprime por depto','Envía alertas a la comunidad','Ve mantenciones programadas']},
  ];
  const cards=roles.map(function(r){
    const feats=r.features.map(function(f){
      return '<div style="display:flex;align-items:center;gap:6px;color:#94A3B8;font-size:11px"><span style="color:'+r.accent+'">✓</span>'+f+'</div>';
    }).join('');
    return '<div onclick="activarDemoRol(\''+r.id+'\')"'+
      ' style="background:#1E293B;border:2px solid #334155;border-radius:14px;padding:20px;cursor:pointer;transition:all .2s;position:relative;overflow:hidden"'+
      ' onmouseover="this.style.borderColor=\''+r.accent+'\';this.style.transform=\'translateY(-2px)\'"'+
      ' onmouseout="this.style.borderColor=\'#334155\';this.style.transform=\'none\'">'+
      '<div style="position:absolute;top:0;left:0;right:0;height:3px;background:'+r.accent+'"></div>'+
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'+
        '<div style="width:44px;height:44px;border-radius:12px;background:'+r.color+';display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">'+r.icon+'</div>'+
        '<div>'+
          '<div style="background:'+r.accent+'22;color:'+r.accent+';font-size:10px;font-weight:800;padding:2px 8px;border-radius:8px;display:inline-block;margin-bottom:3px">'+r.badge+'</div>'+
          '<div style="color:#F8FAFC;font-weight:700;font-size:13px">'+r.nombre+'</div>'+
          '<div style="color:#94A3B8;font-size:10px">'+r.cargo+'</div>'+
        '</div>'+
      '</div>'+
      '<div style="color:#CBD5E1;font-size:11px;margin-bottom:10px;font-weight:600">'+r.desc+'</div>'+
      '<div style="display:flex;flex-direction:column;gap:4px">'+feats+'</div>'+
      '<div style="margin-top:14px;background:'+r.accent+';color:'+r.color+';border-radius:8px;padding:7px;text-align:center;font-size:12px;font-weight:800">'+
        'Ver demo como '+r.badge+' →'+
      '</div>'+
    '</div>';
  }).join('');
  return '<div style="min-height:100vh;background:var(--navy);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px;overflow-y:auto">'+
    '<div style="text-align:center;margin-bottom:28px">'+
      '<div style="margin-bottom:12px">'+LOGO_ICON_HTML+'</div>'+
      '<div style="margin-top:14px"><span style="background:#E6B800;color:#0F172A;font-size:11px;font-weight:800;padding:3px 12px;border-radius:20px;text-transform:uppercase;letter-spacing:.05em">Demo Interactiva</span></div>'+
      '<h2 style="color:#F8FAFC;font-size:22px;font-weight:800;margin-top:12px">¿Qué perfil quieres explorar?</h2>'+
      '<p style="color:#94A3B8;font-size:13px;margin-top:4px">Elige un rol — nada se guarda en la base de datos</p>'+
    '</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;width:100%;max-width:1100px">'+cards+'</div>'+
    '<button onclick="setState({screen:\'login\',loginStep:1})" style="margin-top:24px;background:transparent;border:1px solid #334155;color:#94A3B8;padding:8px 20px;border-radius:8px;cursor:pointer;font-size:12px;font-family:inherit">← Volver al login</button>'+
  '</div>';
}

function buildDemoBanner(rolActual){
  const roles=[
    {id:'superadmin',label:'Admin Municipal',icon:'🏙️'},
    {id:'admin',label:'Admin Comunidad',icon:'🏢'},
    {id:'presidente',label:'Presidente',icon:'🏛️'},
    {id:'residente',label:'Residente',icon:'🏠'},
  ];
  const btns=roles.map(function(r){
    var active=r.id===rolActual;
    return '<button onclick="activarDemoRol(\''+r.id+'\')"'+
      ' style="background:'+(active?'rgba(230,184,0,0.25)':'rgba(255,255,255,0.08)')+';border:1px solid '+(active?'#E6B800':'rgba(255,255,255,0.2)')+';color:'+(active?'#E6B800':'#cbd5e1')+';padding:3px 10px;border-radius:20px;cursor:pointer;font-size:10px;font-weight:'+(active?'800':'500')+';font-family:inherit;transition:all .15s">'+
      r.icon+' '+r.label+
    '</button>';
  }).join('');
  return '<div style="background:#1e3a8a;color:#fff;padding:6px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E6B800;flex-wrap:wrap;gap:6px;position:sticky;top:0;z-index:200">'+
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'+
      '<span style="background:#E6B800;color:#1e3a8a;font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px">DEMO</span>'+
      '<span style="font-size:11px;color:#93c5fd">Cambiar rol:</span>'+
      btns+
    '</div>'+
    '<button onclick="setState({screen:\'login\',loginStep:1,isDemo:false,currentUser:null,selectedComunidad:null,isSuperAdmin:false})" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;padding:3px 10px;border-radius:6px;cursor:pointer;font-size:10px;font-family:inherit">✕ Salir</button>'+
  '</div>';
}

function buildSACalendario(){
  const eventos=state.demoCalendario||[];
  const hoy=today();
  const tipoColor={reunion:'var(--navy)',asamblea:'#7c3aed',mantencion:'#d97706',cobro:'var(--green)',vencimiento:'var(--red)',inspeccion:'#0891b2',admin:'#6b7280',cierre:'#374151'};
  const tipoLabel={reunion:'Reunión',asamblea:'Asamblea',mantencion:'Mantención',cobro:'Cobro',vencimiento:'Vencimiento',inspeccion:'Inspección',admin:'Admin',cierre:'Cierre contable'};
  const proximos=eventos.filter(function(e){return e.fecha>=hoy;}).sort(function(a,b){return a.fecha.localeCompare(b.fecha);});
  const pasados=eventos.filter(function(e){return e.fecha<hoy;}).sort(function(a,b){return b.fecha.localeCompare(a.fecha);});
  const rowsProx=proximos.map(function(e){
    var bg=e.fecha===hoy?'#fef9c3':'#f0f4ff';
    var ic=e.fecha===hoy?'📌':'📅';
    var fechaStr=new Date(e.fecha+'T12:00:00').toLocaleDateString('es-CL',{day:'2-digit',month:'short'});
    var hoyBadge=e.fecha===hoy?'<span class="badge badge-red" style="font-size:9px">HOY</span>':'';
    var tc=tipoColor[e.tipo]||'#374151';
    var tl=tipoLabel[e.tipo]||e.tipo;
    var alcBg=e.alcance==='global'?'#fef9c3':'#f3f4f6';
    var alcColor=e.alcance==='global'?'#854d0e':'#374151';
    var alcText=e.alcance==='global'?'🌐 Todas':'🏢 '+e.comunidad;
    return '<div style="display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #f3f4f6">'+
      '<div style="text-align:center;background:'+bg+';border-radius:8px;padding:6px 10px;min-width:52px;flex-shrink:0">'+
        '<div style="font-size:18px">'+ic+'</div>'+
        '<div style="font-size:10px;font-weight:700;color:var(--navy);margin-top:2px">'+fechaStr+'</div>'+
      '</div>'+
      '<div style="flex:1">'+
        '<div style="font-weight:700;font-size:13px">'+e.titulo+' '+hoyBadge+'</div>'+
        '<div style="font-size:11px;color:#6b7280;margin-top:2px">'+(e.desc||'')+'</div>'+
        '<div style="display:flex;gap:6px;margin-top:5px;flex-wrap:wrap">'+
          '<span style="background:'+tc+'22;color:'+tc+';font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px">'+tl+'</span>'+
          '<span style="background:'+alcBg+';color:'+alcColor+';font-size:10px;padding:2px 8px;border-radius:10px;font-weight:600">'+alcText+'</span>'+
        '</div>'+
      '</div>'+
    '</div>';
  }).join('');
  const rowsPas=pasados.slice(0,3).map(function(e){
    return '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f9f9f9;opacity:.6">'+
      '<div style="font-size:20px">✓</div>'+
      '<div><div style="font-size:12px;font-weight:600;color:#6b7280">'+e.titulo+'</div>'+
      '<div style="font-size:10px;color:#9ca3af">'+new Date(e.fecha+'T12:00:00').toLocaleDateString('es-CL')+' · '+e.comunidad+'</div></div></div>';
  }).join('');
  var btnAgregar=state.isDemo?'<button class="btn btn-gold" onclick="setState({modal:{type:\'demo_nuevo_evento_cal\'}})">+ Agregar evento</button>':'';
  var pasBlock=pasados.length>0?'<div class="card"><div class="card-header"><span class="card-title" style="color:#9ca3af">📁 Pasados</span></div>'+rowsPas+'</div>':'';
  return '<div class="page-header"><div><h2>📅 Calendario Municipal</h2><p>Eventos y fechas clave de todas las comunidades</p></div>'+btnAgregar+'</div>'+
    (state.isDemo?'<div class="card" style="border-left:4px solid var(--gold);padding:12px 16px;margin-bottom:12px"><div style="font-size:12px;color:#374151;line-height:1.6">📌 <b>Admin Municipal:</b> Agrega eventos que notifican a <b>todas las comunidades</b> o a una específica.</div></div>':'')+
    '<div class="card" style="margin-bottom:12px"><div class="card-header"><span class="card-title">🔜 Próximos eventos ('+proximos.length+')</span></div>'+(proximos.length===0?'<div class="empty">Sin eventos próximos</div>':rowsProx)+'</div>'+
    pasBlock;
}

