#  Flavour Conflict

## ¿Qué es Flavour Conflict?

Flavour Conflict es una historia interactiva creada como trabajo de clase por Carlos Mayorga, Rafael Abildgaard y Sergio Cruz.

La historia habla de un enfrentamiento entre dos reinos. El **Reino Dulce** representa a quienes defienden la dulzura y el **Reino Salado** reúne a quienes viven en torno a los sabores salados. Ninguno cuenta toda la historia por completo: cada personaje tiene su propia visión de los hechos.

La idea del juego es recorrer ambos mundos, conocer a sus habitantes y descubrir qué ocurrió. Al final, cada jugador puede dar su versión y dejar una opinión sobre el conflicto.

## ¿Cómo se juega?

El recorrido comienza escribiendo un nombre de usuario. Ese nombre sirve para identificar al jugador durante la partida y también aparece junto a la opinión que deja al terminar.

Después aparece una pequeña presentación y el juego ofrece elegir entre el Reino Dulce y el Reino Salado. Cada reino tiene su propio mapa. Desde ahí se puede visitar lugares como el castillo, el templo, el lago o el bar.

Dentro de las escenas aparecen personajes que se pueden observar o seleccionar. Al hablar con ellos, se abre un cuadro donde se lee lo que tienen que decir. Sus palabras ayudan a entender el conflicto desde otros puntos de vista.

Los mapas pueden moverse arrastrándolos o deslizándolos. En algunos dispositivos también se pueden usar las teclas de dirección. La navegación se mantiene sencilla: se entra en una escena, se leen los personajes y se puede volver al mapa correspondiente.

En el lateral inferior hay un pequeño botón con forma de tuerca. Desde ese menú se pueden finalizar o reiniciar la partida.

Si se termina el juego, aparece una pantalla para escribir una opinión. La opinión puede tener hasta 500 caracteres. Una vez enviada, el jugador puede ver las opiniones que ya han dejado otras personas.

Si se reinicia la partida, se borran el nombre y la marca de opinión guardados. Así, otra persona puede escribir su propio nombre y comenzar desde el principio.

Las imágenes de los escenarios que tienen una versión nocturna disponible pueden cambiar entre el día y la noche según la hora de Madrid. El cambio ayuda a dar a cada lugar una apariencia distinta según el momento.

## Enlaces

- **Web publicada:** https://flavour-conflict.web.app
- **Repositorio:** https://github.com/carlosmayorgafdez/FlavourConflict_web

## ¿Cómo funciona por dentro?

### Las escenas

La página está formada por varias pantallas diferentes. Cada una tiene una tarea concreta:

- La pantalla de inicio da acceso al juego.
- La pantalla de nombre pide una identificación para el jugador.
- La pantalla de bienvenida explica qué debe hacerse.
- Los mapas permiten elegir el reino Dulce o el Reino Salado.
- El castillo y el templo son lugares del Reino Dulce.
- El lago y el bar son lugares del Reino Salado.
- La última pantalla permite dejar una opinión y leer las que ya existen.

Cambiar de pantalla no significa abrir una página completamente nueva cada vez. La aplicación mantiene la partida en marcha y muestra una escena tras otra.

### Los personajes

Los personajes tienen una ficha propia dentro de la web. Esa ficha incluye su nombre, un identificador y el nombre de su imagen.

Las ilustraciones están dentro de la carpeta de imágenes públicas. Cuando la aplicación necesita mostrar a un personaje, busca su ficha y utiliza la imagen correspondiente.

Los personajes incluyen habitantes normales, soldados, nobles, monjes, moteros, la autoridad del Reino Dulce y el bartender del Reino Salado. Algunos aparecen como decoración y otros tienen una conversación que puede leerse.

Lo que dicen los personajes no está escrito directamente en cada pantalla. Se guarda en **Firebase**, que funciona como un cuaderno compartido en Internet. La aplicación entra en ese cuaderno, recoge los diálogos y los relaciona con el personaje correcto.

Si falta la conexión o los datos no están disponibles, la aplicación no inventa una conversación. En su lugar, continúa mostrando el resto de la experiencia.

### Vue y las pantallas

**Vue** es la herramienta que construye la parte visible de la página. Se puede imaginar como una caja con piezas: cada pieza tiene una apariencia y puede reaccionar a una acción del jugador.

Algunas piezas sirven para mostrar botones o cuadros de texto. Otras representan una pantalla completa, como el mapa de un reino o el escenario de un castillo. Las piezas se pueden reutilizar para que varias partes del juego tengan el mismo estilo.

Cuando escribes el nombre, Vue guarda ese dato temporalmente y cambia a la siguiente pantalla. Cuando eliges un reino, Vue muestra el mapa relacionado. Cuando escribes una opinión, Vue prepara el texto y espera a que Firebase lo guarde.

La ruta de una pantalla ayuda a recordar dónde estás dentro del juego. Por eso existen direcciones internas para el inicio, los reinos, el castillo, el templo, el lago, el bar y la pantalla final.

### Firebase

**Firebase** es un servicio de Internet usado para guardar y recuperar información.

En este proyecto tiene dos usos principales:

- Guarda los diálogos de los personajes.
- Guarda las opiniones de los jugadores.

Las opiniones tienen el nombre del usuario, el texto escrito y la fecha de envío. La web pide las opiniones guardadas y las presenta desde la más reciente hasta la más antigua.

Firebase permite que esta información no dependa de un solo navegador. Si otra persona abre la página publicada, también puede acceder a las opiniones disponibles.

### El navegador

La web guarda en el navegador una pequeña información para no perder el nombre al cambiar de pantalla. También recuerda si el jugador ya ha enviado una opinión.

Este almacenamiento pertenece al navegador y no guarda automáticamente todas las opiniones. Las opiniones se envían a Firebase para que puedan consultarse desde diferentes dispositivos.

Reiniciar elimina esos datos locales y permite comenzar otra partida con otro nombre.

### Archivos JSON

**JSON** es un formato sencillo que organiza datos en una lista. Aquí se usa como un catálogo propio de la web.

Cada entrada contiene el identificador del personaje, su nombre visible y el nombre de su imagen. Gracias a este archivo, la aplicación puede saber qué dibujo corresponde a cada personaje sin tener que escribir esa relación en todas las pantallas.

## ¿Qué hay en cada carpeta?

- `.git/`: guarda el historial de cambios del proyecto.
- `.firebaserc`: indica qué proyecto de Firebase se utiliza.
- `firebase.json`: explica cómo se prepara la publicación de la web.
- `package.json`: contiene los comandos generales del proyecto situado en la raíz.
- `flavourConflictVue/`: contiene toda la aplicación Vue y el juego.
- `flavourConflictVue/public/`: guarda imágenes, iconos y fondos visibles en el navegador.
- `flavourConflictVue/public/img/img/personajes/`: contiene las ilustraciones de los personajes en formato WebP.
- `flavourConflictVue/public/img/img/escenarios/`: contiene los mapas y los fondos de los escenarios en formato WebP.
- `flavourConflictVue/src/`: contiene las pantallas, piezas reutilizables y datos principales.
- `flavourConflictVue/src/views/`: reúne las pantallas completas, como el inicio, los reinos y los escenarios.
- `flavourConflictVue/src/components/`: reúne piezas pequeñas, como botones, tarjetas y cuadros de diálogo.
- `flavourConflictVue/src/data/personajes.json`: es el catálogo de nombres e imágenes de personajes.
- `flavourConflictVue/src/router/`: recuerda qué pantalla corresponde a cada dirección.
- `flavourConflictVue/src/firebase.js`: prepara la conexión con Firebase.
- `flavourConflictVue/.env`: guarda de forma local la configuración necesaria para conectar Firebase.

Las carpetas `node_modules/` y `dist/` no forman parte del trabajo manual. `node_modules/` contiene herramientas descargadas y `dist/` contiene una versión preparada para publicar.

## Para quien quiera abrirlo en su ordenador

Este proyecto necesita Node.js. La versión indicada permite Node.js 22.18.0 o una versión posterior de la rama 22, o Node.js 24.12.0 o superior.

```bash
git clone https://github.com/carlosmayorgafdez/FlavourConflict_web.git
cd FlavourConflict_web/flavourConflictVue
npm install
npm run dev
```

- `git clone`: descarga una copia del proyecto.
- `cd FlavourConflict_web/flavourConflictVue`: entra en la carpeta que contiene la aplicación.
- `npm install`: descarga las herramientas necesarias para que el proyecto pueda funcionar.
- Crea un archivo `.env` dentro de `flavourConflictVue/` con los nombres de variables necesarios. No se deben incluir valores privados ni compartir el archivo.
- `npm run dev`: inicia el juego en el ordenador. El servidor local utiliza el puerto 5174.

Las variables necesarias empiezan por `VITE_FIREBASE_*`. Deben completarse desde la configuración de tu propio proyecto de Firebase.

Para publicar una versión actualizada, primero se prepara el contenido y después se envía a Firebase:

```bash
npm run build
firebase deploy --only hosting
```

- `npm run build`: crea la versión preparada para publicar.
- `firebase deploy --only hosting`: sube esa versión a Firebase Hosting.

## Autores

Carlos Mayorga, Rafael Abildgaard y Sergio Cruz.