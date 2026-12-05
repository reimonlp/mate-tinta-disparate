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
