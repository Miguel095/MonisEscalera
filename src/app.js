import { Menu } from "./ui/Menu.js";
import { VistaPlaceholder } from "./ui/Vista.js";
import { VistaTemario } from "./ui/VistaTemario.js";
import { Tema } from "./models/Tema.js";

class App {
  constructor() {
    this.menuEl = document.getElementById("menu");
    this.appEl = document.getElementById("app");
    this.indiceTemas = [];
    this.cacheTemas = new Map();

    this.vistaTemario = new VistaTemario("temario", "Temario", (temaId) => {
      location.hash = `#temario/${temaId}`;
    });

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
    window.addEventListener("hashchange", () => this.sincronizarRuta());

    try {
      const res = await fetch("./data/temas.json");
      if (!res.ok) throw new Error(`No se pudo cargar temas.json (${res.status})`);
      const data = await res.json();
      this.indiceTemas = Array.isArray(data.temas) ? data.temas : [];
      this.vistaTemario.setIndice(this.indiceTemas);
    } catch (err) {
      this.vistaTemario.setError(err.message);
    }

    await this.sincronizarRuta();
  }

  irA(id) {
    const existe = this.vistas.some((v) => v.id === id);
    location.hash = `#${existe ? id : this.vistas[0].id}`;
  }

  parsearHash() {
    const limpio = location.hash.replace(/^#/, "");
    const [vistaId, subId] = limpio.split("/");
    const vista = this.vistas.find((v) => v.id === vistaId) ?? this.vistas[0];
    return { vista, subId: subId || null };
  }

  async sincronizarRuta() {
    const { vista, subId } = this.parsearHash();
    this.menu.render(vista.id);

    if (vista.id === "temario" && this.indiceTemas.length > 0) {
      const entrada = this.indiceTemas.find((t) => t.id === subId) ?? this.indiceTemas[0];

      if (this.cacheTemas.has(entrada.id)) {
        this.vistaTemario.setTema(this.cacheTemas.get(entrada.id));
        vista.render(this.appEl);
        return;
      }

      this.vistaTemario.setCargando(entrada.id);
      vista.render(this.appEl);

      try {
        const tema = await Tema.desdeUrl(entrada.archivo);
        this.cacheTemas.set(entrada.id, tema);
        this.vistaTemario.setTema(tema);
      } catch (err) {
        this.vistaTemario.setError(err.message);
      }
    }

    vista.render(this.appEl);
  }
}

new App().iniciar();