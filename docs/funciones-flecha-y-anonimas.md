# Funciones flecha y anónimas

`filtrarHeroes(heroes, texto)` normaliza la búsqueda con trim y toLocaleLowerCase. filter recibe un callback anónimo que comprueba si el nombre normalizado incluye la búsqueda. No se modifica el catálogo original; una búsqueda vacía coincide con todos los nombres.

## Cierre léxico

El callback `heroe => heroe.nombre.toLocaleLowerCase().includes(busqueda)` captura la variable busqueda del ámbito de filtrarHeroes. No necesita this ni bind. Las funciones flecha no tienen un this propio; en este filtro resulta más claro trabajar con el parámetro heroe y el cierre léxico.

En App.tsx, el callback de evento `evento => setTexto(evento.target.value)` captura setTexto del ámbito del componente. Cada cambio de texto vuelve a renderizar los héroes filtrados; no se consulta otra vez la API ni se altera la selección del héroe.

## Verificación

```sh
npm ci
npm run test:filtrar
npm run typecheck
npm run build
npm run dev
```

En el navegador, busca BRUMA para encontrar Bruma, borra el texto para recuperar el catálogo y escribe un nombre inexistente para ver el mensaje vacío. Verifica también el contador y el botón Reclutar. Las pruebas unitarias usan fixtures locales, sin necesitar la API.
