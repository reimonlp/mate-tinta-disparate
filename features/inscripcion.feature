# mutation-stamp: sha256=3cf12096158c369f159591dcf739262c132e700cf9138d53d2d6c4a2a1041287
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:20:39.427441281Z","feature_name":"Inscripción","feature_path":"features/inscripcion.feature","background_hash":"7397edeab0d4b1ac9bb49c989f233c8e7d329d7a00b6d9484690575a45f81ef6","implementation_hash":"sha256:e92dec90fe212a7c7ed04458e516aab3dad6977e765bc6ac1da6a4d155c31b42","scenarios":[{"index":0,"name":"Inscripción 1","scenario_hash":"caa679678143a3121499dc3e71159878debf6818bb49b0561b2359db2fbae86d","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:39.427441281Z"},{"index":1,"name":"Inscripción 2","scenario_hash":"3a8e8668a7a453ebdeb462398347417a03ffdeb473fe85dfdfb0255d5df8d0c9","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:20:39.427441281Z"}]}
# acceptance-mutation-manifest-end

Feature: Inscripción
  La sección de encuentros muestra una tarjeta fija con el arancel y el
  formulario de inscripción.

  Background:
    Given el sitio construido

  # Inscripción 1
  Scenario Outline: Inscripción 1
    When se abre la página principal
    Then la tarjeta de inscripción muestra <elemento> <texto>

    Examples:
      | elemento      | texto                                                   |
      | el h3         | Inscripción y Aranceles                                 |
      | el precio     | $10.000 por encuentro                                   |
      | la aclaración | (incluye todos los materiales + un recuerdo del evento) |

  # Inscripción 2
  Scenario Outline: Inscripción 2
    When se abre la página principal
    Then el enlace <texto> apunta a <destino> en pestaña nueva

    Examples:
      | texto                      | destino                              |
      | Formulario de inscripción  | https://forms.gle/thogYscac6xLTfNZ7  |
