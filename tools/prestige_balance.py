"""Chạy 10 mùa với cùng hạt giống và ở lại CLB hiện tại."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        root = Path(__file__).resolve().parents[1]
        url = "http://footlife.test/"
        page.route(url + "**", lambda route: route.fulfill(path=root / (route.request.url[len(url):] or "index.html")))
        page.goto(url)
        page.evaluate("""() => {
            Math.random = seeded(196)
            create(); $('name').value = 'Balance'; sign(1, 5)
        }""")
        for season in range(1, 11):
            result = page.evaluate("""() => {
                fast(total())
                const ids = prestige196.order(), funds = ids.map(fundsFor)
                prestige196.validate(g)
                if (W().prestige196.y !== yearNo() || !funds.every(n => Number.isFinite(n) && n > 0))
                    throw Error('Điểm hoặc ngân sách không hợp lệ')
                return [Math.min(...funds), Math.max(...funds),
                        ids.slice(0,10).map(id => cupName(id) + ' ' + prestige196.score(id)).join(' • ')]
            }""")
            low, high, top = result
            print(f"Mùa {season} | £{low:,} – £{high:,} | {top}", flush=True)
            if season < 10:
                page.evaluate("""() => {
                    const i = getOffers().findIndex(d => d.kind === 'Gia hạn' || d.kind === 'Ở lại')
                    if (i < 0) throw Error('Thiếu hợp đồng')
                    nextYear(i)
                }""")
        browser.close()


if __name__ == "__main__":
    main()
