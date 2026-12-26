export class Menu {
  constructor(contenedor, opciones, onSeleccionar) {
    this.contenedor = contenedor;
    this.opciones = opciones; // arrays de id, label y hash 
    this.onSeleccionar = onSeleccionar;
    this.activaId = null;
  }

  render(activaId) {
    this.activaId = activaId;
    this.contenedor.className = "menu";
    this.contenedor.innerHTML = "";

    for (const op of this.opciones) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu__btn";
      btn.textContent = op.label;
      btn.setAttribute("aria-current", op.id === this.activaId ? "page" : "false");
      btn.addEventListener("click", () => this.onSeleccionar(op.id));
      this.contenedor.appendChild(btn);
    }
  }
}