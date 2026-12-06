# mutation-stamp: sha256=a2a6b99857b3fee477da440febb2d7cb4f4a315661e126ebd73bdce32432c278
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T23:41:59.537423928Z","feature_name":"Admin","feature_path":"features/admin.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c916281baee15f4882ff75f175fef9659a4bbe747007c2d7ca6c25265a2e9ec2","scenarios":[{"index":0,"name":"Admin 1","scenario_hash":"e0d77eb5f54c22883f863ac4c3cf493556f58b7bc6e3fa8d5aeaa7f51636753b","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":1,"name":"Admin 2","scenario_hash":"9c1968e953f54ce510df51e5c00321fb2eba93dcc00e4731fc811791064e3028","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":2,"name":"Admin 3","scenario_hash":"22260b4455dffb610ad8fa03ac2122e20c81dc8c9d0635d4cb024c3140f287d3","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":3,"name":"Admin 4","scenario_hash":"3d004f68a3ce9be7b47369536ca804f6cb0e31147033840ad60801128f558673","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":4,"name":"Admin 5","scenario_hash":"e5743ad5faacd7a2ffe204f8078b8c14b6c4924a930960d1daf4351564bc7649","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":5,"name":"Admin 6","scenario_hash":"786a905c7c5ab9cb4e4e4ff04e3d10a41876258737cea6a572cfe218af868dab","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"},{"index":6,"name":"Admin 7","scenario_hash":"acec2abfd263c89d3842593b7742a8726adc87b5624680affae38d6bc4d0458e","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-05T23:41:59.537423928Z"}]}
# acceptance-mutation-manifest-end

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
