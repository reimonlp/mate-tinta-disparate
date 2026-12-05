Feature: OAuth callback
  El Worker intercambia el código de GitHub por un token y lo entrega al
  administrador por postMessage.

  Background:
    Given el Worker de OAuth atendido en https://mate-tinta-disparate-cms-auth.reimon87.workers.dev
    And el entorno del Worker define GITHUB_CLIENT_ID como cid123 y GITHUB_CLIENT_SECRET como s3cr3t
    And el navegador envía la cookie decap_oauth_state con el valor abc123

  # OAuth callback 1
  Scenario Outline: OAuth callback 1
    When se pide <ruta>
    Then responde 401 con una página que comunica <mensaje>
    And borra la cookie decap_oauth_state con Max-Age=0

    Examples:
      | ruta                                                                        | mensaje                                              |
      | /callback?error=access_denied&error_description=Acceso%20denegado           | authorization:github:error:{"message":"Acceso denegado"} |
      | /callback?error=access_denied                                               | authorization:github:error:{"message":"access_denied"}   |

  # OAuth callback 2
  Scenario Outline: OAuth callback 2
    When se pide <ruta>
    Then responde 400 con una página que comunica authorization:github:error:{"message":"Invalid OAuth state or missing code"}
    And borra la cookie decap_oauth_state con Max-Age=0

    Examples:
      | ruta                         |
      | /callback?state=abc123       |
      | /callback?code=c1            |
      | /callback?code=c1&state=otro |

  # OAuth callback 3
  Scenario: OAuth callback 3
    Given el navegador no envía la cookie decap_oauth_state
    When se pide /callback?code=c1&state=abc123
    Then responde 400 con una página que comunica authorization:github:error:{"message":"Invalid OAuth state or missing code"}
    And borra la cookie decap_oauth_state con Max-Age=0

  # OAuth callback 4
  Scenario Outline: OAuth callback 4
    Given el entorno del Worker no define <variable>
    When se pide /callback?code=c1&state=abc123
    Then responde 500 con una página que comunica authorization:github:error:{"message":"OAuth credentials are not configured"}
    And borra la cookie decap_oauth_state con Max-Age=0

    Examples:
      | variable             |
      | GITHUB_CLIENT_ID     |
      | GITHUB_CLIENT_SECRET |

  # OAuth callback 5
  Scenario: OAuth callback 5
    Given GitHub responde al intercambio {"access_token":"tok123"}
    When se pide /callback?code=c1&state=abc123
    Then el Worker envía un POST JSON a https://github.com/login/oauth/access_token con client_id cid123, client_secret s3cr3t, code c1, redirect_uri https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/callback y user-agent mate-tinta-disparate-cms-auth

  # OAuth callback 6
  Scenario Outline: OAuth callback 6
    Given GitHub responde al intercambio <respuesta>
    When se pide /callback?code=c1&state=abc123
    Then responde <estado> con una página que comunica <mensaje>
    And borra la cookie decap_oauth_state con Max-Age=0

    Examples:
      | respuesta                                                                   | estado | mensaje                                                          |
      | {"access_token":"tok123"}                                                   | 200    | authorization:github:success:{"token":"tok123","provider":"github"} |
      | {"error":"bad_verification_code","error_description":"El código expiró"}   | 401    | authorization:github:error:{"message":"El código expiró"}         |
      | {"error":"bad_verification_code"}                                           | 401    | authorization:github:error:{"message":"bad_verification_code"}    |
      | {}                                                                          | 401    | authorization:github:error:{"message":"Token exchange failed"}    |
      | una excepción con el mensaje network down                                   | 500    | authorization:github:error:{"message":"network down"}             |

  # OAuth callback 7
  Scenario Outline: OAuth callback 7
    Given GitHub responde al intercambio {"access_token":"tok123"}
    When se abre la página de resultado de /callback?code=c1&state=abc123 con un opener
    Then la página envía authorizing:github al opener
    When el opener envía un mensaje desde el origen <origen>
    Then la página responde authorization:github:success:{"token":"tok123","provider":"github"} al origen <origen>
    And la página muestra Volvé a la pestaña del administrador.

    Examples:
      | origen                   |
      | https://disparate.com.ar |
      | http://localhost:4321    |

  # OAuth callback 8
  Scenario: OAuth callback 8
    Given GitHub responde al intercambio {"access_token":"tok123"}
    When se abre la página de resultado de /callback?code=c1&state=abc123 con un opener
    And una ventana distinta del opener envía un mensaje
    Then la página no responde

  # OAuth callback 9
  Scenario Outline: OAuth callback 9
    Given GitHub responde al intercambio <respuesta>
    When se pide /callback?code=c1&state=abc123
    Then el cuerpo contiene <esperado> y no contiene <prohibido>

    Examples:
      | respuesta                                                                  | esperado                                       | prohibido            |
      | {"error":"x","error_description":"<script>alert(1)</script>"}              | <script>alert(1)</script>            | <script>alert(1)     |

  # OAuth callback 10
  Scenario Outline: OAuth callback 10
    Given GitHub responde al intercambio <respuesta>
    When se pide /callback?code=c1&state=abc123
    Then ni el cuerpo ni los encabezados de la respuesta contienen s3cr3t

    Examples:
      | respuesta                                  |
      | {"access_token":"tok123"}                  |
      | {"error":"bad_verification_code"}          |
      | una excepción con el mensaje network down  |
