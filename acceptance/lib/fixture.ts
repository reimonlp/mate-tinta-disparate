// Contenido de prueba del sitio: lo que cada escenario "da por escrito" en las
// colecciones y en public/photos antes de construir.

export interface Duda {
  pregunta: string;
  orden?: number;
  body: string;
}

export interface Encuentro {
  nombre: string;
  dia: string;
  horario: string;
  direccion: string;
  instagram_user: string;
  instagram_url: string;
  map_iframe: string;
  orden?: number;
}

export interface Resena {
  autor: string;
  body: string;
}

export interface Fixture {
  dudas: Duda[];
  /** null: la carpeta src/content/encuentros no existe. */
  encuentros: Encuentro[] | null;
  comunidad: Resena[];
  /** Nombres de archivo de public/photos. */
  fotos: string[];
}

export const encuentroDe = (nombre: string, extra: Partial<Encuentro> = {}): Encuentro => ({
  nombre,
  dia: 'Sábados',
  horario: '16 a 18 hs',
  direccion: 'Calle 12 n° 345',
  instagram_user: `@${nombre.toLowerCase().replace(/\s+/g, '')}`,
  instagram_url: `https://instagram.com/${nombre.toLowerCase().replace(/\s+/g, '')}`,
  map_iframe: `https://www.google.com/maps/embed?pb=${encodeURIComponent(nombre)}`,
  ...extra,
});

/** El sitio de prueba por defecto ("el sitio construido"). */
export function fixtureBase(): Fixture {
  return {
    dudas: [
      { pregunta: 'Alfa', orden: 1, body: 'Respuesta de **Alfa**.' },
      { pregunta: 'Beta', orden: 2, body: 'Respuesta de **Beta**.' },
      { pregunta: 'Gamma', orden: 3, body: 'Respuesta de **Gamma**.' },
      { pregunta: 'Delta', orden: 4, body: 'Respuesta de **Delta**.' },
    ],
    encuentros: [
      encuentroDe('Casa Central', { orden: 1 }),
      encuentroDe('Sede Berisso', { orden: 2, dia: 'Domingos', horario: '10 a 12 hs' }),
    ],
    comunidad: [
      { autor: '✦ Javier, 45 años', body: 'Acá nadie te corrige con el lápiz rojo.' },
      { autor: '✦ Lucía, 38 años', body: 'Poder traer a mis hijos y compartir la mesa es hermoso.' },
      { autor: '✦ Marcos, 68 años', body: 'Me gusta escuchar a los jóvenes.' },
    ],
    fotos: ['2026-05-01-markers.jpeg', '070eb5d2d61f.webp', '2026-05-01-planning.jpeg', '68d8f0669e21.webp'],
  };
}
