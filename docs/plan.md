# Plan de PileUp

Actualizado: 2026-11-26

Tecnología: Expo (una sola base de código para web, iPhone y Android), Vercel para la web, Supabase para cuentas y datos.

## Qué es

Un diccionario español y chino con listas de vocabulario, exámenes con repetición espaciada, un fondo de caracteres conocidos que genera frases a tu medida, y un modo carrera entre dos amigos subiendo el Taishan (泰山).

## Decisiones tomadas

- **Sin revisión manual.** Todo se construye programando con IA. La calidad del diccionario se protege con verificación automática: dos modelos traducen cada entrada y deben coincidir, contraste con Wiktionary, retrotraducción, marca de confianza visible y botón «reportar error».
- **Audio guardado en el dispositivo, nunca en la nube.** Un audio por sílaba con tono (unas 1.300). Las palabras y frases se leen sílaba a sílaba, como en Pleco. La lectura de cada carácter sale de la palabra en el diccionario (行 xíng o háng) y los cambios de tono se aplican en el código (你好 suena ní hǎo). La voz del sistema queda como reserva.
- **Carrera con respuestas objetivas.** En la carrera no hay autoevaluación: la app corrige. Los resultados alimentan la repetición espaciada de cada jugador.
- **Colores por tono en caracteres y pinyin.** Paleta por defecto: Google (1.º azul, 2.º verde, 3.º amarillo, 4.º rojo, neutro gris), con los tonos que Google usa para texto para que se lean en claro y en oscuro. Ajustes como en Pleco: paletas Google, Clásica, Sin color y Personalizada (color por tono, por separado en modo claro y oscuro), y activar o no el color en caracteres y en pinyin.
- **Fuera del proyecto:** los diccionarios con licencia de Pleco (Oxford, ABC, Guifan...). Solo datos abiertos.

## Piezas, en orden de construcción

| # | Pieza | Tamaño | Estado |
| --- | --- | --- | --- |
| 0 | Prototipo: búsqueda, tonos, audio del sistema, trazos, práctica, una lista | S | hecho |
| 1 | Base real: app web instalable, alojamiento, cuentas y base de datos | S | en curso: esqueleto Expo hecho; faltan claves de Supabase y publicación en Vercel |
| 2 | Diccionario completo: CC-CEDICT, español con IA, verificación automática | M | pendiente |
| 3 | Listas: varias, compartibles, listas del HSK importables | S | pendiente |
| 4 | Exámenes con repetición espaciada (FSRS), varios modos, autoevaluación | M | pendiente |
| 5 | Fondo de caracteres conocidos | S | pendiente |
| 6 | Frases i+1: Tatoeba más frases generadas y comprobadas por código | M | pendiente |
| 7 | Audio por sílabas en el dispositivo | S | pendiente |
| 8 | Escritura a mano para buscar | S-M | pendiente |
| 9 | OCR por foto | S-M | pendiente |
| 10 | Carrera en el Taishan, dos jugadores en tiempo real | M | pendiente |
| 11 | App nativa con OCR en directo | L | más adelante |

Transversal: pruebas automáticas, política de privacidad, créditos de licencias abiertas.

## Datos abiertos previstos

- CC-CEDICT (CC BY-SA): diccionario chino e inglés, base del diccionario.
- Wiktionary (CC BY-SA): traducciones al español donde existan.
- Tatoeba (CC BY): frases de ejemplo.
- Make Me a Hanzi (Arphic Public License): trazos.
- FSRS (código abierto): algoritmo de repetición espaciada.
