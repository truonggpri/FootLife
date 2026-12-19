"""Browser regression checks for the standalone Football Life game."""

import json
import os
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright


GAME = Path(__file__).resolve().parents[1] / "index.html"
URL = "http://footlife.test/"


class GameTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = sync_playwright().start()
        cls.addClassCleanup(cls.engine.stop)
        cls.browser = cls.engine.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH") or None
        )
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        context = self.browser.new_context(viewport={"width": 390, "height": 844})
        self.addCleanup(context.close)
        self.page = context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda exc: self.errors.append(str(exc)))
        # Give localStorage a stable origin without starting a server.
        self.page.route(URL, lambda route: route.fulfill(path=GAME, content_type="text/html"))
        self.page.goto(URL)
        self.js = self.page.evaluate
        self.assertIn("Football Life", self.page.title())

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_mobile_cup_and_reload(self):
        self.page.locator("#name").fill("Test Player")
        self.page.locator('button[onclick="europe()"]').click()
        self.page.locator(".division").first.click()
        self.page.locator(".picker button").nth(4).click()
        self.page.locator("dialog .cta").click()
        self.page.locator(".cups71").click()
        self.page.locator('button[onclick="cupSkip()"]').click()
        self.page.locator('button[onclick="cupSkip(true)"]').click()
        self.assertTrue(self.js("!!nextCup() && gameDay()"))
        self.page.locator('button[onclick="kick(false)"]').click()
        self.page.locator('button[onclick="touchBall(0)"]').click()
        state = self.js("[round(), L().live, g.wallet]")
        self.page.reload()
        self.assertEqual(state, self.js("[round(), L().live, g.wallet]"))
        self.js("""while (L().live.i < L().live.times.length) touchBall(0, true);
                   fixture()""")
        self.assertEqual(self.js("round()"), state[0])
        self.assertEqual(self.js("g.cups.log.length"), 1)

    def test_old_slot_without_cups(self):
        # Synthetic V0.7.0-shaped slot, mid-league match. No real save required.
        before = self.js("""() => {
            sign(1, 4); fast(11); rest(matchDay() - g.day);
            if (nextCup()) { kick(true); rest(matchDay() - g.day) }
            kick(false); touchBall(0);
            const old = JSON.parse(JSON.stringify(g));
            delete old.cups;
            delete old.media.cupFacts;
            localStorage.setItem('FL70-2', JSON.stringify(old));
            localStorage.setItem('FL70-current', '2');
            localStorage.removeItem('FL71-current');
            return [old.league, old.wallet, old.people, old.life, old.trophies];
        }""")
        self.page.reload()
        self.assertEqual(self.js("active"), 2)
        self.assertEqual(before, self.js("[L(), g.wallet, g.people, g.life, g.trophies]"))
        self.assertTrue(self.js("g.cups.legacy && g.cups.log.length === 0"))
        self.assertTrue(self.js("!!localStorage.getItem('FL70-2') && !!localStorage.getItem('FL71-2')"))

    def test_penalties_and_export_import(self):
        self.js("""() => {
            sign(9, 13); cupSkip(true); kick(false);
            // Force a draw after extra time, then use the actual shootout UI.
            const a = L().live;
            a.us = a.them = 1; a.i = a.times.length; a.extra = true;
            fixture();
        }""")
        duel = self.js("L().live.duel")
        self.assertIsNotNone(duel)
        self.page.reload()
        self.assertEqual(duel, self.js("L().live.duel"))
        self.js("fixture()")
        self.page.locator('button[onclick="takeCupPenalty(0)"]').click()
        self.assertTrue(self.js("!L().live && g.cups.log.length === 1"))
        self.assertIn("Luân lưu", self.js("matchFacts().line"))
        self.js("slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path = download.value.path()
        exported = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(exported["game"], "Football Life")
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click()
        self.page.reload()
        self.assertEqual(self.js("active"), 1)
        self.assertEqual(self.js("g.cups"), exported["data"]["cups"])

    def test_leagues_cups_and_next_season(self):
        for country in range(1, 10):
            with self.subTest(country=country):
                report = self.js("""country => {
                    create(); $('pos').selectedIndex = country % 4; sign(country, 0);
                    const euro = g.cups.all[0];
                    const schedule = euro.rounds.flat();
                    const drawOK = euro.ids.every(id => {
                        const games = schedule.filter(m => cupHas(m, id));
                        return games.length === 8 &&
                            games.filter(m => m.a === id).length === 4 &&
                            new Set(games.map(m => cupOther(m, id))).size === 8 &&
                            games.every(m => cupCountry(m.a) !== cupCountry(m.b));
                    });
                    fast(total());
                    validateCups(g);
                    const eligible = compIds.flatMap(c => leagueRows(seasonData(c))
                        .slice(0, quotas[c]).map(row => c*100 + row.id));
                    const all = g.cups.all;
                    const games = all.flatMap(d => d.rounds.flat());
                    const checks = {
                        drawOK,
                        participants: new Set(euro.ids).size === 36,
                        standings: euroTable().every(t => t.w+t.d+t.l === 8),
                        league: finished() && findPlayer(0).apps === total(),
                        winners: all.every(d => d.ids.includes(d.champ)),
                        matchCounts: all.every((d,c) => d.rounds.flat().length ===
                            (c ? teams[c].length - 1 : 189)),
                        scores: games.every(m => Number.isFinite(m.x+m.y)),
                        appearances: games.filter(m => cupHas(m)).length === g.cups.log.length,
                        trophies: g.trophies === g.cups.log.filter(x => x.title).length +
                            Number(rank() === 1)
                    };
                    market(); nextYear(0);
                    checks.qualification = JSON.stringify(g.cups.all[0].ids) === JSON.stringify(eligible);
                    checks.archive = W().past.at(-1).cups.every(Boolean);
                    return checks;
                }""", country)
                self.assertEqual([key for key, ok in report.items() if not ok], [])


if __name__ == "__main__":
    unittest.main()
