# El estudio de Sonia

Portfolio frontend de Sonia Martínez. Sitio interactivo y proyectos ejecutados en el propio navegador, incluidos ejemplos de desarrollo y una selección editorial.

## Ejecutar localmente

```sh
python3 -m http.server 8000
```

Abre el sitio en el puerto indicado. No hay servidor de aplicación ni configuración de secretos requerida. GitHub Pages puede servir la raíz de la rama; las aplicaciones usan rutas relativas al sitio.

## Idioma del portfolio

La navegación, las fichas, el estudio, el salón, Sobre mí, el contacto y el caso de estudio están disponibles en español e inglés. La primera visita usa las preferencias del navegador; el selector ES/EN guarda la elección localmente y conserva la ruta actual. Los enlaces con `?lang=en` o `?lang=es` permiten compartir una versión concreta. Las demos independientes conservan su idioma original (español).

Pruebas: `node --test tests/language.test.mjs`.

## Medición de audiencia opcional

La analítica privada de Cloudflare Web Analytics se carga solo después de aceptar estadísticas. Se respeta Do Not Track y Global Privacy Control; la elección se guarda localmente durante un máximo de 180 días. Se excluyen iframes, vistas previas y demos. No se añade ningún contador visible ni se transmiten registros de las aplicaciones.

## Proyectos personales destacados

Gym Notes (diario de gimnasio) y RandomPlan (selector de planes al azar) son dos demos interactivas integradas.

## Datos y muestras

Las demos se ejecutan localmente con datos ficticios o introducidos por cada visitante. El almacenamiento del navegador no es una base de datos compartida. Los libros incluyen únicamente portadas y selecciones de páginas de muestra, no archivos íntegros.

## Créditos

- Portfolio y proyectos frontend de Sonia Martínez. Smart Economato se realizó en equipo durante DAW; se describe la contribución frontend y se enlaza al repositorio académico y al rediseño independiente.
- Pokédex es una demostración educativa de frontend no afiliada a Nintendo, Creatures ni GAME FREAK. Pokémon, Eevee y sus nombres pertenecen a sus titulares. Las consultas de datos e ilustraciones del catálogo emplean [PokéAPI](https://pokeapi.co/). La publicación del portfolio enlaza al repositorio educativo existente, sin redistribuir la demo o sus ilustraciones de la franquicia. La referencia no equivale a una licencia sobre sus marcas o ilustraciones.
- Fuentes Playfair Display: ver [SIL Open Font License](assets/fonts/playfair-display-OFL.txt).
- Librerías de ejecución: Motion, GSAP y PageFlip; ver `laboratorio/vendor/` y sus licencias. Three.js: ver `demos/tiny-plans/three-LICENSE.txt`. Bootstrap, React, Ant Design y Umi se utilizan en las demos correspondientes.
- Park & Pin usa OpenStreetMap con el crédito de sus colaboradores visible en el mapa.
