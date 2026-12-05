Feature: Sincronización
  Lo que se edita en el admin llega a main, dispara el despliegue y se
  refleja en el sitio publicado; admin y sitio comparten origen y el Worker
  vive aparte.

  # Sincronización 1
  Scenario Outline: Sincronización 1
    Given la configuración del CMS
    When el administrador <accion> la entrada <slug> de la colección <coleccion>
    Then el commit en main tiene el mensaje <mensaje>

    Examples:
      | accion   | slug        | coleccion  | mensaje                                  |
      | crea     | duda-nueva  | dudas      | CMS: crear dudas "duda-nueva"             |
      | edita    | sede-central | encuentros | CMS: editar encuentros "sede-central"    |
      | elimina  | javier      | comunidad  | CMS: eliminar comunidad "javier"          |

  # Sincronización 2
  Scenario Outline: Sincronización 2
    Given la configuración del CMS
    When el administrador <accion> la imagen <ruta>
    Then el commit en main tiene el mensaje <mensaje>

    Examples:
      | accion  | ruta                    | mensaje                                         |
      | sube    | public/photos/foto.webp | CMS: subir imagen "public/photos/foto.webp"     |
      | elimina | public/photos/foto.webp | CMS: eliminar imagen "public/photos/foto.webp"  |

  # Sincronización 3
  Scenario: Sincronización 3
    Given un commit nuevo en main
    Then el push dispara el workflow Deploy to GitHub Pages
    And al terminar el job deploy el sitio publicado refleja el cambio

  # Sincronización 4
  Scenario Outline: Sincronización 4
    Given una entrada <cambio> en <coleccion> con el título <titulo>
    When se construye el sitio
    Then la sección <id> del sitio muestra <titulo>

    Examples:
      | cambio | coleccion  | titulo          | id         |
      | creada | dudas      | Duda nueva      | preguntas  |
      | creada | encuentros | Sede nueva      | encuentros |
      | creada | comunidad  | Autora nueva    | comunidad  |
      | creada | fotos      | foto-nueva.webp | registros  |

  # Sincronización 5
  Scenario Outline: Sincronización 5
    Given una entrada <cambio> en <coleccion> con el título <titulo>
    When se construye el sitio
    Then la sección <id> del sitio no muestra <titulo>

    Examples:
      | cambio | coleccion  | titulo          | id         |
      | eliminada | dudas      | Duda vieja      | preguntas  |
      | eliminada | encuentros | Sede vieja      | encuentros |
      | eliminada | comunidad  | Autor viejo     | comunidad  |
      | eliminada | fotos      | foto-vieja.webp | registros  |

  # Sincronización 6
  Scenario Outline: Sincronización 6
    Given una entrada de <coleccion> con el título <anterior> editada a <titulo>
    When se construye el sitio
    Then la sección <id> del sitio muestra <titulo>
    And la sección <id> del sitio no muestra <anterior>

    Examples:
      | coleccion  | anterior       | titulo         | id         |
      | dudas      | Duda original  | Duda editada   | preguntas  |
      | encuentros | Sede original  | Sede editada   | encuentros |
      | comunidad  | Autor original | Autor editado  | comunidad  |

  # Sincronización 7
  Scenario Outline: Sincronización 7
    Given la configuración del CMS
    Then el origen del campo <campo> es <origen>

    Examples:
      | campo                                                      | origen                                                   |
      | site_url                                                   | https://disparate.com.ar                                 |
      | display_url                                                | https://disparate.com.ar                                 |
      | backend.base_url                                           | https://mate-tinta-disparate-cms-auth.reimon87.workers.dev |

  # Sincronización 8
  Scenario Outline: Sincronización 8
    Given el Worker de OAuth atendido en https://mate-tinta-disparate-cms-auth.reimon87.workers.dev
    When se pide <ruta>
    Then la respuesta no incluye encabezados CORS

    Examples:
      | ruta                  |
      | /auth?provider=github |
      | /callback?error=x     |

  # Sincronización 9
  Scenario Outline: Sincronización 9
    Given los tres componentes entregados por el refactor
    Then el componente <componente> responde en <ruta> con <respuesta>

    Examples:
      | componente     | ruta                  | respuesta                                  |
      | sitio público  | /                     | HTML con el h1 Mate, Tinta y Disparate     |
      | admin          | /admin/               | HTML con el título Content Manager         |
      | Worker de OAuth | /auth?provider=github | redirección 302 hacia GitHub               |
      | Worker de OAuth | /otra                | 404 text/plain                             |
