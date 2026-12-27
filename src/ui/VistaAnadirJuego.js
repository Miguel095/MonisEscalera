import { Vista } from "./Vista.js";
import { Juego } from "../models/Juego.js";

function lineasAArray(texto) {
  return String(texto ?? "")
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean);
}

function slugifyId(texto) {
  return (
    String(texto ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "juego-sin-nombre"
  );
}

const EJEMPLO_JUEGO = {
  nombre: "El Cartero",
  autor: "Irene",
  espacio: "Indiferente",
  edadRecomendada: "Indiferente",
  numeroJugadores: "10-30",
  duracionEsperadaMin: 15,
  descripcionDetallada:
    "Todos los participantes se sientan en sillas formando un círculo salvo uno que se mantiene en el centro de pie. El del centro anuncia en alto '¿El cartero ha venido?' y el resto debe contestar '¿Y qué cartas ha traído?'. La persona del centro debe responde 'Una carta para...' y nombrar una característica como podría ser 'Tienen las zapatillas negras' o 'Tienen hermanos'. En ese momento todos los que cumplan con la descripción y la que estaba en medio se levantan y se tienen que cambiar de sitio rápido a una silla libre, preferiblemente que no esté al lado de donde se sentaba. La persona que se haya quedado sin sitio se convierte en la persona del medio y se repite",
  explicacionJuegoRecomendada:
    "«Nos vamos a sentar todos en círculo y yo que soy quien está en el medio diré 'El cartero ha venido', a lo que respondéis '¿Y qué cartas ha traído?'. Vamos a probar(se hace la prueba). 'Ha traido cartas para todas las personas que tengan sudadera' y en ese momento todos los que tengáis sudadera tenéis que cambiaros de sitio, pero no vale uno que tengáis al lado, uno bien lejos. Vamos a probar(se usa otro ejemplo y al que quede sin sentarse) Ahora tú la ligas y dices 'El cartero ha venido'.»",
  objetivos: "Activar al grupo\nConocerse entre ellos",
  dinamicasATrabajar: "vergüenza\ndeportividad",
  materiales: "sillas para todos",
  variaciones: ""
};

export class VistaAnadirJuego extends Vista {
  constructor(id = "aportar", titulo = "Añadir juego", onProbarJuego = null) {
    super(id, titulo);
    this.onProbarJuego = onProbarJuego;
  }

  render(contenedor) {
    this.limpiar(contenedor);

    const wrap = document.createElement("section");
    wrap.className = "card";

    const h1 = document.createElement("h1");
    h1.textContent = this.titulo;

    const intro = document.createElement("p");
    intro.className = "meta";
    intro.textContent = "Para añadir un juego o dinámica a la práctica se descarga el archivo y se manda al autor de la página o se le envía un mensaje pegando el botón de copiar para que lo incorpore.";

    const form = document.createElement("form");
    form.className = "form-juego";
    form.noValidate = false;
    form.innerHTML = `
      <div class="form-grid">
        <label>
          Nombre del juego *
          <input type="text" name="nombre" required placeholder="Ej. El Cartero" />
        </label>
        <label>
          Autor/a
          <input type="text" name="autor" placeholder="nombre" />
        </label>
        <label>
          Espacio
          <select name="espacio">
            <option value="interior">Interior</option>
            <option value="exterior">Exterior</option>
            <option value="cualquiera">Cualquiera</option>
          </select>
        </label>
        <label>
          Edad recomendada
          <input type="text" name="edadRecomendada" placeholder="Ej. 4-9" />
        </label>
        <label>
          Número de jugadores
          <input type="text" name="numeroJugadores" placeholder="Ej. 10-30" />
        </label>
        <label>
          Duración esperada (min)
          <input type="number" name="duracionEsperadaMin" min="0" step="5" value="15" />
        </label>
      </div>

      <label>
        Descripción detallada *
        <textarea name="descripcionDetallada" rows="3" required placeholder="Las instrucciones y todos los datos que pueda necesitar otro moni"></textarea>
      </label>

      <label>
        Explicación del juego recomendada
        <textarea name="explicacionJuegoRecomendada" rows="3" placeholder="Guión que podría utilizarse para explicar la dinámica"></textarea>
      </label>

      <div class="form-grid">
        <label>
          Objetivos (uno por línea)
          <textarea name="objetivos" rows="3" placeholder="Fomentar la escucha activa&#10;Reducir vergüenza"></textarea>
        </label>
        <label>
          Dinámicas a trabajar (una por línea)
          <textarea name="dinamicasATrabajar" rows="3" placeholder="presentación&#10;cooperación"></textarea>
        </label>
        <label>
          Materiales (uno por línea)
          <textarea name="materiales" rows="3" placeholder="pelota blanda&#10;pinturas"></textarea>
        </label>
        <label>
          Variaciones (una por línea)
          <textarea name="variaciones" rows="3" placeholder="Versión sin material&#10;Versión más difícil"></textarea>
        </label>
      </div>

      <div class="form-acciones">
        <button type="button" class="tema-pill" data-accion="copiar">Copiar</button>
        <button type="button" class="tema-pill" data-accion="descargar">Descargar archivo</button>
        <button type="button" class="tema-pill" data-accion="probar">Probar en Juegos</button>
        <button type="button" class="tema-pill" data-accion="ejemplo">Cargar ejemplo</button>
        <button type="button" class="tema-pill" data-accion="limpiar">Despejar respuestas</button>
      </div>
    `;

    const estadoEl = document.createElement("p");
    estadoEl.className = "form-estado";
    estadoEl.setAttribute("aria-live", "polite");

    const construirPayload = () => {
      const fd = new FormData(form);
      const nombre = String(fd.get("nombre") ?? "").trim();
      const id = slugifyId(nombre);
      return {
        id,
        nombre,
        autor: String(fd.get("autor") ?? "").trim() || "Anónimo",
        objetivos: lineasAArray(fd.get("objetivos")),
        espacio: String(fd.get("espacio") ?? "cualquiera"),
        dinamicasATrabajar: lineasAArray(fd.get("dinamicasATrabajar")),
        materiales: lineasAArray(fd.get("materiales")),
        edadRecomendada: String(fd.get("edadRecomendada") ?? "").trim() || "Todas",
        descripcionDetallada: String(fd.get("descripcionDetallada") ?? "").trim(),
        explicacionJuegoRecomendada: String(
          fd.get("explicacionJuegoRecomendada") ?? ""
        ).trim(),
        numeroJugadores: String(fd.get("numeroJugadores") ?? "").trim() || "Libre",
        duracionEsperadaMin: Math.max(0, Number(fd.get("duracionEsperadaMin")) || 0),
        variaciones: lineasAArray(fd.get("variaciones"))
      };
    };

    const generarJson = () => {
      const payload = construirPayload();
      return { payload, texto: JSON.stringify(payload, null, 2) };
    };

    const copiarTexto = async (texto, mensajeOk) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(texto);
          estadoEl.textContent = mensajeOk;
          return;
        }
      } catch {
        // Fallback si el navegador bloquea el portapapeles
      }
      estadoEl.textContent =
        "No se pudo copiar automáticamente; prueba con «Descargar archivo».";
    };

    form.querySelector('[data-accion="copiar"]').addEventListener("click", async () => {
      const { texto } = generarJson();
      await copiarTexto(texto, "JSON del juego copiado al portapapeles.");
    });

    form.querySelector('[data-accion="descargar"]').addEventListener("click", () => {
      const { payload, texto } = generarJson();
      const blob = new Blob([texto], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${payload.id}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      estadoEl.textContent = `Descargado ${payload.id}.json.`;
    });

    form.querySelector('[data-accion="probar"]').addEventListener("click", () => {
      if (!form.reportValidity()) return;
      const { payload } = generarJson();
      const juego = new Juego(payload);
      if (this.onProbarJuego) {
        this.onProbarJuego(juego);
      }
    });

    form.querySelector('[data-accion="ejemplo"]').addEventListener("click", () => {
      for (const [clave, valor] of Object.entries(EJEMPLO_JUEGO)) {
        const campo = form.elements.namedItem(clave);
        if (campo) campo.value = String(valor);
      }
      estadoEl.textContent = "Ejemplo cargado. Edítalo o pruébalo en Juegos.";
    });

    form.querySelector('[data-accion="limpiar"]').addEventListener("click", () => {
      form.reset();
      estadoEl.textContent = "Formulario limpio.";
    });

    wrap.append(h1, intro, form, estadoEl);
    contenedor.appendChild(wrap);
  }
}