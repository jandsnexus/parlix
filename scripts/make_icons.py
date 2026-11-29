"""
Erzeugt die App-Icons (Home-Bildschirm, PWA) aus der echten Parlix-Kugel.
Voraussetzung: `npm run dev` läuft auf Port 5173, Python-Pakete: playwright, pillow.
Aufruf: npm run icons
"""
import asyncio
import os
from io import BytesIO

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get('PARLIX_DEV', 'http://localhost:5173')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

# name, Zielgröße, Kugel-Radius (Anteil der Kantenlänge), Ringe
VARIANTS = [
    ('icon-512.png', 512, 0.3, True),
    ('icon-192.png', 192, 0.3, True),
    ('apple-touch-icon.png', 180, 0.3, True),
    ('icon-maskable-512.png', 512, 0.25, True),
    ('icon-64.png', 64, 0.36, False),
]


async def render(page, radius, rings):
    q = f'size=1024&radius={radius}&rings={1 if rings else 0}&t=3.4'
    for _ in range(3):
        try:
            await page.goto(f'{BASE}/scripts/icon.html?{q}')
            await page.wait_for_selector('body[data-ready]')
            await page.wait_for_timeout(400)
            el = await page.query_selector('#icon')
            break
        except Exception:
            # der Dev-Server lädt beim ersten Aufruf manchmal neu
            await page.wait_for_timeout(1000)
    return Image.open(BytesIO(await el.screenshot())).convert('RGB')


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        page = await browser.new_page(viewport={'width': 1024, 'height': 1024})
        cache = {}
        for name, size, radius, rings in VARIANTS:
            key = (radius, rings)
            if key not in cache:
                cache[key] = await render(page, radius, rings)
            img = cache[key].resize((size, size), Image.LANCZOS)
            img.save(os.path.join(OUT, name), optimize=True)
            print('✓', name)
        await browser.close()


asyncio.run(main())
