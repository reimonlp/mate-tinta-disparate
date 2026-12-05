Feature: Admin
  La página /admin/ sirve Decap CMS con su configuración de GitHub, mensajes
  de commit, imágenes y tres colecciones.

  # Admin 1
  Scenario Outline: Admin 1
    Given el sitio construido
    When se abre la página de administración
    Then el documento declara <propiedad> igual a <valor>

    Examples:
      | propiedad       | valor                                                      |
      | lang            | es                                                         |
      | robots          | noindex                                                    |
      | título          | Content Manager                                            |
      | cms-config-url  | https://disparate.com.ar/admin/config.yml                  |
      | script          | https://cdn.jsdelivr.net/npm/decap-cms@^3.0.0/dist/decap-cms.js |

  # Admin 2
  Scenario Outline: Admin 2
    Given la configuración del CMS
    Then el campo <campo> del CMS es <valor>

    Examples:
      | campo                         | valor                                                  |
      | backend.name                  | github                                                 |
      | backend.repo                  | reimonlp/mate-tinta-disparate                          |
      | backend.branch                | main                                                   |
      | backend.base_url              | https://mate-tinta-disparate-cms-auth.reimon87.workers.dev |
      | backend.site_domain           | mate-tinta-disparate                                   |
      | site_url                      | https://disparate.com.ar/                              |
      | display_url                   | https://disparate.com.ar/                              |
      | locale                        | es                                                     |

  # Admin 3
  Scenario Outline: Admin 3
    Given la configuración del CMS
    Then el campo <campo> del CMS es <valor>

    Examples:
      | campo                                 | valor                                  |
      | backend.commit_messages.create        | CMS: crear {{collection}} "{{slug}}"    |
      | backend.commit_messages.update       | CMS: editar {{collection}} "{{slug}}"   |
      | backend.commit_messages.delete       | CMS: eliminar {{collection}} "{{slug}}" |
      | backend.commit_messages.uploadMedia  | CMS: subir imagen "{{path}}"            |
      | backend.commit_messages.deleteMedia  | CMS: eliminar imagen "{{path}}"         |

  # Admin 4
  Scenario Outline: Admin 4
    Given la configuración del CMS
    Then el campo <campo> del CMS es <valor>

    Examples:
      | campo         | valor         |
      | media_folder  | public/photos |
      | public_folder | /photos       |

  # Admin 5
  Scenario Outline: Admin 5
    Given la configuración del CMS
    Then la colección <nombre> se llama <etiqueta>, se identifica por <identificador> y es de carpeta con extensión md, formato frontmatter y creación habilitada
    And la colección <nombre> tiene los campos <campos>

    Examples:
      | nombre     | etiqueta         | identificador | campos                                                                                                     |
      | dudas      | Dudas frecuentes | pregunta      | pregunta:string; orden:número entero con valor 0 por defecto; body:markdown                                  |
      | encuentros | Sedes y encuentros | nombre      | nombre:string; dia:string; horario:string; direccion:string; instagram_user:string; instagram_url:string; map_iframe:string; orden:número entero con valor 0 por defecto |
      | comunidad  | Comunidad        | autor         | autor:string; body:markdown                                                                                |

  # Admin 6
  Scenario Outline: Admin 6
    Given la configuración del CMS
    Then los campos de la colección <nombre> coinciden uno a uno con su esquema en src/content.config.ts
    And body no es un campo del frontmatter de la colección <nombre>

    Examples:
      | nombre     |
      | dudas      |
      | encuentros |
      | comunidad  |

  # Admin 7
  Scenario Outline: Admin 7
    Given la configuración del CMS
    And el código fuente del Worker
    Then el campo <campo> del CMS es igual a la constante EXPECTED_SITE_ID del Worker

    Examples:
      | campo               |
      | backend.site_domain |
