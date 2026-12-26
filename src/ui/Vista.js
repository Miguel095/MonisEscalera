export class Vista {
  constructor(id, titulo) {
    this.id = id;
    this.titulo = titulo;
  }

  limpiar(contenedor) {
    contenedor.innerHTML = "";
  }

  render(contenedor) {
    this.limpiar(contenedor);
    const seccion = document.createElement("section");
    seccion.className = "card";

    const h1 = document.createElement("h1");
    h1.textContent = this.titulo;

    const p = document.createElement("p");
    p.textContent = "Vista base sin contenido todavía.";

    seccion.append(h1, p);
    contenedor.appendChild(seccion);
  }
}

export class VistaPlaceholder extends Vista {
  constructor(id, titulo, descripcion) {
    super(id, titulo);
    this.descripcion = descripcion;
  }

  render(contenedor) {
    this.limpiar(contenedor);
    const seccion = document.createElement("section");
    seccion.className = "card";

    const h1 = document.createElement("h1");
    h1.textContent = this.titulo;

    const p = document.createElement("p");
    p.textContent = this.descripcion;

    seccion.append(h1, p);
    contenedor.appendChild(seccion);
  }
}