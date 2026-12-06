# mutation-stamp: sha256=5ce808eeab60948353e85bd38225724e67aad943e882509f51148a80dbe6c1e9
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T23:45:01.012312066Z","feature_name":"Coordinación","feature_path":"features/coordinacion.feature","background_hash":"7397edeab0d4b1ac9bb49c989f233c8e7d329d7a00b6d9484690575a45f81ef6","implementation_hash":"sha256:a28c9ceb20e5c923ba04571d3c1da80e21e9c378ac557327bb28294b4f99fe3b","scenarios":[{"index":0,"name":"Coordinación 1","scenario_hash":"a340ec36d38a4488e4c78f4a95637e42fd10b07b260bc98f806bea4adaabd0eb","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:45:01.012312066Z"},{"index":1,"name":"Coordinación 2","scenario_hash":"65f0047ab3c379afcadc6d6a65160c24ded78cc334817f1677ae5ac443167744","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:45:01.012312066Z"},{"index":2,"name":"Coordinación 3","scenario_hash":"f1f9da812b6e6347e1657153e773dba186afe41dbb0b8799501c55984c9b2cd7","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:45:01.012312066Z"},{"index":3,"name":"Coordinación 4","scenario_hash":"ef4f57bff5b6da28c5b8b4698a85ffa83c5d7231640887cd2acd45774d35aa70","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:45:01.012312066Z"}]}
# acceptance-mutation-manifest-end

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
