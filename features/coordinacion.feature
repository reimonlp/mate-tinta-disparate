Feature: Coordinación
  La sección de coordinación conserva palabra por palabra la presentación
  de la coordinadora.

  Background:
    Given el sitio construido

  # Coordinación 1
  Scenario Outline: Coordinación 1
    When se abre la página principal
    Then la introducción de la sección coordinacion es <texto>

    Examples:
      | texto                                                  |
      | Hola, ¿cómo estás? Me presento y te cuento: soy Agustina |

  # Coordinación 2
  Scenario Outline: Coordinación 2
    When se abre la página principal
    Then el párrafo <posicion> de la biografía es <texto>

    Examples:
      | posicion | texto                                                                                                                                                                                  |
      | 1        | Leo desde los cinco años, cuando empecé a perderme —y a encontrarme— entre libros. Desde entonces, sigo ahí: leyendo, escribiendo, subrayando, volviendo.                             |
      | 2        | Soy profesora de nivel inicial y me formé en literatura infantil y juvenil, didáctica y pedagogía. Pero lo que más me interesa es lo que pasa cuando las palabras se aflojan: cuando dejan de ser consigna y se vuelven juego, prueba, desvío. |
      | 3        | Escribo bajo el seudónimo de Ágatha Gatillo. Ahí me permito torcer un poco el lenguaje, correrme de lo esperado, experimentar sin necesidad de hacerlo “bien”.                         |
      | 4        | Este proyecto nace de ese lugar. De mis ganas de armar un espacio donde leer, escribir y jugar se mezclen. Donde no haya que acertar, ni tener experiencia, ni saber por dónde empezar. |
      | 5        | Me interesa lo intergeneracional, lo que aparece en el entre, lo que se construye con otrxs. Probar, equivocarse, insistir, reírse, volver a intentar.                                 |

  # Coordinación 3
  Scenario Outline: Coordinación 3
    When se abre la página principal
    Then el texto <texto> de la biografía está en negrita

    Examples:
      | texto          |
      | Ágatha Gatillo |

  # Coordinación 4
  Scenario Outline: Coordinación 4
    When se abre la página principal
    Then la sección coordinacion termina con la cita <texto>

    Examples:
      | texto                                                                                                                       |
      | Un espacio habitable. Para quedarse un rato. Y ver qué pasa con las palabras cuando se las deja un poco en libertad. |
