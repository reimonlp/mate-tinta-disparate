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
