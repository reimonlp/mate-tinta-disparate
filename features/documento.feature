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
