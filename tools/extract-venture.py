"""Extrae el Excel "Diagnostico Emprendimiento" del CEIS a packages/core/content/venture.json.

Uso (una sola vez; después el JSON se edita a mano):
    uv run --with openpyxl python -I tools/extract-venture.py "<ruta al .xlsx>"

El texto se transcribe tal cual está en el Excel (incluidas sus erratas); solo se normalizan espacios.
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

OUT = Path(__file__).resolve().parent.parent / "packages" / "core" / "content" / "venture.json"

# (id, nombre mostrado, nombre corto del radar); el orden es el de las 15 dimensiones del Excel.
DIMENSIONS = [
    ("modelo-de-negocio", "Modelo de negocio", "Modelo de negocio"),
    ("analisis-macroentorno", "Análisis del macroentorno", "Macroentorno"),
    ("lean-startup", "Lean Startup: idear, prototipar y validar ágilmente productos/servicios", "Lean Startup"),
    ("producto-servicio", "Producto / servicio", "Producto / servicio"),
    ("planeacion-estrategica-marketing", "Planeación estratégica del marketing", "Marketing estratégico"),
    ("modelo-financiero", "Modelo financiero", "Modelo financiero"),
    ("marca", "Marca", "Marca"),
    ("marketing-digital", "Marketing digital", "Marketing digital"),
    ("plan-comercial-ventas", "Plan estratégico comercial y ventas", "Comercial y ventas"),
    ("procesos", "Procesos", "Procesos"),
    ("logistica", "Logística de servicios y productos", "Logística"),
    ("gestion-humana", "Gestión humana", "Gestión humana"),
    ("legales-tributarios", "Aspectos legales y tributarios", "Legal y tributario"),
    ("planeacion-estrategica", "Planeación estratégica", "Planeación estratégica"),
    ("innovacion", "Innovación", "Innovación"),
]

# Definiciones de etapa: del párrafo introductorio de la hoja "DIMENSIONES Y PLAN DE ACCIÓN".
STAGES = [
    ("preincubacion", "Preincubación",
     "Cuando la dimensión es desconocida o parcialmente desconocida por el equipo emprendedor; con lo cual requiere aprender, documentar, validar e implementar dicha dimensión."),
    ("incubacion", "Incubación",
     "Cuando es conocida por el equipo emprendedor, sin embargo hace falta ponerla en marcha y documentarla claramente dentro del desarrollo empresarial del emprendimiento."),
    ("aceleracion", "Aceleración",
     "Cuando la dimensión es totalmente reconocida, documentada y aplicada por el emprendimiento; el paso a seguir requerido es escalar, mejorar y/o estandarizar para llevar el emprendimiento a un siguiente nivel."),
]


def clean(s):
    return re.sub(r"[ \t\xa0]+", " ", (s or "").replace("\r", "")).strip()


def one_line(s):
    return clean(re.sub(r"\s*\n\s*", " ", s or ""))


def paragraphs(s):
    """Párrafos separados por línea en blanco; los saltos simples dentro de un párrafo pasan a espacio."""
    return [one_line(p) for p in re.split(r"\n\s*\n", (s or "").replace("\r", "")) if one_line(p)]


def lines(s):
    return [clean(x) for x in (s or "").replace("\r", "").split("\n") if clean(x)]


def extract_questions(wb):
    ws = wb["PREGUNTAS EMPRENDIMIENTO"]
    dims = []
    for row in range(14, 200):
        a = ws.cell(row, 1).value
        if not a:
            continue
        text = str(a).replace("\xa0", " ")
        if text.strip().lower().startswith("promedio"):
            continue
        item = re.match(r"^\s*(\d+)\.(\d+)\.?\s+(.*)$", text, re.S)
        head = re.match(r"^\s*(\d+)\.\s*(\S.*)$", text, re.S)
        if item:
            d, n = int(item[1]), int(item[2])
            dims[-1]["items"].append({"id": f"{d}.{n}", "text": clean(item[3]).replace(" \n", "\n").replace("\n ", "\n").strip()})
        elif head and ws.cell(row, 2).value and "Desconocimiento" in str(ws.cell(row, 2).value):
            dims.append({"number": int(head[1]), "items": []})
    return ws, dims


def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws, dims = extract_questions(wb)
    assert len(dims) == len(DIMENSIONS) == 15, len(dims)

    scale = [clean(str(ws.cell(14, c).value).split("\n")[0]) for c in (2, 3, 4, 5)]

    plan = wb["DIMENSIONES Y PLAN DE ACCIÓN"]
    for i, ((did, name, short), dim) in enumerate(zip(DIMENSIONS, dims)):
        assert dim["number"] == i + 1
        row = 9 + i
        dim.update(
            id=did,
            name=name,
            shortName=short,
            description=paragraphs(plan.cell(row, 3).value),
            plan={
                "preincubacion": lines(plan.cell(row, 11).value),
                "incubacion": lines(plan.cell(row, 12).value),
                "aceleracion": lines(plan.cell(row, 13).value),
            },
        )
        # el orden de las claves queda legible en el JSON
    ordered = [
        {k: d[k] for k in ("number", "id", "name", "shortName", "description", "items", "plan")} for d in dims
    ]

    src = wb.worksheets[-1]
    data = {
        "intro": clean(ws["A9"].value),
        "scaleLabels": scale,
        "stages": [{"id": i, "name": n, "definition": d} for i, n, d in STAGES],
        "dimensions": ordered,
        "sources": {
            "authorship": clean(src["B9"].value),
            "version": clean(src["B11"].value),
            "references": [clean(src.cell(r, 2).value) for r in (13, 14, 15)],
        },
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("escrito", OUT)
    print("ítems por dimensión:", [len(d["items"]) for d in ordered], "total", sum(len(d["items"]) for d in ordered))


if __name__ == "__main__":
    main(sys.argv[1])
