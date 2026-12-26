export class Tema {
  constructor(raw = {}) {
    this.id = String(raw.id ?? "sin-id");
    this.titulo = String(raw.titulo ?? "Tema sin título");
    this.asignatura = String(raw.asignatura ?? "");
    this.bloques = Array.isArray(raw.bloques) ? raw.bloques : [];
  }

  static async desdeUrl(url) {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`No se pudo cargar el tema (${res.status}) desde ${url}`);
    }
    const data = await res.json();
    return new Tema(data);
  }
}