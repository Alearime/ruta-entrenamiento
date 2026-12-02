// Ruta entrenamiento — lógica de la app (blanco y negro)
(function () {
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ORDEN = [1, 2, 3, 4, 5, 6, 0];
  const $ = (id) => document.getElementById(id);

  // ---------- almacenamiento seguro ----------
  const mem = {};
  const guardar = (k, v) => { try { localStorage.setItem("ruta_" + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } };
  const leer = (k, def) => {
    try { const v = localStorage.getItem("ruta_" + k); return v !== null ? JSON.parse(v) : (k in mem ? mem[k] : def); }
    catch (e) { return k in mem ? mem[k] : def; }
  };

  // ---------- fechas ----------
  const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const hoyISO = () => iso(new Date());
  const aFecha = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmt = (s) => aFecha(s).toLocaleDateString("es-CO", { day: "numeric", month: "short" });
  const lunesDe = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return iso(x); };

  function semanaActual() {
    const inicio = aFecha(leer("inicio", PLAN.inicioPorDefecto));
    const dias = Math.floor((aFecha(hoyISO()) - inicio) / 86400000);
    return dias < 0 ? 0 : Math.min(PLAN.semanasTotales, Math.floor(dias / 7) + 1);
  }
  const faseDe = (s) => PLAN.fases.find(f => s >= f.semanas[0] && s <= f.semanas[1]) || PLAN.fases[0];

  // ---------- aviso ----------
  let avisoT;
  function aviso(txt) {
    const a = $("aviso"); a.textContent = txt; a.classList.add("ver");
    clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), 1800);
  }

  // ---------- cabecera ----------
  function cabecera() {
    const s = semanaActual();
    $("avanceTxt").textContent = s || "0";
    $("avanceFg").style.strokeDashoffset = 113.1 * (1 - s / PLAN.semanasTotales);
    $("semanaCorta").textContent = s ? `S${s}/${PLAN.semanasTotales}` : "PRONTO";
  }

  // ---------- sesiones (por semana calendario y día) ----------
  let diaSel = new Date().getDay();
  const claveSesion = (n) => `sesion_${lunesDe(new Date())}_${n}`;
  const seriesDe = (n) => PLAN.semana[n].ejercicios.reduce((a, e) => a + e[1], 0);
  const hechasDe = (n) => {
    const s = leer(claveSesion(n), {});
    if (PLAN.semana[n].tipo !== "gym") return s.hecho ? 1 : 0;
    return Object.values(s).reduce((a, arr) => a + (Array.isArray(arr) ? arr.filter(Boolean).length : 0), 0);
  };
  const totalDe = (n) => PLAN.semana[n].tipo === "gym" ? seriesDe(n) : 1;

  function ornamento() {
    return `<svg class="orn" viewBox="0 0 280 280" aria-hidden="true">
      <circle cx="140" cy="140" r="136" stroke-width="1"/>
      <circle cx="140" cy="140" r="118" stroke-width="10" opacity=".35"/>
      <circle cx="140" cy="140" r="100" stroke-width="1" stroke-dasharray="2 6"/>
    </svg>`;
  }

  function vistaHoy(direccion) {
    const n = diaSel, dia = PLAN.semana[n];
    const s = semanaActual(), f = faseDe(Math.max(s, 1));
    const esHoy = n === new Date().getDay();

    $("hEyebrow").innerHTML = `<span class="p">• • •</span>${esHoy ? "Hoy" : DIAS[n]}<span class="p">• • •</span>`;
    $("hTitulo").textContent = dia.titulo.toUpperCase();
    $("hSub").textContent = (s ? `Semana ${s} · ` : "") + `Fase ${f.id}`;
    $("hEtiqueta").textContent = dia.sub;

    const total = totalDe(n), hechas = hechasDe(n);
    const C = 2 * Math.PI * 44, pct = total ? hechas / total : 0;
    let centro;
    if (dia.tipo === "gym") centro = `${hechas}<small>DE ${total} SERIES</small>`;
    else if (dia.tipo === "cardio") centro = hechas ? `✓<small>HECHO</small>` : `${dia.titulo === "Running" ? "RUN" : "SWIM"}<small>TOCA PARA MARCAR</small>`;
    else centro = `—<small>DESCANSO</small>`;

    const heroe = $("heroe");
    const pintar = () => {
      heroe.className = "heroe";
      heroe.innerHTML = `${ornamento()}
        <div class="anillo ${pct >= 1 && dia.tipo !== "descanso" ? "completo" : ""}" id="anillo">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="an-bg"/>
            <circle cx="50" cy="50" r="44" class="an-fg" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
          <div class="num">${centro}</div>
        </div>`;
      if (dia.tipo === "cardio") $("anillo").addEventListener("click", () => {
        const k = claveSesion(n), v = leer(k, {}); v.hecho = !v.hecho; guardar(k, v); vistaHoy();
      });
    };
    if (direccion) { heroe.classList.add(direccion > 0 ? "sale-izq" : "sale-der"); setTimeout(pintar, 180); }
    else pintar();

    // lista de ejercicios
    const sesion = leer(claveSesion(n), {}), cargas = leer("cargas", {});
    $("hLista").innerHTML = dia.ejercicios.length ? `<div class="card">${dia.ejercicios.map(([nom, ser, reps], i) => `
      <div class="ejercicio">
        <div class="ej-cab"><h3>${nom}</h3><span>${ser} × ${reps}</span></div>
        <div class="series">
          ${Array.from({ length: ser }, (_, k) => `<button class="serie ${(sesion[i] || [])[k] ? "hecha" : ""}" data-ej="${i}" data-k="${k}">${k + 1}</button>`).join("")}
          <input class="kg" type="number" step="0.5" inputmode="decimal" placeholder="kg" data-nom="${nom}" value="${cargas[nom] ?? ""}">
        </div>
      </div>`).join("")}</div>` : "";

    $("hComida").innerHTML = `<div class="card"><h2>Comida · fase ${f.id}</h2><div class="chips">
      <span class="chip neg">${f.kcal} kcal</span><span class="chip">P ${f.proteina}</span>
      <span class="chip">G ${f.grasas}</span><span class="chip">C ${f.carbos}</span></div></div>`;

    $("hLista").querySelectorAll(".serie").forEach(b => b.addEventListener("click", () => {
      const k = claveSesion(n), ses = leer(k, {}), i = b.dataset.ej, j = +b.dataset.k;
      ses[i] = ses[i] || []; ses[i][j] = !ses[i][j]; guardar(k, ses);
      if (ses[i][j]) iniciarTimer(true);
      vistaHoy(); cabecera();
    }));
    $("hLista").querySelectorAll(".kg").forEach(inp => inp.addEventListener("change", () => {
      const c = leer("cargas", {}); c[inp.dataset.nom] = inp.value; guardar("cargas", c); aviso("Carga guardada");
    }));
  }

  function moverDia(d) {
    const i = ORDEN.indexOf(diaSel);
    diaSel = ORDEN[(i + d + 7) % 7];
    vistaHoy(d);
  }
  $("diaPrev").addEventListener("click", () => moverDia(-1));
  $("diaSig").addEventListener("click", () => moverDia(1));
  let x0 = null;
  $("escena").addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  $("escena").addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) moverDia(dx < 0 ? 1 : -1);
  });

  // ---------- rutina ----------
  function vistaRutina() {
    const hoy = new Date().getDay(), cargas = leer("cargas", {});
    $("rLista").innerHTML = ORDEN.map(n => {
      const d = PLAN.semana[n];
      const filas = d.ejercicios.map(([nom, s, r]) =>
        `<div class="mini">${nom}<span>${s} × ${r}${cargas[nom] ? " · " + cargas[nom] + " kg" : ""}</span></div>`).join("");
      const estado = `${hechasDe(n)}/${totalDe(n)}`;
      return `<details class="card ${n === hoy ? "hoy" : ""}" ${n === hoy ? "open" : ""}>
        <summary class="dia"><div><small>${DIAS[n]}${d.tipo !== "descanso" ? " · " + estado : ""}</small><h3>${d.titulo}</h3></div>
        <span class="mas">+</span></summary>
        ${filas || `<p class="nota">${d.sub}</p>`}
      </details>`;
    }).join("");
  }

  // ---------- progreso ----------
  function vistaProgreso() {
    const regs = leer("registros", []).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const form = $("formRegistro");
    if (!form.fecha.value) form.fecha.value = hoyISO();

    $("historial").innerHTML = regs.length
      ? regs.slice().reverse().map(r => `<li><span>${fmt(r.fecha)}</span><span>${r.peso} kg${r.cintura ? " · " + r.cintura + " cm" : ""}</span><button data-f="${r.fecha}" aria-label="Borrar">×</button></li>`).join("")
      : `<li class="vacio">Aún no hay registros</li>`;
    $("historial").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      guardar("registros", leer("registros", []).filter(r => r.fecha !== b.dataset.f)); vistaProgreso();
    }));

    const g = $("grafico"), res = $("resumenPeso");
    if (regs.length < 2) {
      g.innerHTML = `<p class="vacio">Registra dos pesos para ver la curva</p>`;
      res.textContent = `Partida: ${PLAN.perfil.peso} kg · meta: 64–65 kg`;
      return;
    }
    const W = 320, H = 170, P = 30;
    const pesos = regs.map(r => r.peso);
    const min = Math.min(...pesos, 64) - 0.5, max = Math.max(...pesos) + 0.5;
    const t0 = aFecha(regs[0].fecha), t1 = aFecha(regs[regs.length - 1].fecha);
    const x = d => P + ((aFecha(d) - t0) / Math.max(1, t1 - t0)) * (W - P - 10);
    const y = p => 10 + (1 - (p - min) / (max - min)) * (H - P - 10);
    const linea = regs.map((r, i) => `${i ? "L" : "M"}${x(r.fecha).toFixed(1)},${y(r.peso).toFixed(1)}`).join(" ");
    const ym = y(64.5);
    g.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso" font-family="Inter, system-ui, sans-serif">
      <line x1="${P}" x2="${W - 10}" y1="${ym}" y2="${ym}" stroke="#9a9a9a" stroke-dasharray="4 4"/>
      <text x="${W - 10}" y="${ym - 5}" fill="#6b6b6b" font-size="9" text-anchor="end">meta 64,5</text>
      <text x="${P - 5}" y="${y(max - .5) + 3}" fill="#6b6b6b" font-size="9" text-anchor="end">${(max - .5).toFixed(1)}</text>
      <text x="${P - 5}" y="${y(min + .5) + 3}" fill="#6b6b6b" font-size="9" text-anchor="end">${(min + .5).toFixed(1)}</text>
      <path d="${linea}" fill="none" stroke="#0a0a0a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${regs.map((r, i) => `<circle cx="${x(r.fecha)}" cy="${y(r.peso)}" r="${i === regs.length - 1 ? 5 : 3}" fill="${i === regs.length - 1 ? "#0a0a0a" : "#fff"}" stroke="#0a0a0a" stroke-width="1.5"/>`).join("")}
      <text x="${P}" y="${H - 8}" fill="#6b6b6b" font-size="9">${fmt(regs[0].fecha)}</text>
      <text x="${W - 10}" y="${H - 8}" fill="#6b6b6b" font-size="9" text-anchor="end">${fmt(regs[regs.length - 1].fecha)}</text>
    </svg>`;
    const ult7 = regs.filter(r => aFecha(r.fecha) > new Date(t1 - 7 * 86400000));
    const prom = ult7.reduce((a, r) => a + r.peso, 0) / ult7.length;
    const dif = pesos[pesos.length - 1] - pesos[0];
    res.textContent = `Promedio 7 días: ${prom.toFixed(1)} kg · cambio total: ${dif > 0 ? "+" : ""}${dif.toFixed(1)} kg`;
  }

  $("formRegistro").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, reg = { fecha: f.fecha.value, peso: +f.peso.value };
    if (f.cintura.value) reg.cintura = +f.cintura.value;
    guardar("registros", leer("registros", []).filter(r => r.fecha !== reg.fecha).concat(reg));
    f.peso.value = ""; f.cintura.value = "";
    aviso("Registro guardado"); vistaProgreso();
  });

  // ---------- plan ----------
  function vistaPlan() {
    const fase = faseDe(Math.max(semanaActual(), 1));
    $("pContenido").innerHTML = `
      <div class="card"><h2>Meta</h2><p class="nota" style="margin-bottom:12px">${PLAN.meta}</p>
        <div class="chips"><span class="chip">${PLAN.perfil.peso} kg</span><span class="chip">${PLAN.perfil.estatura} m</span>
        <span class="chip">${PLAN.perfil.edad} años</span><span class="chip">${PLAN.perfil.experiencia}</span></div></div>
      ${PLAN.fases.map(f => `<div class="card ${f.id === fase.id ? "fase-actual" : ""}">
        <p class="sub" style="font-size:.78rem;margin-bottom:4px">Semanas ${f.semanas[0]}${f.semanas[1] !== f.semanas[0] ? "–" + f.semanas[1] : ""}${f.id === fase.id ? " · actual" : ""}</p>
        <h2>${f.id}. ${f.nombre}</h2>
        <p class="nota" style="margin-bottom:12px">${f.meta}. ${f.peso}.</p>
        <div class="chips"><span class="chip neg">${f.kcal} kcal</span><span class="chip">P ${f.proteina}</span><span class="chip">G ${f.grasas}</span><span class="chip">C ${f.carbos}</span></div>
      </div>`).join("")}
      <div class="card"><h2>Reglas</h2>${PLAN.reglas.map(([t, d]) => `<div class="regla"><b>${t}</b><span class="nota">${d}</span></div>`).join("")}</div>
      <div class="card"><h2>Si pasa esto…</h2><table><tr><th>Señal</th><th>Ajuste</th></tr>
        ${PLAN.ajustes.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table></div>
      <div class="card"><h2>Ajustes</h2><div class="fila">
        <label class="ancho">Lunes de la semana 1<input type="date" id="inicio" value="${leer("inicio", PLAN.inicioPorDefecto)}"></label>
        <label class="ancho">Descanso del temporizador (segundos)<input type="number" id="descanso" min="15" max="600" step="15" value="${leer("descanso", 90)}"></label>
      </div></div>`;
    $("inicio").addEventListener("change", e => { if (e.target.value) { guardar("inicio", e.target.value); render(); aviso("Fecha de inicio guardada"); } });
    $("descanso").addEventListener("change", e => { const v = +e.target.value; if (v >= 15) { guardar("descanso", v); resetTimer(); aviso(`Descanso: ${v} s`); } });
  }

  // ---------- temporizador de descanso ----------
  const PLAY = `<svg class="ico" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" class="relleno"/></svg>`;
  let restante = 0, total = 0, intervalo = null;
  function pintarTimer() {
    $("timerFg").style.strokeDashoffset = total ? 119.4 * (1 - restante / total) : 0;
    $("timerTxt").innerHTML = intervalo ? restante : (restante ? `<svg class="ico" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" class="relleno"/></svg>` : PLAY);
  }
  function resetTimer() { clearInterval(intervalo); intervalo = null; restante = 0; total = 0; pintarTimer(); }
  function iniciarTimer(reiniciar) {
    if (reiniciar || !restante) { total = leer("descanso", 90); restante = total; }
    clearInterval(intervalo);
    intervalo = setInterval(() => {
      restante--;
      if (restante <= 0) {
        resetTimer(); aviso("¡A la siguiente serie!");
        try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
        return;
      }
      pintarTimer();
    }, 1000);
    pintarTimer();
  }
  $("timer").addEventListener("click", () => {
    if (intervalo) { clearInterval(intervalo); intervalo = null; pintarTimer(); aviso("Pausa"); }
    else iniciarTimer(false);
  });
  $("timer").addEventListener("dblclick", () => { resetTimer(); aviso("Temporizador reiniciado"); });

  // ---------- captura PNG de la semana ----------
  async function capturar() {
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    try { await document.fonts.ready; } catch (e) {}
    const serif = '"Cormorant Garamond", Georgia, serif', sans = 'Inter, system-ui, sans-serif';
    const s = semanaActual(), f = faseDe(Math.max(s, 1));

    x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, W, 150);
    x.beginPath(); x.arc(W / 2, 150, 110, 0, Math.PI); x.fill();
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = `700 34px ${serif}`; x.fillText("R U T A   E N T R E N A M I E N T O", W / 2, 92);
    x.font = `700 110px ${serif}`; x.fillText(String(s || 0), W / 2, 228);

    x.fillStyle = "#0a0a0a";
    x.font = `600 40px ${serif}`; x.fillText(`• • •  Fase ${f.id} · ${f.nombre}  • • •`, W / 2, 360);
    x.font = `700 150px ${serif}`; x.fillText(`SEMANA ${s || 0}`, W / 2, 500);
    x.fillStyle = "#6b6b6b"; x.font = `600 34px ${serif}`;
    x.fillText(`D E   ${PLAN.semanasTotales}`, W / 2, 560);

    // días
    const cw = 120, gap = 18, sx = (W - (7 * cw + 6 * gap)) / 2;
    ORDEN.forEach((n, i) => {
      const cx = sx + i * (cw + gap) + cw / 2, cy = 720, d = PLAN.semana[n];
      const p = d.tipo === "descanso" ? 0 : hechasDe(n) / totalDe(n);
      x.lineWidth = 8; x.strokeStyle = "#e5e5e5";
      x.beginPath(); x.arc(cx, cy, 52, 0, Math.PI * 2); x.stroke();
      if (p >= 1) { x.fillStyle = "#0a0a0a"; x.beginPath(); x.arc(cx, cy, 56, 0, Math.PI * 2); x.fill(); }
      else if (p > 0) { x.strokeStyle = "#0a0a0a"; x.beginPath(); x.arc(cx, cy, 52, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); x.stroke(); }
      x.fillStyle = p >= 1 ? "#fff" : "#0a0a0a";
      x.font = `700 40px ${serif}`; x.fillText(DIAS[n][0], cx, cy + 14);
      x.fillStyle = "#6b6b6b"; x.font = `500 18px ${sans}`;
      x.fillText(d.titulo.split(" ")[0].toUpperCase().slice(0, 8), cx, cy + 100);
    });

    // datos
    const regs = leer("registros", []).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const ult = regs[regs.length - 1];
    const series = ORDEN.filter(n => PLAN.semana[n].tipo === "gym").reduce((a, n) => a + hechasDe(n), 0);
    const seriesTot = ORDEN.filter(n => PLAN.semana[n].tipo === "gym").reduce((a, n) => a + totalDe(n), 0);
    const datos = [
      [ult ? `${ult.peso}` : `${PLAN.perfil.peso}`, "KG"],
      [ult && ult.cintura ? `${ult.cintura}` : "—", "CM CINTURA"],
      [`${series}/${seriesTot}`, "SERIES"]
    ];
    x.strokeStyle = "#0a0a0a"; x.lineWidth = 3;
    datos.forEach(([v, l], i) => {
      const bx = 90 + i * 310, by = 920;
      x.beginPath(); x.roundRect ? x.roundRect(bx, by, 280, 220, 40) : x.rect(bx, by, 280, 220); x.stroke();
      x.fillStyle = "#0a0a0a"; x.font = `700 84px ${serif}`; x.fillText(v, bx + 140, by + 120);
      x.fillStyle = "#6b6b6b"; x.font = `500 22px ${sans}`; x.fillText(l, bx + 140, by + 170);
    });
    x.fillStyle = "#6b6b6b"; x.font = `500 24px ${sans}`;
    x.fillText(new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }), W / 2, 1260);

    const nombre = `ruta-semana-${s || 0}.png`;
    const url = c.toDataURL("image/png");
    const capa = document.createElement("div");
    capa.className = "capa";
    capa.innerHTML = `<div class="capa-caja">
        <img src="${url}" alt="Resumen de la semana ${s || 0}">
        <p class="nota">Mantén presionada la imagen para guardarla o compartirla.</p>
        <div class="fila"><button class="btn sec" id="capCerrar">Cerrar</button><button class="btn" id="capBajar">Descargar</button></div>
      </div>`;
    document.body.appendChild(capa);
    capa.addEventListener("click", e => { if (e.target === capa) capa.remove(); });
    capa.querySelector("#capCerrar").addEventListener("click", () => capa.remove());
    capa.querySelector("#capBajar").addEventListener("click", async () => {
      try {
        const blob = await (await fetch(url)).blob();
        const file = new File([blob], nombre, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Ruta entrenamiento" }); return; }
      } catch (e) { if (e && e.name === "AbortError") return; }
      try { const a = document.createElement("a"); a.href = url; a.download = nombre; a.click(); } catch (e) {}
      aviso("Si no se descarga, usa el toque largo");
    });
  }
  $("capturar").addEventListener("click", capturar);

  // ---------- navegación ----------
  function irA(vista) {
    document.querySelectorAll(".vista").forEach(v => v.classList.toggle("activa", v.id === vista));
    document.querySelectorAll("[data-vista]").forEach(b => b.classList.toggle("activo", b.dataset.vista === vista));
    if (vista === "rutina") vistaRutina();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll("[data-vista]").forEach(b => b.addEventListener("click", () => irA(b.dataset.vista)));

  function render() { cabecera(); vistaHoy(); vistaRutina(); vistaProgreso(); vistaPlan(); pintarTimer(); }
  render();
})();
