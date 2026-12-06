# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:14:49.418724969Z","feature_name":"Dudas","feature_path":"features/dudas.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:d2a75bdd4fa7e0d5c4cd8e80f62c55c443eb31d6ab7e939c42b276afccdcc9ce","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Dudas
  Las preguntas frecuentes se muestran como un acordeón ordenado por orden.

  # Dudas 1
  Scenario Outline: Dudas 1
    Given la duda <pregunta_a> con orden <orden_a> y la duda <pregunta_b> con orden <orden_b>
    When se construye el sitio
    Then la primera duda del sitio es <primera>

    Examples:
      | pregunta_a | orden_a | pregunta_b | orden_b | primera |
      | Beta       | 2       | Alfa       | 1       | Alfa    |
      | Alfa       | 1       | Beta       | 2       | Alfa    |
      | Beta       | 0       | Alfa       | 1       | Beta    |

  # Dudas 2
  Scenario Outline: Dudas 2
    Given la duda <pregunta> con la respuesta Markdown <markdown>
    When se construye el sitio
    Then la duda <pregunta> es un details cuyo summary es <pregunta>
    And su respuesta muestra <texto> en negrita

    Examples:
      | pregunta                | markdown                     | texto         |
      | ¿Hay que anotarse?      | **No es obligatorio**, pero ayuda | No es obligatorio |
      | ¿Cuánto dura?           | Dura **dos horas** en total  | dos horas     |

  # Dudas 3
  Scenario Outline: Dudas 3
    Given la duda <pregunta_a> con orden <orden_a> y la duda <pregunta_b> con orden <orden_b>
    When se construye el sitio
    Then todas las dudas empiezan cerradas y comparten name faq

    Examples:
      | pregunta_a | orden_a | pregunta_b | orden_b |
      | Alfa       | 1       | Beta       | 2       |

  # Dudas 4
  Scenario Outline: Dudas 4
    Given la duda <pregunta_a> con orden <orden_a> y la duda <pregunta_b> con orden <orden_b>
    When se construye el sitio
    And se abre la página principal
    And el visitante abre la duda <pregunta_a>
    And el visitante abre la duda <pregunta_b>
    Then la duda <pregunta_a> queda cerrada
    And la duda <pregunta_b> queda abierta

    Examples:
      | pregunta_a | orden_a | pregunta_b | orden_b |
      | Alfa       | 1       | Beta       | 2       |
