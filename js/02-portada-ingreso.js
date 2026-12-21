// Vecinoo — Portada pública (precios y textos) y pantalla de ingreso. (Archivo 2 de 12; index.html los carga en orden.)
// ═══════════════════════════════════
//  LOGIN (flujo RUT + Clave)
// ═══════════════════════════════════
function buildLogin(){
  const{loginStep,loginRut,loginRutNombre,loading}=state;
  const rutVal=loginRut||'';

  // ── LANDING PAGE COMPLETA ──
  if(loginStep===1){
    return`
    ${state.installPrompt?`<div class="install-banner" onclick="installPWA()">📱 Instalar Vecinoo →</div>`:''}

    <!-- WhatsApp flotante -->
    <a href="https://wa.me/56973784675?text=Hola%2C%20quiero%20una%20demo%20de%20Vecinoo%20para%20mi%20comunidad%20%F0%9F%8F%A2" target="_blank" rel="noopener"
      style="position:fixed;bottom:24px;right:24px;z-index:9999;width:58px;height:58px;background:#22c55e;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(34,197,94,0.5);animation:wsp-pulse 2s infinite;text-decoration:none"
      onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'"
      title="Contáctanos por WhatsApp">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.122 1.532 5.856L.057 23.625a.5.5 0 0 0 .618.618l5.769-1.475A11.953 11.953 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.933 0-3.742-.523-5.29-1.432l-.379-.224-3.927 1.004 1.022-3.83-.247-.394A9.96 9.96 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
    </a>

    <div style="min-height:100vh;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">

      <!-- NAVBAR -->
      <nav style="background:white;border-bottom:1px solid #e2e8f0;padding:0 24px;height:64px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100;box-shadow:0 1px 8px rgba(0,0,0,0.06)">
        <div style="display:flex;align-items:center;gap:10px">
          ${LOGO_ICON_HTML}
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <a href="#funciones" style="font-size:13px;color:#64748b;text-decoration:none;font-weight:500" onclick="event.preventDefault();document.getElementById('funciones').scrollIntoView({behavior:'smooth'})">Funciones</a>
          <a href="#municipios" style="font-size:13px;color:#64748b;text-decoration:none;font-weight:500" onclick="event.preventDefault();document.getElementById('municipios').scrollIntoView({behavior:'smooth'})">Municipios</a>
          <a href="#precios" style="font-size:13px;color:#64748b;text-decoration:none;font-weight:500" onclick="event.preventDefault();document.getElementById('precios').scrollIntoView({behavior:'smooth'})">Precios</a>
          <button class="btn btn-sm" style="border-color:#0F172A;color:#0F172A;font-size:12px" onclick="activarModoDemo()">▶ Ver demo</button>
          <button class="btn btn-primary btn-sm" onclick="setState({loginStep:10})" style="font-size:12px">Ingresar →</button>
        </div>
      </nav>

      <!-- HERO -->
      <section style="background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#0F172A 100%);padding:80px 24px 60px;text-align:center;position:relative;overflow:hidden">
        <div style="position:absolute;top:-60px;right:-60px;width:400px;height:400px;background:rgba(230,184,0,0.06);border-radius:50%"></div>
        <div style="position:absolute;bottom:-80px;left:-40px;width:300px;height:300px;background:rgba(30,58,138,0.4);border-radius:50%"></div>
        <div style="position:relative;max-width:700px;margin:0 auto">
          <div style="display:inline-block;background:rgba(230,184,0,0.15);border:1px solid rgba(230,184,0,0.3);border-radius:20px;padding:4px 14px;font-size:12px;color:#E6B800;font-weight:700;margin-bottom:20px;letter-spacing:.05em">
            🏙️ PARA MUNICIPALIDADES, SERVIU Y COMUNIDADES PRIVADAS
          </div>
          <h1 style="font-size:48px;font-weight:800;color:white;line-height:1.15;margin-bottom:20px;letter-spacing:-1px">
            Tu edificio,<br><span style="color:#E6B800">completamente en orden</span>
          </h1>
          <p style="font-size:18px;color:#94a3b8;line-height:1.7;margin-bottom:36px;max-width:560px;margin-left:auto;margin-right:auto">
            Gestiona gastos comunes, cobros, votaciones y comunicación de tu comunidad desde el celular — transparente, trazable y sin papeles.
          </p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:40px">
            <button onclick="activarModoDemo()" style="background:#E6B800;color:#0F172A;border:none;padding:14px 28px;border-radius:10px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit;transition:all .2s;box-shadow:0 4px 20px rgba(230,184,0,0.4)"
              onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='none'">
              ▶ Ver demo gratis
            </button>
            <a href="https://wa.me/56973784675?text=Hola%2C%20quiero%20una%20demo%20de%20Vecinoo%20para%20mi%20comunidad" target="_blank"
              style="background:rgba(255,255,255,0.1);color:white;border:1px solid rgba(255,255,255,0.25);padding:14px 28px;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:8px">
              💬 Hablar con un asesor
            </a>
          </div>
          <!-- Stats -->
          <div style="display:flex;gap:32px;justify-content:center;flex-wrap:wrap">
            ${[['94%','Tasa de cobro promedio'],['3.6x','Más participación vecinal'],['100%','Trazabilidad financiera'],['0','Papeles ni planillas']].map(([v,l])=>`
            <div style="text-align:center">
              <div style="font-size:28px;font-weight:800;color:#E6B800">${v}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px">${l}</div>
            </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- LOGOS CONFIANZA -->
      <section style="background:white;padding:20px 24px;border-bottom:1px solid #e2e8f0;text-align:center">
        <p style="font-size:11px;color:#9ca3af;font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:14px">Tecnología en la que confías</p>
        <div style="display:flex;gap:32px;justify-content:center;align-items:center;flex-wrap:wrap">
          ${[['🗄️','Supabase'],['📧','Resend'],['⚡','Vercel'],['🤖','IA Claude'],['🔒','ISO 27001']].map(([i,l])=>`
          <div style="display:flex;align-items:center;gap:6px;font-size:13px;color:#374151;font-weight:600">
            <span style="font-size:18px">${i}</span>${l}
          </div>`).join('')}
        </div>
      </section>

      <!-- FUNCIONES -->
      <section id="funciones" style="padding:72px 24px;max-width:1100px;margin:0 auto">
        <div style="text-align:center;margin-bottom:48px">
          <h2 style="font-size:34px;font-weight:800;color:#0F172A;margin-bottom:12px">Todo lo que necesita tu comunidad</h2>
          <p style="font-size:16px;color:#64748b;max-width:560px;margin:0 auto;line-height:1.6">Una sola plataforma para administradores, directivas y residentes — cada uno ve lo que necesita.</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px">
          ${[
            ['💰','Cobros y pagos digitales','Registra gastos comunes, emite liquidaciones PDF y haz seguimiento de morosos en tiempo real.','#2E766B','#f0fdf4'],
            ['📊','Transparencia financiera','Todos los residentes ven el balance del edificio. Auditoría completa de cada movimiento.','#1E40AF','#eff6ff'],
            ['🗳️','Votaciones comunitarias','Asambleas digitales con actas automáticas y alta participación desde el celular.','#5B21B6','#f5f3ff'],
            ['🔔','Alertas y comunicados','Envía avisos a toda la comunidad en segundos: mantenciones, cortes, emergencias.','#D97706','#fffbeb'],
            ['🗓️','Reserva de espacios','Sala de eventos, quincho, gimnasio — reserva en 2 taps sin conflictos.','#0891B2','#ecfeff'],
            ['🤖','Asistente con IA','Consultas en lenguaje natural: ¿cuánto debo?, ¿hay votaciones activas?, análisis de contratos.','#374151','#f9fafb'],
          ].map(([icon,title,desc,color,bg])=>`
          <div style="background:${bg};border-radius:16px;padding:24px;border:1px solid ${color}22">
            <div style="font-size:32px;margin-bottom:12px">${icon}</div>
            <h3 style="font-size:16px;font-weight:700;color:#0F172A;margin-bottom:8px">${title}</h3>
            <p style="font-size:13px;color:#64748b;line-height:1.6;margin:0">${desc}</p>
          </div>`).join('')}
        </div>
      </section>

      <!-- PARA QUIÉN ES -->
      <section style="background:#0F172A;padding:72px 24px">
        <div style="max-width:1100px;margin:0 auto">
          <div style="text-align:center;margin-bottom:48px">
            <h2 style="font-size:34px;font-weight:800;color:white;margin-bottom:12px">Diseñado para cada rol</h2>
            <p style="font-size:16px;color:#94a3b8">Misma plataforma, información relevante para cada usuario.</p>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
            ${[
              ['🏙️','Admin Municipal','Supervisa todas las comunidades del territorio con KPIs de salud, riesgo e intervención social.','#E6B800','#0F172A'],
              ['🏢','Admin de Comunidad','Control operativo total: pagos, gastos, contratos, residentes y reportes desde un solo lugar.','#60a5fa','#1E3A8A'],
              ['🏛️','Presidente','Panel de gobierno: votaciones, balance y transparencia financiera para la comunidad.','#a78bfa','#2D1B69'],
              ['🏠','Residente','Ve tu deuda, paga, vota y reserva espacios — todo desde el celular en menos de 2 minutos.','#34d399','#064E3B'],
            ].map(([icon,role,desc,accent,bg])=>`
            <div style="background:${bg};border-radius:16px;padding:24px;border:1px solid ${accent}33">
              <div style="font-size:36px;margin-bottom:12px">${icon}</div>
              <div style="display:inline-block;background:${accent};color:${bg};font-size:10px;font-weight:800;padding:2px 10px;border-radius:20px;margin-bottom:10px">${role.toUpperCase()}</div>
              <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0">${desc}</p>
              <button onclick="activarModoDemo()" style="margin-top:14px;background:${accent};color:${bg};border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;width:100%">
                Ver demo como ${role} →
              </button>
            </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- PARA MUNICIPALIDADES / SERVIU -->
      <section id="municipios" style="padding:72px 24px;max-width:1100px;margin:0 auto">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center">
          <div>
            <div style="display:inline-block;background:#0F4C75;color:white;font-size:11px;font-weight:700;padding:4px 14px;border-radius:20px;margin-bottom:16px">🏛️ PARA MUNICIPALIDADES Y SERVIU</div>
            <h2 style="font-size:34px;font-weight:800;color:#0F172A;line-height:1.2;margin-bottom:16px">Herramienta de política pública comunitaria</h2>
            <p style="font-size:15px;color:#64748b;line-height:1.7;margin-bottom:24px">Los edificios entregados con aporte SERVIU necesitan supervisión real. Vecinoo permite a los municipios medir, intervenir y demostrar impacto en sus programas habitacionales.</p>
            <div style="display:flex;flex-direction:column;gap:12px">
              ${[
                ['📊','Score de salud comunitaria','Índice 0-100 por edificio basado en cobro, conflictos y participación.'],
                ['🗺️','Mapa de riesgo territorial','Ranking de comunidades con clasificación de hogares en 4 niveles.'],
                ['🤝','Registro de intervenciones','Trazabilidad de acciones sociales: visitas, acuerdos y seguimiento.'],
                ['📈','Índice de Vulnerabilidad (IVC)','Hacinamiento, rotación y conflictos en un solo indicador.'],
              ].map(([i,t,d])=>`
              <div style="display:flex;gap:12px;align-items:flex-start">
                <div style="width:36px;height:36px;background:#EFF6FF;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${i}</div>
                <div><div style="font-size:13px;font-weight:700;color:#0F172A">${t}</div><div style="font-size:12px;color:#64748b;margin-top:2px">${d}</div></div>
              </div>`).join('')}
            </div>
          </div>
          <div style="background:linear-gradient(135deg,#0F172A,#1E3A8A);border-radius:20px;padding:32px">
            ${[['94%','Cobro promedio','vs 60% gestión manual'],['68%','Hogares al día','clasificados en tiempo real'],['3.6x','Participación','en votaciones digitales'],['100%','Trazabilidad','de cada movimiento']].map(([v,t,s])=>`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
              <div><div style="font-size:13px;font-weight:700;color:white">${t}</div><div style="font-size:11px;color:#64748b;margin-top:2px">${s}</div></div>
              <div style="font-size:28px;font-weight:800;color:#E6B800">${v}</div>
            </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- PRECIOS -->
      <section id="precios" style="background:#f8fafc;padding:72px 24px">
        <div style="max-width:900px;margin:0 auto;text-align:center">
          <h2 style="font-size:34px;font-weight:800;color:#0F172A;margin-bottom:12px">Precio simple y transparente</h2>
          <p style="font-size:16px;color:#64748b;margin-bottom:48px">Sin cobros ocultos. Sin límite de funciones. Todo incluido desde el primer día.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;text-align:left">
            ${[
              {plan:'Comunidad', precio:'$15.000', per:'/mes', desc:'Para edificios y condominios privados', features:['Residentes ilimitados','Todas las funciones','Soporte por WhatsApp','Comprobantes PDF','Asistente IA'], highlight:false, cta:'3 meses gratis al contratar', nota:'*Aplica costo único de implementación'},
              {plan:'Municipal', precio:'A convenir', per:'', desc:'Para municipalidades con múltiples edificios', features:['Comunidades ilimitadas','Panel de supervisión','IVC y mapa de riesgo','Registro de intervenciones','Exportación para SERVIU','Soporte prioritario'], highlight:true, cta:'Agendar reunión', nota:''},
            ].map(p=>`
            <div style="background:${p.highlight?'#0F172A':'white'};border-radius:20px;padding:28px;border:${p.highlight?'2px solid #E6B800':'1px solid #e2e8f0'};position:relative">
              ${p.highlight?'<div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#E6B800;color:#0F172A;font-size:11px;font-weight:800;padding:3px 14px;border-radius:20px">MUNICIPALIDADES</div>':''}
              <div style="font-size:13px;font-weight:700;color:${p.highlight?'#E6B800':'#64748b'};margin-bottom:8px">${p.plan.toUpperCase()}</div>
              <div style="font-size:36px;font-weight:800;color:${p.highlight?'white':'#0F172A'}">${p.precio}<span style="font-size:14px;font-weight:400;color:#64748b">${p.per}</span></div>
              <p style="font-size:13px;color:${p.highlight?'#94a3b8':'#64748b'};margin:10px 0 20px">${p.desc}</p>
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:24px">
                ${p.features.map(f=>`<div style="display:flex;align-items:center;gap:8px;font-size:13px;color:${p.highlight?'#cbd5e1':'#374151'}"><span style="color:${p.highlight?'#E6B800':'#2E766B'}">✓</span>${f}</div>`).join('')}
              </div>
              <a href="https://wa.me/56973784675?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20el%20plan%20${encodeURIComponent(p.plan)}%20de%20Vecinoo" target="_blank"
                style="display:block;text-align:center;padding:12px;border-radius:10px;font-size:14px;font-weight:700;text-decoration:none;background:${p.highlight?'#E6B800':'#0F172A'};color:${p.highlight?'#0F172A':'white'}">
                ${p.cta}
              </a>
              ${p.nota?`<p style="font-size:10px;color:#94a3b8;text-align:center;margin-top:8px">${p.nota}</p>`:''}
            </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- CTA FINAL -->
      <section style="background:linear-gradient(135deg,#0F172A,#1E3A8A);padding:72px 24px;text-align:center">
        <h2 style="font-size:36px;font-weight:800;color:white;margin-bottom:16px">¿Listo para ordenar tu comunidad?</h2>
        <p style="font-size:16px;color:#94a3b8;margin-bottom:36px;max-width:500px;margin-left:auto;margin-right:auto">3 meses gratis al contratar. Sin tarjeta de crédito.</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button onclick="activarModoDemo()" style="background:#E6B800;color:#0F172A;border:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit">▶ Ver demo ahora</button>
          <a href="https://wa.me/56973784675?text=Hola%2C%20quiero%20comenzar%20con%20Vecinoo" target="_blank"
            style="background:rgba(255,255,255,0.1);color:white;border:1px solid rgba(255,255,255,0.25);padding:14px 32px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;display:inline-block">
            💬 Hablar con ventas
          </a>
        </div>
      </section>

      <!-- FOOTER -->
      <footer style="background:#0F172A;padding:32px 24px;border-top:1px solid #1E293B">
        <div style="max-width:1100px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px">
          <div style="display:flex;align-items:center;gap:8px">
            ${LOGO_WHITE_HTML}
          </div>
          <div style="display:flex;gap:20px;flex-wrap:wrap">
            <span style="font-size:12px;color:#475569">En camino a ISO 27001 · 2025-2026</span>
            <a href="https://wa.me/56973784675" target="_blank" style="font-size:12px;color:#64748b;text-decoration:none">+56 9 7378 4675</a>
            <span style="font-size:12px;color:#475569">vecinoo.cl</span>
          </div>
          <button onclick="setState({loginStep:10})" style="background:transparent;border:1px solid #334155;color:#64748b;padding:6px 16px;border-radius:8px;cursor:pointer;font-size:12px;font-family:inherit">
            🔐 Acceso clientes
          </button>
        </div>
      </footer>

    </div>`;
  }

  // ── PASO LOGIN (correo + contraseña, vía Supabase Auth) ──
  return`
  <div class="login-wrap">
    <div class="login-box">
      <div style="text-align:center;margin-bottom:4px">
        <button onclick="setState({loginStep:1})" style="background:transparent;border:none;color:#64748b;font-size:12px;cursor:pointer;font-family:inherit">← Volver al inicio</button>
      </div>
      <div class="login-logo"><div>${LOGO_ICON_HTML}</div></div>
      <h2 style="text-align:center;font-size:20px;font-weight:800;color:#0F172A;margin-bottom:4px">Bienvenido</h2>
      <p style="text-align:center;font-size:12px;color:#64748b;margin-bottom:20px">Ingresa con tu correo y contraseña</p>

      ${loginStep!==3?`
      <div class="login-step active">
        <div class="form-group">
          <label class="form-label">Correo electrónico</label>
          <input class="form-control" id="emailInput" type="email" placeholder="tu@correo.cl"
            style="font-size:16px"
            onkeydown="if(event.key==='Enter')document.getElementById('claveInput')?.focus()">
        </div>
        <div class="form-group">
          <label class="form-label">Contraseña</label>
          <input class="form-control" id="claveInput" type="password" placeholder="••••••••"
            style="font-size:16px"
            onkeydown="if(event.key==='Enter')doLogin()">
        </div>
        ${loading?`<div class="loading"><span class="spinner"></span>Ingresando...</div>`:`<button class="btn btn-primary btn-block" onclick="doLogin()">Ingresar →</button>`}
        <div style="text-align:center;margin-top:10px">
          <button onclick="enviarRecuperacion()" style="background:transparent;border:none;color:#64748b;font-size:12px;cursor:pointer;font-family:inherit">¿Olvidaste tu contraseña?</button>
        </div>

        <div style="margin-top:14px;border-radius:10px;overflow:hidden;border:1.5px solid #93c5fd">
          <div style="background:#1e3a8a;padding:10px 14px;display:flex;align-items:center;gap:8px">
            <span style="background:#E6B800;color:#1e3a8a;font-size:10px;font-weight:800;padding:2px 7px;border-radius:8px">DEMO</span>
            <span style="font-size:12px;font-weight:700;color:#fff">Modo demostración</span>
          </div>
          <div style="background:#eff6ff;padding:10px 14px">
            <div style="font-size:11px;color:#3b82f6;margin-bottom:8px;line-height:1.5">Explora todas las funciones con datos de ejemplo — ideal para reuniones con clientes. Nada se guarda en la base de datos.</div>
            <button class="btn btn-block" style="background:#1e3a8a;color:#fff;border-color:#1e3a8a;font-size:13px;padding:10px;font-weight:700" onclick="activarModoDemo()">
              ▶ Iniciar demo interactiva
            </button>
          </div>
        </div>

        <div style="text-align:center;margin-top:12px;padding-top:12px;border-top:1px solid #e5e5e5">
          <button class="btn btn-sm btn-dark" onclick="goToSuperAdminLogin()">🔐 Acceso administrador de plataforma</button>
        </div>
      </div>`:''}

      ${loginStep===3?`
      <div class="login-step active">
        <div style="text-align:center;margin-bottom:16px">
          <div style="font-size:13px;color:#6b7280">Acceso</div>
          <div style="font-size:18px;font-weight:700;color:#0F172A">🔐 Administrador de Plataforma</div>
        </div>
        <div class="form-group">
          <label class="form-label">Correo electrónico</label>
          <input class="form-control" id="emailInput" type="email" placeholder="tu@correo.cl"
            style="font-size:16px"
            onkeydown="if(event.key==='Enter')document.getElementById('claveInput')?.focus()">
        </div>
        <div class="form-group">
          <label class="form-label">Contraseña</label>
          <input class="form-control" id="claveInput" type="password" placeholder="••••••••"
            style="font-size:16px" onkeydown="if(event.key==='Enter')doLogin()">
        </div>
        ${loading?`<div class="loading"><span class="spinner"></span>Ingresando...</div>`:`<button class="btn btn-primary btn-block" onclick="doLogin()">Ingresar →</button>`}
        <div style="text-align:center;margin-top:10px">
          <button onclick="enviarRecuperacion()" style="background:transparent;border:none;color:#64748b;font-size:12px;cursor:pointer;font-family:inherit">¿Olvidaste tu contraseña?</button>
        </div>
        <div style="text-align:center;margin-top:10px">
          <button onclick="setState({loginStep:10})" style="background:transparent;border:none;color:#64748b;font-size:12px;cursor:pointer;font-family:inherit">← Volver</button>
        </div>
      </div>`:''}
    </div>
  </div>`;
}

