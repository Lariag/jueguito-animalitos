"""
test_game.py — Abre el juego con Playwright/Firefox, inicia un nivel procedural,
espera unos segundos y recoge todos los errores/warnings de consola.

Uso: python test_game.py
"""

import asyncio
import threading
import http.server
import time
import sys
from pathlib import Path

# ── Servidor HTTP local ───────────────────────────────────────────────────────

GAME_DIR = Path(__file__).parent
PORT = 8765

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args): pass  # silenciar logs

def start_server():
    handler = lambda *a, **kw: QuietHandler(*a, directory=str(GAME_DIR), **kw)
    server = http.server.HTTPServer(("127.0.0.1", PORT), handler)
    server.daemon_threads = True
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server

# ── Test principal ─────────────────────────────────────────────────────────────

async def run_test():
    from playwright.async_api import async_playwright

    server = start_server()
    base_url = f"http://127.0.0.1:{PORT}/index.html"
    errors = []
    warnings = []
    all_logs = []

    print(f"\n{'='*60}")
    print(f"Servidor iniciado en {base_url}")
    print(f"{'='*60}\n")

    async with async_playwright() as p:
        browser = await p.firefox.launch(headless=False)
        page = await browser.new_page()

        # Capturar todos los mensajes de consola
        def on_console(msg):
            text = f"[{msg.type.upper()}] {msg.text}"
            all_logs.append(text)
            if msg.type in ("error", "warning", "warn"):
                target = errors if msg.type == "error" else warnings
                target.append(text)
                print(f"  {'🔴' if msg.type == 'error' else '🟡'} {text}")

        # Capturar errores de página (excepciones no capturadas)
        def on_pageerror(exc):
            text = f"[PAGEERROR] {exc}"
            errors.append(text)
            all_logs.append(text)
            print(f"  🔴 {text}")

        page.on("console", on_console)
        page.on("pageerror", on_pageerror)

        # ── Fase 1: Cargar la página ─────────────────────────────────────────
        print("1) Cargando index.html…")
        await page.goto(base_url, wait_until="load")
        await asyncio.sleep(3)  # esperar Boot + Preload + Menu

        # ── Fase 2: Arrancar GameScene directamente vía JS ──────────────────
        print("2) Arrancando GameScene via JS injection…")
        started = await page.evaluate("""
            () => {
                if (!window.game || !window.LEVELS) return 'no_game';
                try {
                    window.game.scene.start('GameScene', { level: window.LEVELS[0] });
                    return 'ok';
                } catch(e) {
                    return 'error: ' + e.message;
                }
            }
        """)
        print(f"   Resultado: {started}")

        # ── Fase 3: Esperar activamente hasta que terrainLayer esté listo ────
        print("3) Esperando que GameScene esté lista (poll cada 500ms, máx 10s)…")
        gs_ready = False
        for _ in range(20):
            await asyncio.sleep(0.5)
            gs_ready = await page.evaluate("""
                () => {
                    const g = window.game;
                    if (!g) return false;
                    const gs = g.scene.getScene('GameScene');
                    return !!(gs && gs.terrainLayer && gs._ready);
                }
            """)
            if gs_ready:
                print(f"   GameScene lista")
                break
        if not gs_ready:
            print("   GameScene no estuvo lista en 10s")

        # ── Fase 5: Buscar tile válido para colocar trampoline ───────────────
        print("4) Buscando posición válida para colocar objeto…")
        valid_pos = await page.evaluate("""
            () => {
                const g = window.game;
                if (!g) return null;
                const gs = g.scene.getScene('GameScene');
                if (!gs || !gs.terrainLayer) return null;
                const layer   = gs.terrainLayer;
                const maxTY   = Math.floor((720 - 72) / 16) - 1;
                for (let ty = 5; ty < maxTY; ty++) {
                    for (let tx = 5; tx < 75; tx++) {
                        const here  = layer.getTileAt(tx, ty);
                        const below = layer.getTileAt(tx, ty + 1);
                        if ((!here || here.index === -1) && below && below.index !== -1) {
                            return { tileX: tx, tileY: ty,
                                     gameX: tx * 16 + 8, gameY: ty * 16 + 8 };
                        }
                    }
                }
                return null;
            }
        """)

        if valid_pos:
            print(f"   Tile válido: ({valid_pos['tileX']}, {valid_pos['tileY']}) → game ({valid_pos['gameX']}, {valid_pos['gameY']})")

            # Seleccionar objeto via JS (evita problemas de focus)
            print("5) Seleccionando camaElastica via JS…")
            sel_result = await page.evaluate("""
                () => {
                    const gs = window.game.scene.getScene('GameScene');
                    if (!gs) return 'no GameScene';
                    // Asegurar que hay inventario
                    gs._inventory.camaElastica = Math.max(gs._inventory.camaElastica, 1);
                    gs.selectObject('camaElastica');
                    return gs._selectedObject || 'null';
                }
            """)
            print(f"   _selectedObject = {sel_result}")
            await asyncio.sleep(0.3)

            # Mover el ratón a la posición en coordenadas DOM y clicar
            canvas = page.locator("canvas")
            box = await canvas.bounding_box()
            if box:
                scale_x = box["width"]  / 1280
                scale_y = box["height"] / 720
                dom_x = box["x"] + valid_pos["gameX"] * scale_x
                dom_y = box["y"] + valid_pos["gameY"] * scale_y
                print(f"6) Moviendo a DOM ({dom_x:.0f}, {dom_y:.0f}) y haciendo clic…")
                await page.mouse.move(dom_x, dom_y)
                await asyncio.sleep(0.3)
                await page.mouse.click(dom_x, dom_y)
                await asyncio.sleep(0.5)

                # Verificar que el objeto fue colocado
                placed = await page.evaluate("""
                    () => {
                        const gs = window.game.scene.getScene('GameScene');
                        if (!gs) return -1;
                        return gs.placeableObjects ? gs.placeableObjects.getLength() : -2;
                    }
                """)
                print(f"7) Objetos en placeableObjects: {placed}")
        else:
            print("   No se encontró tile válido")

        # ── Esperar y observar errores ────────────────────────────────────────
        print("8) Esperando 5 segundos para observar errores…")
        await asyncio.sleep(5)

        await browser.close()
    server.shutdown()

    # ── Resumen ───────────────────────────────────────────────────────────────
    print(f"\n{'='*60}")
    print("RESUMEN")
    print(f"{'='*60}")
    print(f"Total mensajes consola:  {len(all_logs)}")
    print(f"Errores:                 {len(errors)}")
    print(f"Advertencias:            {len(warnings)}")

    if errors:
        print("\n── ERRORES ─────────────────────────────────────────────────")
        for e in errors:
            print(f"  {e}")

    if warnings:
        print("\n── ADVERTENCIAS ────────────────────────────────────────────")
        for w in warnings:
            print(f"  {w}")

    if not errors and not warnings:
        print("\n✅ Sin errores ni advertencias detectados.")

    print(f"\n── LOG COMPLETO ────────────────────────────────────────────")
    for line in all_logs:
        print(f"  {line}")

    return errors

if __name__ == "__main__":
    # Redirigir stdout/stderr a un archivo UTF-8 además de la consola
    import io
    log_path = Path(__file__).parent / "test_result.txt"
    log_file = open(log_path, "w", encoding="utf-8")

    class Tee:
        def __init__(self, *streams): self.streams = streams
        def write(self, data):
            for s in self.streams: s.write(data)
        def flush(self):
            for s in self.streams: s.flush()

    sys.stdout = Tee(sys.__stdout__, log_file)
    sys.stderr = Tee(sys.__stderr__, log_file)

    try:
        errs = asyncio.run(run_test())
    finally:
        log_file.flush()
        log_file.close()
        sys.stdout = sys.__stdout__
        sys.stderr = sys.__stderr__
        print(f"\nLog guardado en: {log_path}")
    sys.exit(1 if errs else 0)
