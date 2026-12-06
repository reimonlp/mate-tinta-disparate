# mutation-stamp: sha256=4d808d206d93ee4d1520f866ce1ee58a07bf7d8f8edd0b886eee27feb9523527
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-06T00:12:51.577760562Z","feature_name":"Documento","feature_path":"features/documento.feature","background_hash":"7397edeab0d4b1ac9bb49c989f233c8e7d329d7a00b6d9484690575a45f81ef6","implementation_hash":"sha256:b9fd1e8060f7ae3e7170d6684dc124e9c701fe1c56aceae08bf26a30752e1c01","scenarios":[{"index":0,"name":"Documento 1","scenario_hash":"bb26766332acc1e2de2cfe6f771074a1dcb0d99444bd09bd714ce148cce4d654","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-06T00:12:51.577760562Z"}]}
# acceptance-mutation-manifest-end

Feature: Documento
  El documento de la página pública declara su idioma, título, descripción,
  ícono y viewport.

  Background:
    Given el sitio construido

  # Documento 1
  Scenario Outline: Documento 1
    When se abre la página principal
    Then el documento declara <propiedad> igual a <valor>

    Examples:
      | propiedad   | valor                                                                                                                  |
      | lang        | es                                                                                                                     |
      | título      | Mate, Tinta y Disparate — Encuentros de Lectura y Escritura                                                            |
      | descripción | Taller de lectura y escritura intergeneracional en La Plata y Berisso. Un espacio para el disparate y la producción colectiva. |
      | ícono       | /favicon.png                                                                                                           |
      | viewport    | width=device-width, initial-scale=1.0                                                                                  |
