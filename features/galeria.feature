# mutation-stamp: sha256=f2081a583239df9b11a08a97d2ce40bc91491040ce88c07428b36a15e1093979
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:20:30.898124189Z","feature_name":"Galería","feature_path":"features/galeria.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:09d5038fc4297f039e8a1cb9d84ebff58af5f3e73325bba8599e0deada8ebfad","scenarios":[{"index":0,"name":"Galería 1","scenario_hash":"fe877252074eec064ebce693eaddeac62ee58171b646a1fcd05a08520ea1d4a4","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:30.898124189Z"},{"index":2,"name":"Galería 3","scenario_hash":"ef9ef31720b06d527fe9ce567497b81d8ca074448a9495ff376324cb0428815c","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:30.898124189Z"},{"index":3,"name":"Galería 4","scenario_hash":"b1d6b92208a4cefba1a590ff570908d4488c6d3c3c0d97bd3a658b9ed0534d1d","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:30.898124189Z"},{"index":5,"name":"Galería 6","scenario_hash":"2b986494644e470b8cd3508fcf07a3f45a9a417f1b1359fad91387c29e866d50","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:30.898124189Z"}]}
# acceptance-mutation-manifest-end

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
