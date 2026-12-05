Feature: Estructura
  La página tiene un encabezado, cinco secciones ordenadas y un menú principal.

  Background:
    Given el sitio construido

  # Estructura 1
  Scenario Outline: Estructura 1
    When se abre la página principal
    Then la página tiene un único h1
    And el texto del h1 es <linea1> y <linea2> separadas por un salto de línea

    Examples:
      | linea1      | linea2      |
      | Mate, Tinta | y Disparate |

  # Estructura 2
  Scenario Outline: Estructura 2
    When se abre la página principal
    Then la imagen <ruta> tiene el texto alternativo <alt>

    Examples:
      | ruta        | alt                                     |
      | /logo.jpeg  | Logo circular de Mate, Tinta y Disparate |

  # Estructura 3
  Scenario Outline: Estructura 3
    When se abre la página principal
    Then la sección número <posicion> tiene el id <id>, la etiqueta <etiqueta> y el h2 <h2>

    Examples:
      | posicion | id           | etiqueta           | h2                     |
      | 1        | coordinacion | 01 · Coordinación  | ninguno                |
      | 2        | registros    | 02 · Registros     | Momentos de encuentro  |
      | 3        | preguntas    | 03 · Dudas         | Preguntas frecuentes   |
      | 4        | encuentros   | 04 · Encuentros    | Dónde nos juntamos     |
      | 5        | comunidad    | 05 · Comunidad     | Lo que dicen           |

  # Estructura 4
  Scenario Outline: Estructura 4
    When se abre la página principal
    Then el enlace número <posicion> del menú principal es <texto> hacia <destino>

    Examples:
      | posicion | texto        | destino       |
      | 1        | Coordinación | #coordinacion |
      | 2        | Registros    | #registros    |
      | 3        | Dudas        | #preguntas    |
      | 4        | Encuentros   | #encuentros   |
      | 5        | Comunidad    | #comunidad    |

  # Estructura 5
  Scenario: Estructura 5
    When se abre la página principal
    Then el menú principal contiene exactamente cinco enlaces
