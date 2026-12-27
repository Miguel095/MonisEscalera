const STORAGE_KEY = "monitor_tema_color";

export class SelectorTema {
  constructor(contenedor, temas = []) {
    this.contenedor = contenedor;
    this.temas = temas; // [{ id, nombre }]
    this.actual = this.leerGuardado();
  }

  leerGuardado() {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado && this.temas.some((t) => t.id === guardado)) {
        return guardado;
      }
    } catch {
      // Ignorar restricciones de almacenamiento en móvil
    }
    return this.temas[0]?.id ?? "carmesi";
  }

  aplicar(id) {
    const valido = this.temas.some((t) => t.id === id) ? id : this.temas[0]?.id;
    if (!valido) return;
    this.actual = valido;
    document.documentElement.dataset.tema = valido;
    try {
      localStorage.setItem(STORAGE_KEY, valido);
    } catch {
      // Ignorar si no se puede escribir
    }
  }

  render() {
    if (!this.contenedor) return;
    this.contenedor.innerHTML = "";

    const select = document.createElement("select");
    select.className = "tema-select";
    select.setAttribute("aria-label", "Elegir tema de colores");

    for (const t of this.temas) {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.nombre;
      opt.selected = t.id === this.actual;
      select.appendChild(opt);
    }

    select.addEventListener("change", () => this.aplicar(select.value));
    this.contenedor.appendChild(select);
    this.aplicar(this.actual);
  }
}