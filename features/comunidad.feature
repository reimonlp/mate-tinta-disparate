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
