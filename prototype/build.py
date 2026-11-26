"""Construye prototype/dist/index.html: una sola página con los datos de trazos y la librería incluidos.

Uso, desde esta carpeta:
    npm install
    python3 build.py
"""
import json
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
nm = os.path.join(here, "node_modules")
words = json.load(open(os.path.join(here, "words.json"), encoding="utf-8"))
chars = sorted({c for w in words for c in w[0]})

strokes = {}
for c in chars:
    path = os.path.join(nm, "hanzi-writer-data", c + ".json")
    if not os.path.exists(path):
        sys.exit("Sin datos de trazos para %s. ¿Has ejecutado npm install?" % c)
    strokes[c] = json.load(open(path, encoding="utf-8"))

hw = open(os.path.join(nm, "hanzi-writer", "dist", "hanzi-writer.min.js"), encoding="utf-8").read()
hw = hw.replace("</script", "<\\/script")

html = open(os.path.join(here, "template.html"), encoding="utf-8").read()
html = html.replace("__HW__", hw)
html = html.replace("__WORDS__", json.dumps(words, ensure_ascii=False))
html = html.replace("__STROKES__", json.dumps(strokes, ensure_ascii=False, separators=(",", ":")))

os.makedirs(os.path.join(here, "dist"), exist_ok=True)
out = os.path.join(here, "dist", "index.html")
open(out, "w", encoding="utf-8").write(html)
print("%d palabras, %d caracteres, %d KB -> %s" % (len(words), len(chars), len(html) // 1024, out))
