import { Vista } from "./Vista.js";

export class VistaTemario extends Vista {
  constructor(id = "temario", titulo = "Temario", onCambiarTema = null) {
    super(id, titulo);
    this.indice = [];
    this.temaActivoId = null;
    this.tema = null;
    this.error = null;
    this.onCambiarTema = onCambiarTema;
  }

  setIndice(temas, activoId = null) {
    this.indice = Array.isArray(temas) ? temas : [];
    if (activoId) this.temaActivoId = activoId;
  }

  setTema(tema) {
    this.tema = tema;
    this.temaActivoId = tema?.id ?? this.temaActivoId;
    this.error = null;
  }

  setCargando(temaId) {
    this.temaActivoId = temaId;
    this.tema = null;
    this.error = null;
  }

  setError(mensaje) {
    this.error = mensaje;
    this.tema = null;
  }

  render(contenedor) {
    this.limpiar(contenedor);

    const wrap = document.createElement("section");
    wrap.className = "card";

    if (this.indice.length > 0) {
      const barra = document.createElement("div");
      barra.className = "temario-bar";

      for (const item of this.indice) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tema-pill";
        btn.textContent = item.titulo;
        btn.setAttribute("aria-pressed", item.id === this.temaActivoId ? "true" : "false");
        btn.addEventListener("click", () => {
          if (this.onCambiarTema) this.onCambiarTema(item.id);
        });
        barra.appendChild(btn);
      }

      wrap.appendChild(barra);
    }

    const h1 = document.createElement("h1");
    h1.textContent = this.tema ? this.tema.titulo : this.titulo;
    wrap.appendChild(h1);

    if (this.tema?.asignatura) {
      const sub = document.createElement("p");
      sub.className = "meta";
      sub.textContent = this.tema.asignatura;
      wrap.appendChild(sub);
    }

    if (this.error) {
      const err = document.createElement("p");
      err.className = "error-msg";
      err.textContent = this.error;
      wrap.appendChild(err);
      contenedor.appendChild(wrap);
      return;
    }

    if (!this.tema) {
      const cargando = document.createElement("p");
      cargando.textContent = "Cargando apuntes...";
      wrap.appendChild(cargando);
      contenedor.appendChild(wrap);
      return;
    }

    for (const bloque of this.tema.bloques) {
      wrap.appendChild(this.renderBloque(bloque));
    }

    contenedor.appendChild(wrap);
  }

  renderBloque(bloque) {
    const box = document.createElement("div");
    box.className = "bloque";

    const h2 = document.createElement("h2");
    h2.textContent = bloque.titulo ?? "Bloque";
    box.appendChild(h2);

    if (bloque.tipo === "tabla") {
      const scrollWrap = document.createElement("div");
      scrollWrap.className = "tabla-scroll";

      const table = document.createElement("table");
      table.className = "tabla";

      const thead = document.createElement("thead");
      const trHead = document.createElement("tr");
      for (const col of bloque.columnas ?? []) {
        const th = document.createElement("th");
        th.textContent = col;
        trHead.appendChild(th);
      }
      thead.appendChild(trHead);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      for (const fila of bloque.filas ?? []) {
        const tr = document.createElement("tr");
        for (const celda of fila) {
          const td = document.createElement("td");
          td.textContent = celda;
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);

      scrollWrap.appendChild(table);
      box.appendChild(scrollWrap);
      
    } else if (bloque.tipo === "secuencia") {
      const ol = document.createElement("ol");
      ol.className = "secuencia";

      for (const item of bloque.items ?? []) {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = item.fase ?? "";
        li.append(strong, item.nota ? ` — ${item.nota}` : "");

        if (Array.isArray(item.puntos) && item.puntos.length > 0) {
          const subUl = document.createElement("ul");
          subUl.className = "subpuntos";
          for (const punto of item.puntos) {
            const subLi = document.createElement("li");
            subLi.textContent = punto;
            subUl.appendChild(subLi);
          }
          li.appendChild(subUl);
        }

        ol.appendChild(li);
      }
      box.appendChild(ol);
    } else if (bloque.tipo === "parrafo") {
      const p = document.createElement("p");
      p.textContent = bloque.texto ?? bloque.contenido ?? "";
      box.appendChild(p);
    }
      else {
      const ul = document.createElement("ul");
      for (const item of bloque.items ?? []) {
        const li = document.createElement("li");
        li.textContent = typeof item === "string" ? item : JSON.stringify(item);
        ul.appendChild(li);
      }
      box.appendChild(ul);
    }

    return box;
  }
}