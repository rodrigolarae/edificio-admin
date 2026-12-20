// Carga el sitio REAL (los mismos archivos que sirve Vercel) en un navegador simulado (jsdom).
// Solo se reemplaza la base de datos (Supabase) por una falsa que anota todo lo que se enviaría.
const http=require('http'),fs=require('fs'),path=require('path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const MIME={'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json'};
class Cargador extends ResourceLoader{
  fetch(url,o){
    if(/\/vendor\/supabase/.test(url))return Promise.resolve(Buffer.from('window.supabase={createClient:function(){return window.__sb;}};'));
    if(/\/vendor\/xlsx/.test(url))return Promise.resolve(Buffer.from('window.XLSX={};'));
    return super.fetch(url,o);
  }
}
function baseFalsa(log,tablas){
  let seq=0;const nuevoId=(t)=>`${t}-${++seq}`;
  function from(tabla){
    const q={op:'select',filters:[],payload:null};
    const b={select(){return b},order(){return b},limit(){return b},in(){return b},gte(){return b},lte(){return b},
      eq(k,v){q.filters.push([k,v]);return b},insert(p){q.op='insert';q.payload=p;return b},upsert(p){q.op='upsert';q.payload=p;return b},
      update(p){q.op='update';q.payload=p;return b},delete(){q.op='delete';return b},maybeSingle(){q.single=true;return b},single(){q.single=true;return b},
      then(res,rej){
        let data=[],error=null;
        if(q.op==='insert'){
          for(const f of (Array.isArray(q.payload)?q.payload:[q.payload])){
            if(tabla==='unidades'&&(tablas.unidades||[]).find(u=>u.comunidad_id===f.comunidad_id&&(u.edificio_id||null)===(f.edificio_id||null)&&u.numero===f.numero)){error={code:'23505',message:'duplicate key'};break;}
            const row={id:nuevoId(tabla),...f};(tablas[tabla]=tablas[tabla]||[]).push(row);data.push(row);
          }
          log.inserts.push({tabla,payload:q.payload,error:error&&error.code});
        }else if(q.op==='update'){log.updates.push({tabla,payload:q.payload,filters:q.filters});
          data=(tablas[tabla]||[]).filter(r=>q.filters.every(([k,v])=>r[k]===v));data.forEach(r=>Object.assign(r,q.payload));}
        else if(q.op==='delete'){log.deletes.push({tabla,filters:q.filters});}
        else if(q.op==='select'){data=(tablas[tabla]||[]).filter(r=>q.filters.every(([k,v])=>r[k]===v));}
        return Promise.resolve(q.single?{data:data[0]||null,error}:{data,error}).then(res,rej);
      }};
    return b;
  }
  return{from,auth:{getSession:async()=>({data:{session:{access_token:'token-falso',user:{id:'u1',email:'prueba@vecinoo.cl'}}}}),onAuthStateChange:()=>({}),signOut:async()=>({}),signInWithPassword:async()=>({data:{session:{}},error:null})},
    channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){},rpc:async()=>({data:[],error:null}),_nuevoId:nuevoId};
}
async function crearApp(raiz){
  const log={inserts:[],updates:[],deletes:[],fetches:[],errores:[]},tablas={comunidades:[],edificios:[],unidades:[],usuarios:[]};
  const sb=baseFalsa(log,tablas);
  const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(raiz,p);
    if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end('no');}
    r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const vc=new VirtualConsole();vc.on('jsdomError',e=>log.errores.push(String(e.message).slice(0,200)));
  const dom=await JSDOM.fromURL(`http://127.0.0.1:${srv.address().port}/`,{runScripts:'dangerously',resources:new Cargador(),pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){
      w.__sb=sb;w.confirm=()=>true;w.scrollTo=()=>{};w.Notification={requestPermission:async()=>'denied'};
      w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){}}));
      w.fetch=async(url,opt)=>{const body=opt&&opt.body?JSON.parse(opt.body):null;log.fetches.push({url:String(url),body});
        if(String(url).includes('crear-usuario'))return{ok:true,json:async()=>({ok:true,usuario:{id:sb._nuevoId('usr'),nombre:body.nombre,rol:body.rol,unidad_id:body.unidad_id||null,email:body.email},ya_existia:false})};
        return{ok:true,json:async()=>({})};};
    }});
  const w=dom.window;
  await new Promise(r=>w.document.readyState==='complete'?r():w.addEventListener('load',r));
  await new Promise(r=>setTimeout(r,300));
  return{w,log,tablas,ev:(c)=>w.eval(c),$:(id)=>w.document.getElementById(id),cerrar:()=>srv.close(),
    set(id,v){const el=w.document.getElementById(id);if(!el)throw new Error('no existe #'+id);el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}));},
    tick:(ms=30)=>new Promise(r=>setTimeout(r,ms))};
}
module.exports={crearApp};
