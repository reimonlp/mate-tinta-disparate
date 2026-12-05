Feature: Pie
  El pie de página identifica al taller y enlaza a su Instagram.

  Background:
    Given el sitio construido

  # Pie 1
  Scenario Outline: Pie 1
    When se abre la página principal
    Then el pie de página muestra <texto>

    Examples:
      | texto                      |
      | Mate, Tinta y Disparate    |
      | LA PLATA · BERISSO · 2026  |

  # Pie 2
  Scenario Outline: Pie 2
    When se abre la página principal
    Then el enlace <texto> apunta a <destino> en pestaña nueva
    And el enlace <texto> tiene la etiqueta accesible <etiqueta>

    Examples:
      | texto                 | destino                                | etiqueta               |
      | @mate.tinta.disparate | https://instagram.com/mate.tinta.disparate | Seguinos en Instagram |
