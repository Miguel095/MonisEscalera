export class Juego {
  constructor(raw = {}) {
    this.id = String(raw.id ?? crypto.randomUUID());
    this.nombre = String(raw.nombre ?? raw.titulo ?? "Juego sin nombre").trim();
    this.autor = String(raw.autor ?? "Anónimo").trim();
    this.objetivos = Array.isArray(raw.objetivos) ? raw.objetivos : [];
    this.espacio = String(raw.espacio ?? "cualquiera").trim();
    this.dinamicasATrabajar = Array.isArray(raw.dinamicasATrabajar)
      ? raw.dinamicasATrabajar
      : [];
    this.materiales = Array.isArray(raw.materiales) ? raw.materiales : [];
    this.edadRecomendada = String(raw.edadRecomendada ?? raw.edades ?? "Todas").trim();
    this.descripcionDetallada = String(
      raw.descripcionDetallada ?? raw.resumen ?? ""
    ).trim();
    this.explicacionJuegoRecomendada = String(
      raw.explicacionJuegoRecomendada ?? ""
    ).trim();
    this.numeroJugadores = String(
      raw.numeroJugadores ?? raw.jugadores ?? "Libre"
    ).trim();
    this.duracionEsperadaMin = Number(
      raw.duracionEsperadaMin ?? raw.duracionMin ?? 0
    );
    this.variaciones = Array.isArray(raw.variaciones) ? raw.variaciones : [];
  }

  static async desdeUrl(url) {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`No se pudo cargar el juego (${res.status}) desde ${url}`);
    }
    const data = await res.json();
    return new Juego(data);
  }

  coincideCon({ texto = "", espacio = "todos", dinamica = "todas" }) {
    const q = texto.trim().toLowerCase();
    if (espacio !== "todos" && this.espacio.toLowerCase() !== espacio.toLowerCase()) {
      return false;
    }
    if (
      dinamica !== "todas" &&
      !this.dinamicasATrabajar.some((d) => d.toLowerCase() === dinamica.toLowerCase())
    ) {
      return false;
    }
    if (!q) return true;

    const bolsa = [
      this.nombre,
      this.autor,
      this.espacio,
      this.edadRecomendada,
      this.descripcionDetallada,
      this.explicacionJuegoRecomendada,
      ...this.objetivos,
      ...this.dinamicasATrabajar,
      ...this.materiales,
      ...this.variaciones
    ]
      .join(" ")
      .toLowerCase();

    return bolsa.includes(q);
  }

  aTextoWhatsApp() {
    const mats = this.materiales.length ? this.materiales.join(", ") : "sin material";
    const vars = this.variaciones.length
      ? `\nVariaciones: ${this.variaciones.join(" · ")}`
      : "";
    return [
      `*${this.nombre}* (${this.edadRecomendada} años · ${this.duracionEsperadaMin} min · ${this.numeroJugadores} jugadores)`,
      `Espacio: ${this.espacio} | Materiales: ${mats}`,
      this.explicacionJuegoRecomendada || this.descripcionDetallada,
      vars
    ]
      .filter(Boolean)
      .join("\n");
  }
}