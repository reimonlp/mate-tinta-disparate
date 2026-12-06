# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T23:44:35.906808769Z","feature_name":"Comunidad","feature_path":"features/comunidad.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c408c66f67d439362d78bb2248707481d2a4394511b13c4c130d504f32d2bc5c","scenarios":[{"index":0,"name":"Comunidad 1","scenario_hash":"ec927c27a4b659c633e20fc3ccb881939c88631b52528a6f3ab6a50285deae14","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:44:35.906808769Z"}]}
# acceptance-mutation-manifest-end

Feature: Comunidad
  Las reseñas de la comunidad corren en una pista horizontal sin fin.

  # Comunidad 1
  Scenario Outline: Comunidad 1
    Given las reseñas de <autores>
    When se construye el sitio
    Then la pista muestra los autores <secuencia>

    Examples:
      | autores                                          | secuencia                                                                                          |
      | ✦ Javier, 45 años; ✦ Lucía, 38 años; ✦ Marcos, 68 años | ✦ Javier, 45 años; ✦ Lucía, 38 años; ✦ Marcos, 68 años; ✦ Javier, 45 años; ✦ Lucía, 38 años; ✦ Marcos, 68 años |

  # Comunidad 2
  Scenario Outline: Comunidad 2
    Given la reseña de <autor> con el texto <texto>
    When se construye el sitio
    Then la reseña muestra <texto> y <autor>

    Examples:
      | autor              | texto                                                    |
      | ✦ Lucía, 38 años   | Poder traer a mis hijos y compartir la mesa es hermoso.  |
      | ✦ Marcos, 68 años  | Me gusta escuchar a los jóvenes.                         |

  # Comunidad 3
  Scenario: Comunidad 3
    Given el sitio construido
    When se abre la página principal
    Then la región de reseñas tiene aria-live polite

  # Comunidad 4
  Scenario Outline: Comunidad 4
    Given el sitio construido
    When se abre la página principal
    And pasan <segundos> segundos
    Then la pista se desplazó hacia la izquierda

    Examples:
      | segundos |
      | 5        |
      | 20       |

  # Comunidad 5
  Scenario Outline: Comunidad 5
    Given el sitio construido
    When se abre la página principal
    And el puntero está sobre la pista de reseñas
    And pasan <segundos> segundos
    Then la pista no se mueve

    Examples:
      | segundos |
      | 5        |
      | 20       |

  # Comunidad 6
  Scenario Outline: Comunidad 6
    Given <cantidad> reseñas de comunidad
    When se construye el sitio
    And se completa un ciclo de la animación de la pista
    Then el avance del ciclo es el ancho de un juego completo de <cantidad> tarjetas con sus separaciones
    And al reiniciar el ciclo la pista queda en la misma posición visual sin salto

    Examples:
      | cantidad |
      | 1        |
      | 3        |
      | 5        |
      | 8        |
