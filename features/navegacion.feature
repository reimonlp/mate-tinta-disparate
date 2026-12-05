Feature: Navegación
  El hero se compacta al desplazarse, el menú móvil abre un panel lateral y
  la sección visible se refleja en la URL y en el menú.

  Background:
    Given el sitio construido

  # Navegación 1
  Scenario Outline: Navegación 1
    When se abre la página principal con un viewport de <ancho> px
    And se desplaza hasta que queda visible el <visible> % del hero original
    Then el hero tiene la clase compacto
    And la barra fija en el borde superior muestra <elementos>

    Examples:
      | ancho | visible | elementos                         |
      | 1280  | 0       | logo, título y navegación         |
      | 768   | 5       | logo, título y navegación         |
      | 767   | 5       | logo, título y botón de menú      |
      | 360   | 0       | logo, título y botón de menú      |

  # Navegación 2
  Scenario Outline: Navegación 2
    When se abre la página principal con un viewport de 1280 px
    And se desplaza hasta que queda visible el <visible> % del hero original
    Then el hero <efecto> la clase compacto

    Examples:
      | visible | efecto    |
      | 9       | tiene     |
      | 10      | no tiene  |
      | 50      | no tiene  |

  # Navegación 3
  Scenario Outline: Navegación 3
    When se abre la página principal con un viewport de <ancho> px
    And se desplaza hasta que queda visible el <visible> % del hero original
    And se vuelve al tope de la página
    Then el hero no tiene la clase compacto
    And se muestra el hero completo

    Examples:
      | ancho | visible |
      | 1280  | 0       |
      | 360   | 5       |

  # Navegación 4
  Scenario: Navegación 4
    When se abre la página principal con un viewport de 360 px
    And el visitante toca el botón Abrir menú de navegación
    Then se abre un panel lateral con los cinco enlaces del menú
    And aparece un velo sobre la página

  # Navegación 5
  Scenario Outline: Navegación 5
    When se abre la página principal con un viewport de 360 px
    And el visitante toca el botón Abrir menú de navegación
    And el visitante <gesto>
    Then el panel lateral se cierra
    And el velo desaparece

    Examples:
      | gesto                       |
      | elige el enlace Registros   |
      | toca el velo                |

  # Navegación 6
  Scenario Outline: Navegación 6
    When se abre la página principal con un viewport de <ancho> px
    Then el botón Abrir menú de navegación no se muestra

    Examples:
      | ancho |
      | 768   |
      | 1280  |

  # Navegación 7
  Scenario Outline: Navegación 7
    When se abre la página principal con un viewport de 1280 px
    And se desplaza hasta que la sección <id> cruza la franja central del viewport
    Then el hash de la URL es #<id>
    And solo el enlace <enlace> del menú tiene la clase active
    And el historial del navegador no gana entradas

    Examples:
      | id           | enlace       |
      | coordinacion | Coordinación |
      | registros    | Registros    |
      | preguntas    | Dudas        |
      | encuentros   | Encuentros   |
      | comunidad    | Comunidad    |
