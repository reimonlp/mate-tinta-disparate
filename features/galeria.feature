Feature: Galería
  La galería lista las fotos de public/photos y las muestra ampliadas en un
  visor modal.

  # Galería 1
  Scenario Outline: Galería 1
    Given el directorio de fotos contiene <archivos>
    When se construye el sitio
    Then la galería lista exactamente <resultado> en ese orden

    Examples:
      | archivos                                   | resultado                       |
      | a.jpg,b.jpeg,c.png,d.webp,e.gif            | e.gif,d.webp,c.png,b.jpeg,a.jpg |
      | FOTO.JPG,notas.txt,otra.PNG                | otra.PNG,FOTO.JPG               |
      | a.webp,b.svg,leeme.md                      | a.webp                          |

  # Galería 2
  Scenario Outline: Galería 2
    Given el directorio de fotos contiene <archivo>
    When se construye el sitio
    Then la foto <archivo> tiene carga diferida y el texto alternativo Registro fotográfico - <archivo>

    Examples:
      | archivo                  |
      | 2026-05-01-markers.jpeg  |
      | 070eb5d2d61f.webp        |

  # Galería 3
  Scenario Outline: Galería 3
    Given el directorio de fotos sin imágenes
    When se construye el sitio
    Then la galería muestra cuatro imágenes de respaldo de Unsplash
    And la imagen de respaldo número <posicion> tiene el texto alternativo <alt>

    Examples:
      | posicion | alt                                                  |
      | 1        | Alguien escribiendo a pluma sobre papel artesanal    |
      | 2        | Libros antiguos abiertos sobre una mesa de madera    |
      | 3        | Persona leyendo un libro en un ambiente cálido       |
      | 4        | Mesa de taller con libros y mate                     |

  # Galería 4
  Scenario Outline: Galería 4
    Given el sitio construido
    When se abre la página principal
    And el visitante toca la foto <archivo>
    Then se abre un visor modal con role dialog, aria-modal true y etiqueta Visualizador de imagen
    And el visor muestra la imagen ampliada de <archivo> con el texto alternativo Registro fotográfico - <archivo>
    And el desplazamiento de la página está bloqueado

    Examples:
      | archivo                 |
      | 2026-05-01-markers.jpeg |
      | 070eb5d2d61f.webp       |

  # Galería 5
  Scenario: Galería 5
    Given el sitio construido
    When se abre la página principal
    And el visitante toca una foto sin texto alternativo
    Then el visor muestra el texto alternativo Momento de encuentro

  # Galería 6
  Scenario Outline: Galería 6
    Given el sitio construido
    When se abre la página principal
    And el visitante toca la foto 2026-05-01-markers.jpeg
    And el visitante <gesto>
    Then el visor se cierra
    And el desplazamiento de la página se restituye

    Examples:
      | gesto                               |
      | toca fuera de la imagen             |
      | toca el botón × con el título Cerrar |
      | pulsa la tecla Escape               |

  # Galería 7
  Scenario: Galería 7
    Given el sitio construido
    When se abre la página principal
    And el visitante toca la foto 2026-05-01-markers.jpeg
    And el visitante toca la imagen ampliada
    Then el visor sigue abierto
