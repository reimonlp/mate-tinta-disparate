# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T23:49:46.409089011Z","feature_name":"Despliegue","feature_path":"features/despliegue.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:5fe06ff34cc74e3838d8091865b9f49c2863dea40583ecc43e7a1ad1249b8342","scenarios":[{"index":2,"name":"Despliegue 3","scenario_hash":"017a1e0f789722bf27ecd8f0561f368bef02bd288e1aed158aa7970e8c80732b","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:49:46.409089011Z"},{"index":3,"name":"Despliegue 4","scenario_hash":"f0685e648c1aa9eabac589a7cbd21ae2e10f573eb9b600fa1f591fb34bc4bf4d","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:49:46.409089011Z"},{"index":4,"name":"Despliegue 5","scenario_hash":"7e745a49d19bcc0345cc6779e1a55b9521b0cfbec98f509d2088fa6907ad4c5a","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:49:46.409089011Z"},{"index":6,"name":"Despliegue 7","scenario_hash":"6295042c708f7479fedf8d95796242d1d0e2c152b634ae0ad3b92fc085cae8a7","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:49:46.409089011Z"},{"index":7,"name":"Despliegue 8","scenario_hash":"c0525c51ded8f1d6247e496371b0132e98b565f0c398e90b5e70ab53e4892692","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:49:46.409089011Z"}]}
# acceptance-mutation-manifest-end

Feature: Despliegue
  El sitio se genera como archivos estáticos y se publica en GitHub Pages
  bajo disparate.com.ar con HTTPS.

  # Despliegue 1
  Scenario Outline: Despliegue 1
    Given la configuración de Astro
    Then la opción <opcion> es <valor>

    Examples:
      | opcion  | valor                    |
      | output  | static                   |
      | site    | https://disparate.com.ar |
      | base    | ausente                  |
      | adapter | ausente                  |

  # Despliegue 2
  Scenario: Despliegue 2
    Given el sitio construido
    Then toda URL interna de asset del HTML parte de la raíz

  # Despliegue 3
  Scenario Outline: Despliegue 3
    Given el workflow de despliegue
    Then la clave <clave> del workflow es <valor>

    Examples:
      | clave                           | valor        |
      | on.push.branches                | main         |
      | on.workflow_dispatch            | presente     |
      | jobs                            | build,deploy |
      | jobs.deploy.needs               | build        |
      | jobs.deploy.environment.name    | github-pages |
      | concurrency.group               | pages        |
      | concurrency.cancel-in-progress  | true         |
      | permissions.contents            | read         |
      | permissions.pages               | write        |
      | permissions.id-token            | write        |

  # Despliegue 4
  Scenario Outline: Despliegue 4
    Given la configuración de GitHub Pages del repositorio
    Then el campo <campo> es <valor>

    Examples:
      | campo          | valor             |
      | build_type     | workflow          |
      | cname          | disparate.com.ar  |
      | https_enforced | true              |
      | modo de DNS    | solo DNS          |

  # Despliegue 5
  Scenario Outline: Despliegue 5
    Given el repositorio con sus dependencias instaladas
    When se ejecuta npm run build
    Then el comando termina con éxito
    And astro build termina antes de que check:build empiece
    And la salida coincide con <patron>

    Examples:
      | patron                                              |
      | check:build: OK \(\d+ HTML, \d+ CSS; base='/'\)\.   |

  # Despliegue 6
  Scenario Outline: Despliegue 6
    Given el sitio construido
    And el <origen> referencia el asset <ruta> que no existe en dist
    When se ejecuta check:build
    Then el comando falla
    And la salida nombra <ruta>

    Examples:
      | origen                 | ruta           |
      | atributo src del HTML  | /faltante.png  |
      | atributo href del HTML | /faltante.css  |
      | url() del CSS          | /faltante.woff2 |

  # Despliegue 7
  Scenario Outline: Despliegue 7
    Given la colección encuentros <estado>
    When se construye el sitio
    Then el build termina con éxito
    And la sección encuentros no tiene tarjetas de sede

    Examples:
      | estado                     |
      | sin carpeta                |
      | con la carpeta sin entradas |

  # Despliegue 8
  Scenario Outline: Despliegue 8
    Given la colección encuentros <estado>
    When se construye el sitio
    Then Astro emite un aviso glob-loader por la carpeta inexistente

    Examples:
      | estado      |
      | sin carpeta |
