---
pagina: accesibilidad
permalink: /accesibilidad/
actualizado: "2026-12-14"
---
## {{ texts.legal.encabezados.compromiso }}

El {{ legal.centro.nombre }} se compromete a hacer accesible esta web, como pide el Real Decreto 1112/2018 (RD 1112/2018), para que todas las personas puedan usarla, también quienes usan lector de pantalla, solo teclado u otras ayudas. El RD 1112/2018 es la norma española que obliga a los organismos públicos, como los institutos, a que sus webs y aplicaciones sean accesibles. Accesible quiere decir que cualquier persona puede leerla y manejarla.

Dirección de esta web: {{ legal.centro.webTexto }}. Esta declaración incluye las páginas del reto del mes, el calendario y los materiales. También habla del panel de edición, la herramienta con la que la comisión publicará los contenidos más adelante.

## {{ texts.legal.encabezados.situacion }}

{{ texts.compose.complianceStatement(legal.declaracion.situacionTexto) }}

{% if legal.declaracion.enRevision %}
<p>{{ texts.legal.enRevision }}</p>
{% endif %}

La norma tiene tres niveles: totalmente conforme (cumple todo lo que pide), parcialmente conforme (cumple la mayoría de lo que pide, pero no todo) y no conforme (no cumple la mayoría de lo que pide). Esta valoración es del {{ legal.declaracion.fechaSituacionTexto }}. Si hay cambios, se actualiza.

## {{ texts.legal.encabezados.contenidoNoAccesible }}

Aquí se cuentan las partes de la web que todavía no son accesibles. Se agrupan según el modelo europeo. Falta de conformidad significa que el contenido debería ser accesible y todavía no lo es. Carga desproporcionada significa que arreglarlo costaría demasiado esfuerzo o dinero para el centro. Fuera del ámbito de la legislación significa que la norma no obliga a arreglarlo. Cada contenido indica por qué no es accesible y, cuando existe, una alternativa que sí lo es.

{% include "partials/legal-not-accessible.njk" %}

## {{ texts.legal.encabezados.preparacion }}

Esta declaración se preparó el {{ legal.declaracion.fechaPreparacionTexto }}.

Se preparó con una autoevaluación, es decir, el propio centro revisa su web. Primero se pasan herramientas automáticas, que detectan errores como textos con poco contraste. Después se revisa a mano: se recorre la web solo con el teclado y con un lector de pantalla, que es un programa que lee en voz alta lo que hay en la pantalla.

{{ texts.compose.lastReview(legal.declaracion.fechaUltimaRevisionTexto) }}

La declaración se revisa al menos una vez al año.

## {{ texts.legal.encabezados.contacto }}

Si algo de esta web no te funciona, escríbenos a <a href="{{ legal.accesibilidad.canalContacto.href }}">{{ legal.accesibilidad.canalContacto.valor }}</a>. Es un canal del centro, no de una persona. Sirve para tres cosas:

- Avisar de un problema de accesibilidad.
- Pedir información en un formato accesible, por ejemplo un documento que no puedes leer.
- Presentar una queja.

Te responderemos en un plazo de {{ texts.compose.responseDeadline(legal.accesibilidad.plazoRespuestaDiasHabiles) }}. Se cuentan solo los días de trabajo normal, sin sábados, domingos ni festivos.

## {{ texts.legal.encabezados.procedimiento }}

Este apartado explica qué puedes hacer si no te contestan a tiempo o si la respuesta no te convence: presentar una reclamación. Una reclamación es un aviso formal de que algo no se hace como debería. Puedes presentarla si no recibes respuesta en el plazo que se indica arriba, o si la respuesta no te convence.

Las reclamaciones las tramita esta unidad: {{ legal.accesibilidad.unidadReclamacionesTexto.nombre }}. Para contactar con ella: {% if legal.accesibilidad.unidadReclamacionesTexto.enlace %}{% set link = legal.accesibilidad.unidadReclamacionesTexto.enlace %}{% include "partials/external-link.njk" %}{% else %}{{ legal.accesibilidad.unidadReclamacionesTexto.contacto }}{% endif %}.
