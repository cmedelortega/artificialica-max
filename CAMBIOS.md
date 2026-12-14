# Qué se modificó

Artificialica MAX incluye software de código abierto de terceros (Apache 2.0), **modificado por Artificialica**. El aviso
original está completo en [NOTICE](NOTICE). Como pide la sección 4(b) de la licencia, este archivo avisa que los archivos
fueron cambiados; vale para todos los archivos del repositorio, salvo `LICENSE` y lo que conserva su propio aviso.

Cambios hechos por Artificialica el 14 de diciembre de 2026:

- **Textos.** En toda la interfaz, los mensajes del servidor, los manuales y las skills, la agente se llama Alma y el
  producto Artificialica MAX. También los nombres internos: carpetas,
  archivos, variables de entorno, identificadores y comentarios.
- **Colores, iconos y rostro.** El morado pasó al azul de Artificialica; los iconos son propios; los avatares 2D y 3D se
  retiraron y en su lugar vive el orbe de Alma.
- **Ventana.** En vez de la app nativa original, un acceso directo abre Chrome o Edge en modo app sobre tu propia
  computadora (`artificialica/scripts/escritorio.mjs`, `artificialica/scripts/servidor/ventanas.mjs`, `servidor.mjs`).
- **Instalación y actualización** desde el repositorio de Artificialica, con su propia llave de firma. El mecanismo de
  verificación es el del original, sin debilitar. Las carpetas de datos son otras (`ai.artificialica.max`,
  `~/.artificialica-max`, `~/.config/artificialica-max`), propias de este producto.
- **Servicios del original.** Quedaron inactivas la conexión con su programa de acompañamiento y su catálogo de extensiones.
- **Personalidad** propia de Alma, textos legales propios y «Acerca de» con la atribución.
- **Arranque en Windows.** El archivo de inicio se escribe en UTF-16 para que funcione con acentos en el nombre de usuario.
- **Next.js 16.4.3 → 16.4.5** (`artificialica/package.json`, `artificialica/package-lock.json`), por seguridad: corrige siete avisos de
  severidad media publicados el 3 de noviembre de 2026. Ninguna otra dependencia cambió.
- **Secciones que dependían de esos servicios.** No se muestran su catálogo de extensiones ni su conexión por QR al
  teléfono (un prototipo sin dirección); el teléfono se conecta por Tailscale.
- **Instalación desde una carpeta** (USB): el programa puede leerse de un archivo local; tamaño y huella se comparan igual con
  la etiqueta firmada.
