Feature: OAuth auth
  El Worker valida la petición de autorización de Decap y redirige a GitHub.

  Background:
    Given el Worker de OAuth atendido en https://mate-tinta-disparate-cms-auth.reimon87.workers.dev
    And el entorno del Worker define GITHUB_CLIENT_ID como cid123 y GITHUB_CLIENT_SECRET como s3cr3t

  # OAuth auth 1
  Scenario Outline: OAuth auth 1
    When se pide <ruta>
    Then responde <estado> en text/plain con el cuerpo <cuerpo>

    Examples:
      | ruta       | estado | cuerpo                                         |
      | /          | 404    | Mate Tinta Disparate CMS OAuth proxy. Use /auth. |
      | /admin     | 404    | Mate Tinta Disparate CMS OAuth proxy. Use /auth. |
      | /auth/     | 404    | Mate Tinta Disparate CMS OAuth proxy. Use /auth. |
      | /callback/ | 404    | Mate Tinta Disparate CMS OAuth proxy. Use /auth. |

  # OAuth auth 2
  Scenario Outline: OAuth auth 2
    When se pide <ruta>
    Then la respuesta lleva Cache-Control no-store

    Examples:
      | ruta                       |
      | /otra                      |
      | /auth?provider=github      |
      | /auth?provider=gitlab      |
      | /callback?error=access_denied |
      | /callback                  |

  # OAuth auth 3
  Scenario Outline: OAuth auth 3
    When se pide <ruta>
    Then responde <estado> en text/plain con el cuerpo <cuerpo>

    Examples:
      | ruta                                                          | estado | cuerpo               |
      | /auth                                                         | 400    | Unsupported provider |
      | /auth?provider=gitlab                                         | 400    | Unsupported provider |
      | /auth?provider=gitlab&site_id=otro&scope=admin                | 400    | Unsupported provider |
      | /auth?provider=github&site_id=otro                            | 400    | Unknown site_id      |
      | /auth?provider=github&site_id=otro&scope=admin                | 400    | Unknown site_id      |
      | /auth?provider=github&scope=admin                             | 400    | Unsupported scope    |

  # OAuth auth 4
  Scenario Outline: OAuth auth 4
    Given el entorno del Worker no define GITHUB_CLIENT_ID
    When se pide <ruta>
    Then responde <estado> en text/plain con el cuerpo <cuerpo>

    Examples:
      | ruta                              | estado | cuerpo                             |
      | /auth?provider=github             | 500    | GITHUB_CLIENT_ID is not configured |
      | /auth?provider=github&scope=admin | 400    | Unsupported scope                  |

  # OAuth auth 5
  Scenario Outline: OAuth auth 5
    When se pide <ruta>
    Then responde 302 hacia https://github.com/login/oauth/authorize con client_id cid123, redirect_uri https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/callback y scope <scope>

    Examples:
      | ruta                                           | scope       |
      | /auth?provider=github                          | repo        |
      | /auth?provider=github&scope=public_repo        | public_repo |
      | /auth?provider=github&scope=repo               | repo        |
      | /auth?provider=github&site_id=mate-tinta-disparate | repo    |

  # OAuth auth 6
  Scenario: OAuth auth 6
    When se pide /auth?provider=github
    Then el state tiene 48 caracteres hexadecimales
    And la cookie decap_oauth_state vale ese state con HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600

  # OAuth auth 7
  Scenario: OAuth auth 7
    When se pide /auth?provider=github dos veces
    Then los dos state son distintos

  # OAuth auth 8
  Scenario Outline: OAuth auth 8
    Given los archivos versionados del repositorio
    Then ningún archivo asigna un valor a <variable>

    Examples:
      | variable             |
      | GITHUB_CLIENT_ID     |
      | GITHUB_CLIENT_SECRET |
