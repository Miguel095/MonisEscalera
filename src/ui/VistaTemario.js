import { Vista } from "./Vista.js";

export class VistaTemario extends Vista {
  constructor(id = "temario", titulo = "Temario") {
    super(id, titulo);
    this.tema = null;
    this.error = null;
  }

  setTema(tema) {
    this.tema = tema;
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
      box.appendChild(table);
    } else if (bloque.tipo === "secuencia") {
      const ol = document.createElement("ol");
      ol.className = "secuencia";
      for (const item of bloque.items ?? []) {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = item.fase ?? "";
        li.append(strong, item.nota ? ` — ${item.nota}` : "");
        ol.appendChild(li);
      }
      box.appendChild(ol);
    } else {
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