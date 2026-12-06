# mutation-stamp: sha256=d861429e932bd08d431c461b7e17e90572e3038ca1d742c91ae240b0fa2af3b8
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:16:50.040950249Z","feature_name":"Estructura","feature_path":"features/estructura.feature","background_hash":"7397edeab0d4b1ac9bb49c989f233c8e7d329d7a00b6d9484690575a45f81ef6","implementation_hash":"sha256:cf5d5dad386b1f735089a6fc7c472bfd4bebbf16f14d73747705e0dce9a149df","scenarios":[{"index":0,"name":"Estructura 1","scenario_hash":"d313fa2e083c02b1e547d339c096d960fe77b34df16c30c25fff552c12569965","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:16:50.040950249Z"},{"index":1,"name":"Estructura 2","scenario_hash":"37f9f5ac313a056ffdc498261d9195c272f43f514046bb43bc97667f9d3eb117","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:16:50.040950249Z"},{"index":2,"name":"Estructura 3","scenario_hash":"df3c3b20cf9edc88b066addb7a944ab9de51dbe5a51b914a905bfe141ffdd0c9","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:16:50.040950249Z"},{"index":3,"name":"Estructura 4","scenario_hash":"d868c962125d296836f015c0650103dc3ae6a05f08e904b7d8bdcb779b4d5864","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:16:50.040950249Z"}]}
# acceptance-mutation-manifest-end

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
