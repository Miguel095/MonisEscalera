import { Menu } from "./ui/Menu.js";
import { VistaPlaceholder } from "./ui/Vista.js";
import { VistaTemario } from "./ui/VistaTemario.js";
import { Tema } from "./models/Tema.js";

class App {
  constructor() {
    this.menuEl = document.getElementById("menu");
    this.appEl = document.getElementById("app");

    this.vistaTemario = new VistaTemario("temario", "Temario");

    this.vistas = [
      this.vistaTemario,
      new VistaPlaceholder("juegos", "Juegos y dinámicas", "Aquí irá el catálogo filtrable de juegos."),
      new VistaPlaceholder("aportar", "Añadir juego", "Aquí irá la plantilla para documentar los juegos de clase.")
    ];

    const opcionesMenu = this.vistas.map((v) => ({
      id: v.id,
      label: v.id === "aportar" ? "Añadir juego" : v.titulo.split(" ")[0],
      hash: `#${v.id}`
    }));

    this.menu = new Menu(this.menuEl, opcionesMenu, (id) => this.irA(id));
  }

  async iniciar() {
    window.addEventListener("hashchange", () => this.renderRuta());
    this.renderRuta(); // pinta "Cargando..." de inmediato

    try {
      const temaCampamentos = await Tema.desdeUrl("./data/temas/campamentos.json");
      this.vistaTemario.setTema(temaCampamentos);
    } catch (err) {
      this.vistaTemario.setError(err.message);
    }

    this.renderRuta(); // repinta ya con los apuntes cargados
  }

  irA(id) {
    const existe = this.vistas.some((v) => v.id === id);
    location.hash = `#${existe ? id : this.vistas[0].id}`;
  }

  obtenerVistaActiva() {
    const hash = location.hash.replace(/^#/, "").split("/")[0];
    return this.vistas.find((v) => v.id === hash) ?? this.vistas[0];
  }

  renderRuta() {
    const vistaActiva = this.obtenerVistaActiva();
    this.menu.render(vistaActiva.id);
    vistaActiva.render(this.appEl);
  }
}

new App().iniciar();