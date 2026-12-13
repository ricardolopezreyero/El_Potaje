# RLR · El Potaje — Ricardo López Reyero
# Lleva docs/menu/escenarios.json (auditoría de Astra) a la pestaña «Menú simple» de publico/index.html.
# Uso: python3 -I herramientas/menu_datos.py
import json, pathlib, re
raiz = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((raiz / "docs/menu/escenarios.json").read_text(encoding="utf-8"))
g = d["supuestos_globales"]
esc = []
for e in d["escenarios"]:
    esc.append({k: e[k] for k in ("id", "nombre", "resumen", "sku_cliente", "sku_cedis", "segundos_ventanilla",
        "autos_hora", "personal", "merma_pct", "ordenes_dia", "ticket_promedio", "venta_mes", "utilidad_mes",
        "margen_pct", "punto_equilibrio_ordenes_dia", "meses_con_rampa", "fijos_mes", "riesgos", "condicion")}
        | {"contribucion": round(e["contribucion_por_orden"], 4), "componentes": e.get("componentes_cedis", [])})
datos = {
    "dias": g["dias_al_mes"], "inversion": g["inversion"], "recomendado": d["recomendado"],
    "escenarios": esc, "menu": d["menu_recomendado"], "empaques": d["empaques"], "flujo": d["flujo"],
    "edificio": d["cambios_al_edificio"], "nocuadran": d["numeros_que_no_cuadran"],
    "sensibilidad": [{"caso": s["caso"], "utilidad": s["utilidad_mes"]} for s in d["sensibilidad_casa"]],
}
js = "const MS=" + json.dumps(datos, ensure_ascii=False, separators=(",", ":")) + ";"
p = raiz / "publico/index.html"
h = p.read_text(encoding="utf-8")
nuevo, n = re.subn(r"/\*MENU_DATOS\*/.*?/\*FIN_MENU_DATOS\*/", lambda m: "/*MENU_DATOS*/" + js + "/*FIN_MENU_DATOS*/", h, flags=re.S)
assert n == 1, "No encontré las marcas MENU_DATOS en index.html"
p.write_text(nuevo, encoding="utf-8")
print("Datos del menú:", len(js), "caracteres")
