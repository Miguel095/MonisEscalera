import { Vista } from "./Vista.js";

export class VistaJuegos extends Vista {
  constructor(id = "juegos", titulo = "Juegos y dinámicas") {
    super(id, titulo);
    this.juegos = [];
    this.error = null;
    this.filtros = { texto: "", espacio: "todos", dinamica: "todas" };
  }

  setJuegos(juegos) {
    this.juegos = Array.isArray(juegos) ? juegos : [];
    this.error = null;
  }

  setError(mensaje) {
    this.error = mensaje;
    this.juegos = [];
  }

  render(contenedor) {
    this.limpiar(contenedor);

    const wrap = document.createElement("section");
    wrap.className = "card";

    const h1 = document.createElement("h1");
    h1.textContent = this.titulo;
    wrap.appendChild(h1);

    if (this.error) {
      const err = document.createElement("p");
      err.className = "error-msg";
      err.textContent = this.error;
      wrap.appendChild(err);
      contenedor.appendChild(wrap);
      return;
    }

    // Controles de búsqueda y filtros
    const controles = document.createElement("div");
    controles.className = "juegos-filtros";

    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "Buscar por nombre, material o dinámica...";
    input.value = this.filtros.texto;
    input.addEventListener("input", () => {
      this.filtros.texto = input.value;
      this.pintarLista(listaEl);
    });

    const selectEspacio = this.crearSelect("todos", [
      ["todos", "Todo espacio"],
      ["interior", "Interior"],
      ["exterior", "Exterior"],
      ["cualquiera", "Cualquiera"]
    ], this.filtros.espacio, (val) => {
      this.filtros.espacio = val;
      this.pintarLista(listaEl);
    });

    const dinamicasUnicas = [
      ...new Set(this.juegos.flatMap((j) => j.dinamicasATrabajar))
    ];
    const selectDinamica = this.crearSelect(
      "todas",
      [["todas", "Toda dinámica"], ...dinamicasUnicas.map((d) => [d, d])],
      this.filtros.dinamica,
      (val) => {
        this.filtros.dinamica = val;
        this.pintarLista(listaEl);
      }
    );

    controles.append(input, selectEspacio, selectDinamica);
    wrap.appendChild(controles);

    const listaEl = document.createElement("div");
    listaEl.className = "juegos-lista";
    this.pintarLista(listaEl);
    wrap.appendChild(listaEl);

    contenedor.appendChild(wrap);
  }

  crearSelect(defecto, opciones, valorActual, onChange) {
    const sel = document.createElement("select");
    for (const [val, label] of opciones) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      if (val === valorActual || (!valorActual && val === defecto)) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  }

  pintarLista(listaEl) {
    listaEl.innerHTML = "";
    const filtrados = this.juegos.filter((j) => j.coincideCon(this.filtros));

    if (filtrados.length === 0) {
      const p = document.createElement("p");
      p.textContent = "No hay juegos que coincidan con el filtro.";
      listaEl.appendChild(p);
      return;
    }

    for (const juego of filtrados) {
      const card = document.createElement("article");
      card.className = "juego-card";

      const header = document.createElement("div");
      header.className = "juego-card__head";

      const h2 = document.createElement("h2");
      h2.textContent = juego.nombre;

      const btnCopiar = document.createElement("button");
      btnCopiar.type = "button";
      btnCopiar.className = "tema-pill";
      btnCopiar.textContent = "Copiar WhatsApp";
      btnCopiar.addEventListener("click", async () => {
        await navigator.clipboard?.writeText(juego.aTextoWhatsApp());
        btnCopiar.textContent = "¡Copiado!";
        setTimeout(() => (btnCopiar.textContent = "Copiar WhatsApp"), 1400);
      });

      header.append(h2, btnCopiar);

      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = [
        `Edad: ${juego.edadRecomendada}`,
        `Jugadores: ${juego.numeroJugadores}`,
        `Duración: ${juego.duracionEsperadaMin} min`,
        `Espacio: ${juego.espacio}`
      ].join(" · ");

      const desc = document.createElement("p");
      desc.textContent = juego.descripcionDetallada;

      const detalles = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = "Ver explicación recomendada, objetivos y variantes";
      detalles.appendChild(summary);

      const cuerpo = document.createElement("div");
      cuerpo.className = "juego-detalles";
      cuerpo.innerHTML = `
        <p><strong>Explicación recomendada:</strong> ${juego.explicacionJuegoRecomendada || "—"}</p>
        <p><strong>Materiales:</strong> ${juego.materiales.length ? juego.materiales.join(", ") : "Ninguno"}</p>
        <p><strong>Dinámicas:</strong> ${juego.dinamicasATrabajar.join(", ") || "—"}</p>
        <p><strong>Objetivos:</strong> ${juego.objetivos.join(" · ") || "—"}</p>
        <p><strong>Variaciones:</strong> ${juego.variaciones.join(" · ") || "—"}</p>
        <p class="juego-autor">Aportado por: ${juego.autor}</p>
      `;
      detalles.appendChild(cuerpo);

      card.append(header, meta, desc, detalles);
      listaEl.appendChild(card);
    }
  }
}