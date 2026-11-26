# PileUp

Diccionario español y chino para aprender vocabulario: listas, exámenes con repetición espaciada, frases con solo los caracteres que ya conoces y carreras entre amigos.

## Estado

Versión 0.1, prototipo. Funciona:

- búsqueda en español, en pinyin o con caracteres (34 palabras del HSK 1 de prueba)
- pinyin coloreado por tono
- audio con la voz china del dispositivo
- orden de trazos animado y práctica de trazos con corrección
- una lista de palabras guardada en el navegador

El plan completo está en [docs/plan.md](docs/plan.md).

## Probar el prototipo

```bash
cd prototype
npm install
python3 build.py
```

Abre `prototype/dist/index.html` en el navegador.

## Créditos y licencias de datos

- Orden de trazos: [Hanzi Writer](https://github.com/chanind/hanzi-writer) (MIT) con datos de [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (Arphic Public License).
- Traducciones del prototipo: generadas con IA, sin verificar.
