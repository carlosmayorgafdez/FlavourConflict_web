FLAVOUR CONFLICT
Documentación del proyecto

HISTORIA DEL PROYECTO
=====
Flavour Conflict es una experiencia web interactiva sobre dos reinos enfrentados: el reino dulce y el reino salado. La persona que juega explora el mapa, visita escenarios, encuentra personajes y consulta sus diálogos para conocer distintas versiones de lo sucedido. Al final puede escribir una opinión sobre la historia.

El proyecto se realizó como trabajo de clase, según la información proporcionada por su autor.

Evolución del proyecto:
Primero se creó la web con Vue 3 y Vite, con pantallas para el inicio, la bienvenida, la selección de reinos y la exploración de escenarios.
Después se conectaron los diálogos de los personajes con Firebase Firestore.
Luego se incorporó un catálogo JSON propio con los identificadores, nombres e imágenes de los personajes.
Más adelante se añadieron el nombre de usuario local y el envío y consulta de opiniones.
Finalmente se incorporó Firebase Hosting como destino de publicación. La configuración local y la dirección publicada quedan [COMPLETAR], porque no aparecen en esta copia del proyecto.

Actualmente hay escenarios de castillo, templo, lago y bar; imágenes diurnas y nocturnas; y navegación por los mapas mediante arrastre, deslizamiento o teclado.

ESTRUCTURA DE ARCHIVOS VUE
=====
Árbol resumido del proyecto. Se omite node_modules, tal como se solicita. dist es una carpeta generada al construir la web y está excluida de Git.

flavourConflictVue/
|-- .env: configuración local de Firebase; está ignorada por Git. No publicar sus valores.
|-- .gitignore: excluye .env, node_modules, dist y otros archivos generados o locales.
|-- index.html: documento HTML de entrada de Vite.
|-- jsconfig.json: configura el alias @ para referirse a src y excluye dist y node_modules.
|-- package.json: dependencias, requisitos de Node y comandos npm.
|-- package-lock.json: versiones resueltas de las dependencias.
|-- README.md: documentación inicial de la plantilla de Vue y Vite.
|-- README.txt: esta documentación del proyecto.
|-- vite.config.js: configura Vite, el complemento de Vue, Vue DevTools y el alias @.
|-- .vscode/
|   |-- extensions.json: recomendaciones de extensiones para VS Code.
|   |-- settings.json: ajustes del editor para este proyecto.
|-- dist/: resultado generado por npm run build; no se edita directamente ni se sube según .gitignore.
|-- public/
|   |-- favicon.ico: icono del sitio.
|   |-- img/
|       |-- tuerca.png: imagen del botón de opciones de partida.
|       |-- personajes/: ilustraciones PNG de los personajes.
|       |   |-- Bartender Salado.png: camarero del reino salado.
|       |   |-- Condesa Dulce.png: condesa del reino dulce.
|       |   |-- Jefe motero salado.png: jefe motero del reino salado.
|       |   |-- Monja dulce 2.png: monja del reino dulce.
|       |   |-- Monje dulce 1.png: monje del reino dulce.
|       |   |-- Motero salado 1.png: motero del reino salado.
|       |   |-- Motero saldo 2.png: segundo motero salado; el nombre del archivo está escrito así.
|       |   |-- Noble dulce 1.png: noble del reino dulce.
|       |   |-- Noble dulce 2.png: segundo noble del reino dulce.
|       |   |-- Oficial salada.png: oficial del reino salado.
|       |   |-- Papa dulce.png: personaje Papa dulce.
|       |   |-- Personaje dulce genérico 1.png: habitante genérico del reino dulce.
|       |   |-- Personaje dulce genérico 2.png: segundo habitante genérico del reino dulce.
|       |   |-- Personaje salado genérico 1.png: habitante genérico del reino salado.
|       |   |-- Personaje salado genérico 2.png: segundo habitante genérico del reino salado.
|       |   |-- Rey dulce.png: rey del reino dulce.
|       |   |-- Soldado salado 1.png: soldado del reino salado.
|       |   |-- Soldado salado 2.png: segundo soldado del reino salado.
|       |   |-- Templario dulce.png: templario del reino dulce.
|       |   |-- Tullido salado.png: personaje del reino salado.
|       |-- escenarios/: fondos diurnos de las pantallas y lugares.
|       |   |-- BAR.jpeg: escenario del bar.
|       |   |-- CASTILLO.jpeg: escenario del castillo.
|       |   |-- LAGO_SOJA.jpeg: escenario del lago.
|       |   |-- REINOS_H OMEPAGE.jpg: archivo adicional con un espacio en el nombre; la ruta usada por el código es REINOS_HOMEPAGE.jpg.
|       |   |-- REINOS_HOMEPAGE.jpg: fondo de la pantalla inicial.
|       |   |-- REINO_DULCE.jpg: mapa del reino dulce.
|       |   |-- REINO_SALADO.jpeg: mapa del reino salado.
|       |   |-- TEMPLO.jpeg: escenario del templo.
|       |   |-- NOCHE/: versiones nocturnas de los fondos de escenario.
|       |       |-- BAR noche.jpeg: versión nocturna del bar.
|       |       |-- CASTILLO noche.jpeg: versión nocturna del castillo.
|       |       |-- LAGO_SOJA noche.jpeg: versión nocturna del lago.
|       |       |-- REINOS_HOMEPAGE noche.jpeg: versión nocturna de la pantalla inicial.
|       |       |-- REINO_DULCE noche.jpeg: versión nocturna del reino dulce.
|       |       |-- REINO_SALADO noche.jpeg: versión nocturna del reino salado.
|       |       |-- TEMPLO noche.jpeg: versión nocturna del templo.
|-- src/
    |-- App.vue: aplicación raíz; distribuye el catálogo de personajes y determina el modo día o noche.
    |-- main.js: importa estilos y crea la aplicación Vue con Vue Router.
    |-- interactive.css: estilos globales para controles, animaciones y foco visible.
    |-- firebase.js: inicializa Firebase y exporta la conexión de Firestore si hay configuración.
    |-- composables/
    |   |-- useScenePan.js: lógica compartida para mover mapas y escenarios con puntero o teclado.
    |-- components/
    |   |-- BaseButton.vue: botón nativo compartido.
    |   |-- CornerNut.vue: menú de opciones de partida.
    |   |-- DialogueBox.vue: presentación de los diálogos de personajes.
    |   |-- DirectionArrows.vue: indicadores visuales de dirección.
    |   |-- NicknameCard.vue: formulario del nombre de usuario.
    |   |-- WelcomeCard.vue: tarjeta de bienvenida e instrucciones.
    |-- data/
    |   |-- personajes.json: catálogo local de 20 personajes con id, nombre e imagen.
    |-- router/
    |   |-- index.js: rutas de inicio, reinos, escenarios y pantalla final.
    |-- utils/
    |   |-- resolveImagePath.js: resuelve rutas de imágenes diurnas, nocturnas y de personajes.
    |-- views/
        |-- BarView.vue: escenario del bar y sus personajes interactivos.
        |-- CastleView.vue: escenario del castillo y sus personajes interactivos.
        |-- GameView.vue: flujo principal, mapas, lectura de personajes y opiniones.
        |-- LakeView.vue: escenario del lago.
        |-- TempleView.vue: escenario del templo y sus personajes interactivos.

Archivos de configuración no encontrados en la raíz:
firebase.json: [COMPLETAR]. No está disponible la configuración local de Firebase Hosting.
.firebaserc: [COMPLETAR]. No se puede deducir el alias o ID de proyecto de Firebase Hosting.
firestore.rules: [COMPLETAR]. Las reglas publicadas de Firestore no están incluidas en el repositorio.
.env.example: [COMPLETAR]. Existe .env local, pero no existe una plantilla .env.example.

CÓMO SE VINCULA CON FIREBASE
=====
Firestore:
El código consulta la colección Personajes, escrita con P mayúscula en src/views/GameView.vue. De cada documento espera un campo dialogo. El identificador del documento se usa para relacionar el diálogo con el personaje; la búsqueda también normaliza el id y el nombre.

La colección de opiniones se llama opiniones. Cada envío crea un documento con usuario, opinion y fecha. La fecha se asigna con serverTimestamp y las opiniones se consultan ordenadas de más reciente a más antigua.

El navegador ha registrado permission-denied al intentar leer Personajes. La regla publicada actualmente y la configuración de acceso quedan [COMPLETAR]; no se pueden deducir de los archivos locales. No publicar reglas más abiertas sin revisar las reglas existentes.

Datos guardados en el proyecto y en el navegador:
src/data/personajes.json contiene los ids, nombres visibles y nombres de archivo de imagen de los 20 personajes.
localStorage guarda usuario y opinionEnviada. opinionEnviada indica si el usuario actual ya envió una opinión desde este navegador.
Las opiniones enviadas no se guardan en localStorage: se conservan como documentos de Firestore.

Conexión de Firebase:
src/firebase.js lee las variables de entorno y solo inicializa Firebase cuando todas están definidas. Si falta alguna, db queda sin conexión.
El archivo .env debe estar en la raíz y nunca debe subirse al repositorio.
Nombres de variables requeridas, sin valores:
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID

Firebase Hosting:
El proyecto se indica como conectado a Firebase Hosting, pero firebase.json y .firebaserc no están en esta copia. El nombre del proyecto, el sitio, el dominio y la configuración de publicación quedan [COMPLETAR].
Al ejecutar firebase init hosting, selecciona dist como carpeta pública y configura la aplicación como single-page app para que Vue Router pueda resolver las rutas.

Comandos de Firebase:
npm install firebase: instala el SDK de Firebase. Ya figura como dependencia del proyecto; normalmente basta npm install.
npm install -g firebase-tools: instala las herramientas de Firebase para la terminal.
firebase login: inicia sesión en Firebase.
firebase init hosting: configura Hosting en el proyecto y crea firebase.json y .firebaserc.
npm run build: genera los archivos de producción en dist.
firebase deploy --only hosting: publica Hosting con la configuración del proyecto seleccionado.

CÓMO SE VINCULA CON GITHUB
=====
Git registra el código fuente, las imágenes públicas, los archivos de dependencias y la documentación. La URL del repositorio remoto queda [COMPLETAR].

El archivo .gitignore excluye .env, node_modules y dist. Por tanto, .env no se debe compartir; cada persona crea su propio archivo local. package.json y package-lock.json sí se comparten para instalar las mismas dependencias.

Comandos iniciales, si todavía no existe un repositorio Git:
git init: inicializa Git en la carpeta actual.
git add .: prepara los archivos que no estén excluidos por .gitignore.
git commit -m "mensaje": guarda una versión del proyecto.
git branch -M main: establece main como nombre de la rama principal.
git remote add origin URL: enlaza el repositorio local con GitHub. URL queda [COMPLETAR].
git push -u origin main: sube la rama principal a GitHub.

Para descargarlo en otro ordenador:
git clone URL: clona el repositorio de GitHub. URL queda [COMPLETAR].
cd flavourConflictVue: entra en la carpeta descargada, si ese es el nombre elegido al clonar.

Para actualizar cambios:
git add .: prepara los cambios.
git commit -m "mensaje": crea un commit con esos cambios.
git push: publica los cambios en GitHub.

COMANDOS DE TERMINAL
=====
Instalar:
npm install: instala las dependencias declaradas en package.json y package-lock.json.
npm install firebase: instala el SDK de Firebase si aún no está añadido al proyecto.
npm install -g firebase-tools: instala las herramientas de terminal de Firebase.

Desarrollar:
npm run dev: inicia Vite en modo desarrollo; el proyecto solicita el puerto 5174.

Construir y probar:
npm run build: genera la versión de producción en dist.
npm run preview: sirve localmente la última compilación para comprobarla.

Desplegar:
firebase login: autentica la herramienta Firebase CLI.
firebase init hosting: configura Firebase Hosting; selecciona dist y la opción de aplicación de una sola página.
firebase deploy --only hosting: publica la compilación en Firebase Hosting.

Git:
git status: muestra los cambios locales.
git add .: prepara los cambios para el siguiente commit.
git commit -m "mensaje": guarda los cambios en Git.
git push: sube los commits al repositorio remoto.
git clone URL: descarga una copia del repositorio.

PUESTA EN MARCHA DESDE CERO
=====
1) Instala una versión de Node compatible con package.json: Node 22.18 o posterior dentro de la serie 22, o Node 24.12 o posterior.
2) Clona el repositorio con git clone [COMPLETAR_URL_REPOSITORIO].
3) Entra en la carpeta descargada con cd [COMPLETAR_CARPETA].
4) Ejecuta npm install.
5) Crea un archivo .env en la raíz. Añade las seis variables VITE_FIREBASE indicadas en la sección de Firebase y completa sus valores desde la configuración de tu proyecto Firebase. No subas ese archivo a GitHub.
6) Confirma que el proyecto Firebase tiene habilitado Firestore y que sus reglas permiten las operaciones requeridas. Las reglas actuales quedan [COMPLETAR].
7) Ejecuta npm run dev y abre la dirección local que muestra Vite, normalmente http://localhost:5174.
8) Para publicar en Hosting, instala Firebase CLI, inicia sesión y ejecuta firebase init hosting. Elige dist como carpeta pública; después ejecuta npm run build y firebase deploy --only hosting.
9) La URL publicada y el proyecto de Hosting quedan [COMPLETAR] hasta configurar firebase.json y .firebaserc.
