---
pagina: privacidad
permalink: /privacidad/
actualizado: "2026-12-11"
---
## {{ texts.legal.encabezados.siVisitas }}

Esta parte habla de la web pública, la que puede ver cualquiera. No habla del panel de edición.

La web pública no tiene formularios, no usa cookies (los pequeños ficheros que una web guarda en tu aparato) ni analítica (programas que cuentan y siguen las visitas), y no usa servicios de otras empresas que sigan lo que haces. Esta web no guarda nada que te identifique.

El servidor de la web no guarda registros de visitas: ni tu dirección IP (el número que identifica tu conexión a internet), ni la página que pides, ni la hora. Solo guarda los errores del servidor, y esos errores no llevan tu dirección IP. El proxy, el programa que recibe las visitas antes de que lleguen al servidor, tampoco guarda las visitas.

<p>{{ texts.legal.avisoEnlacesExternos }}</p>

## {{ texts.legal.encabezados.siEditas }}

{% if legal.declaracion.panelPublicado %}
Esta parte habla de las personas de la comisión que editarán la web. El panel de edición todavía no existe: llegará más adelante. Por eso esto es lo que se hará cuando el panel esté en marcha, y se actualizará esta página antes de empezar a usarlo.

Responsable del tratamiento (quien decide para qué y cómo se usan los datos): {{ legal.tratamientoEditores.responsableTexto }}.

Delegación de protección de datos (la oficina a la que puedes preguntar por tus datos): <a href="{{ legal.tratamientoEditores.dpdHref }}">{{ legal.tratamientoEditores.dpdCorreo }}</a>.

Finalidad (para qué se usan los datos): cuando el panel esté en marcha, se usarán para dar acceso a quienes publican contenidos en la web y para saber quién es cada persona al entrar. No se usarán para nada más.

Base legal (la norma que permite usar los datos): {{ legal.tratamientoEditores.baseLegalTexto }}.

Datos: cuando el panel esté en marcha, se guardará tu correo y los datos técnicos de tu sesión en el panel. Nada más.

Cookie técnica de sesión: el panel usará una cookie imprescindible para que puedas entrar y seguir dentro. No se usará para nada más y no necesita tu consentimiento.

Lugar donde se guardan los datos: {{ legal.tratamientoEditores.lugar }}.

Encargados del tratamiento (otras empresas que guardan o tratan los datos por cuenta del responsable):

{% include "partials/legal-processors.njk" %}

Conservación: los datos se guardarán mientras seas persona editora. Cuando dejes de serlo, se te quitará el acceso y se borrarán tus datos del panel.

Derechos: puedes pedir acceso (saber qué datos tienen sobre ti), rectificación (corregirlos), supresión (borrarlos), oposición (negarte a que se usen), limitación (que se dejen de usar de momento) y portabilidad (recibirlos para llevarlos a otro sitio). Para ejercerlos, dirígete al responsable del tratamiento; también puedes escribir a la delegación de protección de datos, cuyo correo está más arriba.

Reclamación: si crees que tus datos no se tratan bien, puedes reclamar ante la Agencia Española de Protección de Datos (AEPD), el organismo público que vigila que se cumpla la ley. {% set link = { url: 'https://sedeagpd.gob.es', text: 'Sede electrónica de la AEPD' } %}{% include "partials/external-link.njk" %}

{% else %}
Esta parte habla de las personas de la comisión que editarán la web. El panel de edición todavía no está en uso, así que esta web no trata ningún dato de las personas que la editan. Antes de empezar a usar el panel, esta parte explicará qué datos se tratarán, para qué, quién es el responsable y cómo ejercer tus derechos.

Si tienes dudas sobre tus datos, puedes escribir a la delegación de protección de datos (la oficina a la que puedes preguntar por tus datos): <a href="{{ legal.tratamientoEditores.dpdHref }}">{{ legal.tratamientoEditores.dpdCorreo }}</a>.
{% endif %}
