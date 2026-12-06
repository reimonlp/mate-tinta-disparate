# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:16:00.034052832Z","feature_name":"Encuentros","feature_path":"features/encuentros.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:a8a5e0775dd41ef818f04dea709b5035f9c8f0907fd1f0fd6534935ba9082ec8","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Encuentros
  Cada sede se muestra como una tarjeta con mapa y datos de contacto; la
  tarjeta de inscripción acompaña siempre.

  # Encuentros 1
  Scenario Outline: Encuentros 1
    Given el encuentro <nombre> con día <dia>, horario <horario>, dirección <direccion>, Instagram <usuario> en <url> y mapa <mapa>
    When se construye el sitio
    Then la sección encuentros muestra una tarjeta con el h3 <nombre>
    And la tarjeta de <nombre> incluye un mapa embebido con src <mapa> y carga diferida
    And la lista Información de <nombre> contiene <dia>, <horario> y <direccion>
    And el enlace <usuario> apunta a <url> en pestaña nueva

    Examples:
      | nombre       | dia      | horario     | direccion          | usuario     | url                          | mapa                                       |
      | Casa Central | Sábados  | 16 a 18 hs  | Calle 12 n° 345    | @casacentral | https://instagram.com/casacentral | https://www.google.com/maps/embed?pb=abc123 |
      | Sede Berisso | Domingos | 10 a 12 hs  | Avenida 60 n° 100  | @sedeberisso | https://instagram.com/sedeberisso | https://www.google.com/maps/embed?pb=xyz789 |

  # Encuentros 2
  Scenario Outline: Encuentros 2
    Given el encuentro <nombre_a> con orden <orden_a> y el encuentro <nombre_b> con orden <orden_b>
    When se construye el sitio
    Then la primera tarjeta de sede es <primera>

    Examples:
      | nombre_a | orden_a | nombre_b | orden_b | primera |
      | Beta     | 2       | Alfa     | 1       | Alfa    |
      | Alfa     | 1       | Beta     | 2       | Alfa    |
      | Beta     | 0       | Alfa     | 1       | Beta    |

  # Encuentros 3
  Scenario: Encuentros 3
    Given ninguna entrada de encuentros
    When se construye el sitio
    Then no hay tarjetas de sede
    And la sección encuentros muestra la etiqueta 04 · Encuentros, el h2 Dónde nos juntamos y la tarjeta de inscripción
