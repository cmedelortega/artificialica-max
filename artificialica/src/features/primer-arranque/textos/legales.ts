/**
 * Textos del primer arranque: aviso de privacidad, términos de uso y licencia.
 *
 * Modificado por Artificialica (14 dic 2026); ver CAMBIOS.md. El original regula la relación de su autor con sus
 * alumnos (programa y señal de avance); nada de eso existe en esta edición. Estos textos describen lo que
 * Artificialica MAX hace de verdad. Los firma Artificialica: los revisa su titular antes de publicar una versión.
 *
 * Al cambiar una palabra, sube VERSION_TEXTOS: la app volverá a pedir la aceptación (una prueba lo exige).
 * Formato: párrafos separados por línea en blanco; «## » es un subtítulo y «- » una viñeta.
 */
import { trMarca } from '@/shared/i18n'

export const VERSION_TEXTOS = '2026-12-14'
export const AVISO_VERSION = trMarca('Versión del 14 de diciembre de 2026. Si cambian, Artificialica MAX te los vuelve a pedir.')

/** Titular de Artificialica MAX. Sin correo publicado: el contacto es quien te lo entregó. */
export const RESPONSABLE = { nombre: 'Claudia Medel Ortega (Artificialica)', domicilio: '', correo: '' }

export interface DocumentoLegal { id: 'privacidad' | 'terminos' | 'licencia'; titulo: string; resumen: string; cuerpo: string }

export const PRIVACIDAD: DocumentoLegal = {
  id: 'privacidad',
  titulo: trMarca('Aviso de privacidad'),
  resumen: trMarca('Tu cerebro vive en tu computadora. Sin tu permiso explícito no sale nada.'),
  cuerpo: `## Lo corto
Artificialica MAX corre en tu computadora. ${RESPONSABLE.nombre} («nosotros») no recibe tus conversaciones, tu memoria, tus archivos ni datos de uso: esta edición no envía ninguna señal a Artificialica.

## Lo que se queda contigo
Tus conversaciones, tu memoria, tus archivos, tus lienzos, tu configuración, el registro de lo que hizo Alma y tu aceptación del modo autónomo se guardan en tu computadora (o en el servidor que tú contrates). No tenemos acceso a ellos.

Tus llaves de acceso a modelos de IA se guardan en tu computadora y solo se usan para hablar con esos proveedores en tu nombre.

## Lo que tú mandas a otros proveedores
Cuando hablas con Alma, el texto de cada turno y lo que Alma lee para responderte viajan al proveedor del modelo que elegiste (por ejemplo, Anthropic con tu cuenta de Claude), bajo los términos de ese proveedor. Si enciendes computer use, también las capturas de tu pantalla que Alma necesita: lo que esté a la vista puede ir en ellas.

Lo mismo con los servicios tuyos que conectes (tu correo, tu calendario, tu repositorio de respaldo): la información viaja a esas cuentas, bajo sus términos.

Para instalarse y actualizarse, Artificialica MAX baja archivos de GitHub, que recibe tu dirección IP como cualquier página que visitas.

## Datos de otras personas
Si guardas en tu cerebro datos de tus clientes o de otras personas, el responsable de esos datos ante la ley eres tú.

## Si nos escribes
Si pides ayuda y nos compartes un mensaje de error o una captura, usamos esos datos solo para ayudarte. Puedes pedir que los borremos, corregirlos u oponerte a que los usemos, con quien te instaló Artificialica MAX.

## Cambios a este aviso
Si cambia, Artificialica MAX te muestra la versión nueva y te pide aceptarla antes de seguir. La versión que aceptaste está siempre en Ajustes › Privacidad.`,
}

export const TERMINOS: DocumentoLegal = {
  id: 'terminos',
  titulo: trMarca('Términos de uso'),
  resumen: trMarca('Tú controlas a tus agentes y eres responsable de lo que autorizas.'),
  cuerpo: `## Quién te da Artificialica MAX
Artificialica MAX lo distribuye ${RESPONSABLE.nombre} («nosotros»). Es software de código abierto hecho con software de terceros (archivo NOTICE), cuyos autores no responden por esta edición. Si contrataste un servicio con Artificialica, ese acuerdo manda en lo que regule.

## Quién puede usarlo
Debes ser mayor de edad y poder obligarte legalmente. Si lo usas para una empresa, aceptas estos términos también en su nombre.

## El servicio
Es software que se instala y corre en tu computadora o en tu servidor. Te permite trabajar con agentes de IA («Alma») que leen y escriben en la carpeta de tu cerebro, trabajan contigo en el chat y, si tú lo enciendes en macOS o Windows, operan tu computadora.

## Tu cuenta, tus llaves y tus costos
Usas tu propia cuenta de Claude o tus propias llaves. Eres responsable de su costo, de guardarlas y de cumplir los términos de cada proveedor. Las cuentas son individuales.

## Agentes y computer use
Los agentes actúan en tu computadora. Tú eliges cuánto te preguntan antes de actuar: «Preguntar siempre», «Automático en mi carpeta» (te pide confirmar con un clic antes de enviar, pagar, borrar o publicar y antes de lo que sale de tu computadora) o «Autónomo», que actúa sin pedirte un clic en cada paso y que aceptas aparte, con su propio texto, sus dos casillas y un registro que puedes retirar. En cualquier nivel, Artificialica MAX no mueve dinero ni entra a tu banco, no toca tus llaves ni contraseñas y no borra en masa. Tú decides qué autorizas y eres responsable de ello.

Computer use (que un agente mire tu pantalla, haga clic y escriba en tus apps) existe en macOS y Windows, no en Linux. Viene apagado y se apaga cada vez que cierras la app (en «Autónomo» queda como lo dejaste); solo tú lo enciendes, desde la app. Mientras está encendido, el agente toma capturas de tu pantalla que se envían al proveedor del modelo que elegiste. No lo uses con tu banco, pagos, impuestos ni cripto: Artificialica MAX bloquea esos sitios, pero ningún bloqueo es perfecto.

## Datos de otras personas
Si tratas datos de tus clientes o de otras personas, tú eres su responsable: cumple la ley de protección de datos que te aplique y avísales cómo los usas.

## Usos prohibidos
No lo uses para enviar spam, suplantar a otras personas, extraer datos contra los términos de terceros, acceder sin autorización a sistemas o cuentas, vigilar a otras personas ni para nada ilegal.

## Sin garantía
Se entrega «tal cual», sin garantía de resultados ni de que funcione sin errores, como dice su licencia Apache-2.0. La IA se equivoca: revisa lo que hace y respalda tu información importante.

## Limitación de responsabilidad
En la medida que la ley aplicable lo permita, no respondemos por daños indirectos, pérdida de datos, de ingresos o de ganancias, ni por las consecuencias de lo que tus agentes hacen a partir de tus pedidos. Nada de esto limita la responsabilidad por dolo o culpa grave, ni los derechos que la ley te da y que no se pueden renunciar, incluidos los de consumidor.

## Cambios a estos términos
Si cambian, Artificialica MAX te muestra la versión nueva y te pide aceptarla antes de seguir. Nada cambia para ti sin tu aceptación.

## Dudas
Con quien te instaló Artificialica MAX.`,
}

export const LICENCIA: DocumentoLegal = {
  id: 'licencia',
  titulo: trMarca('Licencia'),
  resumen: trMarca('Código abierto bajo Apache-2.0. Créditos y avisos de terceros: archivo NOTICE.'),
  cuerpo: `## Código abierto
Software de código abierto bajo licencia Apache 2.0. Artificialica MAX incluye software de terceros, modificado por Artificialica: los créditos y avisos originales están completos en el archivo NOTICE y lo cambiado, en CAMBIOS.md. Esos autores no patrocinan ni respaldan esta edición.

## Lo que recibes
El código y el derecho a usarlo, copiarlo, modificarlo y distribuirlo, también con fines comerciales, en los términos de la Apache License 2.0 (archivo LICENSE). Los componentes de terceros conservan sus propias licencias.

## Lo que puedes hacer
- Usarlo en tus computadoras y servidores para tu propio trabajo y el de tu negocio.
- Modificarlo y redistribuirlo, con o sin cambios, siempre que entregues una copia de la licencia, conserves los avisos de copyright, de licencia y el archivo NOTICE, y señales en los archivos que cambiaste que los cambiaste.

## Lo que la licencia no incluye
- Los nombres y marcas de terceros son de sus dueños; el archivo NOTICE los nombra solo para decir el origen.
- «Artificialica», «Artificialica MAX», «Alma» y sus logotipos son de Claudia Medel Ortega. Una copia modificada no puede presentarse como si fuera Artificialica MAX.

## Sin garantía
Como dice la Apache-2.0 (secciones 7 y 8), el software se entrega «tal cual», sin garantías, y quienes lo escriben no responden por daños derivados de su uso, salvo lo que la ley aplicable no permita excluir. Lo que guardaste en tu computadora es tuyo.`,
}

export const DOCUMENTOS_LEGALES: readonly DocumentoLegal[] = [PRIVACIDAD, TERMINOS, LICENCIA]
