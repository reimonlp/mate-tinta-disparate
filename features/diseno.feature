# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:12:40.781826713Z","feature_name":"Diseño","feature_path":"features/diseno.feature","background_hash":"7397edeab0d4b1ac9bb49c989f233c8e7d329d7a00b6d9484690575a45f81ef6","implementation_hash":"sha256:ad460a0f95f8944e61bdf75d5b606861e8fb81c6f5f4fcadc43bc672462a7c3b","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Diseño
  El rediseño mejora composición, tipografía, espaciado y jerarquía sin
  abandonar la paleta actual ni cambiar textos, ids, orden ni comportamiento.

  Background:
    Given el sitio construido

  # Diseño 1
  Scenario Outline: Diseño 1
    When se lee el CSS del sitio
    Then la paleta declara <nombre> como <hex>

    Examples:
      | nombre        | hex     |
      | crema         | #F0EBD8 |
      | verde         | #2D4A2D |
      | mostaza       | #C9922A |
      | crema oscura  | #E8E0C8 |
      | texto oscuro  | #1A2E1A |
      | blanco        | #FFFFFF |

  # Diseño 2
  Scenario: Diseño 2
    When se lee el CSS del sitio
    Then cada color del CSS es uno de los seis de la paleta, una variante con transparencia de ellos o negro con transparencia en sombras y velos

  # Diseño 3
  Scenario: Diseño 3
    When se lee el CSS del sitio
    Then los seis colores se declaran una sola vez como variables en :root
    And no hay literales hexadecimales fuera de :root

  # Diseño 4
  Scenario Outline: Diseño 4
    When se abre la página principal
    Then <elemento> usa <propiedad> <color>

    Examples:
      | elemento                         | propiedad       | color        |
      | la página                        | fondo           | crema        |
      | el hero                          | fondo           | verde        |
      | la barra compacta                | fondo           | verde        |
      | el panel móvil                   | fondo           | verde        |
      | el enlace activo del menú        | color de texto  | mostaza      |
      | el texto principal               | color de texto  | texto oscuro |

  # Diseño 5
  Scenario Outline: Diseño 5
    When se abre la página principal
    Then todo texto de tamaño <tamano> tiene un contraste de al menos <minimo>:1 con su fondo

    Examples:
      | tamano                                  | minimo |
      | normal                                  | 4.5    |
      | grande (24 px o más)                    | 3      |
      | grande en negrita (18.66 px o más)      | 3      |

  # Diseño 6
  Scenario Outline: Diseño 6
    When se abre la página principal
    Then la etiqueta de sección de la sección <id> usa un color de la paleta con un contraste de al menos 4.5:1 con su fondo

    Examples:
      | id           |
      | coordinacion |
      | registros    |
      | preguntas    |
      | encuentros   |
      | comunidad    |

  # Diseño 7
  Scenario Outline: Diseño 7
    When se abre la página principal con un viewport de <ancho> px
    Then la tipografía usa como máximo tres familias
    And el texto corrido y las respuestas miden 16 px o más
    And ningún texto visible mide menos de 12 px
    And los tamaños de h1, h2, h3 y cuerpo son estrictamente decrecientes en ese orden

    Examples:
      | ancho |
      | 360   |
      | 768   |
      | 1024  |
      | 1440  |

  # Diseño 8
  Scenario: Diseño 8
    When se lee el CSS del sitio
    Then todo margin, padding y gap del CSS sale de una variable de la escala de espaciado, de cero o de auto

  # Diseño 9
  Scenario Outline: Diseño 9
    When se abre la página principal con un viewport de <ancho> px
    Then las cinco secciones tienen el mismo espaciado vertical
    And la página no tiene desplazamiento horizontal

    Examples:
      | ancho |
      | 360   |
      | 768   |
      | 1024  |
      | 1440  |

  # Diseño 10
  Scenario Outline: Diseño 10
    When se abre la página principal
    Then el párrafo largo de <texto> tiene un max-width de 75ch o menos

    Examples:
      | texto                          |
      | la biografía de coordinación   |
      | la respuesta de una duda       |
      | la reseña de la comunidad      |
      | la tarjeta de inscripción      |
