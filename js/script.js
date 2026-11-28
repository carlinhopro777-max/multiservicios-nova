/* MultiServicios NOVA S.V. · script.js */
(function () {
    "use strict";

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
    const root = document.documentElement;
    root.classList.add("js");

    const cfg = Object.assign(
        { name: "MultiServicios NOVA S.V.", whatsapp: "50557823886", phone: "+505 5782-3886", email: "lesteralbertomenesescrobeto@gmail.com" },
        window.BRAND_CONFIG || {}
    );
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hayIO = "IntersectionObserver" in window;

    /* ---------- Herramientas decorativas (SVG) ---------- */
    const S = (c, inner) => `<svg class="tool ${c}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${inner}</svg>`;
    const TOOLS = {
        wrench: S("t-wrench", '<g transform="scale(2)" stroke-width="1.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></g>'),
        hammer: S("t-hammer", '<rect x="9" y="5" width="30" height="13" rx="2.5"/><path d="M33 5v13M24 18v25M20 43h8"/>'),
        pliers: S("t-pliers", '<g class="jl"><path d="M23 22 12 43M23 22 19 6h3.5"/></g><g class="jr"><path d="M25 22 36 43M25 22 29 6h-3.5"/></g><circle cx="24" cy="22" r="2"/>'),
        drill: S("t-drill", '<rect x="4" y="12" width="24" height="13" rx="4"/><path d="M12 25l-2 17h9l2-17M28 16h5v5h-5z"/><g class="bit"><path d="M33 18.5h12"/></g>'),
        brush: S("t-brush", '<path d="M22 4h4l1.5 15h-7z"/><rect x="18.5" y="19" width="11" height="7" rx="1.2"/><path d="M18.5 26h11l1 9.5c0 5-3 8-6.5 9.5-3.5-1.5-6.5-4.5-6.5-9.5z"/><path d="M24 29.5v10"/>'),
        saw: S("t-saw", '<g class="blade"><path d="M31.2 27L35 29.4L30.4 31.2L29.1 33.6L30.7 37.7L25.9 36.5L23.5 37.7L22.4 42L19.2 38.2L16.5 37.7L13.1 40.5L12.8 35.6L10.9 33.6L6.5 33.9L9.1 29.7L8.8 27L5 24.6L9.6 22.8L10.9 20.4L9.3 16.3L14.1 17.5L16.5 16.3L17.6 12L20.8 15.8L23.5 16.3L26.9 13.5L27.2 18.4L29.1 20.4L33.5 20.1L30.9 24.3Z"/><circle cx="20" cy="27" r="3.5"/></g><path d="M33 20h7a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6"/><path d="M40 20v-5h-9"/><g class="sparks"><path d="M9 43l-3 3M15 45l-1 3M4 39l-3 1"/></g>'),
        nut: S("t-nut", '<path d="M24 5l16.5 9.5v19L24 43 7.5 33.5v-19z"/><circle cx="24" cy="24" r="6.5"/>')
    };
    $$("[data-tool]").forEach((el) => { el.innerHTML = TOOLS[el.dataset.tool] || ""; });

    /* ---------- Entrada cinematográfica (solo al cargar, máx. 3 s) ----------
       0,0–0,9 s  logo con luz y escala
       1,0 s      la máscara se desliza y deja ver la portada
       1,0–2,8 s  título, botones y proyectos entran por orden (animaciones CSS) */
    const splash = $("#splash");
    if (splash && root.classList.contains("splash-on")) {
        let hecho = false;
        const cerrar = () => {
            if (hecho) return;
            hecho = true;
            splash.classList.add("out");
            setTimeout(() => root.classList.remove("splash-on"), reducido ? 0 : 80); // la portada arranca con la máscara
            setTimeout(() => splash.remove(), reducido ? 50 : 900);
        };
        setTimeout(cerrar, reducido ? 300 : 1000);
        splash.addEventListener("click", cerrar);
        document.addEventListener("keydown", cerrar, { once: true });
    } else {
        root.classList.remove("splash-on");
    }

    /* ---------- Encabezado: sombra y progreso de lectura ---------- */
    const header = $(".header");
    let tick = 0;
    const onScroll = () => {
        if (!header || tick) return;
        tick = requestAnimationFrame(() => {
            tick = 0;
            const max = root.scrollHeight - window.innerHeight;
            header.classList.toggle("scrolled", window.scrollY > 10);
            header.style.setProperty("--p", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
        });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Menú móvil ---------- */
    const toggle = $("#menuToggle");
    const nav = $("#navMenu");
    const scrim = $("#navScrim");
    const esMovil = () => window.matchMedia("(max-width: 960px)").matches;
    const menuAbierto = () => !!nav && nav.classList.contains("active");

    function setMenu(abierto, devolverFoco) {
        if (!toggle || !nav) return;
        nav.classList.toggle("active", abierto);
        toggle.setAttribute("aria-expanded", String(abierto));
        toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
        root.classList.toggle("menu-open", abierto);
        if (scrim) {
            if (abierto) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("on")); }
            else { scrim.classList.remove("on"); setTimeout(() => { if (!menuAbierto()) scrim.hidden = true; }, 260); }
        }
        if (abierto) { const a = $("a", nav); if (a && esMovil()) setTimeout(() => a.focus({ preventScroll: true }), 60); }
        else if (devolverFoco) toggle.focus();
    }
    if (toggle && nav) {
        toggle.addEventListener("click", () => setMenu(!menuAbierto()));
        $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
        if (scrim) scrim.addEventListener("click", () => setMenu(false));
        document.addEventListener("keydown", (e) => {
            if (!menuAbierto()) return;
            if (e.key === "Escape") { setMenu(false, true); return; }
            if (e.key === "Tab" && esMovil()) { // el foco se queda dentro del menú abierto
                const foco = [toggle, ...$$("a", nav)].filter((x) => x.offsetParent !== null);
                const i = foco.indexOf(document.activeElement);
                if (e.shiftKey && i <= 0) { e.preventDefault(); foco[foco.length - 1].focus(); }
                else if (!e.shiftKey && i === foco.length - 1) { e.preventDefault(); foco[0].focus(); }
            }
        });
        window.addEventListener("resize", () => { if (menuAbierto() && !esMovil()) setMenu(false); });
    }

    /* ---------- Títulos de sección: revelado palabra por palabra ---------- */
    $$(".encabezado-seccion h2, .about-contenido h2, .contacto-info h2, .cta h2, .why-intro h2").forEach((h) => {
        const texto = h.textContent.replace(/\s+/g, " ").trim();
        const palabras = texto.split(" ");
        h.setAttribute("aria-label", texto);
        h.textContent = "";
        palabras.forEach((w, i) => {
            const m = document.createElement("span");
            const t = document.createElement("i");
            m.className = "w2";
            m.setAttribute("aria-hidden", "true");
            t.style.setProperty("--k", i);
            t.textContent = w;
            m.appendChild(t);
            h.appendChild(m);
            if (i < palabras.length - 1) h.appendChild(document.createTextNode(" "));
        });
    });

    /* ---------- Revelar al hacer scroll ---------- */
    const grupos = ".servicios-grid, .galeria, .beneficios-grid, .about-lista, .why-lista, .pasos";
    const objetivos = $$(
        ".servicio-card, .gal-item, .beneficio, .about-imagen, .about-contenido, .filtros, .why-intro, .why-item, .paso, " +
        ".encabezado-seccion, .contacto-info, .formulario-contenedor, .cta-contenido, .about-lista li, .footer-giant"
    );
    objetivos.forEach((el) => {
        el.classList.add("rv");
        const padre = el.closest(grupos);
        if (padre) {
            const idx = Array.from(padre.children).indexOf(el);
            el.style.setProperty("--i", padre.matches(".pasos") ? idx : idx % 3);
        }
    });
    if (hayIO) {
        const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        }), { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
        objetivos.forEach((el) => io.observe(el));
    } else {
        objetivos.forEach((el) => el.classList.add("in"));
    }

    /* ---------- Indicador de sección activa ---------- */
    const enlaces = $$(".nav > a");
    const secciones = enlaces.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const marcar = (id) => enlaces.forEach((a) => {
        const on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("activo", on);
        if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    if (hayIO && secciones.length) {
        const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marcar(e.target.id); }),
            { rootMargin: "-45% 0px -50% 0px" });
        secciones.forEach((s) => spy.observe(s));
    }

    /* ---------- Servicios: "Solicitar cotización" preselecciona el servicio ---------- */
    const form = $("#formulario-contacto");
    const selServicio = $("#servicio");
    $$("a[data-servicio]").forEach((a) => a.addEventListener("click", () => {
        if (!selServicio) return;
        const opcion = Array.from(selServicio.options).find((o) => o.value === a.dataset.servicio);
        if (!opcion) return;
        selServicio.value = opcion.value;
        limpiarError(selServicio);
        const campo = selServicio.closest(".campo");
        if (campo) { campo.classList.remove("flash"); void campo.offsetWidth; campo.classList.add("flash"); }
    }));

    /* ---------- Galería: filtros y "ver más" ---------- */
    const GAL = Array.isArray(window.NOVA_GALERIA) ? window.NOVA_GALERIA : [];
    const galeria = $("#galeria");
    const itemsGal = $$(".gal-item", galeria || document);
    const vacia = $("#galeriaVacia");
    const mas = $("#galeriaMas");
    const POR = window.matchMedia("(max-width: 700px)").matches ? 6 : 9;
    let filtroActual = "todos";
    let pagina = 1;
    const coincide = (li) => filtroActual === "todos" || li.dataset.cat === filtroActual;
    const visibles = () => itemsGal.filter(coincide).map((li) => +$(".gal-btn", li).dataset.i); // todas las del filtro, para el visor

    function pintarGaleria(animar) {
        const match = itemsGal.filter(coincide);
        const limite = POR * pagina;
        itemsGal.forEach((li) => {
            const idx = match.indexOf(li);
            const mostrar = idx > -1 && idx < limite;
            const estaba = !li.hidden;
            li.hidden = !mostrar;
            if (mostrar) {
                li.classList.add("in");
                if (animar && !estaba) {
                    li.classList.remove("gal-entra");
                    void li.offsetWidth;
                    li.classList.add("gal-entra");
                }
            }
        });
        const resto = match.length - Math.min(match.length, limite);
        if (mas) { mas.hidden = resto <= 0; mas.textContent = `Ver más proyectos (${resto})`; }
        if (vacia) vacia.hidden = match.length > 0;
        return match;
    }
    pintarGaleria(false);

    $$(".filtro").forEach((b) => b.addEventListener("click", () => {
        filtroActual = b.dataset.filtro;
        pagina = 1;
        $$(".filtro").forEach((x) => {
            const on = x === b;
            x.classList.toggle("activo", on);
            x.setAttribute("aria-pressed", String(on));
        });
        pintarGaleria(true);
    }));
    if (mas) mas.addEventListener("click", () => {
        const antes = POR * pagina;
        pagina++;
        const match = pintarGaleria(true);
        const nuevo = match[antes];
        if (nuevo) $(".gal-btn", nuevo).focus({ preventScroll: true });
    });

    /* ---------- Galería: visor ampliado (lightbox) ---------- */
    let abrirVisor = null;
    const lb = $("#lightbox");
    if (lb && GAL.length) {
        const img = $("#lbImg"), cat = $("#lbCat"), tit = $("#lbTitulo"), desc = $("#lbDesc"), cont = $("#lbContador");
        const prev = $("#lbPrev"), next = $("#lbNext"), cerrarBtn = $("#lbCerrar");
        let lista = [], pos = 0, opener = null, cerrando = false;

        const precargar = (i) => { if (GAL[i]) { const p = new Image(); p.src = GAL[i].src; } };
        const mostrar = (n) => {
            pos = (n + lista.length) % lista.length;
            const g = GAL[lista[pos]];
            img.classList.add("cargando");
            img.onload = () => img.classList.remove("cargando");
            img.src = g.src; img.alt = g.alt; img.width = g.w; img.height = g.h;
            cat.textContent = g.catl; tit.textContent = g.title; desc.textContent = g.desc;
            cont.textContent = `${pos + 1} / ${lista.length}`;
            const solo = lista.length < 2;
            prev.hidden = next.hidden = solo;
            if (!solo) { precargar(lista[(pos + 1) % lista.length]); precargar(lista[(pos - 1 + lista.length) % lista.length]); }
        };
        const abrir = (indice, btn, forzada) => {
            lista = forzada || visibles();
            if (!lista.length) return;
            opener = btn;
            cerrando = false;
            lb.classList.remove("saliendo");
            mostrar(Math.max(0, lista.indexOf(indice)));
            if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
            root.classList.add("lb-open");
        };
        const cerrar = () => {
            if (cerrando || !lb.open) return;
            cerrando = true;
            lb.classList.add("saliendo");
            setTimeout(() => {
                if (typeof lb.close === "function") lb.close(); else lb.removeAttribute("open");
                lb.classList.remove("saliendo");
                root.classList.remove("lb-open");
                cerrando = false;
                if (opener) opener.focus({ preventScroll: true });
            }, reducido ? 0 : 180);
        };
        abrirVisor = abrir;
        $$(".gal-btn").forEach((b) => b.addEventListener("click", () => abrir(+b.dataset.i, b)));
        prev.addEventListener("click", () => mostrar(pos - 1));
        next.addEventListener("click", () => mostrar(pos + 1));
        cerrarBtn.addEventListener("click", cerrar);
        lb.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); }); // tecla Escape
        lb.addEventListener("click", (e) => { if (e.target === lb) cerrar(); }); // clic fuera de la foto
        lb.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(pos - 1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); mostrar(pos + 1); }
        });
        // deslizar con el dedo
        let x0 = null;
        const fig = $(".lb-figura", lb);
        fig.addEventListener("pointerdown", (e) => { x0 = e.pointerType === "mouse" ? null : e.clientX; });
        fig.addEventListener("pointerup", (e) => {
            if (x0 === null) return;
            const dx = e.clientX - x0; x0 = null;
            if (Math.abs(dx) > 50) mostrar(pos + (dx < 0 ? 1 : -1));
        });
    }


    /* ---------- Carrusel de "Soluciones para cada proyecto" ---------- */
    const slider = $("#slider");
    if (slider) {
        const slides = $$(".slide", slider);
        const segs = $$(".seg", slider);
        const playBtn = $("#slPlay");
        let cur = 0, manual = false, hover = false, dentro = false;
        const auto = !reducido;

        const ir = (n) => {
            cur = (n + slides.length) % slides.length;
            slides.forEach((sl, i) => { sl.classList.toggle("is-active", i === cur); sl.setAttribute("aria-hidden", String(i !== cur)); });
            segs.forEach((b, i) => {
                b.classList.toggle("is-active", i === cur);
                b.classList.toggle("is-done", i < cur);
                if (i === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
            });
            const fill = segs[cur].firstElementChild;   // reinicia el relleno de la barra de progreso
            fill.style.animation = "none"; void fill.offsetWidth; fill.style.animation = "";
        };
        const actualizarPausa = () => slider.classList.toggle("paused", manual || hover || dentro);
        ir(0);

        if (!auto) {
            slider.classList.add("no-auto");
        } else {
            // cuando termina el relleno de la barra, pasa a la siguiente imagen
            slider.addEventListener("animationend", (e) => { if (e.animationName === "segFill") ir(cur + 1); });
        }
        if (playBtn) playBtn.addEventListener("click", () => {
            manual = !manual;
            slider.classList.toggle("is-paused", manual);
            playBtn.setAttribute("aria-label", manual ? "Reanudar el carrusel" : "Pausar el carrusel");
            actualizarPausa();
        });
        $("#slPrev").addEventListener("click", () => ir(cur - 1));
        $("#slNext").addEventListener("click", () => ir(cur + 1));
        segs.forEach((b, i) => b.addEventListener("click", () => ir(i)));
        slider.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hover = true; actualizarPausa(); } });
        slider.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hover = false; actualizarPausa(); } });
        slider.addEventListener("focusin", () => { dentro = true; actualizarPausa(); });
        slider.addEventListener("focusout", () => { dentro = false; actualizarPausa(); });
        slider.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); ir(cur - 1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); ir(cur + 1); }
        });
        let sx = null;
        slider.addEventListener("pointerdown", (e) => { sx = e.pointerType === "mouse" ? null : e.clientX; });
        slider.addEventListener("pointerup", (e) => {
            if (sx === null) return;
            const dx = e.clientX - sx; sx = null;
            if (Math.abs(dx) > 45) ir(cur + (dx < 0 ? 1 : -1));
        });
    }


    /* ---------- Portada: carrusel de proyectos ---------- */
    const hg = $("#heroGaleria");
    if (hg) {
        const cards = $$(".hero-card", hg);
        const n = cards.length;
        const stage = $(".hg-stage", hg);
        const segs = $$(".hg-seg button", hg);
        const cuenta = $("#hgCount");
        const play = $("#hgPlay");
        let cur = 0, manual = false, hover = false, dentro = false, arrastrando = false, movido = false;
        const auto = !reducido && n > 1;

        // posición de cada tarjeta respecto a la activa: 0 = activa, 1 = siguiente (asoma), -1 = anterior (oculta)
        const ranura = (i) => { const d = (i - cur + n) % n; return n > 2 && d === n - 1 ? -1 : d; };
        const pausar = () => hg.classList.toggle("paused", manual || hover || dentro || arrastrando);

        function ir(destino) {
            const previo = cards.map((_, i) => ranura(i));
            cur = (destino + n) % n;
            cards.forEach((c, i) => {
                const o = ranura(i);
                const salto = Math.abs(o - previo[i]) > 1;       // la que "da la vuelta" cambia de lado sin animar
                if (salto) c.classList.add("sin-anim");
                c.style.setProperty("--o", o);
                c.dataset.o = o;
                c.classList.toggle("is-active", o === 0);
                if (salto) { void c.offsetWidth; c.classList.remove("sin-anim"); }
            });
            segs.forEach((b, i) => {
                b.classList.toggle("is-active", i === cur);
                b.classList.toggle("is-done", i < cur);
                if (i === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
            });
            const fill = segs[cur].firstElementChild;           // reinicia la barra de progreso
            fill.style.animation = "none"; void fill.offsetWidth; fill.style.animation = "";
            if (cuenta) cuenta.textContent = `${String(cur + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
        }
        ir(0);

        if (!auto) hg.classList.add("no-auto");
        else hg.addEventListener("animationend", (e) => { if (e.animationName === "hgFill") ir(cur + 1); });

        $("#hgPrev").addEventListener("click", () => ir(cur - 1));
        $("#hgNext").addEventListener("click", () => ir(cur + 1));
        segs.forEach((b, i) => b.addEventListener("click", () => ir(i)));
        if (play) play.addEventListener("click", () => {
            manual = !manual;
            hg.classList.toggle("is-paused", manual);
            play.setAttribute("aria-label", manual ? "Reanudar el carrusel" : "Pausar el carrusel");
            pausar();
        });

        // clic: en la tarjeta activa abre la foto ampliada; en la que asoma, avanza hasta ella
        cards.forEach((c, i) => {
            const btn = $(".hc-btn", c);
            btn.addEventListener("click", () => {
                if (movido) { movido = false; return; }
                if (i !== cur) { ir(i); return; }
                if (abrirVisor) abrirVisor(+btn.dataset.i, btn, GAL.map((_, k) => k));
            });
            btn.addEventListener("focus", () => { if (i !== cur) ir(i); });
        });

        // pausa mientras la persona interactúa
        hg.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hover = true; pausar(); } });
        hg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hover = false; pausar(); } });
        hg.addEventListener("focusin", () => { dentro = true; pausar(); });
        hg.addEventListener("focusout", () => { dentro = false; pausar(); });
        hg.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); ir(cur - 1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); ir(cur + 1); }
        });

        // deslizar con el dedo o arrastrar con el mouse
        let x0 = null, dx = 0;
        stage.addEventListener("pointerdown", (e) => { if (e.button === 0) { x0 = e.clientX; dx = 0; movido = false; } });
        stage.addEventListener("pointermove", (e) => {
            if (x0 === null) return;
            dx = e.clientX - x0;
            if (!arrastrando && Math.abs(dx) > 8) {
                arrastrando = true; movido = true;
                stage.setPointerCapture(e.pointerId);
                hg.classList.add("arrastrando");
                pausar();
            }
            if (arrastrando) stage.style.setProperty("--drag", dx.toFixed(0) + "px");
        });
        const soltar = () => {
            if (x0 === null) return;
            const d = dx; x0 = null;
            if (!arrastrando) return;
            arrastrando = false;
            hg.classList.remove("arrastrando");
            stage.style.setProperty("--drag", "0px");
            if (Math.abs(d) > 60) ir(cur + (d < 0 ? 1 : -1));
            pausar();
        };
        stage.addEventListener("pointerup", soltar);
        stage.addEventListener("pointercancel", soltar);
    }

    /* ---------- Formulario → WhatsApp / correo (con validación real) ---------- */
    const estado = $("#formEstado");
    const campos = form ? {
        nombre: $("#nombre"), telefono: $("#telefono"), servicio: $("#servicio"), mensaje: $("#mensaje")
    } : {};

    /* Devuelve { ok, valor, texto } según el campo */
    function normalizarTelefono(raw) {
        let t = raw.trim().replace(/[\s().-]/g, "");
        if (/^(\+|00)(?!505)\d/.test(t)) {                 // número internacional distinto de Nicaragua
            t = t.replace(/^00/, "+");
            return /^\+\d{8,15}$/.test(t) ? { ok: true, valor: t, mostrar: t } : { ok: false };
        }
        t = t.replace(/^(\+|00)?505/, "");
        if (/^[2578]\d{7}$/.test(t)) return { ok: true, valor: "+505" + t, mostrar: `+505 ${t.slice(0, 4)}-${t.slice(4)}` };
        return { ok: false };
    }
    const reglas = {
        nombre(v) {
            v = v.trim().replace(/\s+/g, " ");
            if (!v) return "Escribe tu nombre.";
            if (v.length < 2 || !/\p{L}{2}/u.test(v)) return "Escribe tu nombre completo (al menos 2 letras).";
            return "";
        },
        telefono(v) {
            if (!v.trim()) return "Escribe tu número de teléfono.";
            return normalizarTelefono(v).ok ? "" : "Revisa el número: deben ser 8 dígitos, por ejemplo 5782 3886 (puedes añadir +505).";
        },
        servicio(v) {
            return v ? "" : "Selecciona el servicio que necesitas.";
        },
        mensaje(v) {
            v = v.trim();
            if (!v) return "Cuéntanos qué necesitas.";
            if (v.length < 10) return "Describe un poco más tu proyecto (al menos 10 caracteres).";
            return "";
        }
    };
    const errEl = (campo) => $("#err-" + campo.id);
    function ponerError(campo, texto) {
        const p = errEl(campo);
        campo.setAttribute("aria-invalid", "true");
        campo.closest(".campo").classList.add("err");
        if (p) { p.textContent = texto; p.hidden = false; }
    }
    function limpiarError(campo) {
        if (!campo) return;
        const p = errEl(campo);
        campo.removeAttribute("aria-invalid");
        const c = campo.closest(".campo");
        if (c) c.classList.remove("err");
        if (p) { p.hidden = true; p.textContent = ""; }
    }
    const validarCampo = (campo) => {
        const msg = reglas[campo.id](campo.value);
        if (msg) ponerError(campo, msg); else limpiarError(campo);
        return !msg;
    };
    function mostrar(tipo, texto, enlace) {
        if (!estado) return;
        estado.className = "form-estado " + tipo;
        estado.textContent = "";
        const p = document.createElement("span");
        p.textContent = texto;
        estado.appendChild(p);
        if (enlace) {
            estado.appendChild(document.createTextNode(" "));
            const a = document.createElement("a");
            a.href = enlace.href; a.textContent = enlace.texto;
            if (enlace.externo) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
            estado.appendChild(a);
        }
    }

    if (form) {
        const cont = $("#cont-mensaje");
        // Antes del primer envío no se muestran errores al salir de un campo:
        // el aviso desplazaría el botón justo cuando la persona va a pulsarlo.
        let intentado = false;
        Object.values(campos).forEach((c) => {
            c.addEventListener("blur", () => { if (intentado) validarCampo(c); });
            c.addEventListener("input", () => { if (c.getAttribute("aria-invalid")) validarCampo(c); });
            c.addEventListener("change", () => { if (c.getAttribute("aria-invalid")) validarCampo(c); });
        });
        campos.mensaje.addEventListener("input", () => { if (cont) cont.textContent = `${campos.mensaje.value.length} / 600`; });
        campos.telefono.addEventListener("blur", () => {
            const t = normalizarTelefono(campos.telefono.value);
            if (t.ok) campos.telefono.value = t.mostrar;
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            intentado = true;
            const canal = (e.submitter && e.submitter.dataset.canal) || "whatsapp";
            const resultados = Object.values(campos).map((c) => [c, validarCampo(c)]);
            const primero = resultados.find((r) => !r[1]);
            if (primero) {
                mostrar("error", "Revisa los campos marcados en rojo antes de enviar.");
                primero[0].focus();
                return;
            }
            const nombre = campos.nombre.value.trim().replace(/\s+/g, " ");
            const tel = normalizarTelefono(campos.telefono.value).mostrar;
            const servicio = campos.servicio.value;
            const proyecto = campos.mensaje.value.trim();
            const cuerpo =
                `Hola, soy ${nombre}. Quiero solicitar una cotización con ${cfg.name}.\n\n` +
                `• Nombre: ${nombre}\n• Teléfono: ${tel}\n• Servicio solicitado: ${servicio}\n• Descripción del proyecto: ${proyecto}`;

            const btn = e.submitter;
            if (btn) { btn.classList.remove("ok"); void btn.offsetWidth; btn.classList.add("ok"); setTimeout(() => btn.classList.remove("ok"), 900); }

            if (canal === "correo") {
                const url = `mailto:${cfg.email}?subject=${encodeURIComponent("Solicitud de cotización: " + servicio)}&body=${encodeURIComponent(cuerpo)}`;
                window.location.href = url;
                mostrar("ok", "Abrimos tu aplicación de correo con el mensaje listo. Revísalo y pulsa «Enviar» allí. Si no se abrió, ", { href: url, texto: "toca aquí" });
            } else {
                const url = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(cuerpo)}`;
                window.open(url, "_blank", "noopener");
                mostrar("ok", "Tu solicitud está lista en WhatsApp. Falta un paso: pulsa «Enviar» en la conversación. Si no se abrió, ", { href: url, texto: "toca aquí", externo: true });
            }
        });
    }

    /* =====================================================
       ANIMACIONES DE PUNTERO (solo mouse real, nada en táctil)
    ===================================================== */
    const vivas = $$(".hero, .about-imagen, .cta, .ticker, #servicios, #proyectos, #por-que-nova, #proceso, #contacto, .beneficios");
    if (hayIO) {
        const vida = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("vivo", e.isIntersecting)), { rootMargin: "80px 0px" });
        vivas.forEach((el) => vida.observe(el));
    } else {
        vivas.forEach((el) => el.classList.add("vivo"));
    }

    if (fino && !reducido) {
        let rafLuz = 0;
        document.addEventListener("pointermove", (e) => {
            if (e.pointerType !== "mouse" || rafLuz) return;
            const card = e.target.closest && e.target.closest(".servicio-card, .why-item");
            if (!card) return;
            rafLuz = requestAnimationFrame(() => {
                rafLuz = 0;
                const r = card.getBoundingClientRect();
                card.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
                card.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
            });
        }, { passive: true });

        $$(".hero-buttons .btn, .btn-blanco").forEach((b) => {
            b.addEventListener("pointermove", (e) => {
                const r = b.getBoundingClientRect();
                b.style.translate = (((e.clientX - r.left - r.width / 2) / r.width) * 10).toFixed(1) + "px " + (((e.clientY - r.top - r.height / 2) / r.height) * 8).toFixed(1) + "px";
            });
            b.addEventListener("pointerleave", () => { b.style.translate = ""; });
        });

        const profundidad = (zona, destino) => {
            if (!zona || !destino) return;
            let raf = 0;
            zona.addEventListener("pointermove", (e) => {
                if (e.pointerType !== "mouse" || raf) return;
                raf = requestAnimationFrame(() => {
                    raf = 0;
                    const r = zona.getBoundingClientRect();
                    destino.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
                    destino.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
                });
            }, { passive: true });
            zona.addEventListener("pointerleave", () => { destino.style.setProperty("--mx", 0); destino.style.setProperty("--my", 0); });
        };
        profundidad($(".about-imagen"), $(".about-imagen"));
        profundidad($(".hero"), $(".hero"));
    }


    /* ---------- Botón "volver arriba" ---------- */
    const subir = $("#subir");
    if (subir) {
        let t2 = 0;
        window.addEventListener("scroll", () => {
            if (t2) return;
            t2 = requestAnimationFrame(() => { t2 = 0; subir.classList.toggle("on", window.scrollY > 900); });
        }, { passive: true });
        subir.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducido ? "auto" : "smooth" }));
    }

    /* ---------- Año del pie de página ---------- */
    const anio = $("#anio");
    if (anio) anio.textContent = new Date().getFullYear();
})();
