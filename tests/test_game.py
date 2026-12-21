"""Browser regression checks for the standalone Football Life game."""

import json
import re
import math
import mimetypes
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
# FOOTLIFE_HTML chạy cả bộ kiểm thử trên một tệp khác, ví dụ dist/footlife.html sau khi build.
GAME = Path(os.environ.get("FOOTLIFE_HTML") or ROOT / "index.html").resolve()
URL = "http://footlife.test/"
TYPES = {".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html"}


def serve(route):
    """Phục vụ thư mục repo dưới một origin ổn định để localStorage không đổi giữa các lần tải."""
    path = route.request.url.split("?", 1)[0][len(URL):]
    target = GAME if path in ("", "index.html") else (ROOT / path).resolve()
    if not target.is_file() or ROOT not in target.parents and target != GAME:
        return route.fulfill(status=404, body="not found")
    kind = TYPES.get(target.suffix) or mimetypes.guess_type(target.name)[0] or "application/octet-stream"
    route.fulfill(path=target, content_type=kind)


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
        self.page.on("response", lambda r: r.status >= 400 and self.errors.append(f"{r.status} {r.url}"))
        # Give localStorage a stable origin without starting a server.
        self.page.route(URL + "**", serve)
        self.page.goto(URL)
        self.js = self.page.evaluate
        self.assertIn("Football Life", self.page.title())

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def fixed_chances(self):
        # Các bài cũ dựa vào lịch 6 pha (dự bị 3 pha) trước V0.16.2.
        script = "window.addEventListener('load',()=>{matchEngine.chanceTimes=s=>matchEngine.schedule(s)})"
        self.page.add_init_script(script)
        self.js("matchEngine.chanceTimes=s=>matchEngine.schedule(s)")

    def no_incidents(self):
        # These fixtures require the player on the pitch at a specific round.
        script = "window.addEventListener('load',()=>{medicalRoll=()=>false})"
        self.page.add_init_script(script)
        self.js("medicalRoll=()=>false")

    def test_mobile_cup_and_reload(self):
        self.no_incidents()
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
        # V0.9.1: dự bị thì pha đầu ở hiệp hai, trận dừng ở giờ nghỉ trước.
        if self.js("matchEngine.talkDue(L().live)"):
            self.page.locator('button[onclick="matchEngine.speak(0)"]').click()
            self.page.get_by_text("Vào hiệp hai →").click()
        self.page.locator('button[onclick="touchBall(0)"]').click()
        state = self.js("[round(), L().live, g.wallet]")
        self.page.reload()
        self.assertEqual(state, self.js("[round(), L().live, g.wallet]"))
        self.js("""while (L().live.i < L().live.times.length) touchBall(0, true);
                   fixture()""")
        # The first fixture can be a domestic knockout still level after extra time.
        if self.js("!!L().live?.duel"):
            self.page.locator('button[onclick="takeCupPenalty(0)"]').click()
        self.assertIsNone(self.js("L().live"))
        self.assertEqual(self.js("round()"), state[0])
        self.assertEqual(self.js("g.cups.log.length"), 1)

    def test_old_slot_without_cups(self):
        self.no_incidents()
        # Synthetic V0.7.0-shaped slot, mid-league match. No real save required.
        before = self.js("""() => {
            sign(1, 4); fast(11); rest(matchDay() - g.day);
            if (nextCup()) { kick(true); rest(matchDay() - g.day) }
            kick(false); touchBall(0);
            const old = JSON.parse(JSON.stringify(g)); delete old.medical;
            delete old.world.transfers; delete old.nt; delete old.cups;
            delete old.media.cupFacts;
            localStorage.setItem('FL70-2', JSON.stringify(old));
            localStorage.setItem('FL70-current', '2');
            localStorage.removeItem('FL210-current');
            return [old.league, old.wallet, old.people, old.life, old.trophies];
        }""")
        self.page.reload()
        self.assertEqual(self.js("active"), 2)
        self.assertEqual(before, self.js("[L(), g.wallet, g.people, g.life, g.trophies]"))
        self.assertTrue(self.js("g.cups.legacy && g.cups.log.length === 0"))
        self.assertTrue(self.js("!!localStorage.getItem('FL70-2') && !!localStorage.getItem('FL210-2')"))

    def test_penalties_and_export_import(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("""() => {
            sign(9, 13); cupSkip(true); kick(false);
            // Force a draw after extra time, then use the actual shootout UI.
            const a = L().live;
            a.us = a.them = 0;
            matchEngine.goal(a,0); matchEngine.goal(a,1); a.track.minute=90
            a.i = a.times.length; a.extra = true;
            fixture();
        }""")
        totals = self.js("L().live.track.teams")
        duel = self.js("L().live.duel")
        self.assertIsNotNone(duel)
        self.page.reload()
        self.assertEqual(duel, self.js("L().live.duel"))
        self.js("fixture()")
        self.page.locator('button[onclick="takeCupPenalty(0)"]').click()
        self.assertTrue(self.js("!L().live && g.cups.log.length === 1"))
        self.assertIn("Luân lưu", self.js("matchFacts().line"))
        self.assertEqual(self.js("g.reports78[0].teams"),totals)
        self.assertEqual(self.js("g.reports78[0].score"),[1,1])
        self.assertEqual(self.js("g.reports78[0].pk.length"),2)
        self.js("slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path = download.value.path()
        exported = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(exported["game"], "Football Life")
        self.assertEqual(exported["version"], 210)
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click()
        self.page.reload()
        self.assertEqual(self.js("active"), 1)
        self.assertEqual(self.js("g.cups"), exported["data"]["cups"])

    def test_vietnam_callup_reload_and_club_calendar(self):
        self.no_incidents()
        before = self.js("""() => {
            sign(9, 13); fast(4);
            L().rounds.forEach(m => m.rating = 10);
            g.cups.log.forEach(m => m.rating = 10);
            fast(1);
            if (nextCup()) { rest(matchDay()-g.day); kick(true) }
            pop.close()
            return [round(), table(), g.wallet, leagueDay(), g.cups.log.length]
        }""")
        self.assertTrue(self.js("!!nextNT()"))
        self.page.locator('.pg7 button[onclick="ntHub()"]').click()
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        self.page.locator('dialog button[onclick="advance(true)"]').click()
        self.page.locator('dialog button[onclick^="rest("]').click()
        self.js("fixture(); kick(false); touchBall(0)")
        self.page.reload()
        self.assertEqual(self.js("L().live.i"), 1)
        self.js("""while (L().live.i < L().live.times.length) touchBall(0,true);
                   fixture(); render(); render()""")
        self.page.reload()
        self.assertEqual(self.js("""[round(), table(), g.wallet-ntSeason().games[0].paid,
                                    matchDay(), g.cups.log.length]"""), before)
        self.assertEqual(self.js("ntSeason().games.filter(m=>m.rating!=null).length"), 1)
        self.assertIn("Việt Nam", self.js("matchFacts().line"))
        self.js("cupCalendar()")
        self.assertIn("Thái Lan", self.page.locator("dialog").text_content())

    def test_missed_call_and_old_slot(self):
        self.no_incidents()
        self.js("""() => {
            sign(1,4); fast(4)
            const old = JSON.parse(JSON.stringify(g))
            delete old.world.transfers; delete old.nt
            localStorage.setItem('FL71-3',JSON.stringify(old))
            localStorage.setItem('FL71-current','3')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertEqual(self.js("[active,round(),ntSeason().games.length]"), [3,4,0])
        self.js("""L().rounds.forEach(m=>m.rating=4);
                   g.cups.log.forEach(m=>m.rating=4); fast(2); validateNT(g)""")
        self.assertTrue(self.js("""round()===6 && !ntSeason().games[0].called &&
                       ntSeason().games[0].rating==null && ntSeason().games[0].x!=null"""))

    def test_international_json_roundtrip_and_invalid_opponent(self):
        self.js("sign(9,0); fast(6); slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path = download.value.path()
        data = json.loads(path.read_text(encoding="utf-8"))
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click()
        self.page.reload()
        self.assertEqual(self.js("g.nt"), data["data"]["nt"])
        data["data"]["nt"]["seasons"][0]["games"][0]["b"] = 1000
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "invalid.json", "mimeType": "application/json",
            "buffer": json.dumps(data).encode()
        })
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
        self.assertEqual(self.js("[active,ntSeason().games[0].b]"), [1,1])

    def test_world_cup_playoff_and_season_transition(self):
        self.no_incidents()
        # Force qualification and match scores while using the normal schedule and UI.
        self.js("""() => {
            $('pos').selectedIndex=3; sign(9,0); fast(total()-1)
            ntSeason().games.forEach(m=>{m.x=2;m.y=0})
            L().rounds.forEach(m=>m.rating=10)
            g.cups.log.forEach(m=>m.rating=10)
            while(nextCup()){rest(matchDay()-g.day);kick(true)}
            rest(matchDay()-g.day); kick(true)
            nextYear(0)
            validateNT(g)
        }""")
        self.assertTrue(self.js("leagueDone() && !finished() && !g.honours && nextNT().stage===3"))
        self.js("""rest(matchDay()-g.day); kick(false);
                   L().live.track.minute=90; Object.assign(L().live,{i:L().live.times.length,extra:true,us:1,them:1});
                   fixture()""")
        duel = self.js("L().live.duel")
        self.page.reload()
        self.assertEqual(self.js("L().live.duel"), duel)
        self.js("""fixture(); cupShoot=()=>[5,4]""")
        self.page.locator('button[onclick="takeCupPenalty(0)"]').click()
        self.assertEqual(self.js("nextNT().stage"), 4)
        self.assertFalse(self.js("!!g.honours"))
        trophies = self.js("g.trophies")
        self.js("""for(let i=0;i<2;i++){
            rest(matchDay()-g.day); kick(false)
            L().live.track.minute=90; Object.assign(L().live,{i:L().live.times.length,us:2,them:0})
            fixture()
        } validateNT(g)""")
        self.page.reload()
        self.assertEqual(self.js("[finished(),ntSeason().champ,g.trophies]"), [True,0,trophies+1])
        self.assertEqual(self.js("g.honours.length"),1)
        self.js("market(); nextYear(0); validateNT(g)")
        self.assertEqual(self.js("[g.nt.seasons[0].champ,ntSeason().world,round()]"), [0,False,0])

    def test_global_market_follow_budget_and_academy(self):
        self.js("sign(1,4); worldHome()")
        self.page.locator('dialog button[onclick="marketHub()"]').click()
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        report = self.js("""() => {
            const early = universe.forecast
            fast(total()); marketHub()
            const forecast = universe.forecast
            const [id,other,from,to] = forecast.find(m=>cupCountry(m[2])!==cupCountry(m[3]))
            const {name,pos,age} = findPlayer(id)
            const projected = planTransfers(1)
            const [old,youth] = projected.retired[0]
            const promoted = projected.rosters[slotClub(youth)].find(p=>p.id===youth)
            W().favs.push(id,old)
            const contacts = new Map(mates().map(p=>[p.playerId,p.id]))
            market(); nextYear(0)
            validateTransfers(g)
            const w=transferData().windows[0],player=findPlayer(id),replacement=findPlayer(other)
            const players=compIds.flatMap(c=>seasonData(c).players).filter(p=>p.id)
            const rookie=findPlayer(youth)
            return {
                refreshed: early !== forecast && JSON.stringify(forecast)===JSON.stringify(projected.moves),
                forecast: JSON.stringify(forecast)===JSON.stringify(w.moves),
                // V0.20.4: đối chiếu từng dòng tiền thay cho bảo toàn tổng ngân sách cũ.
                budget: allClubs.every(t=>projected.funds[t]>=0 &&
                    JSON.stringify(finance204.state().h[t].at(-1))===JSON.stringify([1,(projected.cash[t]||[0,0])[1],(projected.cash[t]||[0,0])[0]])),
                // V0.20.7: phần trả ngay cộng phần trả góp bằng tổng phí.
                balanced: Object.values(projected.cash).reduce((a,c)=>a+c[0],0)===Object.values(projected.cash).reduce((a,c)=>a+c[1],0) &&
                    Object.values(projected.cash).reduce((a,c)=>a+c[1],0)+projected.later.reduce((a,l)=>a+l[2]+l[3],0)===projected.moves.reduce((a,m)=>a+m[4],0),
                moved: player.name===name && player.age===age+1 && player.pos===pos &&
                    player.c*100+player.t===to && replacement.c*100+replacement.t===from,
                unique: players.length===3936 && new Set(players.map(p=>p.id)).size===3936,
                shape: players.every(p=>shapeFor(p.t)[p.k]===p.pos),
                retired: !findPlayer(old)&&!W().favs.includes(old),
                youth: rookie.age===16 && rookie.name===promoted.name &&
                    identity(youth,2).o>rookie.o && rookie.o<=rookie.pot,
                contacts: mates().length===24 && mates().every(p=>
                    p.playerId===playerInfo(pro(),L().team,p.slot).id &&
                    (!contacts.has(p.playerId)||contacts.get(p.playerId)===p.id))
            }
        }""")
        self.assertEqual([k for k,v in report.items() if not v], [])
        before = self.js("[transferData(),findPlayer(W().favs[0])]")
        self.page.reload()
        self.assertEqual(before,self.js("[transferData(),findPlayer(W().favs[0])]"))
        self.js("dossier(W().favs[0])")
        self.assertIn("Lịch sử chuyển nhượng", self.page.locator("dialog").text_content())
        self.assertTrue(self.js("""[0,1,2,3].every(i=>{
            marketHub(i);return pop.scrollWidth<=pop.clientWidth
        })"""))

    def test_request_and_negotiate(self):
        self.js("sign(9,0);market()")
        self.page.locator('dialog button[onclick="transferRequest()"]').click()
        self.page.locator('dialog button[onclick="transferRequest(2)"]').click()
        self.page.reload()
        self.assertEqual(self.js("L().request"),2)
        info = self.js("""() => {
            transferRequest(3); fast(total()); market()
            const i=L().offers.findIndex(d=>d.requested), d=L().offers[i]
            const years=d.years
            const original=Math.random
            try {
                Math.random=()=>0
                const wage=L().offers[1].wage
                negotiate(1,0)
                if(L().offers[1].wage!==Math.round(wage*1.15))throw Error('wage')
                negotiate(i,2); negotiate(i,2)
            } finally {Math.random=original}
            return [i,years+1,d.id,d.fee]
        }""")
        self.page.reload()
        self.js("market()")
        self.page.locator(f'dialog button[onclick="discuss({info[0]})"]').click()
        self.page.locator(f'dialog button[onclick="decide({info[0]})"]').click()
        self.assertEqual(self.js("[pro(),g.deal.years,L().team,L().request]"),
                         [2,info[1],info[2],None])
        self.assertEqual(self.js("transferData().windows[0].moves[0]"),
                         [0,None,900,200+info[2],info[3],"transfer"])
        self.js("validateTransfers(g)")

    def test_v72_migration_and_transfer_file(self):
        before = self.js("""() => {
            sign(2,3); fast(5); W().favs=[20300]
            const old=JSON.parse(JSON.stringify(g));delete old.medical
            delete old.world.transfers
            old.people.all.forEach(p=>delete p.playerId)
            localStorage.setItem('FL72-4',JSON.stringify(old))
            localStorage.setItem('FL72-current','4')
            localStorage.removeItem('FL210-current')
            return [L(),g.wallet,findPlayer(20300)]
        }""")
        self.page.reload()
        self.assertEqual(self.js("active"),4)
        self.assertEqual(self.js("[L(),g.wallet,findPlayer(W().favs[0])]"),before)
        self.js("fast(total());market();nextYear(0);slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path=download.value.path()
        raw=json.loads(path.read_text(encoding="utf-8"))
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.page.reload()
        data=raw["data"]["world"]["transfers"]
        self.assertEqual(self.js("transferData()"),data)
        data["slots"]["10000"]=data["slots"].get("10001",10001)
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name":"bad-roster.json","mimeType":"application/json",
            "buffer":json.dumps(raw).encode()
        })
        self.page.get_by_text("Không thể nhập",exact=True).wait_for(timeout=3000)
        self.assertTrue(self.js("active===1 && !!findPlayer(0)"))

    def test_loan_return_and_free_transfer(self):
        kinds = self.js("""() => {
            sign(9,0); fast(total()); market()
            nextYear(L().offers.findIndex(d=>d.parent))
            transferRequest(1)
            if(!g.deal.parent||L().request)throw Error('loan')
            fast(total());market();nextYear(0)
            if(cupId()!==900||g.deal.parent)throw Error('return')
            fast(total());market();nextYear(1)
            validateTransfers(g)
            return transferData().windows.map(w=>w.moves[0].slice(4))
        }""")
        self.assertEqual(kinds,[[0,"loan"],[0,"return"],[0,"free"]])

    def test_academy_to_professional_windows(self):
        self.js("""$('age').selectedIndex=2; $('f').requestSubmit();
                   g.day=7; g.stage=3; g.goals=2; join(); fast(total());
                   market(); nextYear(0); validateTransfers(g)""")
        self.assertEqual(self.js("[g.age,yearNo(),transferData().windows.length]"), [18,4,4])
        self.page.reload()
        self.assertEqual(self.js("transferData().windows.map(w=>w.year)"), [1,2,3,4])
        self.assertTrue(self.js("""mates().length===24 && transferData().windows.every(w=>
            w.moves.length>0 && w.retired.length>0)"""))

    def test_live_awards_and_migration_from_v73(self):
        self.js("""() => {
            sign(1,4); fast(12)
            const old=JSON.parse(JSON.stringify(g));delete old.medical
            delete old.honours
            localStorage.setItem('FL73-2',JSON.stringify(old))
            localStorage.setItem('FL73-current','2')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertEqual(self.js("[active,round(),!!g.honours]"),[2,12,False])
        before=self.js("JSON.stringify(g)")
        self.js("worldHome()")
        self.page.locator('dialog button[onclick="awardsHub()"]').click()
        self.assertIn("DẪN ĐẦU TẠM THỜI",self.page.locator("dialog").inner_text())
        self.assertTrue(self.js("""[0,1,2].every(i=>{
            awardsHub(i);return pop.scrollWidth<=pop.clientWidth
        })"""))
        self.assertEqual(before,self.js("JSON.stringify(g)"))
        self.js("fast(total());validateHonours(g)")
        self.assertEqual(self.js("g.honours.length"),1)
        self.assertTrue(self.js("""() => {
            const s=g.honours[0],me=findPlayer(0)
            return s.me.leagueGoals===me.goals && s.me.shoe===2*me.goals &&
                s.me.apps===L().rounds.filter(r=>!r.missed).length+g.cups.log.length &&
                s.me.goals===matches71().reduce((n,m)=>n+m.hits,0) &&
                s.ball.every(p=>p.leagueApps>=p.played/2) &&
                s.boot.every(p=>p.shoe===p.leagueGoals*bootWeights[cupCountry(p.team)])
        }"""))

    def test_double_award_history_and_import(self):
        self.no_incidents()
        # Force dominant match performances, then use normal scoring and settlement.
        self.js("""() => {
            sign(1,0)
            const original=matchEngine.quick
            try {
                matchEngine.quick=a=>{
                    a.track.minute=90
                    for(let n=0;n<3;n++)matchEngine.goal(a,0)
                    Object.assign(a,{hits:3,grade:10,i:a.times.length})
                }
                fast(total())
            } finally {matchEngine.quick=original}
            validateHonours(g)
        }""")
        self.assertEqual(self.js("[winCount74('ball'),winCount74('boot')]"),[1,1])
        self.assertEqual(self.js("g.trophies"),self.js("g.cups.log.filter(m=>m.title).length+2"))
        state=self.js("[g.honours,M().fans,M().news.length,R().book.length,g.trophies]")
        self.js("render();summary();render();awardsHub(2)")
        self.page.reload()
        self.assertEqual(state,self.js("[g.honours,M().fans,M().news.length,R().book.length,g.trophies]"))
        self.js("market(); nextYear(2); fast(4); awardsHub(0,0)")
        self.assertEqual(self.js("g.honours"),state[0])
        self.assertNotEqual(self.js("cupId()"),100)
        self.assertIn(self.js("teams[1][0]"),self.page.locator("dialog .gold74").inner_text())
        self.js("slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path=download.value.path()
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.page.reload()
        self.assertEqual(self.js("g.honours"),state[0])
        data=json.loads(path.read_text(encoding="utf-8"))
        data["data"]["honours"][0]["boot"][0]["shoe"]+=1
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name":"bad-award.json","mimeType":"application/json",
            "buffer":json.dumps(data).encode()
        })
        self.page.get_by_text("Không thể nhập",exact=True).wait_for(timeout=3000)
        self.assertEqual(self.js("g.honours"),state[0])

    def test_award_ties_roles_and_retirement(self):
        self.assertTrue(self.js("""() => {
            const rows=Array.from({length:8},(_,id)=>({
                id,pos:id%4,leagueApps:20,played:38,apps:20,points:140,
                goals:0,assists:0,clean:0,leagueGoals:0,leagueAssists:0,shoe:0,bonus:0
            }))
            rows[0].leagueGoals=rows[0].goals=10;rows[0].shoe=20
            rows[4].leagueGoals=rows[4].goals=20;rows[4].shoe=20;rows[4].leagueAssists=1
            rows[7].clean=18;rows[7].points=180
            rows[2].points=190;rows[2].leagueApps=18
            const s=rankHonours(rows)
            return s.ball[0].id===7 && !rows[2].ballRank && s.boot[0].id===4 &&
                rows[7].rolePoints===25 && rows[1].rolePoints===rows[5].rolePoints
        }"""))
        self.js("""$('pos').selectedIndex=3;sign(9,0);g.age=39;fast(total());
                   validateHonours(g);retire();validateHonours(g)""")
        self.page.reload()
        self.page.locator('#panel button[onclick="awardsHub(2)"]').click()
        self.assertIn("ĐÃ GIẢI NGHỆ",self.page.locator("dialog").inner_text())
        self.assertEqual(self.js("[g.honours.length,g.honours[0].me.goals,winCount74('boot')]"),[1,0,0])
        self.assertEqual(self.js("g.honours[0].me.clean"),
                         self.js("findPlayer(0).clean + cupStats(9).players.find(p=>!p.id).clean"))

    def test_clinic_rehab_and_save_migration(self):
        self.js("""() => {
            sign(1,4)
            const old=JSON.parse(JSON.stringify(g))
            delete old.medical
            localStorage.setItem('FL74-2',JSON.stringify(old))
            localStorage.setItem('FL74-current','2')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertEqual(self.js("[active,medical().missed.length]"),[2,0])
        self.js("""g.wallet=500000
                   const rolls75=[true,false,true]
                   medicalRoll=()=>rolls75.shift()
                   trainingMenu()""")
        self.assertEqual(self.js("medical().injuries.length"),0)
        self.page.locator('dialog button[onclick="act(0)"]').click()
        self.assertEqual(self.js("[injury().type,injury().until-g.day]"),[1,18])
        self.page.locator('button[onclick="launch(11)"]').click()
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.page.locator('button[onclick="recover75(1)"]').click()
        self.page.locator('button[onclick="recover75(0)"]').click()
        self.js("recover75(1); recover75(0); focusDrill(0,0); act(1)")
        self.assertTrue(self.js("""g.wallet===500000-doctorFee()&&injury().rehab===1&&
            injury().until-g.day===12&&!g.done.includes(1)&&!g.done.includes(7)"""))
        state=self.js("[medical(),g.wallet,g.e]")
        self.page.reload()
        self.assertEqual(state,self.js("[medical(),g.wallet,g.e]"))
        self.js("slots()")
        with self.page.expect_download() as download:
            self.page.locator('button[onclick="exportCareer()"]').click()
        path=download.value.path()
        self.page.locator("input[type=file]").set_input_files(path)
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.page.reload()
        self.assertEqual(state,self.js("[medical(),g.wallet,g.e]"))
        bad=json.loads(path.read_text(encoding="utf-8"))
        bad["data"]["medical"]["injuries"][0]["until"]=99999
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name":"invalid-medical.json","mimeType":"application/json",
            "buffer":json.dumps(bad).encode()
        })
        self.page.get_by_text("Không thể nhập",exact=True).wait_for(timeout=3000)
        self.assertEqual(state,self.js("[medical(),g.wallet,g.e]"))

    def test_absence_salary_cups_and_awards(self):
        self.no_incidents()
        self.js("""sign(9,0); newInjury(3,'training');render();
                   rest(matchDay()-g.day);fixture()""")
        before=self.js("g.wallet")
        self.page.locator('dialog button[onclick="kick(true)"]').click()
        self.assertTrue(self.js("""before=>g.wallet===before+g.pay[0][2]&&
            g.pay[0][2]>0&&round()===1&&findPlayer(0).apps===0&&
            !matchFacts()&&!matches71().length&&L().rounds[0].rating===null""",before))
        self.js("fast(21);validateMedical(g);validateCups(g)")
        self.assertTrue(self.js("""medical().missed.some(x=>x.key==='C9')&&
            !g.cups.log.length&&ntSeason().games.every(m=>!m.called&&m.injured)&&
            findPlayer(0).apps===0&&matches71().length===0"""))
        self.js("fast(total());validateHonours(g);validateNT(g)")
        self.assertTrue(self.js("""finished()&&g.honours[0].me.leagueApps===4&&
            !g.honours[0].me.ballRank&&L().rounds[22].start===false&&
            medical().missed.filter(m=>m.key==='L9').length===22"""))

    def test_suspensions_by_competition(self):
        self.no_incidents()
        self.js("""sign(1,4);g.wallet=500000;
                   for(let i=0;i<5;i++)recordCard('L1',0)
                   recordCard('C0',1);recordCard('N',2);render()""")
        self.assertEqual(self.js("[banned('L1'),banned('C0'),banned('N'),banned('C1')]"),[1,1,2,0])
        self.assertTrue(self.js("g.wallet===500000-medical().cards.reduce((n,c)=>n+c.fine,0)"))
        self.page.reload()
        self.js("fast(5);validateMedical(g)")
        self.assertEqual(self.js("[banned('L1'),banned('N'),findPlayer(0).apps]"),[0,2,4])
        self.js("""fast(total());validateMedical(g)
                   recordCard('C1',0);recordCard('L1',2);market();nextYear(0)""")
        self.assertTrue(self.js("""medical().rules.C1.yellow===0&&banned('L1')===2&&
            medical().missed.filter(m=>m.key==='C0').length===1"""))
        self.js("fast(3)")
        self.assertEqual(self.js("[findPlayer(0).apps,banned('L1')]"),[1,0])

    def test_early_return_and_relapse(self):
        self.js("""sign(9,0);rest(1);newInjury(0,'training');render();
                   rest(matchDay()-g.day);fixture()""")
        self.page.locator('button[onclick="riskReturn()"]').click()
        self.page.locator('button[onclick="kick(false,true)"]').click()
        self.page.reload()
        self.assertTrue(self.js("L().live.early&&!L().live.start"))
        self.js("""medicalRoll=n=>n===35
                   while(L().live.i<L().live.times.length)touchBall(0,true)
                   fixture();validateMedical(g)""")
        self.assertEqual(self.js("[findPlayer(0).apps,injury().source,medical().injuries.length]"),
                         [1,"relapse",2])
        self.page.reload()
        self.assertEqual(self.js("[medical().injuries.length,medical().missed.length]"),[2,0])

    def test_international_suspension_and_cup_isolation(self):
        self.no_incidents()
        self.js("""sign(1,4);fast(4);L().rounds.forEach(m=>m.rating=10)
                   g.cups.log.forEach(m=>m.rating=10);fast(1)
                   if(nextCup()){rest(matchDay()-g.day);kick(true)}
                   recordCard('N',1);render();rest(matchDay()-g.day)""")
        self.assertTrue(self.js("!!nextNT()"))
        before=self.js("[g.wallet,round(),matches71().length]")
        self.js("kick(true);validateNT(g);validateMedical(g)")
        self.assertEqual(before,self.js("[g.wallet,round(),matches71().length]"))
        self.assertTrue(self.js("""ntSeason().games[0].missed==='Treo giò'&&
            ntSeason().games[0].rating==null&&banned('N')===0"""))

    def test_world_cup_final_missed_through_suspension(self):
        self.no_incidents()
        self.js("""() => {
            sign(9,0);fast(total()-1)
            ntSeason().games.forEach(m=>{m.x=2;m.y=0})
            L().rounds.forEach(m=>m.rating=10)
            g.cups.log.forEach(m=>m.rating=10)
            while(nextCup()){rest(matchDay()-g.day);kick(true)}
            rest(matchDay()-g.day);kick(true)
            for(let i=0;i<2;i++){
                rest(matchDay()-g.day);kick(false)
                L().live.track.minute=90; Object.assign(L().live,{i:L().live.times.length,us:2,them:0})
                fixture()
            }
            recordCard('N',1);render()
            rest(matchDay()-g.day)
        }""")
        self.page.reload()
        self.assertEqual(self.js("[nextNT().stage,absence()]"),[5,"Treo giò"])
        before=self.js("[g.trophies,g.wallet,ntSeason().games.filter(m=>m.rating!=null).length]")
        self.js("""sim=()=>1;cupShoot=()=>[5,4];kick(true)
                   validateMedical(g);validateNT(g);validateHonours(g)""")
        self.page.reload()
        self.assertTrue(self.js("""finished()&&ntSeason().champ===0&&
            ntSeason().games[5].missed==='Treo giò'&&!banned('N')&&g.honours.length===1"""))
        self.assertEqual(self.js("[g.trophies,g.wallet,ntSeason().games.filter(m=>m.rating!=null).length]"),
                         [before[0]+1,before[1],before[2]])

    def test_red_card_match_and_load_risk(self):
        # V0.9.1: dự bị để HLV không rút ra ở phút 70 (đã rời sân thì không nhận thẻ phút 90).
        self.js("""sign(1,4);L().start=false;rest(matchDay()-g.day);
                   const rolls75=[true,true,false]
                   medicalRoll=()=>rolls75.shift()
                   matchCardRoll=()=>false
                   kick(true)""")
        self.assertEqual(self.js("[medical().cards[0].type,banned('L1'),findPlayer(0).apps]"),[2,2,1])
        self.assertTrue(self.js("""() => {
            const risk=injuryRisk()
            g.age=34;g.e=15
            return injuryRisk()>risk&&injuryRisk(35)>injuryRisk(15)
        }"""))
        self.page.reload()
        self.assertEqual(self.js("medical().cards.length"),1)

    def test_coach_board_and_live_adjustment(self):
        self.no_incidents()
        self.js("sign(1,4); g.c=95; rest(matchDay()-g.day); squad()")
        self.page.locator('button[onclick="coachRoom()"]').click()
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.page.locator('dialog details summary').click()
        style = self.js("instruction().us===1?2:1")
        self.page.locator(f'button[onclick="propose({style})"]').click()
        self.assertTrue(self.js("g.coaching.request.ok"))
        self.assertEqual(self.js("instruction().us"), style)
        self.assertEqual(self.page.locator(".xi76 button").count(), 11)
        self.assertEqual(self.page.locator(".xi76 .me76").count(), 1)
        xi = self.js(r"""Array.from(document.querySelectorAll('.xi76 button'),
                         b=>Number(b.getAttribute('onclick').match(/\d+/)[0]))""")
        self.js("propose(0); kick(false); while(L().live.times[L().live.i]<60)touchBall(0,true)")
        self.js("L().live.track.minute=59;Object.assign(L().live,{us:2,them:0,hits:1}); fixture()")
        plan = self.js("L().live.plan")
        self.assertEqual([plan["initial"], plan["us"], plan["them"]], [style, 3, 0])
        self.page.reload()
        self.assertEqual(self.js("L().live.plan"), plan)
        self.js("fixture(); while(L().live.i<L().live.times.length)touchBall(0,true); fixture()")
        self.assertEqual(self.js("L().rounds[0].events.filter(e=>e.includes('Bảo vệ')).length"),1)
        self.assertTrue(self.js("g.coaching.log[0].passed"))
        self.assertEqual(self.js("L().rounds[0].shape"), style)
        apps = self.js("seasonData(1).all[4].squad.filter(p=>p.apps).map(p=>p.id)")
        self.assertTrue(set(xi).issubset(apps))
        self.page.reload()
        self.assertEqual(self.js("seasonData(1).all[4].squad.filter(p=>p.apps).map(p=>p.id)"), apps)

    def test_coach_refusal_selection_and_aggregate(self):
        self.no_incidents()
        self.js("sign(1,4); fast(1); g.c=20; propose((instruction().us+1)%4)")
        self.assertFalse(self.js("g.coaching.request.ok"))
        self.assertFalse(self.js("first()"))
        self.js("g.c=99; g.e=100; propose(g.coaching.request.style)")
        self.assertFalse(self.js("g.coaching.request.ok"))
        self.assertTrue(self.js("first()"))
        self.js("recordCard(contest(),1); coachRoom()")
        self.assertEqual(self.page.locator(".xi76 .me76").count(),0)
        self.js("rest(matchDay()-g.day);kick(true)")
        self.assertEqual(self.js("g.coaching.log.length"),1)
        self.assertEqual(self.js("""() => {
            const p=cupDuel(0,9,{a:104,b:101,first:[0,1]})
            const a={plan:{...p,initial:p.us,opposing:p.them},us:1,them:0,events:[]}
            adjustPlan(a,70)
            return [p.us,p.them,a.events.length]
        }"""),[0,3,0])
        self.js("fast(15); validateCoaching(g)")
        self.assertEqual(self.js("g.coaching.log.length"),8)
        self.assertTrue(self.js("g.coaching.log.some(m=>m.day%7!==0)"))

    def test_fl75_coaching_migration_and_validation(self):
        self.no_incidents()
        self.js("""sign(1,4); rest(matchDay()-g.day); kick(false); touchBall(0,true)
                   delete g.coaching; delete L().live.plan
                   localStorage.setItem('FL75-3',JSON.stringify(g))
                   localStorage.setItem('FL75-current','3')
                   localStorage.removeItem('FL210-current')""")
        live = self.js("L().live")
        self.page.reload()
        self.assertEqual(self.js("[active,L().live,g.coaching.since]"),[3,live,1])
        self.js("while(L().live.i<L().live.times.length)touchBall(0,true);fixture();fast(2)")
        self.assertTrue(self.js("g.coaching.log.length>0 && !!localStorage.getItem('FL75-3')"))
        self.assertTrue(self.js("""() => {
            validateCoaching(g)
            const bad=structuredClone(g)
            bad.coaching.log[0].style=8
            try{validateCoaching(bad)}catch{return true}
            return false
        }"""))

    def test_off_pitch_mobile_and_recovery(self):
        self.page.locator("#name").fill("Thanh")
        self.page.locator("#f .cta").click()
        self.js("pop.close()")
        self.page.locator(".pulse77").click()
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.page.locator('dialog button[onclick="offPitch.pause()"]').click()
        self.js("offPitch.pause()")
        self.assertEqual(self.js("[g.h,g.offPitch.pressure,g.offPitch.confidence]"), [8,15,58])
        self.page.locator('dialog button[onclick^="offPitch.decide"]').first.click()
        state = self.js("g.offPitch")
        self.assertEqual(state["event"], -1)
        self.page.reload()
        self.assertEqual(self.js("g.offPitch"), state)
        self.js("g.day+=7; render()")
        self.assertTrue(self.js("g.offPitch.event>=0"))

    def test_off_pitch_pledge_and_match_lock(self):
        self.no_incidents()
        self.js("""sign(1,4); rest(matchDay()-g.day)
                   g.offPitch.event=6;offPitch.decide(6,0);kick(false)""")
        self.page.reload()
        self.assertTrue(self.js("g.offPitch.pledge"))
        self.js("""g.offPitch.event=0; offPitch.decide(0,0)
                   offPitch.shift(100,-100)""")
        self.assertEqual(self.js("[g.offPitch.event,offPitch.bonus()]"),[0,-5])
        self.js("""while(L().live.i<L().live.times.length)touchBall(0,true)
                   L().live.grade=8;fixture()""")
        self.assertTrue(self.js("!g.offPitch.pledge && g.offPitch.log[0].includes('Giữ lời')"))
        self.assertTrue(self.js("M().news.some(n=>n.tag==='Thử thách')"))

    def test_fl76_off_pitch_migration(self):
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false);touchBall(0,true)
                   delete g.offPitch
                   localStorage.setItem('FL76-2',JSON.stringify(g))
                   localStorage.setItem('FL76-current','2')
                   localStorage.removeItem('FL210-current')""")
        live = self.js("L().live")
        self.page.reload()
        self.assertEqual(self.js("[active,L().live,g.offPitch.pressure]"),[2,live,25])
        self.assertTrue(self.js("""() => {
            const old=JSON.parse(localStorage.getItem('FL76-2'))
            offPitch.validate(old,76)
            if(old.offPitch || !localStorage.getItem('FL210-2'))return false
            const bad=structuredClone(g)
            bad.offPitch.event=99
            try{offPitch.validate(bad,77)}catch{return true}
            return false
        }"""))

    def test_story_effects_and_agent(self):
        self.js("sign(1,4);g.agent=1;g.offPitch.event=5")
        fee = self.js("adFee(0)")
        self.js("offPitch.decide(5,0);offPitch.decide(5,0)")
        self.assertEqual(self.js("g.offPitch.trust[1]"),60)
        self.assertGreater(self.js("adFee(0)"),fee)
        self.js("g.offPitch.event=2;offPitch.decide(2,1)")
        self.assertTrue(self.js("M().heat>=15 && mates()[0].mem[0][1].includes('Đáp trả')"))

    def test_match78_interactive_report_and_reload(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("sign(1,4); rest(matchDay()-g.day);kick(false)")
        self.assertEqual(self.page.locator('dialog button[onclick^="touchBall"]').count(),3+self.js("+!!matchEngine.options(L().live).special + !!fire194.button(L().live, matchEngine.options(L().live), '')"))
        self.assertEqual(self.js("L().live.times.length"),6)
        self.page.locator('dialog details summary').click()
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        state=self.js("L().live")
        self.page.reload()
        self.js("fixture();fixture()")
        self.assertEqual(self.js("L().live"),state)
        self.page.locator('dialog button[onclick="touchBall(2)"]').click()
        self.assertIn("ĐIỂM CÁ NHÂN",self.page.locator("dialog").inner_text())
        self.js("while(L().live.i<L().live.times.length)touchBall(1,true);fixture()")
        self.page.locator('dialog button[onclick="matchEngine.report()"]').click()
        self.assertEqual(self.page.locator("dialog .bar78").count(),5)
        self.assertEqual(self.page.locator("dialog svg circle[r='3']").count(),self.js("g.reports78[0].plays.length"))
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        report=self.js("g.reports78[0]")
        self.assertEqual(report["rating"],self.js("L().rounds[0].rating"))
        # V0.9.2: người xuất sắc nhất lấy từ điểm 22 cầu thủ và điểm của bạn.
        best=max([[self.js("g.name"),report["rating"]]]+[[n,v] for t in report["pr"] for n,_,v in t],key=lambda x:x[1])
        self.assertEqual(report["star"][1],best[1])
        self.assertEqual(sum(t["pos"] for t in report["teams"]),90)
        self.page.reload()
        self.js("profile()")
        self.page.locator('dialog button[onclick="matchEngine.report()"]').click()
        self.assertEqual(report,self.js("g.reports78[0]"))

    def test_match78_extra_time_does_not_repeat(self):
        self.fixed_chances()
        self.no_incidents()
        # Hiệp phụ đôi khi vẫn có bàn (nhịp nền dùng seed riêng), nên thử lại vài lần đến khi phải đá luân lưu.
        self.js("""sign(9,13);cupSkip(true);const snap=JSON.stringify(g)
                   for(let n=0;n<12&&!L().live?.duel;n++){
                    g=JSON.parse(snap);kick(false)
                    const a=L().live
                    while(a.i<a.times.length)touchBall(0,true)
                    while(a.us!==a.them)matchEngine.goal(a,+(a.us>a.them))
                    const rng=Math.random
                    try{Math.random=()=>.999;fixture()}finally{Math.random=rng}
                   }""")
        self.assertTrue(self.js("!!L().live.duel"))
        self.assertEqual(self.js("L().live.track.minute"),120)
        self.assertEqual(self.js("L().live.track.teams.reduce((n,t)=>n+t.pos,0)"),120)
        state=self.js("L().live")
        self.page.reload()
        self.js("fixture();matchEngine.validate(g)")
        self.assertEqual(state,self.js("L().live"))
        self.js("takeCupPenalty(1);matchEngine.validate(g)")
        self.assertEqual(self.js("g.reports78[0].teams"),state["track"]["teams"])

    def test_match78_positions_and_penalties(self):
        self.no_incidents()
        for pos,kind in enumerate(["finish","pass","duel","save"]):
            with self.subTest(pos=pos):
                info=self.js("""pos=>{
                    create();$('pos').selectedIndex=pos;sign(1,4);rest(matchDay()-g.day)
                    kick(false)
                    const a=L().live, before=[a.us,a.them,a.track.teams[0].xg,a.track.teams[1].xg]
                    a.track.deck[0]=pos===0||pos===3?7:0
                    const rng=Math.random
                    try{Math.random=()=>0;touchBall(0,true)}finally{Math.random=rng}
                    matchEngine.validate(g)
                    return [a.track.plays[0].type,a.hits,a.us-before[0],a.them-before[1],
                            a.track.teams[0].xg-before[2],a.track.teams[1].xg-before[3]]
                }""",pos)
                self.assertEqual(info,[kind,1,int(pos<2),0,[76,21,0,0][pos],76 if pos==3 else 0])

    def test_match78_substitute_and_quick_history(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("sign(1,4);L().start=false;rest(matchDay()-g.day);kick(true)")
        self.assertEqual(self.js("[...new Set(g.reports78[0].plays.map(p=>p.minute))]"),[63,77,89])
        self.assertTrue(self.js("g.reports78[0].events.some(t=>t.includes('tung vào sân'))"))
        self.js("fast(7);matchEngine.validate(g);matchEngine.report()")
        self.assertEqual(self.js("g.reports78.length"),5)
        self.page.locator('dialog select').select_option("4")
        self.assertEqual(self.page.locator('dialog select').input_value(),"4")
        self.assertTrue(self.js("""g.reports78.every(r=>r.teams.every((t,j)=>
           t.shots>=t.target && t.target>=r.score[j] && t.xg>=t.shots && t.corners<=t.shots))"""))

    def test_match78_live_import_validation(self):
        self.no_incidents()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false);touchBall(0);slots()")
        before=self.js("L().live")
        raw=self.js("({game:'Football Life',version:78,data:g})")
        self.page.locator("input[type=file]").set_input_files({
            "name":"mid.json","mimeType":"application/json","buffer":json.dumps(raw).encode()
        })
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.page.reload()
        self.assertEqual(self.js("L().live"),before)
        raw["data"]["league"]["live"]["track"]["deck"][1]=99
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name":"invalid.json","mimeType":"application/json","buffer":json.dumps(raw).encode()
        })
        self.page.get_by_text("Không thể nhập",exact=True).wait_for(timeout=3000)
        self.assertEqual(self.js("L().live"),before)

    def test_match78_legacy_in_progress(self):
        self.no_incidents()
        old=self.js("""()=>{
            sign(1,4);rest(matchDay()-g.day);kick(false)
            const a=L().live
            delete a.track
            Object.assign(a,{times:[18,53,87],i:1,hits:1,us:1,them:0,events:['18′ • Ghi bàn!']})
            localStorage.setItem('FL77-3',JSON.stringify(g))
            localStorage.setItem('FL77-current','3')
            localStorage.removeItem('FL210-current')
            return a
        }""")
        self.page.reload()
        self.assertEqual(self.js("L().live"),old)
        self.js("fixture();touchBall(0,true);touchBall(0,true);fixture()")
        self.assertTrue(self.js("round()===1 && !g.reports78 && !!localStorage.getItem('FL77-3')"))
        self.js("rest(matchDay()-g.day);kick(true)")
        self.assertEqual(self.js("g.reports78.length"),1)

    def live_clock(self):
        # Drive the presentation clock explicitly, keeping the real match engine.
        self.js("""() => {
            let queue=[], now=1000
            window.requestAnimationFrame=fn=>queue.push(fn)
            window.frames79=n=>{
                for(let i=0;i<n;i++){
                    const batch=queue;queue=[];now+=100
                    for(const fn of batch)fn(now)
                }
            }
        }""")

    def test_live79_controls_mobile_and_reload(self):
        self.fixed_chances()
        self.no_incidents()
        self.live_clock()
        self.js("sign(1,4);rest(matchDay()-g.day);fixture()")
        self.page.locator('button[onclick="kick(false,false,true)"]').click()
        self.assertEqual(self.page.locator('.player79').count(),22)
        self.assertEqual(self.page.locator('.mine79 text').text_content(),"10")
        ball=self.page.locator('.ball79')
        before=ball.get_attribute("transform")
        self.js("frames79(5)")
        self.assertNotEqual(ball.get_attribute("transform"),before)
        self.page.locator('#pause79').click()
        frame=ball.get_attribute("transform")
        self.js("frames79(80)")
        self.assertEqual(self.js("L().live.track.minute"),0)
        self.assertEqual(ball.get_attribute("transform"),frame)
        self.page.locator('[data-speed="4"]').click()
        self.page.locator('#pause79').click()
        self.js("frames79(100)")
        self.assertEqual(self.js("[L().live.track.minute,L().live.i]"),[9,0])
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        state=self.js("L().live")
        self.page.reload()
        self.live_clock()
        self.js("fixture();frames79(100)")
        self.assertEqual(state,self.js("L().live"))
        self.assertEqual(self.page.locator('#decide79 button').count(),3+self.js("+!!matchEngine.options(L().live).special + !!fire194.button(L().live, matchEngine.options(L().live), '')"))
        self.page.locator('#decide79 button').first.click()
        self.assertIn(self.js("L().live.track.plays[0].msg"), self.page.locator('#voice79').inner_text())
        # V0.20.10: bạn ghi bàn thì trận dừng chờ chọn kiểu ăn mừng.
        if self.js("g.celeb181?.pend >= 0"):
            self.js("frames79(100)")
            self.assertEqual(self.js("L().live.track.minute"), 9)
            self.page.locator('#decide79 [data-cel]').first.click()
        self.js("frames79(100)")
        # V0.9.0: pha thành công có thể mở pha nối tiếp ngay phút 9, nếu không thì dừng ở phút 26.
        self.assertEqual(self.js("[L().live.track.minute,L().live.i]"),[self.js("L().live.times[1]"),1])
        self.assertIn(self.js("L().live.times[1]"),[9,26])
        self.page.locator('#skip79').click()
        self.js("frames79(300)")
        # V0.9.0: pha nối tiếp có thể thêm tối đa 3 pha vào 6 pha theo lịch.
        self.assertEqual(self.js("[round(),g.reports78.length]"),[1,1])
        self.assertIn(self.js("g.reports78[0].plays.length"),[6,7,8,9])

    def test_crowd216_live_replay_and_mute(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);Math.random=seeded(378)
                   kick(false,false,true);$('auto79').click()
                   window.events216=[]
                   const create=AudioContext.prototype.createBufferSource
                   AudioContext.prototype.createBufferSource=function(){
                     const src=create.call(this),start=src.start.bind(src),stop=src.stop.bind(src)
                     src.start=()=>{events216.push(src.buffer.duration);start()}
                     src.stop=t=>{if(src.loop)events216.push(-1);stop(t)}
                     return src
                   };void 0""")
        self.assertTrue(self.js("!audioOn&&!ac"))
        self.page.locator('.toggle216').click()
        self.assertEqual(self.js("events216"),[6])
        self.js("""() => {for(let k=0;k<3000&&L().live&&!L().live.track.goals.length;k++)frames79(1)}""")
        self.js("frames79(30);$('pause79').click()")
        self.assertIn(3.2,self.js("events216"))
        self.assertEqual(self.js("events216.at(-1)"),-1)
        state=self.js("L().live")
        self.js("""Math.random=()=>{throw Error('Match RNG')};events216.length=0
                   $('review210').click();frames79(60)""")
        self.assertEqual(self.js("events216"),[6,.24,3.2])
        self.js("""$('seek210').value=450;$('seek210').dispatchEvent(new Event('input'));frames79(60)""")
        self.assertEqual(self.js("events216"),[6,.24,3.2,-1])
        self.js("""$('back210').click();$('pause79').click()
                   const slider=document.querySelector('.sound216 input')
                   slider.value=35;slider.dispatchEvent(new Event('input'))
                   Object.defineProperty(document,'hidden',{configurable:true,value:true})
                   document.dispatchEvent(new Event('visibilitychange'))""")
        self.assertEqual(self.js("events216.slice(-2)"),[6,-1])
        self.js("""delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))
                   document.querySelector('.toggle216').click()""")
        self.assertEqual(self.js("events216.slice(-2)"),[6,-1])
        self.assertEqual(self.js("L().live"),state)
        self.js("document.querySelector('.toggle216').click();pop.close()")
        self.assertEqual(self.js("events216.slice(-2)"),[6,-1])
        self.page.reload()
        self.assertTrue(self.js("audioOn&&localStorage.getItem('fl-volume216')==='35'"))

    def test_crowd216_levels_and_samples(self):
        self.assertTrue(self.js("""() => {
            const ctx=new OfflineAudioContext(2,16000,16000)
            Math.random=()=>{throw Error('Match RNG')}
            for(const kind of ['bed','kick','whistle','goal','save','miss']){
                const b=crowd216.buffer(ctx,kind)
                if(b!==crowd216.buffer(ctx,kind))return false
                for(let ch=0;ch<2;ch++){
                    const x=b.getChannelData(ch)
                    if(!x.every(v=>Math.abs(v)<=1)||!x.some(v=>Math.abs(v)>.1))return false
                }
            }
            const goal={shot:true,goal:true,side:0}
            const mix=(s,site=1,m=30,d=0)=>crowd216.mix(s,site,m,d,0,false)
            return mix(goal).level>mix(goal,0).level&&mix(goal,0).level>mix({...goal,side:1}).level
                &&mix(goal,1,89).bed>mix(goal,1,89,3).bed
                &&mix({shot:true,onTarget:true}).kind==='save'&&mix({shot:true}).kind==='miss'
        }"""))

    def test_crowd216_without_web_audio(self):
        self.page.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
        self.page.reload()
        self.no_incidents()
        self.live_clock()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false,false,true);$('auto79').click();frames79(60)")
        self.assertTrue(self.js("document.querySelector('.toggle216').disabled&&!audioOn&&L().live.track.minute>0"))

    def test_stadium215_preview_live_reload_report_and_legacy(self):
        self.no_incidents()
        self.live_clock()
        self.page.set_viewport_size({"width":320,"height":740})
        self.js("sign(1,4);rest(matchDay()-g.day);fixture()")
        preview=self.js("pop.querySelector('.conditions215').textContent")
        self.assertIn(self.js("venue(round())"),preview)
        self.js("Math.random=seeded(378);kick(false,false,true);$('auto79').click()")
        self.js("() => {for(let i=0;i<3000&&!L().live.track.sh.length;i++)frames79(1);save()}")
        park=self.js("L().live.track.park215")
        self.assertEqual(park['site'],self.js("L().live.track.home"))
        self.page.reload()
        self.live_clock()
        self.js("fixture();$('review210').click()")
        self.assertEqual(self.js("pop.querySelector('.conditions215').textContent"),preview)
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.js("$('back210').click();$('skip79').click();matchEngine.validate(g)")
        self.assertEqual(self.js("g.reports78[0].park215"),park)
        self.js("matchEngine.report();replay210.highlights(0)")
        self.assertEqual(self.js("pop.querySelector('.conditions215').textContent"),preview)
        self.assertEqual(self.js("pop.querySelectorAll('.stands215 .side215-0').length"),5+3*park['site'])
        self.js("$('back210').click();delete g.reports78[0].park215;matchEngine.validate(g);replay210.highlights(0)")
        self.assertTrue(self.js("!!$('tape210')&&!pop.querySelector('.conditions215')"))

    def test_stadium215_cup_venues_and_climate(self):
        self.no_incidents()
        self.js("sign(1,4);rest(matchDay()-g.day)")
        result=self.js("""() => {
            const prev=nextCup, out=[]
            try{
                for(const [r,a,b] of [[2,104,101],[2,101,104],[4,104,101],[4,101,104]]){
                    nextCup=()=>({c:1,r,m:{a,b},day:g.day})
                    const match={times:[10,30,60],start:true,plan:instruction()}
                    matchEngine.start(match,false)
                    const p=match.track.park215,holder=document.createElement('div')
                    holder.innerHTML=stadium215.stands(p)
                    out.push([p.site,match.track.home,holder.querySelectorAll('.side215-0').length])
                }
            }finally{nextCup=prev}
            return out
        }""")
        self.assertEqual(result,[[1,1,8],[-1,-1,2],[0,0,5],[0,0,5]])
        self.assertTrue(self.js("""() => {
            const random=Math.random
            try{
                Math.random=()=>{throw Error('Match RNG used by weather')}
                const year=Array.from({length:365},(_,i)=>stadium215.forecast(i+1,1,4,'Berlin'))
                return new Set(year.map(p=>p.sky)).size===4&&year.every((p,i)=>
                    stadium215.valid(p)&&(p.sky!==3||p.temp<=2)
                    &&stadium215.forecast(i+1,-1,4,'Berlin').sky===p.sky
                    &&stadium215.forecast(i+1,1,9,'Hanoi').sky!==3)
            }finally{Math.random=random}
        }"""))

    def test_stadium215_weather_seek_reduced_motion_and_validation(self):
        self.no_incidents()
        self.live_clock()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false,false,true)")
        for field,bad in (('site',2),('sky',4),('temp',100)):
            self.assertTrue(self.js("""([field,bad])=>{
                const copy=structuredClone(g)
                copy.league.live.track.park215[field]=bad
                try{matchEngine.validate(copy);return false}catch{return true}
            }""",[field,bad]))
        for sky in (2,3):
            for reduced in (False,True):
                self.page.emulate_media(reduced_motion="reduce" if reduced else "no-preference")
                self.js(f"L().live.track.park215.sky={sky};fixture()")
                self.js("""window.paint215=broadcast.director(pop.querySelector('.field79'),L().live)(
                    {side:0,shot:true,goal:true,onTarget:true,review:true,sh:[13,0,72,55,32,2]})
                    window.fx215=t=>{paint215(t);return ['.air215','.wave215'].map(k=>pop.querySelector(k).getAttribute('transform'))}""")
                first=self.js("fx215(.42)")
                later=self.js("fx215(.96)")
                self.assertEqual(first,self.js("fx215(.42)"))
                self.assertEqual(first==later,reduced)

    def test_camera214_goal_angles_and_ball_framing(self):
        self.no_incidents()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false)")
        result=self.js("""() => {
            const a=L().live, state=JSON.stringify(a), checks=[]
            const host=document.createElement('div')
            host.innerHTML=broadcast.field()
            document.body.append(host)
            const svg=host.querySelector('svg'),pitch=svg.querySelector('.pitch214')
            const ball=svg.querySelector('.ball79')
            const width=()=>svg.viewBox.baseVal.width
            for(const side of [0,1]){
                const scene={side,goal:true,shot:true,onTarget:true,scorer:'Test Striker',
                    sh:[20,side,side?21:79,43,48,2]}
                const draw=broadcast.director(svg,a)(scene)
                draw(.01)
                const wide=width()
                draw(.41)
                const close=width()
                draw(.79)
                const angle=pitch.transform.baseVal.getItem(0).angle
                const shirt=svg.querySelector('.player79 text')
                const upright=shirt.getScreenCTM().a>0&&Math.abs(shirt.getScreenCTM().b)<.001
                draw(1)
                const scorer=svg.querySelector('.subject214').textContent
                const replay=broadcast.director(svg,a)({...scene,review:true})
                replay(.82)
                const ref=svg.outerHTML
                for(let k=0;k<=40;k++){
                    replay(k/40)
                    const box=svg.getBoundingClientRect(),b=ball.getScreenCTM()
                    if(b.e<box.left||b.f<box.top||b.e>box.right||b.f>box.bottom)
                        throw Error('Ball outside frame '+[side,k])
                }
                replay(.82)
                checks.push({wide,close,angle,upright,scorer,stable:ref===svg.outerHTML})
            }
            host.remove()
            if(state!==JSON.stringify(a))throw Error('Match changed')
            return checks
        }""")
        for side,row in enumerate(result):
            self.assertLess(row['close'],row['wide'])
            self.assertEqual(row['angle'],-90 if side else 90)
            self.assertTrue(row['upright'] and row['stable'])
            self.assertEqual(row['scorer'],'Striker')

    def test_camera214_controls_paused_review_and_storage(self):
        self.no_incidents()
        self.live_clock()
        self.page.set_viewport_size({"width":320,"height":740})
        self.js("""sign(1,4);rest(matchDay()-g.day);Math.random=seeded(378);kick(false,false,true)
            $('auto79').click()
            for(let i=0;i<3000&&!L().live.track.goals.length;i++)frames79(1)
            $('pause79').click()""")
        state=self.js("L().live")
        self.js("$('cam120').click()")
        self.assertEqual(self.js("pop.querySelector('.field79').viewBox.baseVal.width"),720)
        self.assertTrue(self.js("pop.querySelector('.zoom214').disabled"))
        self.js("$('cam120').click();pop.querySelector('.zoom214').click()")
        self.assertEqual(self.js("pop.querySelector('.field79').viewBox.baseVal.width"),384)
        self.js("$('review210').click();$('seek210').value=880;$('seek210').oninput()")
        self.js("pop.querySelector('.angle214').click();pop.querySelector('.zoom214').click();frames79(10)")
        self.assertEqual(self.js("$('seek210').value"),'880')
        self.assertEqual(self.js("pop.querySelector('.field79').viewBox.baseVal.width"),300)
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.js("$('back210').click();frames79(50)")
        self.assertEqual(self.js("$('cam120').textContent"),'Sau gôn')
        self.assertEqual(self.js("L().live"),state)
        self.js("save()")
        self.page.reload()
        self.live_clock()
        self.js("fixture()")
        self.assertEqual(self.js("$('cam120').textContent"),'Sau gôn')
        self.assertEqual(self.js("pop.querySelector('.field79').viewBox.baseVal.width"),300)
        self.page.emulate_media(reduced_motion="reduce")
        self.js("$('review210').click()")
        self.assertEqual(self.js("pop.querySelector('.field79').viewBox.baseVal.width"),720)
        self.assertTrue(self.js("pop.querySelector('.angle214').disabled && pop.querySelector('.zoom214').disabled"))

    def test_motion213_runs_pressure_and_cover(self):
        data=self.js("""() => {
            const points=Array.from({length:22},(_,i)=>[i<11?150:440,45+i%11*33])
            points[9]=[540,200];points[10]=[460,120];points[12]=[590,202]
            points[0]=[40,228];points[11]=[680,228]
            const args={points,from:structuredClone(points),side:0,keeper:11,helper:5,shooter:9,
                route:[[200,150],[320,210],[550,200],[686,254]],scene:{shot:true,onTarget:true},lane:1}
            const plan=motion213.plan(args),{runner,wide,press,mark,cover}=plan
            const start=plan.sample(0).pos,end=plan.sample(1).pos,mid=plan.sample(.48).pos
            const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
            return {start,end,mid,runner,wide,press,mark,cover,
                marking:distance(end[runner],end[mark]),block:distance(end[press],end[9]),
                pen:motion213.plan({...args,pen:true}).sample(1).pos[runner]}
        }""")
        r,w,p,c=[data[k] for k in ('runner','wide','press','cover')]
        self.assertEqual(p,12)
        self.assertGreater(data['end'][r][0],data['start'][r][0]+70)
        self.assertLess(data['mid'][r][1],data['start'][r][1])
        self.assertGreater(data['end'][w][1],228)
        self.assertLess(data['marking'],55)
        self.assertLess(data['block'],50)
        self.assertGreater(data['end'][c][0],data['end'][p][0])
        self.assertEqual(data['pen'],data['start'][r])

    def test_motion213_live_and_review_agree(self):
        self.no_incidents()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false)")
        self.js("""() => {
            const a=L().live, holder=document.createElement('div')
            holder.innerHTML=broadcast.field()
            const svg=holder.querySelector('svg'), original=JSON.stringify(a)
            const pose=()=>[...svg.querySelectorAll('.player79,.ball79,.dive213')].map(n=>n.getAttribute('transform')).join('|')
            for(const side of [0,1])for(let id=0;id<5;id++)for(const m of [1,12,26,55,76,89,110])for(const result of [0,1,2]){
                const live={...a,track:{...a.track,minute:m,ids:[id,id]}}
                const scene={side,shot:true,onTarget:result!==0,goal:result===2,corner:m===55,pen:m===76,
                    sh:[m,side,side?22:78,m%2?28:75,30,result]}
                const draw=broadcast.director(svg,live)(scene)
                draw(.55*(scene.goal ? .42 : 1))
                const expected=pose()
                draw(1)
                const replay=broadcast.director(svg,live,draw.initial)({...scene,review:true})
                replay(.98);replay(.55)
                if(expected!==pose()||/NaN|Infinity/.test(pose()))throw Error('Mismatch '+[side,id,m,result])
            }
            if(JSON.stringify(a)!==original)throw Error('Match changed during animation')
        }""")

    def test_motion213_dives_rewind_and_parry(self):
        self.no_incidents()
        self.js("sign(1,4);rest(matchDay()-g.day);kick(false)")
        rows=self.js("""() => {
            const a=L().live,holder=document.createElement('div'),rows=[]
            holder.innerHTML=broadcast.field()
            const svg=holder.querySelector('svg'),rng=Math.random
            const xy=node=>{const m=node.transform.baseVal.getItem(0).matrix;return [m.e,m.f]}
            try{
                Math.random=()=>{throw Error('Animation used RNG')}
                for(const side of [0,1])for(const mode of ['save','corner','goal','wide','pen']){
                    const scene={side,shot:true,review:true,goal:mode==='goal',pen:mode==='pen',
                        corner:mode==='corner',onTarget:mode!=='wide',sh:[28,side,side?18:82,44,40,1]}
                    const draw=broadcast.director(svg,{...a,track:{...a.track,minute:28,ids:[1,2]}})(scene)
                    const keeper=svg.querySelectorAll('.player79')[side?0:11],arms=keeper.querySelector('.dive213')
                    const ball=svg.querySelector('.ball79'),contact=mode==='corner'?1-1/(draw.route.length-1):1
                    draw(.25)
                    const early=arms.getAttribute('visibility')
                    draw(contact-.05)
                    const before=svg.outerHTML
                    draw(contact)
                    const [x,y]=xy(keeper),[bx,by]=xy(ball)
                    const m=arms.transform.baseVal.getItem(0).matrix
                    const gap=Math.hypot(x+33*m.a-bx,y+33*m.b-by)
                    const visible=arms.getAttribute('visibility')
                    draw(1)
                    const after=xy(ball)
                    draw(.1);draw(contact-.05)
                    rows.push({side,mode,early,visible,gap,after,same:before===svg.outerHTML,
                        invalid:/NaN|Infinity/.test(svg.outerHTML)})
                }
            }finally{Math.random=rng}
            return rows
        }""")
        for row in rows:
            with self.subTest(side=row['side'],mode=row['mode']):
                self.assertFalse(row['invalid'])
                self.assertTrue(row['same'])
                self.assertEqual(row['early'],'hidden')
                self.assertEqual(row['visible'],'hidden' if row['mode']=='wide' else 'visible')
                if row['mode'] in ('save','corner','pen'):
                    self.assertLess(row['gap'],1)
                if row['mode']=='goal':
                    self.assertGreater(row['gap'],25)
                if row['mode']=='corner':
                    self.assertGreater(abs(row['after'][1]-228),170)

    def test_highlights212_postmatch_vote_reload(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);Math.random=seeded(378);kick(false,false,true)
                   $('auto79').click();document.querySelector('[data-speed="4"]').click();frames79(1100)
                   matchEngine.validate(g)""")
        self.page.locator('button[onclick="replay210.highlights(0)"]').click()
        self.assertEqual(self.js("$('series211').getAttribute('aria-pressed')"),'true')
        self.js("frames79(60)")
        self.assertIn("Pha 2 /",self.js("$('index210').textContent"))
        self.js("$('play210').click();$('vote212').click();matchEngine.validate(g)")
        self.assertEqual(self.js("saved(active).reports78[0].vote212"),1)
        self.js("$('back210').click();frames79(5)")
        self.assertTrue(self.js("!!pop.querySelector('button[onclick=\"matchEngine.report()\"]')"))
        self.page.reload()
        self.page.emulate_media(reduced_motion="reduce")
        self.js("matchEngine.report();replay210.highlights(0);$('next210').click()")
        self.assertEqual(self.js("$('vote212').getAttribute('aria-pressed')"),"true")
        self.assertEqual(self.js("$('seek210').value"),"1000")
        self.js("$('prev210').click();$('vote212').click()")
        self.assertEqual(self.js("saved(active).reports78[0].vote212"),0)
        self.js("$('vote212').click();$('back210').click()")
        self.assertTrue(self.js("saved(active).reports78[0].vote212===undefined"))
        self.assertEqual(self.js("$('title80').textContent"),'Phân tích trận đấu')

    def test_highlights212_filters_tied_minutes_and_legacy(self):
        self.no_incidents()
        self.page.set_viewport_size({"width":320,"height":740})
        self.page.emulate_media(reduced_motion="reduce")
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false,false,true);$('skip79').click()""")
        self.page.wait_for_function("!!g.reports78?.length")
        self.js("""window.r212=structuredClone(g.reports78[0]);g.reports78.push(r212)
            Object.assign(r212,{score:[1,1],goals:[[7,1,'B',''],[7,0,'A',g.name]],
                sh:[[7,1,12,50,30,2],[7,0,88,50,55,2],[18,1,15,50,40,1],[51,0,85,60,29,0]],
                plays:[{minute:7,x:66,y:54,type:'dribble',label:'Rê bóng',ok:true,delta:0.2,msg:'Qua người',before212:1,shot212:false},
                       {minute:7,x:76,y:45,type:'pass',label:'Chuyền',ok:true,delta:0.5,msg:'Kiến tạo',before212:1,shot212:true}]})
            r212.teams.forEach(t=>t.shots=2)
            matchEngine.report(1);replay210.highlights(1)
            window.group212=label=>{const f=$('filter211');f.value=[...f.options].find(o=>o.text.startsWith(label)).value;f.onchange()}
            group212('Pha của bạn')""")
        self.assertEqual(self.js("$('index210').textContent"),'Pha 1 / 2')
        self.assertEqual(self.js("$('score210').textContent"),'0 – 1')
        self.assertEqual(self.js("$('xg210').textContent"),'')
        self.js("$('next210').click()")
        self.assertIn("Kiến tạo",self.js("$('detail210').textContent"))
        self.assertEqual(self.js("$('score210').textContent"),'1 – 1')
        self.js("group212('Bàn thắng')")
        self.assertEqual(self.js("$('index210').textContent"),'Pha 2 / 2')
        for group in ('Cứu thua','Bỏ lỡ'):
            self.js(f"group212('{group}')")
            self.assertEqual(self.js("$('xg210').textContent"),'0.40 xG')
            self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth && $('series211').disabled"))
        self.js("$('vote212').click();$('back210').click()")
        self.assertTrue(self.js("g.reports78[0].vote212===undefined && r212.vote212===3"))
        self.js("delete r212.sh;matchEngine.report(1)")
        self.assertNotIn('Highlight sau trận',self.js("pop.textContent"))

    def test_replay211_filtered_series(self):
        self.no_incidents()
        self.page.set_viewport_size({"width":320,"height":740})
        self.page.emulate_media(reduced_motion="reduce")
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false,false,true)
            Object.assign(L().live,{us:2,them:1,start:true,off:true,sentOff:true})
            Object.assign(L().live.track,{minute:50,
                plays:[{minute:30,msg:'🟥'}],
                sh:[[5,0,85,50,30,2],[9,1,10,50,12,0],[12,1,10,50,40,2],[12,0,85,50,20,2],[40,1,12,60,30,1]],
                goals:[[5,0,'A',''],[12,1,'B',''],[12,0,'C','']]})
            $('review210').disabled=false;$('review210').click()
            window.filterShots=i=>{$('filter211').value=i;$('filter211').onchange()}""")
        state=self.js("L().live")
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.assertFalse(self.js("!!document.querySelector('#tape210 .mine79')"))
        self.js("filterShots(4)")
        self.assertEqual(self.js("document.querySelectorAll('#tape210 [data-shot]:not([hidden])').length"),4)
        self.assertEqual(self.js("$('seek210').value"),'1000')
        self.js("$('series211').click();frames79(10)")
        self.assertEqual(self.js("$('score210').textContent"),'1 – 0')
        self.assertTrue(self.js("!!document.querySelector('#tape210 .mine79')"))
        self.js("$('play210').click();frames79(80)")
        self.assertEqual(self.js("$('index210').textContent"),'Cú sút 1 / 2')
        self.js("$('play210').click();frames79(42)")
        self.assertEqual(self.js("$('seek210').value"),'1000')
        self.assertEqual(self.js("$('score210').textContent"),'1 – 0')
        self.js("frames79(10)")
        self.assertEqual(self.js("$('score210').textContent"),'2 – 1')
        self.js("frames79(60)")
        self.assertEqual(self.js("$('series211').getAttribute('aria-pressed')"),'false')
        self.assertEqual(self.js("$('seek210').value"),'1000')
        self.js("filterShots(1);$('prev210').click()")
        self.assertEqual(self.js("$('score210').textContent"),'1 – 1')
        self.js("$('series211').click();frames79(5);$('series211').click();filterShots(3)")
        self.assertTrue(self.js("$('series211').disabled && $('prev210').disabled && $('next210').disabled"))
        self.js("$('back210').click()")
        self.assertEqual(self.js("L().live"),state)

    def test_replay210_controls_freeze_and_resume(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);window.before210=structuredClone(g)
                   Math.random=seeded(378);kick(false,false,true);$('auto79').click()""")
        self.assertTrue(self.js("$('review210').disabled"))
        self.js("""() => {for(let k=0;k<3000&&L().live&&!L().live.track.goals.length;k++)frames79(1)}""")
        state=self.js("L().live")
        goal=state['track']['goals'][-1]
        self.js("window.rng210=Math.random;Math.random=()=>{throw Error('RNG during replay')};$('review210').click();frames79(10)")
        self.assertIn(goal[2],self.js("$('detail210').textContent"))
        self.assertEqual(self.js("$('score210').textContent"),f"{state['us']} – {state['them']}")
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth && +$('seek210').value>0"))
        self.js("$('slow210').click();$('prev210').click();$('next210').click();document.querySelector('.map210 button').click()")
        self.assertIn("1 /",self.js("$('index210').textContent"))
        self.assertEqual(self.js("$('xg210').textContent"),f"{state['track']['sh'][0][4]/100:.2f} xG")
        self.js("$('seek210').value=650;$('seek210').dispatchEvent(new Event('input'));frames79(60)")
        self.assertEqual(self.js("$('seek210').value"),'650')
        self.js("$('play210').click();frames79(100)")
        self.assertEqual(self.js("$('seek210').value"),'1000')
        self.assertEqual(state,self.js("L().live"))
        self.js("""$('back210').click();Math.random=rng210;document.querySelector('[data-speed="4"]').click();frames79(1100)""")
        report=self.js("g.reports78[0]")
        self.js("""g=before210;render();Math.random=seeded(378);kick(false,false,true)
                   $('auto79').click();document.querySelector('[data-speed="4"]').click();frames79(1100)""")
        for key in ('teams','plays','sh','goals'):
            self.assertEqual(report[key],self.js(f"g.reports78[0].{key}"))

    def test_replay210_reload_reduced_pause_and_decision(self):
        self.no_incidents()
        self.fixed_chances()
        self.page.emulate_media(reduced_motion="reduce")
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);Math.random=seeded(378);kick(false,false,true)
                   frames79(200);matchEngine.goal(L().live,1);save()""")
        state=self.js("L().live")
        self.assertTrue(state['track']['sh'])
        self.page.reload()
        self.live_clock()
        self.js("fixture();$('review210').click();frames79(20)")
        self.assertIn("Tái dựng",self.js("$('detail210').textContent"))
        self.assertEqual(self.js("$('seek210').value"),"1000")
        self.js("$('back210').click();frames79(40)")
        self.assertEqual(self.js("L().live"),state)
        self.js("""$('auto79').click();frames79(10);$('pause79').click();$('review210').click()
                   $('back210').click();frames79(100)""")
        self.assertEqual(self.js("L().live.track.minute"),9)
        self.js("$('pause79').click();frames79(100)")
        self.assertGreater(self.js("L().live.track.minute"),9)

    def test_broadcast120_names_replay_and_camera(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);Math.random=seeded(378);kick(false,false,true)
                   $('auto79').click()""")
        self.assertEqual(self.page.locator('.names120 text').count(), 22)
        self.assertEqual(self.page.locator('.player79').count(), 22)
        # Màn hình hẹp: camera theo bóng phóng to quanh bóng.
        self.js("frames79(20)")
        self.assertLess(self.js("document.querySelector('.field79').getAttribute('viewBox').split(' ').map(Number)[2]"), 500)
        seen = self.js("""() => { const out = {}
            for (let k = 0; k < 4000 && L().live; k++) {
                frames79(1)
                const b = document.querySelector('.banner120')?.textContent
                if (b && !out[b]) out[b] = [...document.querySelectorAll('.names120 text')].map(t => t.textContent).filter(Boolean)
                if (out['VÀO!']) break
            }
            return out }""")
        self.assertIn("PHÁT LẠI", seen)
        self.assertIn("VÀO!", seen)
        scorer = self.js("L().live.track.goals.at(-1)[2]").split(" ")[-1]
        self.assertIn(scorer, seen["VÀO!"])
        self.page.locator('#cam120').click()
        self.assertEqual(self.js("localStorage.getItem('fl-cam')"), "0")
        self.js("frames79(60)")
        self.assertEqual(self.js("document.querySelector('.field79').getAttribute('viewBox')"), "0.0 0.0 720.0 456.0")
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))

    def test_live79_deterministic_auto_and_quick(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);window.pre79=structuredClone(g)
                   window.reset79=()=>{Math.random=seeded(378)}
                   reset79();kick(false,false,true)
                   $('auto79').click()
                   document.querySelector('[data-speed="4"]').click()
                   frames79(1100);matchEngine.validate(g)""")
        result=self.js("g.reports78[0]")
        self.assertEqual(sum(t['pos'] for t in result['teams']),90)
        self.assertIn(len(result['plays']),[6,7,8,9])
        self.js("g=pre79;render()")
        # Same fixture and random stream, independent of browser animation.
        self.js("reset79();kick(true)")
        self.assertEqual(self.js("g.reports78[0].plays"),result["plays"])
        self.assertEqual(self.js("g.reports78[0].teams"),result["teams"])

    def test_live79_stop_on_close_bench_and_auto(self):
        self.fixed_chances()
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);L().start=false;rest(matchDay()-g.day)
                   kick(false,false,true);frames79(30);pop.close()""")
        minute=self.js("L().live.track.minute")
        self.assertGreater(minute,0)
        self.js("frames79(500)")
        self.assertEqual(self.js("L().live.track.minute"),minute)
        self.js("fixture()")
        self.assertEqual(self.page.locator('.mine79').count(),0)
        self.js("frames79(1200)")
        # V0.9.1: trận dừng ở giờ nghỉ để bạn nói chuyện trong phòng thay đồ, kể cả khi ngồi dự bị.
        self.assertEqual(self.js("L().live.track.minute"),45)
        self.assertEqual(self.page.locator('#decide79 button').count(),3)
        self.page.locator('#decide79 button').nth(2).click()
        self.assertEqual(self.js("L().live.track.ht"),4)
        self.js("frames79(1200)")
        self.assertEqual(self.js("L().live.track.minute"),63)
        self.assertEqual(self.page.locator('.mine79').count(),1)
        self.js("$('auto79').click();frames79(1500)")
        self.assertEqual(self.js("[...new Set(g.reports78[0].plays.map(p=>p.minute))]"),[63,77,89])

    def test_live79_extra_time_and_penalties(self):
        self.fixed_chances()
        self.no_incidents()
        self.live_clock()
        self.js("""sign(9,13);cupSkip(true);kick(false,false,true)
                   const a79=L().live
                   // Giữ bạn trên sân tới luân lưu: HLV không rút người vì điểm thấp.
                   while(a79.i<a79.times.length){a79.track.plays.forEach(p=>p.delta=Math.max(0,p.delta));a79.track.ob=Math.max(0,a79.track.ob);touchBall(0,true)}
                   while(a79.us!==a79.them)matchEngine.goal(a79,+(a79.us>a79.them))
                   Math.random=()=>.999;fixture();frames79(70)""")
        self.assertTrue(self.js("L().live.extra&&L().live.track.minute>90&&L().live.track.minute<120"))
        state=self.js("L().live")
        self.page.reload()
        self.live_clock()
        self.assertEqual(state,self.js("L().live"))
        self.js("""window.aDay79=g.day;const rng79=Math.random;Math.random=()=>.999
                   fixture();frames79(600);Math.random=rng79;matchEngine.validate(g)""")
        self.assertTrue(self.js("L().live.track.minute===120&&!!L().live.duel"))
        self.js("takeCupPenalty(0);frames79(100);matchEngine.validate(g)")
        self.assertEqual(self.js("[g.reports78.filter(r=>r.day===aDay79).length,g.cups.log.length,g.reports78[0].pk.length]"),[1,1,2])

    def test_live79_reduced_motion_and_goal(self):
        self.no_incidents()
        self.page.emulate_media(reduced_motion="reduce")
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false,false,true)
                   const random=Math.random
                   try{Math.random=()=>0;frames79(10)}finally{Math.random=random}""")
        self.assertEqual(self.page.locator('#score79').inner_text(),"1 – 0")
        # V0.9.2: BLV (tiếng Anh ở giải Anh) nhắc tên người ghi bàn.
        self.assertIn(self.js("L().live.track.goals.at(-1)[2]"), self.page.locator('#voice79').inner_text())
        ball=self.page.locator('.ball79')
        before=ball.get_attribute('transform')
        self.js("frames79(6)")
        self.assertEqual(ball.get_attribute('transform'),before)
        self.js("$('pause79').click();$('skip79').click();frames79(100)")
        self.assertEqual(self.js("round()"),1)

    def test_live79_validate_and_migrate(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false,false,true)
                   frames79(20);matchEngine.validate(g)""")
        self.assertTrue(self.js("""()=>{
            const bad=structuredClone(g)
            bad.league.live.live79.speed=10
            try{matchEngine.validate(bad)}catch{return true}
            return false
        }"""))
        self.js("""delete L().live.live79;fixture();touchBall(0)
                   localStorage.setItem('FL78-3',JSON.stringify(g))
                   localStorage.setItem('FL78-current','3')
                   localStorage.removeItem('FL210-current')""")
        old=self.js("L().live")
        self.page.reload()
        self.assertEqual(self.js("[active,L().live]"),[3,old])
        self.assertTrue(self.js("!!localStorage.getItem('FL78-3')&&!!localStorage.getItem('FL210-3')"))
        self.js("fixture()")
        self.assertEqual(self.page.locator('dialog button[onclick^="touchBall"]').count(),3+self.js("+!!matchEngine.options(L().live).special + !!fire194.button(L().live, matchEngine.options(L().live), '')"))

    def test_ui80_create_and_preview(self):
        self.page.fill("#name", "Trần Việt Dũng")
        self.page.fill("#no", "23")
        self.page.locator(".role80").last.click()
        self.page.locator("#f .sw").nth(2).click()
        self.assertEqual(self.page.locator("#caption").text_content(), "Trần Việt Dũng")
        self.assertEqual(self.page.locator("#num").text_content(), "23")
        self.assertEqual(self.page.locator("#back").text_content(), "DŨNG")
        self.assertEqual(self.page.locator(".role80[aria-pressed=true]").inner_text(), "Thủ môn")
        self.assertEqual(self.page.locator("#kit").get_attribute("fill"), self.js("colors[2]"))
        self.page.locator("#f .cta").click()
        self.assertEqual(self.js("[g.pos, g.color, +g.no]"), [3, 2, 23])
        self.assertEqual(self.page.locator(".trial80 .today").inner_text(), "1")
        self.page.keyboard.press("Escape")
        self.page.locator("#find80").click()
        self.page.fill("#query80", "doi hinh")
        self.assertTrue(self.page.locator("#links80 button").is_disabled())

    def test_ui80_navigation_and_search(self):
        self.js("sign(1,4)")
        self.page.locator(".pg7 button").nth(1).click()
        self.assertEqual(self.page.locator(".app:visible").count(), 12)
        self.assertTrue(self.page.locator('button[onclick="launch(23)"]').is_visible())
        self.page.keyboard.press("Control+k")
        self.assertEqual(self.js("document.activeElement.id"), "query80")
        self.page.fill("#query80", "DOI HINH")
        self.page.keyboard.press("Enter")
        self.assertEqual(self.page.locator("#title80").inner_text(), self.js("clubs[L().team]"))
        self.page.keyboard.press("Escape")
        self.page.locator("#find80").click()
        self.page.fill("#query80", "y te")
        self.page.locator("#links80 button").click()
        self.assertIn("Y tế", self.page.locator("#title80").inner_text())
        self.page.keyboard.press("Escape")
        self.assertEqual(self.page.locator(".pg7 [aria-pressed=true]").inner_text(), "Đời sống")

    def test_ui80_lock_and_theme(self):
        self.js("sign(1,4)")
        self.page.locator(".date80 button").first.click()
        self.assertFalse(self.page.locator(".ovr80").is_visible())
        self.page.locator('.locked button[onclick="wallpaper()"]').click()
        self.page.locator("dialog .w2").click()
        self.page.reload()
        self.assertTrue(self.page.locator("#panel.w2 .match80").is_visible())
        self.assertTrue(self.page.locator(".ovr80").is_visible())

    def test_ui80_responsive_dashboard_and_menus(self):
        self.page.fill("#name", "Nguyễn Trần Hoàng Phương")
        self.js("document.fonts.ready")
        widths = (320, 390, 768, 801, 1024, 1366)
        for playing in (False, True):
            if playing:
                self.js("sign(1,4);g.wallet=1900000009;render()")
            for width in widths:
                with self.subTest(width=width, playing=playing):
                    self.page.set_viewport_size({"width": width, "height": 844})
                    self.assertLessEqual(self.js("document.body.scrollWidth"), width)
                    self.assertTrue(self.js("""[...document.querySelectorAll(
                        '#panel,#poster80,.match80,.pages7,.pg7,.roles80,.fields80'
                    )].every(el=>el.scrollWidth<=el.clientWidth)"""))
                    self.assertEqual(self.js("""panel.getBoundingClientRect().top >=
                        document.getElementById('hero').getBoundingClientRect().bottom"""), width <= 800)
        self.page.set_viewport_size({"width": 320, "height": 660})
        for i in range(24):
            with self.subTest(menu=i):
                self.js("i => launch(i)", i)
                self.assertTrue(self.js("pop.open && pop.scrollWidth <= pop.clientWidth"))
                self.js("pop.close()")

    def test_ui80_resume_and_import_v79(self):
        self.no_incidents()
        self.live_clock()
        self.js("""sign(1,4);rest(matchDay()-g.day);kick(false,false,true);frames79(20)
                   localStorage.setItem('FL79-2',JSON.stringify(g))
                   localStorage.setItem('FL79-current','2')
                   localStorage.removeItem('FL210-current')""")
        old = self.js("({game:'Football Life',version:79,data:g})")
        self.page.reload()
        self.assertEqual(self.js("[active,L().live]"), [2, old["data"]["league"]["live"]])
        self.assertTrue(self.js("!!localStorage.getItem('FL79-2') && !!localStorage.getItem('FL210-2')"))
        self.page.locator("header .world").click()
        self.page.locator("input[type=file]").set_input_files({
            "name": "old.json", "mimeType": "application/json", "buffer": json.dumps(old).encode()
        })
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.assertEqual(self.js("[active,L().live]"), [1, old["data"]["league"]["live"]])
        self.page.locator(".dock .cta").click()
        self.assertTrue(self.page.locator("#live79").is_visible())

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
                    validateCups(g); validateNT(g); validateHonours(g); validateMedical(g);
                    const eligible = compIds.flatMap(c => leagueRows(seasonData(c))
                        .slice(0, quotas[c]).map(row => c*100 + row.id));
                    const all = g.cups.all;
                    const games = all.flatMap(d => d.rounds.flat());
                    const checks = {
                        drawOK,
                        participants: new Set(euro.ids).size === 36,
                        standings: euroTable().every(t => t.w+t.d+t.l === 8),
                        league: finished() && findPlayer(0).apps === L().rounds.filter(r=>!r.missed).length,
                        winners: all.every(d => d.ids.includes(d.champ)),
                        matchCounts: all.every((d,c) => d.rounds.flat().length ===
                            (c ? teams[c].length - 1 : 189)),
                        scores: games.every(m => Number.isFinite(m.x+m.y)),
                        appearances: games.filter(m => cupHas(m)).length === g.cups.log.length + medical().missed.filter(m=>m.key.startsWith("C")).length,
                        trophies: g.trophies === g.cups.log.filter(x => x.title).length + (g.cups.absentTitles?.length||0) +
                            Number(rank() === 1) + Number(ntSeason().games.some(m => m.title))
                    };
                    market(); nextYear(0);
                    checks.qualification = JSON.stringify(g.cups.all[0].ids) === JSON.stringify(eligible);
                    checks.archive = W().past.at(-1).cups.every(Boolean);
                    return checks;
                }""", country)
                self.assertEqual([key for key, ok in report.items() if not ok], [])

    # V0.8.1 • Dư luận và báo chí
    VI_MARKS = "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ"

    def opinion_match(self, **info):
        base = {"kind": "league", "rating": 6.5, "won": False, "lost": False, "hits": 0,
                "start": True, "rival": "Rival FC", "line": "Home FC 1 – 1 Rival FC"}
        self.js("i => opinion.match(i)", {**base, **info})

    def test_media81_abroad_press_writes_english(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3)")
        self.opinion_match(rating=9.2, won=True, hits=2, line="Chelsea 3 – 0 Rival FC")
        news = self.js("M().news.filter(n=>n.outlet!=null&&!n.h201).map(n=>({lang:n.lang,tag:n.tag,text:n.headline+' '+n.body,comments:n.comments}))")
        self.assertEqual(sorted(n["lang"] for n in news), ["en", "vi"])
        english = next(n for n in news if n["lang"] == "en")
        self.assertIn(english["tag"], self.js("press81.outlets.filter(o => o[1] === 'en').map(o => o[0])"))
        marks = lambda text: any(ch in self.VI_MARKS for ch in text.lower())
        self.assertFalse(marks(english["text"]), english["text"])
        self.assertGreater(len(english["comments"]), 0)
        for c in english["comments"]:
            # CĐV tuyển Việt Nam viết tiếng Việt dưới bài báo nước ngoài. Các nhóm còn lại viết tiếng Anh.
            if c["seg"] == 3:
                self.assertTrue(marks(c["msg"]) or c["name"] in self.js("press81.names.vi"), c)
            else:
                self.assertFalse(marks(c["msg"]), c)
                self.assertTrue(c["name"].startswith("@"), c)
            self.assertNotEqual(c["seg"], 4)
        self.assertEqual(len({c["msg"] for c in english["comments"]}), len(english["comments"]))

    def test_media81_vleague_stays_vietnamese(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0)")
        for rating in (9.1, 5.2, 9.4, 4.9):
            self.opinion_match(rating=rating, hits=2 if rating > 9 else 0)
            self.js("g.day+=7")
        langs = self.js("M().news.filter(n=>n.outlet!=null).map(n=>n.lang)")
        self.assertTrue(langs)
        self.assertEqual(set(langs), {"vi"})
        self.assertEqual(self.js("g.opinion.seg[5][0]"), 2)

    def test_media81_storylines_reload_and_cool_down(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        pressure = self.js("g.offPitch.pressure")
        for _ in range(3):
            self.opinion_match(rating=5.5, lost=True)
        state = self.js("g.opinion")
        self.assertEqual([s["type"] for s in state["stories"]], ["slump"])
        self.assertGreater(self.js("g.offPitch.pressure"), pressure)
        slump = self.js("M().news.filter(n=>n.outlet!=null&&n.lang==='vi').map(n=>n.headline)")
        heads = self.js("""[...Object.values(press81.articles.slump.vi), ...Object.values(voice200text.articles.slump.vi).flat()]
            .map(([h]) => h.replace('{p}', g.name).replace('{no}', g.no).replace('{n}', 3))""")
        self.assertTrue(any(h in slump for h in heads), slump)
        self.js("render()")
        self.page.reload()
        self.js("render()")
        self.assertEqual(self.js("g.opinion"), state)
        # Một trận hay chấm dứt khủng hoảng sớm. Không có trận nào thì mạch chuyện tự nguội theo ngày.
        self.opinion_match(rating=8, won=True, hits=1)
        self.assertEqual(self.js("g.opinion.stories.length"), 0)
        self.assertEqual(self.js("g.opinion.past[0].type"), "slump")
        self.js("opinion.rumor('Big Club FC')")
        self.assertEqual(self.js("g.opinion.stories[0].type"), "transfer")
        self.js("g.day+=11; render()")
        self.assertEqual(self.js("g.opinion.stories.length"), 0)
        self.assertEqual(self.js("g.opinion.past[0].type"), "transfer")
        self.js("opinion.open()")
        self.assertTrue(self.page.get_by_text("ĐÃ LẮNG XUỐNG").is_visible())

    def test_media81_former_fans_after_move(self):
        self.js("create(); $('name').value='Test Player'; sign(1,0); render()")
        self.js("g.opinion.seg[0][1]=40")
        # Chuyển sang đội cùng giải: CĐV cũ quay lưng mạnh hơn.
        self.js("L().team=5; configure(); seasonMedia('Arsenal')")
        o = self.js("g.opinion")
        self.assertEqual(o["former"], "Arsenal")
        self.assertEqual(o["formerLang"], "en")
        self.assertEqual(o["seg"][1], [27, -5])
        self.assertEqual(o["seg"][0], [40, 10])
        self.assertIn("move", [s["type"] for s in o["stories"]])
        langs = self.js("M().news.filter(n=>n.outlet!=null).map(n=>n.lang)")
        self.assertEqual(sorted(langs), ["en", "vi"])
        self.js("opinion.open()")
        self.assertTrue(self.page.get_by_text("CĐV CLB cũ").is_visible())
        self.assertTrue(self.page.get_by_text("Người hâm mộ Arsenal").is_visible())

    def test_media81_interviews_shape_press_relations(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        before = self.js("g.opinion.press")
        self.js("opinion.answered(0); opinion.answered(2)")
        after = self.js("g.opinion.press")
        # V0.20.0: 6 tòa soạn chuyên mục nối vào cuối, tính theo giọng gốc (lá cải, lá cải, chuyên môn).
        self.assertEqual([a - b for a, b in zip(after, before)], [6, 0, 1, 0, 0, 0, 6, 6, 0, 0, 0, 0])
        # Quan hệ quyết định câu chốt của bài báo: lạnh nhạt dưới 35, thân thiện từ 70.
        for rel, kind in ((20, 0), (90, 1)):
            self.js("r => { g.opinion.press = g.opinion.press.map(() => r); g.day += 14 }", rel)
            self.opinion_match(rating=5, lost=True, line="Home FC 0 – 3 Rival FC")
            body = self.js("M().news[0].body")
            tails = self.js("k => press81.tails.vi[k].map(t => t.replaceAll('{p}', g.name).replaceAll('{no}', g.no))", kind)
            self.assertTrue(any(body.endswith(t) for t in tails), body)

    def test_media81_ui_import_and_legacy(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3)")
        self.opinion_match(rating=9.2, won=True, hits=2, line="Chelsea 3 – 0 Rival FC")
        self.js("render(); hub(1)")
        self.assertTrue(self.page.locator(".filter81 button").nth(2).is_visible())
        self.page.locator(".filter81 button").nth(2).click()
        self.assertEqual(self.js("[...document.querySelectorAll('#pop .story small')].every(s=>s.textContent.includes('EN'))"), True)
        self.page.locator("#pop .story").first.click()
        self.assertTrue(self.page.get_by_text("BÌNH LUẬN • 4").is_visible())
        self.js("hub(0)")
        self.page.get_by_text("Dư luận ›").click()
        self.assertTrue(self.page.get_by_text("CÁC NHÓM KHÁN GIẢ").is_visible())
        # Nhập JSON V0.8.1 hợp lệ, rồi tệp hỏng phải bị từ chối mà không đổi dữ liệu.
        state = self.js("g.opinion")
        raw = self.js("({game:'Football Life',version:81,data:g})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v81.json", "mimeType": "application/json", "buffer": json.dumps(raw).encode()})
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.assertEqual(self.js("g.opinion"), state)
        for bad in ([500, 0], "seg"), ([{"type": "riot", "heat": 50}], "stories"), ({"vi": ["star", 4, 1]}, "last"):
            broken = json.loads(json.dumps(raw))
            if bad[1] == "seg":
                broken["data"]["opinion"]["seg"][0] = bad[0]
            else:
                broken["data"]["opinion"][bad[1]] = bad[0]
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("g.opinion"), state)
        # Bản V0.8.0 chưa có dư luận: nhập được và tự tạo trạng thái mới.
        legacy = json.loads(json.dumps(raw))
        legacy["version"] = 80
        del legacy["data"]["opinion"]
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v80.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertEqual(self.js("g.opinion.seg.length"), 6)
        self.assertEqual(self.js("g.opinion.stories"), [])
        self.assertTrue(self.js("!!localStorage.getItem('FL210-2')"))

    # V0.8.2 • Mạng xã hội
    def post(self, text="Buổi tập hôm nay rất tốt!", topic=0, tag=None, rnd=None):
        if rnd is not None:
            self.js("r => { window._rnd = Math.random; Math.random = () => r }", rnd)
        self.js("render(); hub(0)")
        self.page.locator("#pop .cta").click()
        self.page.locator("#topic").select_option(index=topic)
        self.page.locator("#captionText").fill(text)
        if tag is not None:
            self.page.locator("#tag82").select_option(label=tag)
        self.page.locator("#pop form .cta").click()
        if rnd is not None:
            self.js("Math.random = window._rnd")
        return self.js("M().feed.find(p => p.mine)")

    def test_social82_post_reach_and_comment_languages(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3)")
        post = self.post(rnd=0.99)
        self.assertFalse(post["viral"])
        self.assertEqual(post["topic"], 0)
        self.assertGreater(post["views"], post["likes"])
        self.assertGreaterEqual(post["shares"], 0)
        marks = lambda text: any(ch in self.VI_MARKS for ch in text.lower())
        for c in post["comments"]:
            if c.get("verified"):
                self.assertIn(c["kind"], ["club", "mate", "fanclub", "pundit"])
                continue
            # Chơi ở Anh: CĐV CLB, đối thủ và khán giả quốc tế viết tiếng Anh, CĐV tuyển và người xem trung lập viết tiếng Việt.
            expected = {0: "en", 2: "en", 3: "vi", 4: "vi", 5: "en"}[c["seg"]]
            self.assertEqual(c["lang"], expected, c)
            self.assertEqual(marks(c["msg"]), expected == "vi", c)
        self.assertIn("en", [c.get("lang") for c in post["comments"] if not c.get("verified")])
        # Bài lan truyền: lượt thích tăng mạnh, có bình luận về độ hot, được ghi vào thống kê.
        self.js("g.day++; render()")
        viral = self.post("Cuối tuần gặp nhau trên sân!", topic=2, rnd=0.01)
        self.assertTrue(viral["viral"])
        self.assertEqual(self.js("g.social82.viral") >= 1, True)
        self.assertIn("lan truyền", self.page.locator("#pop .media").inner_text())
        self.assertGreater(viral["likes"], post["likes"])
        self.assertTrue(all(c["lang"] == "en" for c in viral["comments"] if c.get("seg") == 0))

    def test_social82_trends_from_events_and_cool_down(self):
        self.js("create(); $('name').value='Nguyễn Minh Anh'; sign(1,3); render()")
        self.opinion_match(rating=9.2, won=True, hits=2, line="Chelsea 3 – 0 Rival FC")
        trends = self.js("g.social82.trends")
        tags = {t["tag"]: t for t in trends}
        self.assertIn("#MinhAnhĐỉnhNóc", tags)
        self.assertIn("#MinhAnhMasterclass", tags)
        self.assertEqual(tags["#MinhAnhMasterclass"]["lang"], "en")
        self.assertTrue(all(len(t["posts"]) == 3 for t in trends))
        self.js("render(); hub(0)")
        self.assertTrue(self.page.get_by_text("XU HƯỚNG").is_visible())
        self.js("feed82.view(0)")
        self.assertTrue(self.page.get_by_text("BÀI NỔI BẬT").is_visible())
        # Xu hướng không đổi khi tải lại, rồi nguội 8 điểm mỗi ngày.
        self.page.reload()
        self.js("render()")
        self.assertEqual(self.js("g.social82.trends"), trends)
        self.js("g.day += 3; render()")
        self.assertEqual(self.js("g.social82.trends.map(t=>t.heat)"), [t["heat"] - 24 for t in trends])
        self.js("g.day += 10; render()")
        self.assertEqual(self.js("g.social82.trends"), [])

    def test_social82_vleague_trends_stay_vietnamese(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        for rating in (9.3, 4.8):
            self.opinion_match(rating=rating, hits=2 if rating > 9 else 0)
            self.js("g.day += 15")
        self.assertEqual(set(self.js("g.social82.trends.map(t=>t.lang)")), {"vi"})
        self.assertFalse(self.js("M().feed.some(p=>p.acct===3)"))

    def test_social82_hashtag_post_and_negative_tags_hidden(self):
        self.js("create(); $('name').value='Nguyễn Minh Anh'; sign(9,0); render()")
        self.js("feed82.trend('streak','vi',{}); feed82.trend('slump','vi',{})")
        self.js("render(); hub(0)")
        self.page.locator("#pop .cta").click()
        options = self.page.locator("#tag82 option").all_inner_texts()
        self.assertEqual(options, ["Không gắn hashtag", "#PhongĐộMinhAnh"])
        self.js("pop.close()")
        before = self.js("g.social82.trends.find(t=>t.tag==='#PhongĐộMinhAnh').count")
        post = self.post(topic=1, tag="#PhongĐộMinhAnh", rnd=0.99)
        self.assertEqual(post["tags"], ["#PhongĐộMinhAnh"])
        self.assertGreater(self.js("g.social82.trends.find(t=>t.tag==='#PhongĐộMinhAnh').count"), before)
        self.js("render(); hub(0)")
        self.assertTrue(self.page.locator("#pop .tags82").first.is_visible())

    def test_social82_replies_shape_fans(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3); render()")
        self.post(rnd=0.99)
        self.js("""() => {
            const p = M().feed.find(p => p.mine)
            p.comments = [{name:'@hater', msg:'Less posting, more scoring.', neg:true, seg:0, lang:'en'},
                          {name:'Tuấn Bóng Đá', msg:'Idol gương mẫu ghê', neg:false, seg:3, lang:'vi'}]
            g.opinion.seg[0][1] = 0; g.opinion.seg[3][1] = 0; save()
        }""")
        pid = self.js("M().feed.find(p => p.mine).id")
        self.js("id => replyTo(id, 0)", pid)
        choices = self.page.locator("#pop .choice b, #pop button.choice strong, #pop .choice").all_inner_texts()
        joined = " ".join(choices)
        self.assertIn("Keyboard warriors", joined)
        self.assertIn("tiếng Anh", self.page.locator("#pop").inner_text())
        heat, pressure = self.js("[M().heat, g.offPitch.pressure]")
        self.js("Math.random = () => 0.99")
        self.js("id => sendReply(id, 0, 2)", pid)
        self.assertEqual(self.js("g.opinion.seg[0][1]"), -6)
        self.assertEqual(self.js("M().heat"), min(100, heat + 10))
        self.assertGreater(self.js("g.offPitch.pressure"), pressure)
        self.assertEqual(self.js("M().feed.find(p => p.mine).comments[0].reply"), "Keyboard warriors, as always. See you at the stadium 🙂")
        # Mỗi bài chỉ được trả lời một lần, và không thể đá xoáy một bình luận khen.
        self.js("id => sendReply(id, 1, 0)", pid)
        self.assertNotIn("reply", self.js("M().feed.find(p => p.mine).comments[1]"))
        self.js("() => { const p = M().feed.find(p => p.mine); p.replied = false }")
        self.js("id => sendReply(id, 1, 2)", pid)
        self.assertNotIn("reply", self.js("M().feed.find(p => p.mine).comments[1]"))
        self.js("id => sendReply(id, 1, 0)", pid)
        self.assertEqual(self.js("g.opinion.seg[3][1]"), 2)
        self.assertEqual(self.js("M().feed.find(p => p.mine).comments[1].reply"), "Cảm ơn bạn, mình sẽ cố gắng!")

    def test_social82_import_and_legacy(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3); render()")
        self.opinion_match(rating=9.2, won=True, hits=2, line="Chelsea 3 – 0 Rival FC")
        state = self.js("g.social82")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for bad in (("heat", 500), ("event", "riot"), ("tag", "no-hash")):
            broken = json.loads(json.dumps(raw))
            broken["data"]["social82"]["trends"][0][bad[0]] = bad[1]
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("g.social82"), state)
        legacy = json.loads(json.dumps(raw))
        legacy["version"] = 81
        del legacy["data"]["social82"]
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v81.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertEqual(self.js("g.social82.trends"), [])
        self.assertTrue(self.js("!!localStorage.getItem('FL210-2')"))

    # V0.8.3 • Tin nhắn
    def lucky(self, code):
        # Mọi xác suất đều trúng để biết chắc ai sẽ nhắn.
        self.js("c => { const r = Math.random; Math.random = () => 0.01; try { eval(c) } finally { Math.random = r } }", code)

    def chats(self):
        return self.js("R().all.filter(p => p.chat.length).map(p => ({id: p.id, name: p.name, role: p.role, lang: p.lang83 || null, chat: p.chat.map(c => c[1]), mine: p.chat.map(c => c[2])}))")

    def has_marks(self, text):
        return any(ch in self.VI_MARKS for ch in text.lower())

    def test_msg83_star_game_messages_abroad(self):
        self.js("create(); $('name').value='Nguyễn Minh Anh'; sign(1,3); g.agent=2; render()")
        before = {c["id"]: len(c["chat"]) for c in self.chats()}
        self.lucky("opinion.match({kind:'league',rating:9.2,won:true,lost:false,hits:2,start:true,rival:'Rival FC',line:'Chelsea 3 – 0 Rival FC'})")
        s = self.js("g.inbox83")
        # Tối đa 4 người nhắn sau một sự kiện, theo thứ tự ưu tiên của trận hay.
        # Chưa có người yêu nên vai partner bị bỏ qua.
        self.assertEqual([a["who"] for a in s["asks"]], ["parent", "group", "buddy", "agent"])
        self.assertEqual(s["today"], 4)
        new = {c["id"]: c for c in self.chats() if len(c["chat"]) > before.get(c["id"], 0)}
        self.assertEqual(len(new), 4)
        mates = self.js("mates().map(p => p.name)")
        for a in s["asks"]:
            c = new[a["pid"]]
            text = c["chat"][-1]
            self.assertNotRegex(text, r"\{\w+\}")
            if a["who"] == "parent":
                self.assertEqual(a["lang"], "vi")
                self.assertTrue(self.has_marks(text), text)
                self.assertIn("con", text.lower())
            else:
                # Đồng đội ở Anh và người đại diện nước ngoài nhắn tiếng Anh.
                self.assertEqual(a["lang"], "en")
                # Tên đồng đội nước ngoài có thể có dấu (José…), nên chỉ xét phần nội dung.
                body = text.split(": ", 1)[1] if a["who"] == "group" else text
                self.assertFalse(self.has_marks(body.replace("Minh Anh", "")), text)
            if a["who"] == "group":
                self.assertEqual(c["role"], "Nhóm")
                self.assertEqual(c["name"], "Chelsea • Squad chat")
                lines = c["chat"][-2:]
                self.assertEqual(len({l.split(": ")[0] for l in lines}), 2)
                self.assertTrue(all(l.split(": ")[0] in mates for l in lines))
            if a["who"] == "agent":
                self.assertEqual(c["name"], "Alex Costa")
        # Cùng ngày: người đã nhắn không nhắn lại, và cả ngày tối đa 6 tin.
        sizes = {c["id"]: len(c["chat"]) for c in self.chats()}
        self.lucky("opinion.scandal()")
        s = self.js("g.inbox83")
        self.assertLessEqual(s["today"], 6)
        self.assertEqual(s["got"], s["today"])
        for c in self.chats():
            if c["id"] in new and c["role"] != "Mẹ" and c["role"] != "Bố":
                self.assertEqual(len(c["chat"]), sizes[c["id"]], c["name"])
        # Bố nhắn sau trận thì mẹ nhắn khi có tranh cãi (hoặc ngược lại).
        parents = self.js("g.inbox83.asks.filter(a => a.who === 'parent').map(a => a.pid)")
        self.assertEqual(sorted(parents), [0, 1])
        self.lucky("inbox83.event('trophy'); inbox83.event('trophy')")
        self.assertEqual(self.js("g.inbox83.today"), 6)
        # Hộp thư báo số người chờ trả lời, và render nhiều lần không sinh thêm tin.
        count = self.js("R().all.reduce((n, p) => n + p.chat.length, 0)")
        self.js("render(); render(); messages()")
        self.assertEqual(self.js("R().all.reduce((n, p) => n + p.chat.length, 0)"), count)
        self.assertTrue(self.page.get_by_text("NGƯỜI ĐANG CHỜ BẠN TRẢ LỜI").is_visible())
        self.page.reload()
        self.js("render()")
        self.assertEqual(self.js("R().all.reduce((n, p) => n + p.chat.length, 0)"), count)

    def test_msg83_vleague_vietnamese_and_pronouns(self):
        self.js("create(); $('name').value='Nguyễn Minh Anh'; sign(9,0); g.agent=1; render()")
        self.lucky("for (let k = 0; k < 3; k++) opinion.match({kind:'league',rating:5,won:false,lost:true,hits:0,start:true,rival:'Rival FC',line:'Home FC 0 – 2 Rival FC'})")
        self.js("g.day++; render()")
        self.lucky("opinion.scandal()")
        self.js("g.day++; render()")
        self.lucky("opinion.rumor('Big Club FC')")
        for c in self.chats():
            for text in c["chat"]:
                self.assertNotRegex(text, r"\{\w+\}")
            if c["role"] in ("Nhóm", "Đại diện", "team") and c["lang"]:
                self.assertEqual(c["lang"], "vi")
        agent = next(c for c in self.chats() if c["role"] == "Đại diện")
        self.assertEqual(agent["name"], "Mai Linh")
        # Người đại diện là chị Mai Linh: xưng chị, gọi em.
        self.assertTrue(any("chị" in t.lower() or "em" in t.lower() for t in agent["chat"]), agent)
        group = next(c for c in self.chats() if c["role"] == "Nhóm")
        self.assertTrue(group["name"].startswith("Nhóm đội "))
        self.assertTrue(all(self.has_marks(t) for t in group["chat"]))
        # Tin chuyển nhượng nhắc đúng tên CLB đang quan tâm.
        self.assertTrue(any("Big Club FC" in t for t in agent["chat"]))
        # Nhóm chat và người đại diện không nằm trong danh bạ gia đình.
        self.js("directory(0)")
        names = self.page.locator("#pop .contact").all_inner_texts()
        self.assertFalse(any("Mai Linh" in n or "Nhóm đội" in n for n in names))

    def test_msg83_quick_replies_change_relationships(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); g.agent=1; render()")
        self.lucky("opinion.scandal()")
        agent = self.js("g.inbox83.asks.find(a => a.who === 'agent')")
        self.assertEqual(agent["ctx"], "drama")
        pid = agent["pid"]
        before = self.js("({trust: g.offPitch.trust[1], pressure: g.offPitch.pressure, home: g.opinion.seg[0][1]})")
        self.js("id => chatWith(id)", pid)
        self.assertTrue(self.page.get_by_text("TRẢ LỜI NHANH").is_visible())
        self.page.locator("#pop .choice").nth(2).click()
        after = self.js("({trust: g.offPitch.trust[1], pressure: g.offPitch.pressure, home: g.opinion.seg[0][1]})")
        self.assertEqual(after["trust"], max(0, before["trust"] - 6))
        self.assertEqual(after["pressure"], min(100, before["pressure"] + 3))
        self.assertEqual(after["home"], before["home"] - 2)
        chat = self.js("id => person(id).chat.slice(-2)", pid)
        self.assertEqual(chat[0][1], "Em sẽ nói thẳng, mặc kệ.")
        self.assertTrue(chat[0][2])
        self.assertFalse(chat[1][2])
        self.assertIsNone(self.js("id => inbox83.pending(id) || null", pid))
        self.assertFalse(self.page.get_by_text("TRẢ LỜI NHANH").is_visible())
        self.assertEqual(self.js("g.inbox83.answered"), 1)
        # Trả lời nhóm chat ảnh hưởng cả đội, bằng một nửa mức gắn bó.
        group = self.js("g.inbox83.asks.find(a => a.who === 'group')")
        if group:
            bonds = self.js("mates().map(p => p.bond)")
            self.js("id => inbox83.answer(id, 0)", group["pid"])
            self.assertEqual(self.js("mates().map(p => p.bond)"), [min(100, b + 2) for b in bonds])
            self.assertTrue(self.js("id => person(id).chat.at(-1)[1].includes(': ')", group["pid"]))
        # Câu hỏi chưa trả lời hết hạn sau 3 ngày.
        self.assertGreater(len(self.js("g.inbox83.asks")), 0)
        self.js("g.day += 4; render()")
        self.assertEqual(self.js("g.inbox83.asks"), [])
        self.assertEqual(self.js("g.inbox83.today"), 0)

    def test_msg83_move_and_injury(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,0); render()")
        self.js("mates().forEach(p => p.bond = 60)")
        self.lucky("L().team=5; configure(); seasonMedia('Arsenal')")
        former = self.js("g.inbox83.asks.find(a => a.who === 'former')")
        self.assertIsNotNone(former)
        self.assertEqual(former["lang"], "en")
        p = self.js("id => person(id)", former["pid"])
        self.assertEqual(p["club"], "Arsenal")
        self.assertIn(p["chat"][-1][1], [t.replace("{club}", self.js("homeClub()")) for t in self.js("inbox83text.lines.move.former.en")])
        self.assertFalse(self.has_marks(p["chat"][-1][1]))
        self.js("g.day += 1")
        self.lucky("newInjury(1, 'training')")
        asks = self.js("g.inbox83.asks.filter(a => a.ev === 'injury')")
        self.assertIn("parent", [a["who"] for a in asks])
        self.assertTrue(all(a["ctx"] == "hurt" for a in asks))

    def test_msg83_import_and_legacy(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3); g.agent=2; render()")
        self.lucky("opinion.scandal()")
        state = self.js("g.inbox83")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for bad in (("who", "stranger"), ("pid", 999), ("ctx", "good"), ("lang", "fr")):
            broken = json.loads(json.dumps(raw))
            broken["data"]["inbox83"]["asks"][0][bad[0]] = bad[1]
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("g.inbox83"), state)
        legacy = json.loads(json.dumps(raw))
        legacy["version"] = 82
        del legacy["data"]["inbox83"]
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v82.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertEqual(self.js("g.inbox83.asks"), [])
        self.assertTrue(self.js("!!localStorage.getItem('FL210-2')"))

    # V0.8.4 • Hệ quả
    def set_image(self, mood, rep, heat=0, scandal=0):
        self.js("""([mood, rep, heat, scandal]) => {
            g.opinion.seg.forEach(s => s[1] = mood); M().rep = rep; M().heat = heat
            g.opinion.stories = scandal ? [{id: ++g.opinion.id, type: 'scandal', heat: scandal, day: g.day, last: g.day, peak: scandal, peaked: scandal >= 70, data: {}}] : []
        }""", [mood, rep, heat, scandal])
        return self.js("fx84.image()")

    def test_fx84_image_shapes_offers_and_negotiation(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); g.agent=1; render(); fast(total())")
        self.assertTrue(self.js("finished()"))
        def offers():
            return self.js("""L().offers = null; getOffers().filter(d => d.kind === 'Chuyển nhượng' || d.kind === 'Chuyển nhượng tự do')
                .map(d => ({c: d.country, id: d.id, wage: d.wage}))""")
        self.js("g.offPitch.trust[1] = 50")
        self.assertEqual(self.set_image(0, 50), 0)
        self.assertEqual(self.js("[fx84.pull(), fx84.wage(), fx84.sponsor(), fx84.deal()]"), [0, 1, 1, 0])
        base, chance = offers(), self.js("chanceDeal()")
        ad = self.js("adFee(1)")
        # Được yêu mến: CLB tốt hơn (chỉ số nhỏ hơn), lương cao hơn, đàm phán và quảng cáo dễ hơn.
        self.assertGreaterEqual(self.set_image(100, 100), 90)
        self.assertEqual(self.js("fx84.pull()"), 3)
        good = offers()
        for a, b in zip(base, good):
            self.assertEqual(a["c"], b["c"])
            self.assertLessEqual(b["id"], a["id"])
        self.assertTrue(any(b["id"] < a["id"] for a, b in zip(base, good)))
        self.assertEqual(self.js("fx84.wage()"), 1.25)
        self.assertGreater(self.js("chanceDeal()"), chance)
        self.assertGreater(self.js("adFee(1)"), ad)
        # Scandal đang nóng: CLB lớn chùn tay, lương và quảng cáo giảm.
        self.assertLess(self.set_image(-100, 0, heat=100, scandal=90), -90)
        self.assertEqual(self.js("fx84.pull()"), -3)
        self.assertEqual(self.js("fx84.wage()"), 0.85)
        bad = offers()
        self.assertTrue(any(b["id"] > a["id"] for a, b in zip(base, bad)))
        self.assertLess(self.js("chanceDeal()"), chance)
        self.assertLess(self.js("adFee(1)"), ad)
        # Scandal từ 45 trở lên tự nó khiến CLB lớn chùn tay 2 bậc, dù hình ảnh chỉ hơi tiêu cực.
        self.assertGreater(self.set_image(0, 50, scandal=50), -30)
        self.assertEqual(self.js("fx84.pull()"), -2)
        self.set_image(0, 50, scandal=40)
        self.assertEqual(self.js("fx84.pull()"), 0)
        # Người đại diện rất tin bạn giới thiệu thêm một CLB tốt hơn.
        self.set_image(0, 50)
        self.assertFalse(self.js("L().offers = null; getOffers().some(d => d.agentPick)"))
        self.js("g.offPitch.trust[1] = 80")
        pickd = self.js("L().offers = null; getOffers().find(d => d.agentPick) || null")
        self.assertIsNotNone(pickd)
        self.assertEqual(pickd["kind"], "Đại diện giới thiệu")
        self.assertLess(pickd["id"], min(o["id"] for o in base if o["c"] == pickd["country"]))
        self.js("market()")
        self.assertTrue(self.page.get_by_text("Đại diện giới thiệu").first.is_visible())

    def test_fx84_sponsors_pull_out_and_flash_offers(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3); g.agent=2; render()")
        self.js("M().ad = {brand: 1, fee: 1000, done: 0, end: 5}")
        self.set_image(0, 50, scandal=60)
        rep = self.js("M().rep")
        self.lucky("opinion.scandal()")
        self.assertIsNone(self.js("M().ad"))
        self.assertEqual(self.js("M().rep"), rep - 3)
        self.assertIn("Mạch Sân rút hợp đồng", self.js("g.fx84.log[0]"))
        self.assertIn("tạm dừng hợp tác", self.js("M().news[0].headline"))
        # Hình ảnh tốt sau trận hay: lời mời chụp ảnh nhanh, người đại diện nhắn tin báo.
        self.js("g.day++; render()")
        self.set_image(60, 80)
        self.lucky("opinion.match({kind:'league',rating:9.3,won:true,lost:false,hits:2,start:true,rival:'R',line:'A 3 – 0 R'})")
        offer = self.js("g.fx84.offer")
        self.assertIsNotNone(offer)
        self.assertIn(offer["brand"], ["Volt Energy", "Pulse Audio", "QuickBite", "Northline Watches"])
        self.assertTrue(self.js("b => R().all.find(p => p.role === 'Đại diện').chat.some(c => c[1].startsWith(b))", offer["brand"]))
        self.js("render(); hub(3)")
        self.assertTrue(self.page.get_by_text("LỜI MỜI NHANH").is_visible())
        wallet, hour = self.js("[g.wallet, g.h]")
        self.js("fx84.take()")
        self.assertIsNone(self.js("g.fx84.offer"))
        self.assertEqual(self.js("g.h"), hour + 2)
        self.assertGreater(self.js("g.wallet"), wallet)
        # Lời mời hết hạn sau 5 ngày.
        self.js("g.day++; render()")
        self.lucky("fx84.event('viral')")
        self.assertIsNotNone(self.js("g.fx84.offer"))
        self.js("g.day += 6; render()")
        self.assertIsNone(self.js("g.fx84.offer"))
        self.assertTrue(self.js("g.fx84.log.slice(0, 3).some(t => t.includes('hết hạn'))"))

    def test_fx84_weekly_coach_family_and_agent(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); g.agent=1; render()")
        self.lucky("opinion.scandal()")
        self.set_image(0, 50, scandal=80)
        self.js("g.c = 60; feed82.replied && fx84.event('clapback')")
        self.js("person(0).bond = person(1).bond = 20; g.offPitch.trust[1] = 10")
        joy = self.js("R().joy")
        self.js("g.day = g.fx84.next; render()")
        # Scandal −3 và một lần đá xoáy −2 điểm HLV.
        self.assertEqual(self.js("g.c"), 55)
        self.assertEqual(self.js("g.fx84.coach"), -5)
        self.assertEqual(self.js("R().joy"), max(0, joy - 3))
        self.assertEqual(self.js("g.agent"), 0)
        self.assertTrue(self.js("R().all.find(p => p.role === 'Đại diện').chat.at(-1)[1].includes('kết thúc')"))
        self.assertIn("ngừng đại diện", self.js("g.fx84.log[0]"))
        # Kiểm tra hằng tuần không lặp lại khi render nhiều lần.
        state = self.js("[g.c, R().joy, g.fx84]")
        self.js("render(); render(); g.day++; render()")
        self.assertEqual(self.js("[g.c, R().joy, g.fx84.log]"), [state[0], state[1], state[2]["log"]])
        # CĐV nhà yêu mến, không ồn ào: HLV +1.
        self.set_image(60, 60)
        self.js("g.day = g.fx84.next; render()")
        self.assertEqual(self.js("g.c"), 56)
        self.js("fx84.open()")
        self.assertTrue(self.page.get_by_text("ĐANG TÁC ĐỘNG TỚI SỰ NGHIỆP").is_visible())

    def test_fx84_family_speeds_recovery(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("person(0).bond = person(1).bond = 70")
        self.assertEqual(self.js("fx84.recovery()"), 0)
        self.js("newInjury(1, 'training')")
        self.assertEqual(self.js("injury().until - injury().day"), 18)
        self.js("g.day += 30; person(0).bond = person(1).bond = 95")
        self.assertEqual(self.js("fx84.recovery()"), 0.1)
        self.js("newInjury(1, 'training')")
        self.assertEqual(self.js("injury().until - injury().day"), 16)
        self.assertIn("gia đình giúp nhanh hơn 2 ngày", self.js("R().book[0][2]"))
        self.js("validateMedical(g)")

    def test_fx84_import_and_legacy(self):
        self.js("create(); $('name').value='Test Player'; sign(1,3); render()")
        self.set_image(60, 80)
        self.lucky("fx84.event('viral')")
        state = self.js("g.fx84")
        self.assertIsNotNone(state["offer"])
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for bad in (("brand", "Fake Corp"), ("fee", -5), ("lang", "fr")):
            broken = json.loads(json.dumps(raw))
            broken["data"]["fx84"]["offer"][bad[0]] = bad[1]
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("g.fx84"), state)
        legacy = json.loads(json.dumps(raw))
        legacy["version"] = 83
        del legacy["data"]["fx84"]
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v83.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertIsNone(self.js("g.fx84.offer"))
        self.assertTrue(self.js("!!localStorage.getItem('FL210-2')"))

    # V0.9.0 • Lõi trận đấu
    def seed90(self, test):
        # Chọn seed cho trận đang đá sao cho các lần rút ngẫu nhiên theo seed thỏa điều kiện `test`.
        self.js("""t => { const s = L().live.track, ok = new Function('seeded', 'seed', 'i', 'return ' + t)
            for (let x = 1; x < 5000; x++) if (ok(seeded, x, L().live.i)) { s.seed = x; return x }
            throw Error('no seed') }""", test)

    def test_match90_named_squads_and_goals(self):
        self.no_incidents()
        self.js("create(); $('name').value='Nguyễn Minh Anh'; sign(1,3); rest(matchDay()-g.day); kick(false)")
        s = self.js("L().live.track")
        self.assertEqual(s["v"], 9)
        self.assertEqual([len(s["sq"][0]), len(s["sq"][1])], [10, 11])
        self.assertEqual(s["tn"], self.js("[homeClub(), nextRival()]"))
        # Đồng đội là cầu thủ thật trong đội hình xuất phát của CLB, đối thủ là đội hình của đội khách.
        xi = self.js("shapeFor(L().team).slice(0,11).map((_,k)=>playerInfo(1,L().team,k).name.replaceAll('_',' '))")
        self.assertTrue(all(n in xi for n, _ in s["sq"][0]))
        self.assertEqual(sum(1 for _, pos in s["sq"][1] if pos == 3), 1)
        # Đá nhanh vài trận: mọi bàn thắng đều có tên, đúng đội và khớp tỷ số.
        self.js("touchBall(2); while(L().live) { const a = L().live; if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        for _ in range(6):
            r = self.js("g.reports78[0]")
            ours = [n for n, _ in r["goals"] and [(x[2], x[1]) for x in r["goals"] if x[1] == 0]]
            self.assertEqual(len([x for x in r["goals"] if x[1] == 0]), r["score"][0])
            self.assertEqual(len([x for x in r["goals"] if x[1] == 1]), r["score"][1])
            for m, team, name, assist in r["goals"]:
                self.assertTrue(name)
                self.assertNotEqual(name, assist)
                if team == 1:
                    self.assertTrue(any(name in e and r["them"] in e for e in r["events"]) or any(name in e for e in r["events"]))
            if r["score"][0] + r["score"][1]:
                break
            self.js("g.day = matchDay(); kick(true)")
        self.js("matchEngine.report()")
        if r["goals"]:
            self.assertTrue(self.page.get_by_text("BÀN THẮNG").is_visible())
        self.assertTrue(self.page.get_by_text("Thế trận").first.is_visible())
        self.assertTrue(self.page.get_by_text("Đóng góp không bóng").is_visible())
        self.assertTrue(self.js("matchEngine.validate(g) ?? true"))

    def test_match90_momentum_stamina_and_context(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,4); rest(matchDay()-g.day); kick(false)")
        s = self.js("L().live.track")
        # Thể lực giảm theo phút đã đá và theo những lựa chọn tốn sức.
        st = self.js("matchEngine.stamina(L().live)")
        self.assertLessEqual(st, s["st0"])
        self.js("L().live.track.ex += 7")
        self.assertEqual(self.js("matchEngine.stamina(L().live)"), max(0, st - 7))
        self.js("L().live.track.ex -= 7")
        # Thế trận nguội dần về 0 mỗi phút.
        self.js("const r = Math.random; Math.random = () => .99; try { const a = L().live; a.track.mo = 40; a.track.home = 0; a.us = a.them = 0; matchEngine.advance(a, a.track.minute + 1) } finally { Math.random = r }")
        self.assertEqual(self.js("L().live.track.mo"), 36)
        rates = lambda: self.js("matchEngine.options(L().live).rates.slice(0,3)")
        # Pha rê bóng: bối cảnh cộng thẳng (cú dứt điểm được giảm theo xG từ V0.18.9).
        self.js("const a = L().live; a.track.cx = []; a.track.deck[a.i] = 4")
        self.js("L().live.track.mo = 0")
        base = rates()
        # Thế trận nghiêng về đội bạn giúp mọi lựa chọn dễ hơn, đội kia ép thì khó hơn.
        self.js("L().live.track.mo = 60")
        self.assertEqual(rates(), [min(97, max(5, r + 5)) for r in base])
        self.js("L().live.track.mo = -60")
        self.assertEqual(rates(), [min(97, max(5, r - 5)) for r in base])
        self.js("L().live.track.mo = 0")
        # Đuối sức: kỹ năng giảm.
        self.js("L().live.track.st0 = 20")
        self.assertEqual(self.js("matchEngine.options(L().live).tags.includes('tired')"), True)
        self.assertTrue(all(t <= b for t, b in zip(rates(), base)))
        self.assertLess(sum(rates()), sum(base))
        self.js("L().live.track.st0 = 100")
        # Phút 89 đang thua: liều +5, chắc chắn −5, câu dẫn nói về bàn gỡ.
        self.js("const a = L().live; a.i = a.times.length - 1; a.track.deck[a.i] = 4; a.track.plays = a.track.plays.concat(Array(a.i).fill(0).map(() => ({minute: 1, x: 1, y: 1, type: 'pass', ok: true, label: 'x', delta: 0, msg: 'x'}))); a.track.minute = 89; a.them = 1")
        o = self.js("matchEngine.options(L().live)")
        self.assertIn("chasing", o["tags"])
        self.assertTrue(any(t in o["prompt"] for t in ["bàn gỡ", "khán đài thúc giục"]))
        self.js("L().live.them = 0; L().live.us = 1")
        p = self.js("matchEngine.options(L().live)")
        self.assertIn("protecting", p["tags"])
        self.assertEqual(o["rates"][1] - p["rates"][1], 10)
        self.assertEqual(p["rates"][2] - o["rates"][2], 10)
        # Đóng góp không bóng được cộng vào điểm cá nhân.
        self.js("L().live.track.plays.forEach(p => p.delta = 0); L().live.track.ob = 0")
        self.assertEqual(self.js("matchEngine.grade(L().live)"), 6.1)
        self.js("L().live.track.ob = 50")
        self.assertEqual(self.js("matchEngine.grade(L().live)"), 6.6)

    def test_match90_chain_and_special_moves(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,4); g.trick = 5; g.weak = 5; rest(matchDay()-g.day); kick(false)")
        self.js("L().live.track.deck[0] = 4")
        o = self.js("matchEngine.options(L().live)")
        self.assertEqual(o["kind"], "dribble")
        self.assertIn("Elastico", o["special"])
        self.assertEqual(len(o["rates"]), 4)
        self.js("fixture()")
        self.assertEqual(self.page.locator('dialog button[onclick="touchBall(3)"]').count(), 1)
        self.seed90("seeded(seed + Math.imul(i + 1, 32452843))() < .6")
        times = self.js("L().live.times.slice()")
        self.js("const r = Math.random; Math.random = () => .01; try { touchBall(3, true) } finally { Math.random = r }")
        a = self.js("L().live")
        play = a["track"]["plays"][0]
        self.assertTrue(play["ok"])
        self.assertIn("Elastico", play["label"])
        self.assertIn("Bóng vẫn trong chân bạn", play["msg"])
        # Pha nối tiếp chèn vào cùng phút, là tình huống dứt điểm hoặc chuyền quyết định.
        self.assertEqual(a["times"], [times[0]] + times)
        self.assertEqual(a["track"]["cx"], [1])
        n = self.js("matchEngine.options(L().live)")
        self.assertIn("chain", n["tags"])
        self.assertIn(n["kind"], ["finish", "pass"])
        self.assertTrue(n["special"] == "" or "chân không thuận" in n["special"] or "Động tác" in n["special"])
        self.js("matchEngine.validate(g); save()")
        state = self.js("L().live")
        self.page.reload()
        self.assertEqual(self.js("L().live"), state)
        self.assertEqual(self.js("matchEngine.options(L().live).prompt"), n["prompt"])

    def test_match90_cards_during_the_match(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; $('pos').selectedIndex = 2; sign(1,4); rest(matchDay()-g.day); kick(false)")
        prep = "L().live.track.deck[0] = 0; L().live.track.deck[1] = 2"
        self.js(prep)
        self.assertEqual(self.js("matchEngine.options(L().live).kind"), "duel")
        # Thẻ trong trận đi qua medicalRoll nên no_incidents() tắt được, kể cả khi seed vốn rút ra thẻ.
        self.seed90("seeded(seed + Math.imul(i + 1, 32452843))() < .35")
        self.js("const r = Math.random; Math.random = () => .99; try { touchBall(1, true) } finally { Math.random = r }")
        self.assertEqual(self.js("[L().live.track.plays[0].ok, L().live.track.yc, medical().cards.length]"), [False, 0, 0])
        # Tải lại về trước pha đó (pha tự động chưa được lưu), rồi bật sự cố cho hai pha.
        self.page.reload()
        self.assertEqual(self.js("L().live.i"), 0)
        self.js(prep + "; medicalRoll = () => true")
        self.seed90("seeded(seed + Math.imul(i + 1, 32452843))() >= .08")
        c = self.js("g.c")
        self.js("const r = Math.random; Math.random = () => .99; try { touchBall(1, true) } finally { Math.random = r }")
        self.assertEqual(self.js("[L().live.track.yc, medical().cards.map(x => x.type)]"), [1, [0]])
        # Lựa chọn liều tốn thêm thể lực.
        self.assertEqual(self.js("L().live.track.ex"), 3)
        self.assertIn("🟨", self.js("L().live.track.plays[0].msg"))
        self.assertFalse(self.js("!!L().live.off"))
        self.js("const r = Math.random; Math.random = () => .99; try { touchBall(1, true) } finally { Math.random = r }")
        self.assertEqual(self.js("medical().cards.map(x => x.type)"), [0, 1])
        self.assertTrue(self.js("L().live.off && L().live.sentOff"))
        self.assertIn("🟥", self.js("L().live.track.plays[1].msg"))
        self.assertLess(self.js("L().live.track.mo"), 0)
        # Bị đuổi: các pha còn lại tự bỏ qua, không có thêm thẻ ở phút 90.
        self.js("fixture()")
        r = self.js("g.reports78[0]")
        self.assertTrue(r["off"])
        self.assertTrue(all(p["label"] == "Đã rời sân" for p in r["plays"][2:]))
        self.assertEqual(self.js("medical().cards.length"), 2)
        self.assertEqual(self.js("banned('L1')"), 1)
        self.assertLess(self.js("g.c"), c)

    def test_match90_live_validation(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,4); rest(matchDay()-g.day); kick(false); touchBall(0); slots()")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        before = self.js("L().live")
        for path, value in ((("mo",), 99), (("sq", 0), []), (("cx",), [5]), (("goals",), [[10, 2, "X", ""]]), (("seed",), 0)):
            broken = json.loads(json.dumps(raw))
            t = broken["data"]["league"]["live"]["track"]
            if len(path) == 2:
                t[path[0]][path[1]] = value
            else:
                t[path[0]] = value
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("L().live"), before)
        # Trận đang đá dở từ bản cũ (không có v) vẫn đi theo đường V0.7.8.
        legacy = json.loads(json.dumps(raw))
        t = legacy["data"]["league"]["live"]["track"]
        for k in ("v", "seed", "mo", "mh", "goals", "ob", "obn", "yc", "ex", "used", "cx", "home", "st0", "dr", "tn", "sq", "base"):
            del t[k]
        legacy["version"] = 84
        legacy["data"]["league"]["live"]["times"] = [x for j, x in enumerate(legacy["data"]["league"]["live"]["times"]) if j not in raw["data"]["league"]["live"]["track"]["cx"]]
        legacy["data"]["league"]["live"]["track"]["plays"] = t["plays"][:legacy["data"]["league"]["live"]["i"]]
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v84.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertIsNone(self.js("L().live.track.v ?? null"))
        self.js("while(L().live) { const a = L().live; if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        self.assertIsNone(self.js("g.reports78[0].v ?? null"))
        self.js("matchEngine.validate(g)")

    # V0.9.1 • Chỉ đạo trong trận
    def start91(self, pos=0, live=False):
        self.no_incidents()
        self.fixed_chances()
        self.js(f"create(); $('name').value='Test Player'; $('pos').selectedIndex = {pos}; sign(1,4); rest(matchDay()-g.day); kick(false{',false,true' if live else ''})")

    def test_match91_roles(self):
        self.fixed_chances()
        self.start91()
        self.assertEqual(self.page.locator('.ord91 button[aria-pressed="true"]').inner_text(), "Giữ vị trí")
        self.js("const a = L().live; a.track.cx = []; a.track.deck[a.i] = 4")
        r0 = self.js("matchEngine.options(L().live).rates.slice(0,3)")
        self.js("matchEngine.setRole(1)")
        r1 = self.js("matchEngine.options(L().live).rates.slice(0,3)")
        self.assertEqual([b - a for a, b in zip(r0, r1)], [2, 4, -3])
        self.assertEqual(self.page.locator('.ord91 button[aria-pressed="true"]').inner_text(), "Dâng cao")
        s = self.js("L().live.track")
        self.assertEqual([s["role"], s["rl"]], [1, [[9, 1]]])
        self.assertIn("9′ • Bạn chuyển sang dâng cao.", self.js("L().live.events"))
        # Đổi sang vai trò đang dùng thì không ghi gì thêm.
        self.assertFalse(self.js("matchEngine.order(L().live, 1)"))
        # Pressing: tốn 0,2 điểm thể lực mỗi phút và đẩy thế trận lên 1 mỗi phút.
        self.js("matchEngine.order(L().live, 2)")
        self.js("const r = Math.random; Math.random = () => .99; try { const a = L().live; a.track.mo = 0; a.track.home = 0; a.track.rx = 0; matchEngine.advance(a, a.track.minute + 10) } finally { Math.random = r }")
        self.assertEqual(self.js("L().live.track.rx"), 20)
        self.assertGreater(self.js("L().live.track.mo"), 0)
        st = self.js("matchEngine.stamina(L().live)")
        self.js("L().live.track.rx = 0")
        self.assertEqual(self.js("matchEngine.stamina(L().live)"), min(100, st + 2))
        # Giữ vị trí: không tốn thêm sức, thế trận đứng yên khi không có gì xảy ra.
        self.js("matchEngine.order(L().live, 0)")
        self.js("const r = Math.random; Math.random = () => .99; try { const a = L().live; a.track.mo = 0; matchEngine.advance(a, a.track.minute + 5) } finally { Math.random = r }")
        self.assertEqual(self.js("[L().live.track.rx, L().live.track.mo]"), [0, 0])
        # Tối đa 8 lần đổi mỗi trận.
        self.js("for (let k = 0; k < 10; k++) matchEngine.order(L().live, (L().live.track.role + 1) % 3)")
        self.assertEqual(len(self.js("L().live.track.rl")), 8)
        self.js("matchEngine.validate(g)")

    def test_match91_pressing_card_risk(self):
        self.start91(pos=2)
        self.js("L().live.track.deck[0] = 0; matchEngine.order(L().live, 2); window.cards91 = []; matchCardRoll = c => (cards91.push(c), false); 0")
        self.assertEqual(self.js("matchEngine.options(L().live).kind"), "duel")
        self.js("const r = Math.random; Math.random = () => .99; try { touchBall(1, true) } finally { Math.random = r }")
        self.assertEqual(self.js("cards91"), [45])

    def test_match91_halftime_talk(self):
        self.start91()
        self.js("for (const p of mates()) p.bond = 50; while (L().live.times[L().live.i] < 45) touchBall(0, true); save(); fixture()")
        self.assertEqual(self.js("L().live.track.minute"), 45)
        self.page.get_by_text("Phòng thay đồ. Bạn muốn nói gì với cả đội?").wait_for(timeout=3000)
        self.assertEqual(self.page.locator('dialog button[onclick^="matchEngine.speak"]').count(), 3)
        self.assertIn("Tiếng nói của bạn", self.page.locator('button[onclick="matchEngine.speak(1)"]').inner_text())
        # Giữ bản sao trận ở giờ nghỉ để thử từng cách nói (speak() lưu ngay).
        self.js("window.snap91 = JSON.stringify(L().live); 0")
        reset = "L().live = JSON.parse(snap91); for (const p of mates()) p.bond = 50; 0"
        # Phòng thay đồ hưởng ứng: thế trận +14, HLV +2, gắn bó +1.
        self.seed91("seeded(seed + 356455)() < .05")
        before = self.js("[L().live.track.mo, L().live.trust]")
        self.page.locator('button[onclick="matchEngine.speak(1)"]').click()
        self.assertEqual(self.js("[L().live.track.ht, L().live.track.mo, L().live.trust]"), [2, min(60, before[0] + 14), before[1] + 2])
        self.assertTrue(self.js("mates().every(p => p.bond === 51)"))
        self.assertFalse(self.js("matchEngine.talkDue(L().live)"))
        self.page.get_by_text("Vào hiệp hai →").click()
        self.assertGreater(self.js("L().live.track.minute"), 45)
        # Đồng đội phật ý.
        self.js(reset)
        self.assertEqual(self.js("[L().live.track.minute, L().live.track.ht ?? null]"), [45, None])
        self.seed91("seeded(seed + 356455)() > .95")
        before = self.js("[L().live.track.mo, L().live.trust]")
        self.js("matchEngine.speak(1)")
        self.assertEqual(self.js("[L().live.track.ht, L().live.track.mo, L().live.trust]"), [3, max(-60, before[0] - 6), before[1] - 1])
        self.assertTrue(self.js("mates().every(p => p.bond === 48)"))
        # Im lặng hồi sức: +8 thể lực.
        self.js(reset)
        st = self.js("matchEngine.stamina(L().live)")
        self.js("matchEngine.speak(2)")
        self.assertEqual(self.js("[L().live.track.ht, matchEngine.stamina(L().live)]"), [4, min(100, st + 8)])
        self.js("while (L().live) { const a = L().live; if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        self.js("matchEngine.report()")
        self.assertTrue(self.page.get_by_text("Im lặng hồi sức").is_visible())
        # Mô phỏng nhanh: không ai phát biểu.
        self.js("g.day = matchDay(); kick(true)")
        self.assertEqual(self.js("g.reports78[0].ht"), 0)

    def seed91(self, test):
        self.js("""t => { const s = L().live.track, ok = new Function('seeded', 'seed', 'return ' + t)
            for (let x = 1; x < 5000; x++) if (ok(seeded, x)) { s.seed = x; return x }
            throw Error('no seed') }""", test)

    def test_match91_substitutions(self):
        self.fixed_chances()
        self.start91()
        # Còn khỏe thì không xin ra được.
        self.assertFalse(self.js("matchEngine.canLeave(L().live)"))
        self.assertEqual(self.page.locator('.leave91').count(), 0)
        self.js("L().live.track.st0 = 30; fixture()")
        self.assertTrue(self.js("matchEngine.canLeave(L().live)"))
        st = self.js("matchEngine.stamina(L().live)")
        self.assertLess(st, 35)
        # Rời sân thì các pha còn lại tự bỏ qua và trận kết thúc ngay.
        # Thể lực dừng giảm sau khi rời sân. Nguy cơ chấn thương sau trận giảm 40%.
        self.js("window.rolls91 = []; medicalRoll = c => (rolls91.push(c), false); window.risk91 = injuryRisk(0); 0")
        self.page.locator('.leave91').click()
        self.page.get_by_text("Xin thay người").click()
        self.assertIsNone(self.js("L().live"))
        r = self.js("g.reports78[0]")
        self.assertTrue(any("xin rời sân. HLV đồng ý vì bạn đã quá mệt." in e for e in r["events"]))
        self.assertEqual(r["st"], st)
        self.assertEqual(r["out"], [9, 0])
        self.assertTrue(all(p["label"] == "Đã rời sân" for p in r["plays"]))
        self.assertIn(round(self.js("risk91") * .6, 6), [round(x, 6) for x in self.js("rolls91")])
        self.js("matchEngine.report()")
        self.assertTrue(self.page.get_by_text("9′ · Bạn xin ra").is_visible())

    def test_match91_coach_takes_you_off(self):
        self.fixed_chances()
        self.start91()
        self.js("while (L().live.times[L().live.i] <= 61) touchBall(0, true)")
        self.js("const s = L().live.track; s.plays.forEach(p => p.delta = 0); s.ob = -80; s.st0 = 100")
        self.assertIn("HLV đang cho người khởi động", self.js("matchEngine.pulse(L().live)"))
        trust = self.js("L().live.trust")
        self.js("touchBall(0, true)")
        a = self.js("L().live")
        self.assertEqual(a["track"]["out"], [70, 1])
        self.assertTrue(a["off"])
        self.assertEqual(a["trust"], trust - 1)
        self.assertEqual(a["track"]["plays"][-1]["label"], "Đã rời sân")
        self.assertTrue(any("HLV rút Test Player ra nghỉ sau màn trình diễn kém." in e for e in a["events"]))
        self.js("matchEngine.validate(g); while (L().live) { const a = L().live; if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        # Dự bị vào sân phút 60 thì không bị rút ở phút 70 dù chơi kém.
        self.js("rest(matchDay() - g.day); g.c = 0; kick(false); const a = L().live; while (a.times[a.i] < 70) touchBall(0, true); a.track.plays.forEach(p => p.delta = 0); a.track.ob = -80")
        self.assertEqual(self.js("[L().live.start, L().live.track.minute]"), [False, 63])
        self.assertLess(self.js("matchEngine.grade(L().live)"), 5.4)
        self.js("touchBall(0, true)")
        self.assertGreater(self.js("L().live.track.minute"), 70)
        self.assertEqual(self.js("[L().live.off ?? false, L().live.track.out ?? null]"), [False, None])

    def test_match91_live_orders_and_validation(self):
        self.start91(live=True)
        self.live_clock()
        self.page.locator('#ord91 [data-ord="2"]').click()
        self.assertEqual(self.js("L().live.track.role"), 2)
        self.assertEqual(self.page.locator('#ord91 [aria-pressed="true"]').inner_text(), "Pressing")
        state = self.js("L().live")
        self.page.reload()
        self.assertEqual(self.js("L().live"), state)
        self.js("slots()")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda t, a: t.update(role=5), lambda t, a: t.update(role=1),
                       lambda t, a: t.update(rl=[[0, 2], [0, 2]], role=2), lambda t, a: t.update(out=[9, 0]),
                       lambda t, a: t.update(ht=9), lambda t, a: t.update(rx=999)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"]["league"]["live"]["track"], broken["data"]["league"]["live"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("L().live"), state)
        # Trận dở từ V0.9.0 (không có trường chỉ đạo) vẫn nhập được và chơi tiếp.
        old = json.loads(json.dumps(raw))
        t = old["data"]["league"]["live"]["track"]
        for k in ("role", "rl", "rx"):
            t.pop(k, None)
        old["version"] = 90
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v90.json", "mimeType": "application/json", "buffer": json.dumps(old).encode()})
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=4000)
        self.assertIsNone(self.js("L().live.track.role ?? null"))
        self.js("delete L().live.live79; while (L().live) { const a = L().live; if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        self.assertEqual(self.js("g.reports78[0].rl"), [])
        self.js("matchEngine.validate(g)")

    # V0.9.2 • Tường thuật và phân tích
    def play92(self, league):
        self.no_incidents()
        self.js(f"create(); $('name').value='Test Player'; sign({league},3); rest(matchDay()-g.day); kick(false)")
        self.js("while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        return self.js("g.reports78[0]")

    def test_match92_commentary_language(self):
        self.fixed_chances()
        # Giải nước ngoài: BLV đài sở tại nói tiếng Anh. V.League: BLV Việt Nam.
        r = self.play92(1)
        self.assertEqual(r["cl"], "en")
        self.assertIn(self.js("commentary92.name('en', g.reports78[0].blv)"), r["cm"][0][1])
        self.assertTrue(any(t.startswith(("That is 90 minutes", "Half-time")) for _, t in r["cm"]))
        # Câu tiếng Anh không có dấu tiếng Việt, sau khi bỏ tên cầu thủ (CLB nước ngoài có thể có cầu thủ Việt Nam).
        names = [n for t in r["pr"] for n, _, _ in t]
        def plain(t):
            for n in names:
                t = t.replace(n, "")
            return t
        self.assertFalse(any(self.has_marks(plain(t)) for _, t in r["cm"]), r["cm"])
        # Mỗi bàn thắng có một dòng bình luận nhắc đúng người ghi bàn.
        for m, team, name, _ in r["goals"]:
            self.assertTrue(any(mm == m and name in t for mm, t in r["cm"]), name)
        r = self.play92(9)
        self.assertEqual(r["cl"], "vi")
        self.assertTrue(r["cm"][0][1].startswith(("Xin chào quý vị", "Tiếng còi khai cuộc")))
        self.assertTrue(any(t.startswith("Hết 90 phút") for _, t in r["cm"]))
        self.js("matchEngine.validate(g)")

    def test_match92_ratings_shots_and_report(self):
        r = self.play92(1)
        self.assertEqual([len(r["pr"][0]), len(r["pr"][1])], [10, 11])
        self.assertTrue(all(3 <= v <= 10 for t in r["pr"] for _, _, v in t))
        # Người xuất sắc nhất là điểm cao nhất trong 22 cầu thủ và bạn.
        best = max([("Test Player", r["rating"])] + [(n, v) for t in r["pr"] for n, _, v in t], key=lambda x: x[1])
        self.assertEqual(r["star"][1], best[1])
        # Mỗi cú sút có một chấm trên bản đồ, đúng số bàn thắng mỗi đội.
        self.assertEqual(len(r["sh"]), r["teams"][0]["shots"] + r["teams"][1]["shots"])
        for team in (0, 1):
            self.assertEqual(sum(1 for x in r["sh"] if x[1] == team and x[5] == 2), r["score"][team])
        self.js("matchEngine.report()")
        self.assertTrue(self.page.get_by_text("Điểm cầu thủ").is_visible())
        self.assertEqual(self.page.locator(".shots92 circle:has(title)").count(), len(r["sh"]))
        self.assertEqual(self.page.locator(".pr92 .log").count(), 22)
        self.assertTrue(self.page.locator(".pr92 .me92").is_visible())
        self.assertTrue(self.page.locator("summary", has_text="Tường thuật").is_visible())
        # Nhập JSON hỏng ở phần mới bị từ chối.
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda r: r["pr"][0].pop(), lambda r: r["sh"].append([1, 2, 50, 50, 10, 0]),
                       lambda r: r.update(cl="fr"), lambda r: r["cm"].append([1, 5])):
            broken = json.loads(json.dumps(raw))
            change(broken["data"]["reports78"][0])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_match92_press_moment_and_live(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); rest(matchDay()-g.day); kick(false)")
        # Bạn ghi bàn ở pha đầu tiên: báo chí nhắc đúng phút đó, bằng cả tiếng Việt và tiếng Anh.
        self.js("L().live.track.deck[0] = 0; const r = Math.random; Math.random = () => .01; try { touchBall(0, true) } finally { Math.random = r }")
        self.assertEqual(self.js("L().live.track.goals.at(-1).slice(0,3)"), [9, 0, "Test Player"])
        self.assertTrue(self.js("L().live.track.cm.some(x => x[0] === 9 && x[1].includes('Test Player'))"))
        self.js("while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        own = [x for x in self.js("g.reports78[0].goals") if x[1] == 0 and x[2] == "Test Player"]
        # Báo chí viết bài ngay khi trận kết thúc, trước khi sang ngày mới.
        self.js("g.day = g.reports78[0].day")
        m = self.js("matchEngine.moment()")
        if len(own) == 1:
            self.assertIn("phút 9, khi Test Player ghi bàn", m["vi"])
            self.assertIn("in the 9th minute, when Test Player scored", m["en"])
        else:
            self.assertIn("lập cú đúp ở các phút 9", m["vi"])
        self.js("opinion.publish('star', opinion.vars({r: 9, feat: '1 bàn thắng', featEn: '1 goal', moment: matchEngine.moment()}))")
        self.assertIn(m["vi"], self.js("M().news.find(n => n.lang === 'vi').body"))
        self.assertIn(m["en"], self.js("M().news.find(n => n.lang === 'en').body"))
        # Trực tiếp 2D: BLV và lời bình luận.
        self.live_clock()
        self.js("rest(matchDay()-g.day); kick(false,false,true); frames79(4)")
        self.assertLess(self.js("L().live.track.minute"), 9)
        self.assertIn("🎙", self.page.locator(".blv92").inner_text())
        voice = self.page.locator("#voice79").inner_text()
        self.assertTrue(voice)
        self.assertFalse(self.has_marks(voice), voice)

    # V0.10.0 • Kinh nghiệm từ trận đấu
    def test_growth100_match_xp(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); rest(matchDay()-g.day); kick(false)")
        before = self.js("g.attr.map(r => r.slice())")
        self.js("while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(1, true); else fixture() }")
        r = self.js("g.reports78[0]")
        # Mỗi pha thật có lựa chọn k; XP theo loại khớp với các pha đã xử lý.
        plays = [p for p in r["plays"] if "k" in p]
        self.assertTrue(plays)
        want = [0] * 5
        types = ["finish", "pass", "dribble", "duel", "save"]
        for p in plays:
            want[types.index(p["type"])] += ([4, 8, 2, 10] if p["ok"] else [1, 3, 0, 4])[p["k"]] * r["xm"] / 100
        self.assertEqual(r["xp"], [round(n) for n in want])
        self.assertEqual(self.js("g.xp.t.map(Math.round)"), r["xp"])
        # Chỉ số được kinh nghiệm nuôi tăng, không vượt tiềm năng.
        i = max(range(5), key=lambda j: want[j])
        feeds = [[[0, 0], [0, 1], [0, 6]], [[1, 0], [1, 1], [1, 3]], [[1, 4], [1, 5], [4, 6]], [[2, 3], [2, 6], [2, 1]], [[3, 0], [3, 1], [3, 5]]][i]
        after = self.js("g.attr")
        pot = self.js("g.pot")
        for a, b in feeds:
            self.assertGreater(after[a][b], before[a][b])
            self.assertLessEqual(after[a][b], max(pot, before[a][b]) + 1e-9)
        # Trận lớn cho nhiều XP hơn.
        self.assertEqual(self.js("[growth100.scale(0,false), growth100.scale(1,false), growth100.scale(2,false), growth100.scale(3,false)]"), [1, 1.15, 1.4, 1.5])
        self.assertEqual(self.js("growth100.scale(0,true)"), 1.25)
        self.js("matchEngine.report()")
        self.assertTrue(self.page.locator(".tag", has_text="KINH NGHIỆM").first.is_visible())

    def test_growth100_weak_foot_and_trick_from_play(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); rest(matchDay()-g.day); kick(false)")
        self.js("while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        # Không còn tự lên sao theo vòng đấu: chỉ lên khi dùng chân không thuận hoặc động tác kỹ thuật.
        self.js("""g.weak = 3; g.trick = 2; g.xp.w = 85; g.xp.k = 58;
            const r = g.reports78[0]; delete r.xp; r.day = g.day;
            growth100.learn({track: {derby: false, plays: [
              {type: 'finish', ok: true, k: 3}, {type: 'dribble', ok: false, k: 3}]}}, 0)""")
        self.assertEqual(self.js("[g.weak, g.trick, g.reports78[0].xl]"), [4, 3, 3])
        self.assertEqual(self.js("[g.xp.w, g.xp.k]"), [5, 2])
        self.js("matchEngine.report()")
        self.assertTrue(self.page.get_by_text("Chân không thuận lên sao!").is_visible())
        self.js("profile()")
        self.assertTrue(self.page.get_by_text("KINH NGHIỆM THI ĐẤU").is_visible())
        self.assertTrue(self.page.get_by_text("Chân không thuận 4★ → 5★").is_visible())
        self.js("matchEngine.validate(g); growth100.validate(g)")
        # Nhập JSON hỏng ở phần kinh nghiệm bị từ chối.
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda d: d["xp"]["t"].pop(), lambda d: d["xp"].update(w=-1),
                       lambda d: d["reports78"][0].update(xl=4), lambda d: d["reports78"][0]["plays"][0].update(k=5)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    # V0.10.1 • Đặc điểm riêng
    def test_traits101_counters_and_unlock(self):
        r = self.play92(9)
        # Bộ đếm cộng đúng bàn, kiến tạo, tranh chấp, cứu thua, pha cuối trận và pha đặc biệt của trận vừa đá.
        c = [0] * 6
        for m, team, who, help in r["goals"]:
            if team == 0:
                c[0] += who == "Test Player"
                c[1] += who != "Test Player" and help == "Test Player"
                c[4] += m >= 80 and "Test Player" in (who, help)
        for p in r["plays"]:
            if p["ok"] and "k" in p:
                c[2] += p["type"] == "duel"
                c[3] += p["type"] == "save"
                c[5] += p["k"] == 3
        self.assertEqual(self.js("g.tr.c"), c)
        # Đến mốc 15 bàn thì mở "Sát thủ vòng cấm", báo chí viết bài, báo cáo ghi lại.
        self.js("""g.tr.c[0] = 14; g.tr.h = [];
            const r = g.reports78[0]; delete r.xp; delete r.tu; r.day = g.day;
            growth100.learn({track: {derby: false, goals: [[30, 0, 'Test Player', '']], plays: []}}, 0)""")
        self.assertEqual(self.js("[g.tr.h.map(x => x[0]), g.reports78[0].tu]"), [[0], [0]])
        self.assertTrue(self.js("M().news.slice(0, 3).some(n => JSON.stringify(n).includes('Sát thủ vòng cấm'))"))
        self.js("matchEngine.report()")
        self.assertTrue(self.page.get_by_text("✦ Đặc điểm mới · Sát thủ vòng cấm").is_visible())
        self.js("profile()")
        self.assertTrue(self.page.get_by_text("ĐẶC ĐIỂM RIÊNG").is_visible())
        self.assertTrue(self.page.get_by_text("✦ Sát thủ vòng cấm").is_visible())
        self.js("growth100.validate(g)")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda d: d["tr"]["c"].pop(), lambda d: d["tr"]["h"].append([0, 1]),
                       lambda d: d["reports78"][0].update(tu=[9])):
            broken = json.loads(json.dumps(raw))
            change(broken["data"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_traits101_effect_and_commentary(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,3); rest(matchDay()-g.day); kick(false)")
        self.js("L().live.track.deck[0] = 0; g.tr = {c: [15,0,0,0,0,0], h: []}")
        base = self.js("matchEngine.options(L().live)")
        self.js("g.tr.h = [[0, g.day]]")
        o = self.js("matchEngine.options(L().live)")
        self.assertEqual(base["kind"], "finish")
        self.assertEqual(o["trait"], 0)
        self.assertEqual(o["rates"][:3], [min(97, x + 4) for x in base["rates"][:3]])
        self.js("fixture()")
        self.assertTrue(self.page.locator("small.tr101", has_text="Sát thủ vòng cấm").is_visible())
        # Pha có đặc điểm thành công: BLV nhắc biệt danh.
        self.js("const r = Math.random; Math.random = () => .01; try { touchBall(0, true) } finally { Math.random = r }")
        self.assertTrue(self.js("L().live.track.cm.some(x => x[1].includes('Sát thủ vòng cấm'))"))
        # Người hùng phút cuối chỉ có tác dụng từ phút 80.
        self.js("g.tr.h = [[4, g.day]]")
        self.assertEqual(self.js("growth100.bend({kind:'pass', special:'', rates:[50,50,50,50]}, 79)"), -1)
        self.assertEqual(self.js("(() => { const o = {kind:'pass', special:'', rates:[50,50,50,50]}; growth100.bend(o, 85); return o.rates })()"), [55, 55, 55, 50])

    # V0.10.2 • Giáo án tuần, đường cong tuổi, tiềm năng ẩn
    def test_dev102_weekly_plan(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); g.pos = 0; g.wk = undefined")
        base = self.js("list().slice(0,3).map(x => [x[2], x[3]])")
        # Chốt giáo án một lần mỗi tuần.
        self.assertTrue(self.js("dev102.set(4, 2)"))
        self.assertFalse(self.js("dev102.set(0, 0)"))
        self.assertEqual(self.js("list().slice(0,3).map(x => [x[2], x[3]])"), [[min(-4, e - 6), m - 2] for e, m in base])
        # Trọng tâm Thể chất nhận thêm từ buổi tập riêng.
        gain = self.js("""(() => { const old = JSON.stringify(g.attr), m = () => mean(g.attr[4]);
            let a = m(); train(g.pos, 2); const withPlan = m() - a;
            g.attr = JSON.parse(old); const keep = g.wk; g.wk = null; a = m(); train(g.pos, 2); const without = m() - a;
            g.wk = keep; g.attr = JSON.parse(old); sync(); return [withPlan, without] })()""")
        self.assertGreater(gain[0], gain[1])
        self.js("trainingMenu()")
        self.assertTrue(self.page.get_by_text("Thể chất · Nặng · Đã chốt tuần này").is_visible())
        self.js("dev102.planMenu()")
        self.assertTrue(self.page.get_by_text("Đã chốt giáo án cho tuần này.", exact=False).is_visible())
        # Sang tuần mới thì đổi được.
        self.js("g.day += 7")
        self.assertTrue(self.js("dev102.set(-1, 0)"))
        self.assertEqual(self.js("[g.wk.f, g.wk.i]"), [-1, 0])

    def test_dev102_potential_and_age_curve(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3)")
        # Khoảng tiềm năng luôn chứa tiềm năng thật và hẹp dần khi HLV hiểu bạn hơn.
        for name, pot in (("A", 79.4), ("Bảo", 88), ("Chi", 99), ("Duy", 92.6)):
            widths = []
            for sc in (0, 40, 100):
                lo, hi = self.js(f"g.name = {json.dumps(name)}; g.pot = {pot}; g.sc = {sc}; dev102.estimate()")
                self.assertLessEqual(lo, round(pot))
                self.assertGreaterEqual(hi, round(pot))
                self.assertLessEqual(hi, 99)
                widths.append(hi - lo)
            self.assertEqual(widths[2], 0)
            self.assertGreater(widths[0], widths[1])
        self.js("g.sc = 0; g.pot = 90; recover75(1); recover75(0); act(1)")
        self.assertEqual(self.js("g.sc"), 1)
        self.js("profile()")
        self.assertTrue(self.page.get_by_text("Tiềm năng ·", exact=False).is_visible())
        self.assertTrue(self.page.get_by_text("ĐƯỜNG CONG TUỔI", exact=False).is_visible())
        # Thể chất giảm từ 30, kỹ thuật từ 31, tâm lý còn tăng đến 33.
        self.assertEqual(self.js("[dev102.decline(4,29), dev102.decline(4,30), dev102.decline(4,33), dev102.decline(0,30), dev102.decline(0,31), dev102.decline(0,35), dev102.decline(5,33), dev102.decline(5,34)]"),
                         [None, -1.5, -4, None, -0.5, -2.5, None, -0.25])
        self.js("dev102.set(1, 1); dev102.validate(g)")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda d: d["wk"].update(i=5), lambda d: d.update(sc=101), lambda d: d["wk"].update(w=999)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    # V0.11.0 • Bàn đàm phán
    def deal_offers(self):
        self.js("sign(9,0); fast(total()); market()")
        return self.js("L().offers.map((d,i) => [i, d.kind, deal110.open0(d)])")

    def test_deal110_agree_and_sign(self):
        offers = self.deal_offers()
        i = next(i for i, kind, ok in offers if ok and kind not in ("Gia hạn", "Ở lại"))
        orig = self.js(f"deal110.open({i}); const d = L().offers[{i}]; d.t.l = 50; [d.wage, d.years, d.role]")
        # Vị thế 50%: CLB trả tới 130% lương, 4 tuần lót tay, chấp nhận điều khoản giải phóng.
        self.js(f"const t = L().offers[{i}].t; t.a = [125, t.o[1], t.o[2], 4, 1]; deal110.send({i})")
        d = self.js(f"L().offers[{i}]")
        self.assertEqual(d["t"]["s"], 1)
        # Làm tròn như Math.round của JS (Python round làm tròn .5 về số chẵn).
        self.assertEqual(d["wage"], max(100, math.floor(orig[0] * 1.25 / 100 + 0.5) * 100))
        self.assertEqual(d["sb"], d["wage"] * 4)
        self.assertGreaterEqual(d["rc"], self.js("Math.round(value()*1.5/100000)*100000"))
        self.assertTrue(self.page.get_by_text("Đã chốt sau 1 vòng đàm phán.").is_visible())
        self.js("deal110.validate(g)")
        self.page.reload()
        self.js(f"decide({i})")
        self.assertEqual(self.js("[g.deal.wage, g.deal.rc]"), [d["wage"], d["rc"]])
        self.assertTrue(self.js("g.pay.some(p => p[1].startsWith('Phí lót tay'))"))
        self.js("market()")
        self.assertTrue(self.page.get_by_text("Điều khoản giải phóng", exact=False).first.is_visible())

    def test_deal110_counter_final_and_walkout(self):
        offers = self.deal_offers()
        open_ = [i for i, kind, ok in offers if ok and kind not in ("Gia hạn", "Ở lại")]
        self.assertGreaterEqual(len(open_), 2)
        i, j = open_[:2]
        # Đòi quá cao: CLB trả giá ngược, mất 2 kiên nhẫn mỗi vòng rồi rút lời mời.
        self.js(f"g.agent = 0; deal110.open({i}); const t = L().offers[{i}].t; t.l = 50; t.a[0] = 160; deal110.send({i})")
        t = self.js(f"L().offers[{i}].t")
        self.assertEqual([t["s"], t["p"], t["c"][0]], [0, 1, 120])
        self.assertTrue(self.page.locator(".pat110").is_visible())
        self.js(f"deal110.send({i})")
        self.assertEqual(self.js(f"L().offers[{i}].t.s"), 3)
        self.js("windowMarket()")
        self.assertTrue(self.page.locator(f'dialog button[onclick="discuss({i})"]').is_disabled())
        self.js(f"nextYear({i})")
        self.assertTrue(self.js("!!L().offers"))
        # Đòi sai thời hạn: không quá đáng, sau 3 vòng CLB chốt đề nghị cuối, vẫn ký được.
        self.js(f"deal110.open({j}); const t = L().offers[{j}].t; t.l = 50; t.a[1] = Math.min(5, t.o[1] + 3) === t.o[1] + 3 ? t.o[1] + 3 : Math.max(1, t.o[1] - 3) === t.o[1] - 3 ? t.o[1] - 3 : 5")
        bad = self.js(f"deal110.judge(L().offers[{j}]).bad")
        if bad:
            for _ in range(3):
                self.js(f"deal110.send({j})")
            self.assertEqual(self.js(f"L().offers[{j}].t.s"), 2)
        self.js(f"deal110.take({j})")
        self.assertEqual(self.js(f"L().offers[{j}].t.s"), 1)
        # Dữ liệu đàm phán hỏng bị từ chối khi nhập.
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda o: o[i]["t"].update(s=7), lambda o: o[j]["t"]["a"].pop(), lambda o: o[j].update(sb=-5)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"]["league"]["offers"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    # V0.11.1 • Xếp hạng thế giới và lời mời giữa mùa
    def star_half(self, clause):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); g.attr = g.attr.map(r => r.map(() => 96)); sync(); fast(Math.ceil(total()/2))")
        self.js(f"""delete g.ap; L().rounds.slice(-5).forEach(r => r.rating = 8.5); g.deal.years = 3; delete L().request;
            {'g.deal.rc = 100000' if clause else 'delete g.deal.rc'}; star111.after()""")
        return self.js("g.ap")

    def test_star111_ranking_and_clause_move(self):
        ap = self.star_half(True)
        m = self.js("star111.me()")
        self.assertLessEqual(m["tier"], 1)
        self.assertEqual(self.js("g.st.t"), m["tier"])
        # Bảng xếp hạng sắp xếp đúng theo điểm.
        scores = self.js("star111.rows().slice(0, 60).map(x => x.s)")
        self.assertEqual(scores, sorted(scores, reverse=True))
        self.js("star111.view()")
        self.assertTrue(self.page.locator(".log.mint", has_text="Test Player").first.is_visible())
        # Lời mời kích hoạt điều khoản giải phóng: CLB chủ quản không được từ chối.
        self.assertEqual([ap["s"], ap["f"]], [0, 1])
        self.assertEqual(ap["fee"], self.js("g.deal.rc"))
        name = self.js("teams[g.ap.c][g.ap.id]")
        self.assertTrue(self.js(f"M().news.slice(0, 4).some(n => JSON.stringify(n).includes({json.dumps(name)}))"))
        self.js("market()")
        self.page.get_by_text("📨 Lời mời từ " + name).click()
        self.page.get_by_text("Muốn ra đi").click()
        self.assertEqual(self.js("g.ap.s"), 1)
        self.js("star111.validate(g)")
        self.page.reload()
        self.js("fast(total() - round()); market()")
        self.assertEqual(self.js("L().offers.map(d => d.kind)"), ["Thỏa thuận giữa mùa"])
        self.js("decide(0)")
        self.assertEqual(self.js("[pro(), L().team]"), [ap["c"], ap["id"]])
        move = self.js("transferData().windows.at(-1).moves[0]")
        self.assertEqual([move[0], move[3]], [0, ap["c"] * 100 + ap["id"]])
        self.assertTrue(0 < move[4] <= ap["fee"])

    def test_star111_press_loyal_and_sold(self):
        ap = self.star_half(False)
        self.assertEqual([ap["s"], ap["f"]], [0, 0])
        snap = self.js("JSON.stringify(g)")
        # Trung thành.
        c = self.js("g.c")
        self.js("star111.loyal()")
        self.assertEqual(self.js("[g.ap.s, g.c]"), [3, min(100, c + 8)])
        # Ép tăng lương: vị thế +15%, chốt thì lương mới có hiệu lực ngay.
        self.js(f"g = JSON.parse({json.dumps(snap)}); star111.press()")
        self.assertTrue(self.page.locator(".pat110").is_visible())
        self.js("const t = deal110.get(-1).t; t.l = 50; t.a[0] = 110; deal110.send(-1)")
        self.assertEqual(self.js("[g.ap.s, g.deal.wage === g.ap.r.wage]"), [2, True])
        # Ép quá tay: CLB bán bạn, thỏa thuận ra đi ở kỳ hè.
        self.js(f"g = JSON.parse({json.dumps(snap)}); star111.press(); const t = deal110.get(-1).t; t.l = 50; t.a[0] = 160; deal110.send(-1); deal110.send(-1)")
        self.assertEqual(self.js("[g.ap.s, star111.leaving()]"), [5, True])
        self.js("star111.validate(g); deal110.validate(g)")
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda d: d["ap"].update(s=9), lambda d: d["st"].update(t=7), lambda d: d["ap"]["r"]["t"].update(s=8)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    # V0.11.2 • Kỳ chuyển nhượng mùa đông
    def winter_move(self):
        ap = self.star_half(True)
        self.js("star111.leave()")
        self.assertTrue(self.js("winter112.ready()"))
        before = self.js("""({c: pro(), t: L().team, n: round(), apps: matches71().length,
            goals: seasonData(pro()).all[L().team].squad[24].goals, table: table().map(r => r.pts)})""")
        self.page.get_by_text("Hoàn tất chuyển nhượng ngay").click()
        return ap, before

    def test_winter112_move_and_finish_season(self):
        self.fixed_chances()
        ap, before = self.winter_move()
        w = self.js("L().wi")
        self.assertEqual([w["c"], w["t"], w["n"]], [before["c"], before["t"], before["n"]])
        self.assertEqual(self.js("[pro(), L().team, g.ap.s, g.deal.id]"), [ap["c"], ap["id"], 6, ap["id"]])
        # Giải mới: các vòng trước khi tới là vắng mặt, trận kế tiếp ở tương lai.
        k = self.js("round()")
        self.assertEqual(k, min(before["n"], self.js("total()") - 1))
        self.assertTrue(self.js("L().rounds.every(r => r.missed === 'Chưa gia nhập')"))
        self.assertGreater(self.js("matchDay()"), self.js("g.day"))
        # Thống kê nửa đầu mùa vẫn còn: phong độ và suất đóng băng ở CLB cũ.
        self.assertEqual(self.js("matches71().length"), before["apps"])
        old = self.js(f"seasonData({before['c']}).all[{before['t']}].squad[24]")
        self.assertEqual([old["id"], old["goals"]], [-1, before["goals"]])
        self.assertEqual(self.js(f"seasonData({ap['c']}).all[{ap['id']}].squad[24].apps"), 0)
        self.assertTrue(self.js("transferData().winter.length === 1"))
        self.assertTrue(self.js("M().news.some(n => JSON.stringify(n).includes('giữa mùa'))"))
        self.js("matchEngine.validate(g); winter112.validate(g); star111.validate(g)")
        # Lưu và tải lại: thế giới dựng lại vẫn giữ kết quả nửa đầu ở giải cũ.
        self.page.reload()
        if before["c"] != ap["c"]:
            pts = self.js(f"leagueRows(seasonData({before['c']})).length")
            self.assertGreater(pts, 0)
        self.assertEqual(self.js(f"seasonData({before['c']}).all[{before['t']}].squad[24].goals"), before["goals"])
        # Đá tiếp đến hết mùa ở CLB mới, rồi sang mùa sau.
        self.js("fast(total() - round())")
        self.assertTrue(self.js("finished()"))
        self.assertGreater(self.js("matches71().length"), before["apps"])
        apps = self.js("seasonHonours().me.apps")
        self.assertGreaterEqual(apps, self.js("matches71().length") - self.js("g.cups.log.length"))
        self.js("market()")
        self.assertNotIn("Thỏa thuận giữa mùa", self.js("L().offers.map(d => d.kind)"))
        self.js("decide(0)")
        self.assertTrue(self.js("!L().wi && L().history.at(-1).club.includes(' → ')"))
        self.js("marketHub(); moveHistory(0)")
        self.assertIn("Kỳ chuyển nhượng mùa đông", self.js("moveHistory(0)"))

    def nt130_season(self, years):
        self.no_incidents()
        self.js(f"""() => {{ create(); $('name').value = 'Tuyển Test'; sign(9, 0); g.attr = g.attr.map(r => r.map(() => 90)); sync()
            for (let y = 0; y < {years}; y++) {{ fast(total()); market(); nextYear(0) }} }}""")

    def test_nt130_aff_cup_mid_season(self):
        self.nt130_season(1)
        self.assertEqual(self.js("[yearNo(), ntKind(ntSeason())]"), [1, "aff"])
        self.js("fast(ntAff - 1); L().rounds.slice(-5).forEach(r => r.rating = 8); fast(1)")
        s = self.js("ntSeason()")
        self.assertEqual([[m["stage"], m["b"], m["called"]] for m in s["games"] if m["stage"] >= 3], [[3, 1, True], [4, 2, True], [5, 12, True]])
        self.assertEqual(len(s["group"]), 3)
        # Trận tuyển xen giữa các vòng giải, CLB thiếu bạn khi tập trung.
        self.assertTrue(self.js("!!nextNT() && matchDay() < leagueDay()"))
        self.js("ntHub()")
        self.page.get_by_text("AFF CUP • VÒNG BẢNG", exact=True).wait_for(timeout=3000)
        self.js("fast(8)")
        missed = self.js("L().rounds.filter(r => r.missed === 'Tập trung AFF Cup').length")
        self.assertIn(missed, [2, 3])
        s = self.js("ntSeason()")
        self.assertIsNotNone(s["champ"])
        self.assertEqual(missed, 3 if any(m["stage"] == 6 for m in s["games"]) else 2)
        self.assertTrue(self.js("affTable(ntSeason()).every(r => r.p === 3)"))
        self.js("validateNT(g); validateMedical(g)")
        before = self.js("ntSeason()")
        self.page.reload()
        self.assertEqual(self.js("ntSeason()"), before)
        # Tệp hỏng: sai loại giải của mùa bị từ chối.
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.nt.seasons.at(-1).kind = 'asia'
            return JSON.stringify({game: 'Football Life', version: 130, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-nt.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_nt130_asian_cup_finals(self):
        self.nt130_season(2)
        self.assertEqual(self.js("[yearNo(), ntKind(ntSeason())]"), [2, "asia"])
        self.js("""fast(total() - 1); ntSeason().games.forEach(m => { if (m.stage < 3) { m.x = 2; m.y = 0 } })
                   L().rounds.slice(-5).forEach(r => r.rating = 8); fast(1); validateNT(g)""")
        s = self.js("ntSeason()")
        self.assertEqual([m["b"] for m in s["games"] if m["stage"] < 3], [20, 12, 13])
        self.assertTrue(s["squad"])
        self.assertEqual(len(s["bracket"]), 3)
        self.assertEqual(s["bracket"][0][0]["b"], 15)
        self.assertIsNotNone(s["champ"])
        self.assertTrue(self.js("finished() && ntSeason().games.filter(m => m.stage >= 3).every(m => m.kind === 'asia')"))
        if s["champ"] == 0:
            self.assertIn("1 Asian Cup", self.js("ntTitleText()"))

    def test_nt131_depth_captain_milestones(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Tuyen Test'; sign(9, 0)")
        pool = self.js("nt131.pool()")
        self.assertGreater(len(pool), 100)
        self.assertTrue(all(p["id"] != 0 for p in pool))
        self.assertEqual(pool, sorted(pool, key=lambda p: (-p["o"], p["id"])))
        # OVR thấp: đứng sau các tuyển thủ cùng vị trí nên ngồi dự bị.
        self.js("g.attr = g.attr.map(r => r.map(() => 30)); sync()")
        self.assertFalse(self.js("nt131.depth().starter"))
        self.js("g.attr = g.attr.map(r => r.map(() => 99)); sync()")
        d = self.js("nt131.depth()")
        self.assertEqual([d["rank"], d["starter"]], [1, True])
        self.assertEqual(d["slots"], self.js("formation(nt131.style()).slice(0, 11).filter(p => p === g.pos).length"))
        # Trận tuyển thật: đồng đội lấy từ danh sách cầu thủ Việt Nam, có bài báo ra mắt.
        self.js("""() => { fast(5); L().rounds.forEach(r => r.rating = 8); syncNT()
            for (let i = 0; i < 6; i++) { rest(matchDay() - g.day); if (nextNT()) break; kick(true) } kick(false) }""")
        self.assertTrue(self.js("!!L().live && L().live.start"))
        names = {p["name"] for p in pool}
        self.assertTrue(all(n in names for n, _ in self.js("L().live.track.sq[0]")))
        self.js("while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(0, true); else fixture() }")
        self.assertIn("c1", self.js("g.nt.ms"))
        self.assertIn("Tuyen Test ra mắt đội tuyển Việt Nam", self.js("M().news.map(n => n.headline)"))
        # Đủ 20 trận, 25 tuổi, tâm lý tốt và đá chính: nhận băng đội trưởng.
        self.js("""() => { const s = g.nt.seasons.at(-1), m = s.games.find(x => x.rating != null)
            s.games.push(...Array.from({length: 24}, () => ({...m}))); g.age = 26; nt131.after() }""")
        self.assertEqual(self.js("[g.nt.cap === g.day, g.nt.ms.includes('c25')]"), [True, True])
        self.js("ntHub()")
        self.page.get_by_text("Bạn là đội trưởng.", exact=False).wait_for(timeout=3000)
        self.js("nt131.validate(g)")
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.nt.ms.push('c7')
            return JSON.stringify({game: 'Football Life', version: 131, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-ms.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_chances132_striker_square_pass_assists(self):
        self.fixed_chances()
        self.no_incidents()
        self.js("create(); $('name').value = 'Tien Dao'; sign(1, 0); g.pos = 0; sync(); threshold = () => 0; rest(matchDay() - g.day); kick(false)")
        self.assertTrue(self.js("L().live.start"))
        # Mọi pha theo lịch là pha đối mặt thủ môn: có nút chuyền cho đồng đội.
        o = self.js("L().live.track.deck = L().live.track.deck.map(() => 0); matchEngine.options(L().live)")
        self.assertEqual([o["square"], o["safe"], o["kind"]], [True, "Chuyền cho đồng đội", "finish"])
        self.assertTrue(14 <= o["mate"] <= 34)
        self.assertEqual(o["quality"], 38)  # V0.18.9: chất lượng dứt điểm là xG
        # Chuyền mọi pha, lần lăn cố định 0,2 nên đường chuyền và cú dứt điểm của đồng đội đều thành công.
        self.js("""() => { const r = Math.random; Math.random = () => 0.2
            try { while (L().live) { const a = L().live; if (matchEngine.talkDue(a)) matchEngine.talk(a, 0); if (a.i < a.times.length) touchBall(2, true); else fixture() } }
            finally { Math.random = r } }""")
        r = self.js("L().rounds.at(-1)")
        self.assertEqual(r["hits"], 0)
        self.assertEqual(r["ast"], 6)
        self.assertIn("(kiến tạo: Tien Dao)", " ".join(r["events"]))
        self.assertEqual(self.js("findPlayer(0).assists"), 6)
        self.assertEqual(self.js("findPlayer(0).goals"), 0)
        self.js("profile()")
        self.page.get_by_text("6 kiến tạo", exact=False).first.wait_for(timeout=3000)
        self.js("matchEngine.validate(g)")
        self.page.reload()
        self.assertEqual(self.js("L().rounds.at(-1).ast"), 6)
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.league.rounds.at(-1).ast = 12
            return JSON.stringify({game: 'Football Life', version: 132, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-ast.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_nt133_release_injury_verdict_and_ranking(self):
        self.no_incidents()
        self.js("""() => { create(); $('name').value = 'Tuyen Ngoai'; sign(1, 0); g.attr = g.attr.map(r => r.map(() => 90)); sync()
            fast(total()); market(); nextYear(L().offers.findIndex(d => d.country >= 1 && d.country <= 8)) }""")
        self.assertEqual(self.js("[yearNo(), ntKind(ntSeason()), pro() >= 1 && pro() <= 8]"), [1, "aff", True])
        # CLB nước ngoài từ chối nhả người cho AFF Cup.
        self.js("""() => { fast(ntAff - 1); L().rounds.slice(-5).forEach(r => r.rating = 8)
            fast(1); delete ntSeason().rel; medicalRoll = () => true; try { nt133.release(ntSeason()) } finally { medicalRoll = () => false } }""")
        self.assertEqual(self.js("[ntSeason().rel, ntGame(ntSeason(), 3).called]"), [0, True])
        self.assertIn("từ chối nhả Tuyen Ngoai", self.js("M().news.map(n => n.headline).join('|')"))
        self.js("ntHub()")
        self.page.get_by_text("không muốn nhả bạn", exact=False).first.wait_for(timeout=3000)
        c = self.js("g.c")
        self.page.locator("button.choice", has_text="Bất chấp CLB phản đối").click()
        self.assertEqual(self.js("[ntSeason().rel, g.c]"), [2, max(0, c - 12)])
        # Chọn ở lại: không lên tuyển, CLB không thiếu bạn.
        self.js("ntSeason().rel = 0; g.c = 50; nt133.stay(true)")
        self.assertEqual(self.js("[ntSeason().rel, g.c, ntSeason().games.filter(m => m.stage >= 3).some(m => m.called)]"), [1, 54, False])
        self.js("fast(8)")
        self.assertEqual(self.js("L().rounds.filter(r => r.missed === 'Tập trung AFF Cup').length"), 0)
        self.assertIsNotNone(self.js("ntSeason().champ"))
        self.js("validateNT(g); nt133.validate(g)")
        # Kết thúc giải: dư luận chốt một lần nếu bạn đã ra sân trong mùa.
        played = self.js("ntSeason().games.some(m => m.rating != null)")
        self.assertEqual(self.js("ntSeason().imp"), 1 if played else None)
        stage = self.js("nt133.stage(ntSeason())")
        self.assertIn(stage, ["champ", "final", "out"])
        # Chấn thương sau tập trung.
        self.js("""() => { const m = ntSeason().games.find(m => m.rating != null) || Object.assign(ntSeason().games[0], {rating: 7, hits: 0, start: true, paid: 0, title: false})
            medical().injuries.length = 0; medicalRoll = () => true; try { nt133.camp(m) } finally { medicalRoll = () => false } }""")
        self.assertEqual(self.js("[medical().injuries.at(-1).source, ntSeason().games.some(m => m.ci === 1)]"), ["camp", True])
        self.js("healthHistory()")
        self.page.get_by_text("Sau tập trung ĐT", exact=False).first.wait_for(timeout=3000)
        # Thành tích tuyển: cộng xếp hạng và giá trị.
        self.js("ntSeason().games.forEach(m => { if (m.rating != null) m.rating = 9 }); ntSeason().champ = 0")
        b = self.js("nt133.rankBonus()")
        self.assertGreaterEqual(b, 1)
        self.assertLessEqual(b, 4)
        self.assertAlmostEqual(self.js("nt133.worth()"), 1 + b * .03)
        self.assertAlmostEqual(self.js("star111.score(findPlayer(0)) - star111.score({...findPlayer(0), id: -2})"), b, places=1)
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.nt.seasons[0].rel = 1
            return JSON.stringify({game: 'Football Life', version: 133, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-rel.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_wage140_star_premium_and_saudi_legend(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Sieu Sao'; sign(1, 0); g.attr = g.attr.map(r => r.map(() => 99)); sync(); fast(total())")
        self.assertEqual(self.js("star111.me().tier"), 0)
        self.assertEqual(self.js("[1, 6, 8, 9].map(starPay)"), [2.4, 1.6, 6.5, 3])
        # Saudi trả siêu sao hơn 100 triệu bảng mỗi năm.
        saudi = self.js("contract(8, 0, 3, 0).wage")
        self.assertGreater(saudi * 52, 100e6)
        self.assertGreater(saudi, self.js("contract(1, 0, 3, 0).wage") * 2)
        # Không còn trong top 50: phụ phí giảm, trừ khi là huyền thoại ở Saudi.
        self.js("star111.me = () => ({rank: 300, local: 20, score: 80, tier: 3}); g.honours = []")
        self.assertEqual(self.js("[starPay(1), starPay(8)]"), [1, 1])
        self.js("g.honours = [{year: 0, ball: [{id: 0}], boot: []}]")
        self.assertEqual(self.js("[legend140(), starPay(8), starPay(1)]"), [True, 6.5, 1])
        self.assertEqual(self.js("yearly(2000000)"), "£104,0 triệu/năm")
        self.assertEqual(self.js("aiSalary(95, 1) > aiSalary(87, 1) * 2"), True)
        self.assertEqual(self.js("aiSalary(80, 1)"), self.js("Math.max(100, Math.round(10 * 45 ** 2 / 19) * 100)"))

    def youth141(self, lv):
        self.no_incidents()
        self.js(f"""() => {{ $('age').selectedIndex = 2; $('f').requestSubmit(); g.day = 7; g.stage = 3; g.goals = 2; join()
            g.attr = g.attr.map(r => r.map(() => {lv})); sync(); fast(total()); market() }}""")
        return self.js("getOffers().map(d => [d.kind, d.country])")

    def test_youth141_early_pro_at_16_in_vleague(self):
        offers = self.youth141(60)
        self.assertEqual(self.js("g.age"), 14)
        self.assertIn(["Ký chuyên nghiệp sớm", 9], offers)
        self.assertNotIn("Học viện", [k for k, _ in offers])
        self.js("nextYear(L().offers.findIndex(d => d.kind === 'Ký chuyên nghiệp sớm'))")
        self.assertEqual(self.js("[g.age, pro(), !!g.deal.yt, absence()]"), [16, 9, False, ""])
        # 16 tuổi: CLB nước ngoài chưa được mua, chỉ còn đề nghị trong nước.
        self.js("fast(total()); market()")
        self.assertTrue(self.js("getOffers().every(d => d.country === 9)"))
        self.js("delete L().offers; g.age = 17")
        self.assertTrue(self.js("getOffers().some(d => d.country !== 9)"))

    def test_youth141_foreign_academy_promotion(self):
        offers = self.youth141(70)
        academy = [c for k, c in offers if k == "Học viện"]
        self.assertEqual(len(academy), 2)
        self.assertTrue(all(1 <= c <= 7 for c in academy))
        i = self.js("L().offers.findIndex(d => d.kind === 'Học viện')")
        self.js(f"discuss({i})")
        self.page.get_by_text("Luật FIFA cấm chuyển nhượng quốc tế dưới 18 tuổi", exact=False).wait_for(timeout=3000)
        self.js(f"nextYear({i})")
        self.assertEqual(self.js("[g.age, pro() === L().offers?.[0]?.country || pro() >= 1, g.deal.yt.day === g.day, g.c, absence()]"),
                         [16, True, True, 40, "Thi đấu cho đội trẻ"])
        self.js("market()")
        self.page.get_by_text("Học viện " + self.js("homeClub()"), exact=True).wait_for(timeout=3000)
        # Chưa đủ trình: các vòng đội một đều vắng mặt.
        self.js("g.attr = g.attr.map(r => r.map(() => 40)); sync(); fast(4)")
        self.assertEqual(self.js("[L().rounds.every(r => r.missed === 'Thi đấu cho đội trẻ'), !!g.deal.yt, g.deal.yt.r]"), [True, True, 4])
        self.js("validateMedical(g); youth141.validate(g)")
        self.page.reload()
        self.assertEqual(self.js("g.deal.yt.r"), 4)
        # Đủ trình: được đôn lên ở lần xét tiếp theo.
        wage = self.js("g.deal.wage")
        self.js("g.attr = g.attr.map(r => r.map(() => 95)); sync(); fast(4)")
        self.assertEqual(self.js("[!!g.deal.yt, absence()]"), [False, ""])
        self.assertGreater(self.js("g.deal.wage"), wage)
        self.assertIn("được đôn lên đội một", self.js("M().news.map(n => n.headline).join('|')"))
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.deal.yt = {day: 0, r: 99}
            return JSON.stringify({game: 'Football Life', version: 141, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-yt.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_wire150_world_breaking_news(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Tin Nong'; sign(9, 3)")
        # Mỗi vòng render một lần như khi chơi bình thường.
        self.js("() => { for (let i = 0; i < 12; i++) { fast(1); render() } }")
        w = self.js("g.wire")
        self.assertGreater(len(w["items"]), 5)
        self.assertTrue(all(x["lang"] == "vi" for x in w["items"]))
        self.assertTrue({x["k"] for x in w["items"]} <= {"hat", "rout", "upset", "lead", "title", "goals", "move", "top"})
        # Mỗi tuần tối đa 3 tin.
        days = [x["day"] for x in w["items"] if x["k"] != "move"]
        self.assertLessEqual(max(days.count(d) for d in set(days)), 3)
        self.assertEqual(w["done"][1], self.js("seasonData(1).rounds.length"))
        # Thanh NÓNG trên màn hình chính, mở bản tin thì hết tin mới.
        self.page.locator(".ticker.hot150").wait_for(timeout=3000)
        self.assertEqual(self.page.locator(".ticker.hot150 span").inner_text(), w["items"][0]["h"])
        self.page.locator(".ticker.hot150").click()
        self.page.get_by_text("Bản tin toàn cầu", exact=True).wait_for(timeout=3000)
        self.assertEqual(self.js("wire150.fresh()"), 0)
        self.page.locator(".chips150 button", has_text="Premier League").click()
        self.assertTrue(all(t.startswith("Tin nóng thế giới • Premier League") for t in self.page.locator(".wire150 small").all_inner_texts()))
        # Tải lại không tạo tin trùng.
        before = self.js("g.wire")
        self.page.reload()
        self.js("render()")
        self.assertEqual(self.js("g.wire"), before)
        # Sang mùa: bom tấn chuyển nhượng của kỳ hè.
        self.js("fast(total()); market(); nextYear(0); render()")
        self.assertTrue(self.js("g.wire.items.some(x => x.k === 'move')"))
        self.assertTrue(self.js("g.wire.items.some(x => x.k === 'title')"))
        self.js("wire150.validate(g)")
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.wire.items[0].k = 'fake'
            return JSON.stringify({game: 'Football Life', version: 150, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-wire.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_press151_previews_ratings_columns_pages(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Bao Chi'; sign(9, 3)")
        # Sáng ngày thi đấu: render viết nhận định, sau trận có chấm điểm 3 tờ báo.
        self.js("""() => { for (let i = 0; i < 8; i++) { while (g.day < matchDay()) { g.day++; morning() }
            render(); kick(true); syncCups(); render() } }""")
        news = self.js("M().news")
        pre = [a for a in news if a.get("pre")]
        self.assertGreaterEqual(len(pre), 4)
        self.assertTrue(all(a["tag"].startswith("Chiến Thuật Số • Nhận định") and a["lang"] == "vi" for a in pre))
        rated = [a for a in news if a.get("rates")]
        self.assertGreaterEqual(len(rated), 4)
        self.assertTrue(all([r[0] for r in a["rates"]] == [0, 1, 2] for a in rated))
        self.assertTrue(all(3 <= r[1] <= 10 and r[1] * 2 == int(r[1] * 2) for a in rated for r in a["rates"]))
        self.assertFalse(any("Bất phân thắng bại" in a["headline"] for a in news))
        heads = [a["headline"] for a in rated]
        self.assertTrue(all(x != y for x, y in zip(heads, heads[1:])))
        self.assertGreaterEqual(self.js("M().p151.col"), 1)
        self.assertTrue(any(a.get("col") for a in news))
        # Tải lại vào sáng ngày thi đấu không viết nhận định lần nữa.
        self.js("while (g.day < matchDay()) { g.day++; morning() }; render()")
        count = self.js("M().news.filter(a => a.pre).length")
        self.page.reload()
        self.js("render()")
        self.assertEqual(self.js("M().news.filter(a => a.pre).length"), count)
        # Tin đồn bám lời hỏi mua thật.
        self.js("g.ap = {y: yearNo(), c: 1, id: 0, role: 0, years: 4, wage: 9000, bonus: 0, cup: 0, fee: 5000000, f: 0, day: g.day, s: 0, x: 0}; M().p151.col = 3; press151.column(12)")
        gossip = self.js("M().news[0]")
        self.assertEqual(gossip["col"], "gossip")
        self.assertIn(self.js("teams[1][0]"), gossip["headline"])
        # Chấm điểm hiện trên thẻ tin và trong bài đọc.
        self.js("hub(1)")
        self.page.locator(".rates151").first.wait_for(timeout=3000)
        self.assertEqual(self.page.locator(".rates151").first.locator("span").count(), 3)
        # Lưu tối đa 80 bài, chia trang 10 bài.
        self.js("for (let i = 0; i < 90; i++) article('Thử', 'Bài ' + i, 'Nội dung'); hub(1)")
        self.assertEqual(self.js("M().news.length"), 80)
        self.assertEqual(self.page.locator(".story").count(), 10)
        self.assertEqual(self.page.locator(".pager151 span").inner_text(), "Trang 1/8")
        self.page.get_by_role("button", name="Cũ hơn ›").click()
        self.assertEqual(self.page.locator(".pager151 span").inner_text(), "Trang 2/8")
        self.page.get_by_role("button", name="Trong nước").click()
        self.assertEqual(self.page.locator(".pager151 span").inner_text(), "Trang 1/8")
        # Ở nước ngoài: báo quốc tế viết tiếng Anh, báo quê nhà vẫn chấm điểm.
        self.js("create(); $('name').value = 'Bao Chi'; sign(1, 5)")
        self.js("""() => { for (let i = 0; i < 4; i++) { while (g.day < matchDay()) { g.day++; morning() }
            render(); kick(true); syncCups(); render() } }""")
        news = self.js("M().news")
        self.assertTrue(any(a.get("pre") and a["lang"] == "en" and "Preview" in a["tag"] for a in news))
        self.assertTrue(all([r[0] for r in a["rates"]] == [3, 4, 2] for a in news if a.get("rates")))
        self.js("press151.validate(g)")
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.media.news.find(a => a.rates).rates[0][0] = 99
            return JSON.stringify({game: 'Football Life', version: 151, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-press.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_buzz152_world_accounts_threads_memes_dms(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Mang Xa Hoi'; sign(1, 5)")
        self.js("""() => { for (let i = 0; i < 6; i++) { while (g.day < matchDay()) { g.day++; morning() }
            render(); kick(true); syncCups(); render() } }""")
        b = self.js("g.buzz152")
        feed = self.js("M().feed")
        # Tài khoản thế giới đăng bài kèm hashtag, giải nước ngoài viết tiếng Anh.
        world = [p for p in feed if p.get("world152")]
        self.assertGreater(len(world), 0)
        self.assertGreater(b["n"], 0)
        self.assertTrue(all(p["verified"] and p["tags"] for p in world))
        self.assertTrue(all(t["tag"].startswith("#") for t in b["tags"]))
        self.assertLessEqual(len(b["tags"]), 6)
        self.assertFalse(self.js("g.wire.items.some(x => x.v)"))
        # Thread trận đấu sau mỗi vòng giải, tiếng Anh khi chơi ở Anh.
        threads = [p for p in feed if p.get("thread152")]
        self.assertGreater(len(threads), 0)
        self.assertTrue(all(p["text"].startswith("🧵 MATCH THREAD") for p in threads))
        self.assertTrue(all(c["lang"] == "en" for p in threads for c in p["comments"]))
        # Gọi lại cùng vòng không tạo thread trùng.
        count = len(threads)
        self.js("buzz152.match({us: 1, them: 1, hits: 0, start: true, events: []}, 7, round(), homeClub(), 'X', 'Y')")
        self.assertEqual(self.js("M().feed.filter(p => p.thread152).length"), count)
        # Meme trận 0-0 có tranh riêng.
        self.js("buzz152.state().th = ''; buzz152.match({us: 0, them: 0, hits: 0, start: true, events: []}, 6.5, round(), homeClub(), 'Rival FC', 'Tottenham 0 – 0 Rival FC')")
        self.assertEqual(self.js("M().feed[0].meme152"), "nil")
        # Hashtag thế giới trên bảng tin.
        self.js("hub(0)")
        self.page.locator(".world152 button").first.wait_for(timeout=3000)
        self.page.locator(".meme152").first.wait_for(timeout=3000)
        self.page.locator(".world152 button").first.click()
        self.page.get_by_text("bài viết dùng hashtag này").wait_for(timeout=3000)
        # Tin nhắn từ cầu thủ của CLB đang hỏi mua.
        self.js("""g.ap = {y: yearNo(), c: 2, id: 0, role: 0, years: 4, wage: 9000, bonus: 0, cup: 0, fee: 5000000, f: 0, day: g.day, s: 0, x: 0};
            buzz152.state().dm = -99; buzz152.state().th = ''
            buzz152.match({us: 1, them: 0, hits: 0, start: true, events: []}, 6, round(), homeClub(), 'X', 'Y')""")
        star = self.js("R().all.find(p => p.role === 'Sao' && p.club152 === teams[2][0])")
        self.assertIsNotNone(star)
        self.assertEqual(star["lang83"], "en")
        self.assertIn(self.js("teams[2][0]"), star["chat"][-1][1])
        # Không hiện trong danh bạ gia đình, trả lời nhanh được.
        self.assertFalse(self.js("directory(0); pop.innerHTML.includes(%r)" % star["name"]))
        self.js("chatWith(%d)" % star["id"])
        self.page.get_by_text("Thanks mate, see you on the pitch!").click()
        after = self.js("person(%d)" % star["id"])
        self.assertEqual(after["chat"][-1][1], "For sure, take care!")
        self.assertNotIn("ask152", after)
        self.js("buzz152.validate(g)")
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.buzz152.tags.push({tag: 'no-hash', lang: 'vi', k: 'hat', c: 1, heat: 5, day: 1, count: 1})
            return JSON.stringify({game: 'Football Life', version: 152, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-buzz.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_rival160_rivalry_meetings_season_race(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Ke Thu'; sign(1, 5)")
        self.js("while (g.day < matchDay()) { g.day++; morning() }; render(); kick(true); render()")
        s = self.js("g.rival160")
        # Kình địch cùng vị trí, chênh tuổi tối đa 3, không cùng đội.
        rival = self.js("rival160.find(g.rival160.id)")
        self.assertEqual(rival["pos"], self.js("g.pos"))
        self.assertLessEqual(abs(rival["age"] - self.js("g.age")), 3)
        self.assertFalse(rival["c"] == 1 and rival["t"] == self.js("L().team"))
        self.assertTrue(self.js("M().news.some(a => a.rival160 && a.headline.includes(g.rival160.name))"))
        self.page.locator(".ticker.rival160").wait_for(timeout=3000)
        # Đưa kình địch về đội gặp ở vòng tới để kiểm tra đại chiến.
        moved = self.js("""() => { const s = g.rival160, p = rival160.find(s.id), op = opponent(round()), old = seasonData(p.c), d = seasonData(1)
            if (p.c === 1 && p.t === op) return false
            old.all[p.t].squad.splice(old.all[p.t].squad.indexOf(p), 1); old.players.splice(old.players.indexOf(p), 1)
            p.c = 1; p.t = op; d.all[op].squad.push(p); d.players.push(p); return true }""")
        self.js("render(); while (g.day < matchDay() - 1) { g.day++; morning() }; render()")
        if moved:
            self.assertTrue(self.js("M().news.some(a => a.rival160 && a.headline.includes('moves to'))"))
        self.assertIn(self.js("R().all.find(p => p.role === 'Sao' && p.name === g.rival160.name).chat.at(-1)[1]"), ["See you tomorrow. Get ready 😏", "See you on the pitch. No favours this time."])
        self.js("g.day++; morning(); render()")
        self.assertTrue(self.js("M().news[0].pre160 === 1 || M().news.some(a => a.pre160)"))
        meet = self.js("!nextCup() && !nextNT()")
        if meet:
            self.js("kick(true); render()")
            s = self.js("g.rival160")
            self.assertEqual(sum(s["h2h"]), 1)
            self.assertEqual(sum(s["duel"]), 1)
            self.assertEqual(len(s["meets"]), 1)
            self.assertTrue(self.js("M().news.some(a => a.meet160)"))
            self.assertTrue(self.js("M().feed.some(p => p.rival160 && p.tags[0].includes('Vs'))"))
        # Bảng so kè.
        self.js("rival160.view()")
        self.page.locator(".vs160").wait_for(timeout=3000)
        self.assertIn(self.js("g.rival160.name"), self.page.locator(".vs160").inner_text())
        # Sang mùa: chốt cuộc đua, lưu lịch sử mùa.
        self.js("fast(total()); market(); nextYear(0); render()")
        s = self.js("g.rival160")
        self.assertEqual(len(s["seasons"]), 1)
        self.assertEqual(s["cur"]["y"], self.js("yearNo()"))
        self.assertTrue(self.js("M().news.some(a => a.season160)"))
        self.js("rival160.validate(g)")
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.rival160.h2h = [1, 2]
            return JSON.stringify({game: 'Football Life', version: 160, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-rival.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_stats161_season_leaderboards(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Thong Ke'; sign(1, 5); fast(10); render()")
        # Nút Thống kê trên màn hình chính.
        self.page.get_by_role("button", name="Thống kê", exact=True).click()
        self.page.locator(".mine161").wait_for(timeout=3000)
        card = self.page.locator(".mine161").inner_text()
        self.assertIn("Premier League" if self.js("stats161.rankOf(1, 'goals')") else "Chưa có trong bảng", card)
        # Bảng giải: sắp xếp giảm dần, top 30, dòng của bạn nổi hoặc thêm ở cuối với hạng thật.
        goals = self.js("stats161.ranking(1, 'goals').map(p => p.goals)")
        self.assertEqual(goals, sorted(goals, reverse=True))
        rows = self.page.locator(".athlete")
        rank = self.js("stats161.rankOf(1, 'goals')")
        self.assertEqual(rows.count(), min(30, len(goals)) + (1 if rank > 30 else 0))
        if rank:
            self.assertEqual(self.page.locator(".athlete.mine span").first.inner_text(), str(rank))
        # Gộp 9 giải nhiều cầu thủ hơn một giải.
        self.assertGreater(self.js("stats161.ranking(0, 'apps').length"), self.js("stats161.ranking(1, 'apps').length"))
        self.page.locator(".stats161 button", has_text="Toàn cầu").click()
        self.assertIn("Gộp 9 giải", self.js("pop.innerText"))
        # Sạch lưới chỉ có thủ môn, điểm TB cần đủ số trận.
        self.assertTrue(self.js("stats161.ranking(1, 'clean').every(p => p.pos === 3)"))
        self.assertTrue(self.js("(() => { const n = Math.max(3, Math.ceil(seasonData(1).rounds.length * .4)); return stats161.ranking(1, 'avg').every(p => p.apps >= n) })()"))
        ga = self.js("stats161.ranking(0, 'ga').slice(0, 5).map(p => p.goals + p.assists)")
        self.assertEqual(ga, sorted(ga, reverse=True))
        self.page.locator(".stats161 button", has_text="Điểm TB").click()
        self.assertIn("Tối thiểu", self.js("pop.innerText"))
        # U17 chưa có bảng.
        self.assertEqual(self.js("(() => { const c = g.league.country; g.league.country = 0; const out = stats161.link(); g.league.country = c; return out })()"), "")

    def test_chances162_count_follows_ovr_form_and_teams(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Co Hoi'; sign(1, 5)")
        self.js("while (g.day < matchDay()) { g.day++; morning() }; render()")
        # Tiền đạo out trình đối thủ có nhiều pha hơn hẳn tiền đạo yếu.
        hi = self.js("g.attr = g.attr.map(a => a.map(() => 99)); matchEngine.chanceRange(true)")
        lo = self.js("g.attr = g.attr.map(a => a.map(() => 40)); matchEngine.chanceRange(true)")
        self.assertGreater(hi[0], lo[1])
        self.assertTrue(3 <= lo[0] <= lo[1] <= 10 and 3 <= hi[0] <= hi[1] <= 10)
        self.assertTrue(all(2 <= n <= 5 for n in self.js("matchEngine.chanceRange(false)")))
        # Hậu vệ, thủ môn: đối thủ mạnh hơn thì nhiều việc hơn.
        gk = self.js("""() => { g.pos = 3; L().live = {plan: {gap: -20}}; const a = matchEngine.chanceRange(true)
            L().live = {plan: {gap: 20}}; const b = matchEngine.chanceRange(true); L().live = null; g.pos = 0; return [a, b] }""")
        self.assertGreater(gk[0][0], gk[1][1])
        # Màn hình trước trận ghi số pha dự kiến.
        self.js("g.attr = g.attr.map(a => a.map(() => 80)); fixture()")
        self.assertIn("dự kiến", self.js("pop.innerText"))
        # Lịch pha của trận: tăng dần, trong khoảng cho phép, lưu ở track.base.
        self.js("kick(false)")
        live = self.js("L().live")
        times, base = live["times"], live["track"]["base"]
        self.assertEqual(times, base)
        self.assertEqual(times, sorted(set(times)))
        self.assertTrue(1 <= times[0] and times[-1] <= 89)
        self.assertTrue(3 <= len(times) <= 10 if live["start"] else 2 <= len(times) <= 5)
        self.assertEqual(len(live["track"]["deck"]), len(times))
        self.js("matchEngine.validate(g)")
        bad = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.league.live.track.base = [50, 20, 70]
            try { matchEngine.validate(p); return false } catch { return true } }""")
        self.assertTrue(bad)
        self.js("matchEngine.quick(L().live); closeGame()")
        self.assertLessEqual(len(self.js("g.reports78[0].plays")), 13)
        # Trận đá dở theo lịch cũ (không có base) vẫn hợp lệ.
        old = self.js("""() => { L().live = null; matchEngine.chanceTimes = s => matchEngine.schedule(s)
            while (g.day < matchDay()) { g.day++; morning() }; kick(false); const p = JSON.parse(JSON.stringify(g)); delete p.league.live.track.base
            p.league.live.times = p.league.live.track.cx.length ? p.league.live.times : matchEngine.schedule(p.league.live.start)
            try { matchEngine.validate(p); return true } catch { return false } }""")
        self.assertTrue(old)

    def test_gala170_awards_speeches_history(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Gala'; sign(1, 5); g.attr = g.attr.map(a => a.map(() => 97)); fast(total()); render()")
        s = self.js("g.gala170")
        self.assertTrue(s["open"])
        self.assertEqual(s["y"], self.js("yearNo()"))
        keys = [a["k"] for a in s["awards"]]
        for k in ["young", "gk", "poty", "boot", "ball"]:
            self.assertIn(k, keys)
        for a in s["awards"]:
            self.assertLessEqual(len(a["n"]), 3)
            self.assertEqual(a["w"][0], a["n"][0][0])
        # Đội hình 4-3-3: 1 thủ môn, 4 hậu vệ, 3 tiền vệ, 3 tiền đạo.
        self.assertEqual([x[3] for x in s["xi"]], [3, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0])
        self.assertEqual(len(s["lxi"]), 11)
        gk = next(a for a in s["awards"] if a["k"] == "gk")
        self.assertTrue(all(x[3] == 3 for x in gk["n"]))
        self.assertTrue(self.js("M().news.some(a => a.headline.includes('Đội hình tiêu biểu thế giới'))"))
        self.page.locator(".ticker.gala170").wait_for(timeout=3000)
        mine = self.js("gala170.mine(g.gala170)")
        self.assertTrue(mine["won"])
        k = mine["won"][0]
        self.page.locator(".ticker.gala170").click()
        self.page.get_by_text("LỄ TRAO GIẢI •").first.wait_for(timeout=3000)
        before = self.js("[M().fans, M().feed.length]")
        step = self.js(f"['young','gk','goal','poty','boot','lxi','xi','ball'].filter(k => k === 'xi' || k === 'lxi' || g.gala170.awards.some(a => a.k === k)).indexOf('{k}')")
        self.js(f"gala170.open({step})")
        self.page.get_by_text("BẠN SẼ NÓI GÌ?").wait_for(timeout=3000)
        self.page.locator("#pop").get_by_text("Tuyên bố sẽ còn giành nhiều hơn").click()
        self.page.get_by_text("Bạn đã phát biểu").wait_for(timeout=3000)
        self.assertEqual(self.js(f"g.gala170.picks['{k}']"), 2)
        self.assertGreater(self.js("M().fans"), before[0])
        self.assertTrue(self.js("M().news.some(a => a.headline.includes('phát biểu khi nhận'))"))
        # V0.20.0: bình luận dưới bài phát biểu bàn về đúng kiểu phát biểu (đầy tự tin).
        speech = self.js("[M().feed[0].comments.map(c => c.msg), voice200text.gala[2].flat().map(t => t.replaceAll('{p}', g.name).replaceAll('{no}', g.no).replaceAll('{city}', g.city))]")
        self.assertTrue(speech[0] and all(m in speech[1] for m in speech[0]), speech)
        self.assertTrue(self.js("M().feed[0].mine && M().feed[0].tags[0].startsWith('#')"))
        # Chọn lại không đổi kết quả.
        self.js(f"gala170.pick('{k}', 0)")
        self.assertEqual(self.js(f"g.gala170.picks['{k}']"), 2)
        # Kết thúc gala: chuyển vào lịch sử, các giải còn lại tự chọn khiêm tốn.
        total = self.js("['young','gk','goal','poty','boot','lxi','xi','ball'].filter(k => k === 'xi' || k === 'lxi' || g.gala170.awards.some(a => a.k === k)).length")
        self.js(f"gala170.open({total})")
        s = self.js("g.gala170")
        self.assertFalse(s["open"])
        self.assertEqual(len(s["past"]), 1)
        self.assertEqual(sorted(s["past"][0]["me"]), sorted(mine["won"]))
        self.assertTrue(all(s["picks"].get(x) is not None for x in mine["won"]))
        self.page.locator("#pop").get_by_text("Bạn nhận:").wait_for(timeout=3000)
        self.assertEqual(self.page.locator(".ticker.gala170").count(), 0)
        self.assertGreaterEqual(self.js("gala170.count('ball') + gala170.count('xi')"), 1)
        # Giải thưởng & di sản có lối vào lịch sử gala.
        self.js("pop.close(); awardsHub()")
        self.page.locator("#pop").get_by_text("Lễ trao giải").first.wait_for(timeout=3000)
        # Gala mở mà sang mùa mới thì tự chốt.
        self.js("g.gala170.open = true; g.gala170.picks = {}; g.gala170.y = yearNo() - 1; gala170.sync()")
        self.assertEqual(self.js("g.gala170.past.length"), 2)
        self.assertEqual(self.js("g.gala170.past[0].y"), self.js("yearNo() - 1"))
        self.assertEqual(self.js("g.gala170.y"), self.js("yearNo()"))
        # Bản lưu và nhập JSON.
        self.js("save()")
        self.assertTrue(self.js("JSON.parse(localStorage.getItem('FL210-' + active)).gala170.past.length === 2"))
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,gala170:{...g.gala170,picks:{ball:7}}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_goal171_highlights_glaze_vote(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Glaze'; sign(9, 3)")
        # Trận giả lập: vô lê sau pha rê bóng, đặt lòng phút 88, kiến tạo đánh gót.
        fake = """({us:3, them:2, track:{seed:7, goals:[[20,0,'Glaze',''],[50,0,'Bạn','Glaze'],[88,0,'Glaze','']], plays:[
            {minute:20, type:'dribble', ok:true, label:'Xâu kim hậu vệ', msg:'Giữ bóng thành công.', k:1},
            {minute:20, type:'finish', ok:true, label:'Vô lê ngay nhịp đầu', msg:'Vào! Bạn ghi bàn. ⚽ Glaze', k:1},
            {minute:50, type:'pass', ok:true, label:'Đánh gót xuyên tuyến', msg:'Đồng đội ghi bàn! ⚽ Bạn (kiến tạo: Glaze)', k:1},
            {minute:70, type:'finish', ok:false, label:'Sút xa căng sệt', msg:'Bỏ lỡ cơ hội.', k:0},
            {minute:88, type:'finish', ok:true, label:'Đặt lòng góc xa', msg:'Vào! Bạn ghi bàn. ⚽ Glaze', k:0}]}})"""
        list_ = self.js(f"goal171.classify({fake})")
        self.assertEqual([h["st"] for h in list_], ["volley", "heel", "place"])
        self.assertEqual([h["kind"] for h in list_], ["goal", "assist", "goal"])
        self.assertTrue(list_[2]["late"])
        self.assertGreaterEqual(list_[0]["s"], 85)
        self.assertGreater(list_[0]["s"], list_[2]["s"])
        fans = self.js("M().fans")
        self.js(f"window.fake171 = {fake}; goal171.after(fake171, {{line:'Thể Công 3 – 2 Hà Nội', club:'Thể Công', comp:'V.League', big:false, lang:'vi', league:true, n:4}})")
        vote = self.js("M().feed[0]")
        clip = self.js("M().feed[1]")
        self.assertIn("vote171", vote)
        self.assertIn("BÀN THẮNG ĐẸP NHẤT VÒNG 4", vote["text"])
        self.assertEqual(clip["clip171"]["st"], "volley")
        self.assertIn("cú vô lê ngay nhịp đầu", clip["text"])
        self.assertIn("cú đánh gót kiến tạo (50′)", clip["text"])
        self.assertEqual(clip["tags"][0], "#VôLêThầnSầu")
        self.assertTrue(any(c["name"] == "Số Liệu Bóng Đá" and "Điểm đẹp" in c["msg"] for c in clip["comments"]))
        self.assertGreaterEqual(len(clip["comments"]), 6)
        self.assertTrue(all(c["lang"] == "vi" for c in clip["comments"]))
        self.assertGreater(clip["views"], clip["likes"])
        self.assertGreater(self.js("M().fans"), fans)
        self.assertTrue(self.js("M().news.some(a => a.tag.startsWith('Siêu phẩm'))"))
        s = self.js("g.goal171")
        self.assertEqual(s["n"], 1)
        self.assertEqual(s["top"][0]["st"], "volley")
        # Cùng trận không xử lý lại.
        self.assertEqual(self.js("goal171.after(fake171, {line:'x', club:'x', comp:'x', lang:'vi', league:true, n:4}).length"), 0)
        # Giải nước ngoài viết tiếng Anh; pha thường không lên clip.
        self.js("g.day++")
        self.js("""goal171.after({us:1, them:0, track:{seed:3, goals:[[30,0,'Glaze','']], plays:[{minute:30, type:'finish', ok:true, label:'Sút chắc vào giữa', msg:'Vào! Bạn ghi bàn. ⚽ Glaze', k:2}]}},
            {line:'A 1 – 0 B', club:'A', comp:'Cup', lang:'en', league:false})""")
        self.assertEqual(self.js("g.goal171.n"), 1)
        self.js("g.day++")
        self.js("""goal171.after({us:1, them:0, track:{seed:5, goals:[[30,0,'Glaze','']], plays:[{minute:30, type:'finish', ok:true, label:'Cứa lòng vào góc chết', msg:'Vào! Bạn ghi bàn. ⚽ Glaze', k:1}]}},
            {line:'A 1 – 0 B', club:'A', comp:'Cup', lang:'en', league:false})""")
        en = self.js("M().feed[0]")
        self.assertEqual(en["author"], "Goal Clips HD")
        self.assertIn("a curler into the top corner", en["text"])
        self.assertTrue(all(c["lang"] == "en" for c in en["comments"]))
        # Thủ môn: cứu thua khó lên clip với lời khen riêng.
        self.js("g.pos = 3; g.day++")
        gk = self.js("""goal171.classify({us:0, them:0, track:{seed:9, goals:[], plays:[{minute:60, type:'save', ok:true, label:'Đoán hướng và bay sớm', msg:'Cứu thua!', k:1}]}})""")
        self.assertEqual(gk[0]["st"], "pensave")
        self.assertEqual(gk[0]["kind"], "def")
        self.js("g.pos = 0")
        # Trận thật: không lỗi, dữ liệu hợp lệ.
        self.js("while (g.day < matchDay()) { g.day++; morning() }; render(); kick(true); render()")
        self.js("goal171.validate(g)")
        # Lễ trao giải có Bàn thắng đẹp nhất mùa.
        award = self.js("goal171.award(seasonData(9, true).players.map(p => ({...p, team: 900 + p.t})), yearNo())")
        self.assertEqual(award["k"], "goal")
        self.assertTrue(any(x[0] == 0 for x in award["n"]))
        self.js("goal171.view()")
        self.page.locator("#pop").get_by_text("Pha bóng đẹp nhất mùa").first.wait_for(timeout=3000)
        self.page.locator("#pop").get_by_text("cú vô lê ngay nhịp đầu").first.wait_for(timeout=3000)
        # Lưu và nhập JSON hỏng.
        self.js("save()")
        self.assertTrue(self.js("JSON.parse(localStorage.getItem('FL210-' + active)).goal171.top.length >= 1"))
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,goal171:{...g.goal171,top:[{s:500,st:'volley',m:1,line:'',comp:'',d:1}]}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_profile180_page_press_followers(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Trần Văn Hồ'; sign(1, 5)")
        # Báo chí kéo người theo dõi: bài khen tăng, bài chê giảm và tăng tranh cãi.
        fans = self.js("M().fans")
        up = self.js("profile180.press([[4, 9, ''], [5, 8.5, ''], [2, 8, '']])")
        self.assertGreater(up, 0)
        self.assertEqual(self.js("M().fans"), fans + up)
        heat = self.js("M().heat")
        down = self.js("profile180.press([[3, 4, ''], [0, 4.5, '']])")
        self.assertLess(down, 0)
        self.assertGreater(self.js("M().heat"), heat)
        # Quan hệ tốt khuếch đại bài khen.
        self.js("opinion.state().press[4] = 90")
        good = self.js("profile180.press([[4, 9, '']])")
        self.js("opinion.state().press[4] = 10")
        bad = self.js("profile180.press([[4, 9, '']])")
        self.assertGreater(good, bad)
        s = self.js("g.prof180")
        self.assertEqual(sum(s["press"]), up + down + good + bad)
        self.assertEqual(s["pt"], up + down + good + bad)
        self.assertGreater(self.js("profile180.feature(5, 'en')"), 0)
        # Trận thật: báo chấm điểm cộng vào thống kê và biểu đồ.
        self.js("while (g.day < matchDay()) { g.day++; morning() }; render(); kick(true); render()")
        self.assertEqual(len(self.js("g.prof180.hist")), 1)
        self.assertTrue(self.js("M().news.some(a => a.rates)"))
        # Cột mốc người theo dõi.
        self.js("M().fans = 120000; render()")
        self.assertEqual(self.js("g.prof180.ms"), 3)
        self.assertTrue(self.js("M().feed.some(p => p.ms180 === 100000)"))
        self.assertTrue(self.js("profile180.verified()"))
        self.assertEqual(self.js("profile180.handle()"), "@tranvanho" + self.js("g.no"))
        # Mở trang từ Mạng XH.
        self.js("hub(0)")
        self.page.locator(".prof180btn").click()
        self.page.locator(".prof180").wait_for(timeout=3000)
        self.page.locator(".tick180").wait_for(timeout=3000)
        # Sửa tiểu sử.
        self.page.locator(".edit180").click()
        self.page.locator("#bio180").fill("Sát thủ vòng cấm 🎯")
        self.page.locator("#pop").get_by_text("Lưu tiểu sử").click()
        self.page.locator(".bio180").get_by_text("Sát thủ vòng cấm").wait_for(timeout=3000)
        self.assertEqual(self.js("g.prof180.bio"), "Sát thủ vòng cấm 🎯")
        # Đổi khung avatar.
        self.page.locator(".av180").click()
        self.assertEqual(self.js("g.prof180.av"), 1)
        # Ghim bài.
        self.js("M().lastPost = 0; social(g.name, 'Bài của tôi', 1, '', true)")
        pid = self.js("M().feed[0].id")
        self.js(f"profile180.pinIt({pid})")
        self.assertEqual(self.js("g.prof180.pin"), pid)
        self.page.locator("#pop").get_by_text("BÀI ĐÃ GHIM").wait_for(timeout=3000)
        self.js("profile180.pinIt(999999)")
        self.assertEqual(self.js("g.prof180.pin"), 0)
        # Các tab.
        for i, text in enumerate(["Khoảnh khắc", "Được gắn thẻ", "BÁO CHÍ MANG LẠI MÙA NÀY", "Cột mốc tiếp theo"]):
            self.js(f"profile180.open({i + 1})")
            self.page.locator("#pop").get_by_text(text).first.wait_for(timeout=3000)
        self.assertIn("Tài khoản xác minh", [b[1] for b in self.js("profile180.badges()")])
        # Lưu và nhập JSON hỏng.
        self.js("save()")
        self.assertEqual(self.js("JSON.parse(localStorage.getItem('FL210-' + active)).prof180.bio"), "Sát thủ vòng cấm 🎯")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,prof180:{...g.prof180,av:9}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_celeb181_choose_effects_signature_media(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Celeb'; sign(1, 5); g.attr = g.attr.map(a => a.map(() => 95))")
        self.js("window.fakeGoal = () => ({us:1, them:0, track:{tn:['Tottenham','Arsenal'], derby:false, plays:[{minute:30, ok:true, msg:'Vào! Bạn ghi bàn. ⚽ Celeb'}]}})")
        # Bàn thắng tương tác: cần hỏi; pha không ghi bàn thì không hỏi.
        self.assertTrue(self.js("celeb181.after(fakeGoal(), false)"))
        self.assertEqual(self.js("g.celeb181.pend"), 30)
        self.assertFalse(self.js("celeb181.after({us:0, them:0, track:{tn:['A','B'], plays:[{minute:40, ok:false, msg:'Bỏ lỡ cơ hội.'}]}}, false)"))
        # Pha tiếp theo mà chưa chọn thì dùng kiểu mặc định.
        self.assertEqual(self.js("g.celeb181.cnt[0]"), 1)
        self.assertEqual(self.js("g.celeb181.pend"), -1)
        # Đá xoáy ở derby: tranh cãi tăng gấp đôi.
        heat = self.js("M().heat")
        self.js("celeb181.after({...fakeGoal(), track:{...fakeGoal().track, derby:true}}, false); celeb181.apply({track:{tn:['Tottenham','Arsenal'], derby:true}}, 5)")
        self.assertEqual(self.js("M().heat"), min(100, heat + 12))
        # Gặp CLB cũ: mô phỏng nhanh tự không ăn mừng.
        self.js("opinion.state().former = 'Arsenal'")
        self.assertEqual(self.js("celeb181.context(fakeGoal())"), 1)
        self.js("celeb181.after(fakeGoal(), true)")
        self.assertEqual(self.js("g.celeb181.cnt[6]"), 1)
        self.js("opinion.state().former = ''")
        # Thương hiệu: tự chọn cùng một kiểu 5 lần.
        for _ in range(5):
            self.js("celeb181.after(fakeGoal(), false); celeb181.apply(fakeGoal(), 1)")
        self.assertEqual(self.js("g.celeb181.sig"), 1)
        self.assertIn("Ăn mừng thương hiệu: Trượt gối ăn mừng", [b[1] for b in self.js("profile180.badges()")])
        # Ảnh sau trận: thương hiệu luôn được đăng, có hashtag riêng.
        self.js("g.celeb181.cur = {k:'d' + g.day, l:[[30, 1, 0], [50, 0, 0]]}")
        self.js("celeb181.media({}, {line:'Tottenham 2 – 0 Arsenal', club:'Tottenham', comp:'Premier League', lang:'en'})")
        post = self.js("M().feed[0]")
        self.assertEqual(post["celeb181"], 1)
        self.assertIn("knee slide", post["text"])
        self.assertEqual(post["tags"], ["#KneeSlide", "#CelebCelebration"])
        self.assertTrue(all(c["lang"] == "en" for c in post["comments"]))
        self.assertEqual(self.js("g.celeb181.cur.l.length"), 0)
        # Đá xoáy lên báo.
        self.js("g.celeb181.cur = {k:'d' + g.day, l:[[70, 5, 2]]}")
        self.js("celeb181.media({}, {line:'x', club:'x', comp:'V.League', lang:'vi'})")
        self.assertTrue(self.js("M().news[0].tag.startsWith('Tranh cãi')"))
        self.assertTrue(self.js("M().feed[0].comments.some(c => c.neg)"))
        # Trận thật tương tác: màn hình chọn ăn mừng.
        got = self.js("""() => { rest(matchDay() - g.day); kick(false)
            for (let n = 0; n < 20; n++) { const a = L().live; if (!a || a.i >= a.times.length) break; touchBall(1)
                if (document.querySelector('#pop')?.textContent.includes('BẠN ĂN MỪNG')) return true }
            return false }""")
        if got:
            self.page.locator("#pop").get_by_text("Ôm đồng đội").click()
            self.page.locator("#pop").get_by_text("ĂN MỪNG", exact=True).wait_for(timeout=3000)
            self.assertEqual(self.js("g.celeb181.cur.l.at(-1)[1]"), 3)
        # Cài đặt ở trang cá nhân.
        self.js("profile180.open(5)")
        self.page.locator("#pop").get_by_text("CHỌN KIỂU MẶC ĐỊNH").wait_for(timeout=3000)
        self.js("celeb181.setDef(4); celeb181.setDef(5); celeb181.toggle()")
        self.assertEqual(self.js("[g.celeb181.def, g.celeb181.resp]"), [4, False])
        self.js("celeb181.validate(g)")
        self.js("save()")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,celeb181:{...g.celeb181,def:5}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_brand182_ambassador_deals(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Brand Star'; sign(1, 5)")
        # Chưa đủ người theo dõi thì chưa có lời mời.
        self.js("M().fans = 5000; M().rep = 50; M().heat = 10; render()")
        self.assertEqual(self.js("brand182.tierFor()"), -1)
        self.assertEqual(self.js("g.brand182.offers.length"), 0)
        # Đủ cấp châu Á: 4 lời mời.
        self.js("M().fans = 300000; M().rep = 60; render()")
        self.assertEqual(self.js("brand182.tierFor()"), 1)
        offers = self.js("g.brand182.offers")
        self.assertEqual(len(offers), 4)
        self.assertTrue(all(o["t"] == 1 for o in offers))
        self.assertGreater(self.js("brand182.feeOf(0, 2)"), self.js("brand182.feeOf(0, 1)"))
        # Từ chối thì 30 ngày sau mới có lời mời mới cùng ngành.
        c = self.js("g.brand182.offers[3].c")
        self.js("brand182.decline(3); render()")
        self.assertFalse(self.js(f"g.brand182.offers.some(o => o.c === {c})"))
        # Ký: nhận đợt 1, có bài chào mừng, bài báo.
        wallet = self.js("g.wallet")
        fee = self.js("g.brand182.offers[0].fee")
        self.js("brand182.accept(0)")
        self.assertGreater(self.js("g.wallet"), wallet)
        d = self.js("g.brand182.deals[0]")
        self.assertEqual(d["fee"], fee)
        self.assertEqual(d["left"], d["yrs"])
        self.assertEqual(self.js("M().feed[0].brand182"), 1)
        self.assertTrue(self.js("M().news[0].tag === 'Business' || M().news[0].tag === 'Thương mại'"))
        self.page.locator("#pop").get_by_text("Nhãn hàng đại sứ").first.wait_for(timeout=3000)
        # Đàm phán: thành công tăng 15%, thất bại thì mất lời mời.
        self.js("brand182.dice = () => true")
        before = self.js("g.brand182.offers[0].fee")
        self.js("brand182.haggle(0)")
        self.assertAlmostEqual(self.js("g.brand182.offers[0].fee"), round(before * 1.15 / 1000) * 1000, delta=1000)
        n = self.js("g.brand182.offers.length")
        self.js("brand182.haggle(0)")
        self.assertEqual(self.js("g.brand182.offers.length"), n)
        self.js("brand182.dice = () => false")
        self.js("brand182.haggle(1)")
        self.assertEqual(self.js("g.brand182.offers.length"), n - 1)
        # Thưởng đóng góp và vô địch.
        self.js("brand182.match({hits: 2}, true)")
        acc = self.js("g.brand182.deals[0].acc")
        self.assertEqual(acc, d["bonus"] * 2 + round(d["fee"] * .1))
        # Đợt giữa mùa.
        self.js("g.brand182.deals[0].since = -1; while (round() < Math.floor(total() / 2)) { fast(1); M().heat = 10 }; render()")
        self.assertTrue(self.js("g.brand182.mid"), self.js("JSON.stringify(g.brand182.past)"))
        # Sang mùa: trả thưởng, trừ năm.
        self.js("g.brand182.y = yearNo() - 1; g.brand182.deals[0].left = 1; brand182.sync()")
        self.assertEqual(self.js("g.brand182.deals.length"), 0)
        self.assertEqual(self.js("g.brand182.past[0].end"), "Hết hạn")
        # Điều khoản đạo đức.
        self.js("M().heat = 10; M().fans = 300000; M().rep = 60; g.brand182.offers = []; g.brand182.cool = [0,0,0,0]; brand182.offer(); brand182.accept(0); M().heat = 85; brand182.sync()")
        self.assertEqual(self.js("g.brand182.deals.length"), 0)
        self.assertEqual(self.js("g.brand182.past[0].end"), "Điều khoản đạo đức")
        # Giày signature: giày toàn cầu và 5 triệu người theo dõi.
        self.js("M().heat = 10; M().fans = 6000000; M().rep = 80; g.brand182.offers = []; g.brand182.cool = [0,0,0,0]; brand182.offer()")
        i = self.js("g.brand182.offers.findIndex(o => o.c === 0)")
        self.js(f"brand182.accept({i}); brand182.sync()")
        self.assertEqual(self.js("g.brand182.deals.find(d => d.c === 0).sig"), 1)
        self.assertTrue(self.js("M().feed.some(p => p.text.includes('APEXA') || p.text.includes('Apexa'))"))
        self.assertIn("Giày signature", [b[1] for b in self.js("profile180.badges()")])
        # Lối vào từ tab Quảng cáo và trang cá nhân.
        self.js("hub(3)")
        self.page.locator("#pop").get_by_text("💼 Nhãn hàng đại sứ").click()
        self.page.locator(".card182").first.wait_for(timeout=3000)
        self.js("profile180.open()")
        self.page.locator(".amb180").wait_for(timeout=3000)
        self.js("brand182.validate(g); save()")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,brand182:{...g.brand182,deals:[...g.brand182.deals,{...g.brand182.deals[0]}]}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_season_stats_include_cup_assists(self):
        # Kiến tạo ở trận cúp phải hiện ở Thống kê mùa và Kình địch như trong hồ sơ.
        self.no_incidents()
        self.js("create(); $('name').value = 'Cup Assist'; $('pos').selectedIndex = 0; sign(1, 5)")
        self.js("let n = 0; while (!g.cups.log.some(x => x.ast > 0) && n++ < 60) fast(1); render()")
        cupAst = self.js("g.cups.log.reduce((a, x) => a + (x.ast || 0), 0)")
        self.assertGreater(cupAst, 0)
        profile = self.js("matches71().reduce((a, x) => a + (x.ast || 0), 0)")
        league = self.js("seasonData(pro()).players.find(p => p.id === 0).assists")
        self.assertEqual(profile, league + cupAst)
        self.assertEqual(self.js("stats161.find(0).assists"), profile)
        self.assertEqual(self.js("stats161.find(0).goals"), self.js("matches71().reduce((a, x) => a + x.hits, 0)"))
        # Bảng xếp hạng mặc định gộp cúp; chế độ "Chỉ giải VĐQG" giữ số liệu giải.
        self.js("stats161.open(pro(), 'assists', 1)")
        self.assertEqual(self.page.locator(".mine161 h1").inner_text(), str(profile))
        self.js("stats161.open(pro(), 'assists', 0)")
        self.assertEqual(self.page.locator(".mine161 h1").inner_text(), str(league))
        self.js("stats161.open(pro(), 'assists', 1)")
        # Kình địch dùng cùng nguồn.
        self.js("rival160.sync(); rival160.tick()")
        if self.js("!!g.rival160?.id"):
            self.js("rival160.view()")
            row = self.page.locator(".duel160 tr", has_text="Kiến tạo").first.inner_text()
            self.assertTrue(row.startswith(str(profile)), row)

    def test_chances185_more_situation_types(self):
        # Mỗi vị trí có 16 mã tình huống (mã 7 là phạt đền), bộ bài trận dùng cả mã mới.
        self.no_incidents()
        self.js("create(); $('name').value = 'Chance'; $('pos').selectedIndex = 0; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        self.js("kick(false)")
        deck = self.js("L().live.track.deck")
        self.assertTrue(all(0 <= n <= 15 for n in deck))
        # Ép từng mã mới vào pha đầu: hiện đúng tình huống, chơi được, kiểu pha hợp lệ.
        for pos in range(4):
            kinds = self.js(f"""() => {{ const out = []; const keep = g.pos; g.pos = {pos}
                for (let id = 8; id < 16; id++) {{ L().live.track.deck[0] = id; L().live.track.cx = []; out.push(matchEngine.options(L().live).kind) }}
                g.pos = keep; return out }}""")
            self.assertEqual(len(kinds), 8)
            if pos >= 1:
                self.assertNotIn("finish", kinds)  # tiền vệ, hậu vệ, thủ môn không có tình huống tự dứt điểm
        self.js("L().live.track.deck[0] = 8; L().live.track.cx = []")
        prompt = self.js("matchEngine.options(L().live).prompt")
        self.assertIn("bóng bật ngay trước mặt bạn", prompt)
        self.js("touchBall(1)")
        self.assertEqual(self.js("L().live.track.plays.length"), 1)
        # Bản lưu giữa trận với mã mới đọc lại được; mã ngoài bảng bị từ chối.
        self.js("matchEngine.validate(g)")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,league:{...g.league,live:{...g.league.live,track:{...g.league.live.track,deck:g.league.live.track.deck.map(() => 25)}}}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_style190_team_identity(self):
        # Bản sắc tấn công cố định theo CLB, nghiêng bộ tình huống, hiện trước trận và trong phòng HLV.
        self.no_incidents()
        self.js("create(); $('name').value = 'Style'; $('pos').selectedIndex = 2; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        own, opp = self.js("style190.pair()")
        self.assertTrue(0 <= own <= 4 and 0 <= opp <= 4)
        self.assertEqual(self.js("style190.club(cupId())"), own)
        self.assertGreaterEqual(self.js("new Set(Array.from({length: 20}, (_, t) => style190.club(pro() * 100 + t))).size"), 3)
        self.assertEqual(self.js("style190.nation(0)"), 2)  # Việt Nam: phản công tốc độ
        # Trọng số: tạt bóng cột xa (hậu vệ) nghiêng theo đối thủ tạt cánh, không theo đội nhà.
        card = "matchEngine.cards[2][1]"
        self.assertEqual(self.js(f"[style190.weight({card}, -1, 1), style190.weight({card}, 1, -1), style190.weight({card}, -1, 0)]"), [1.8, 1, 1])
        # Đội nhà ban bật: chọc khe của tiền vệ nặng hơn.
        self.assertEqual(self.js("g.pos = 1; const w = style190.weight(matchEngine.cards[1][0], 0, -1); g.pos = 2; w"), 1.8)
        # Độ hợp theo chỉ số tiêu biểu.
        self.js("g.attr = g.attr.map(r => r.map(() => 55)); style190.keys[1].forEach(([a, b]) => g.attr[a][b] = 90)")
        self.assertEqual(self.js("style190.fit(1).label"), "Rất hợp")
        self.js("style190.keys[1].forEach(([a, b]) => g.attr[a][b] = 30)")
        self.assertEqual(self.js("style190.fit(1).label"), "Chưa hợp")
        # Bộ tình huống: pha phòng ngự hợp lối chơi đối thủ xuất hiện nhiều hơn mức đều.
        share, base = self.js("""() => { const [own, opp] = style190.pair(), c = matchEngine.cards[2]
            const defend = id => !['finish', 'pass', 'dribble'].includes(c[id][3]) && style190.tags(c[id]).includes(opp)
            let n = 0, hit = 0
            for (let k = 0; k < 150; k++) { kick(false); for (const id of L().live.track.deck) { if (id >= c.length) continue; n++; if (defend(id)) hit++ } L().live = null }
            const ids = c.map((_, i) => i).filter(i => i !== 7)
            return [hit / n, ids.filter(defend).length / ids.length] }""")
        if base > 0:
            self.assertGreater(share, base * 1.15)
        # Hiển thị và bình luận đầu trận.
        self.js("fixture()")
        self.assertIn("Lối chơi", self.page.locator("dialog").inner_text())
        self.js("pop.close(); coachRoom()")
        self.assertIn("Bản sắc tấn công", self.page.locator("dialog").inner_text())
        self.js("pop.close(); kick(false)")
        self.assertTrue(self.js("L().live.track.cm.some(([m, t]) => /nổi tiếng với lối chơi|are known for/.test(t))"))
        self.js("matchEngine.validate(g)")
        self.js("g.pos = 3")
        self.assertIsNone(self.js("style190.fit()"))

    def test_loyalty215_rival_and_reconciliation(self):
        self.no_incidents()
        self.page.set_viewport_size({'width':320,'height':720})
        self.js("create(); $('name').value='Minh';sign(2,1);profile()")
        self.page.locator('dialog button[onclick="loyalty215.open()"]').click(timeout=2500)
        self.page.locator('dialog button[onclick="loyalty215.commit()"]').click(timeout=2500)
        self.js("loyalty215.commit();render();loyalty215.validate(g)")
        self.assertEqual(self.js("g.loyalty215.log.length"),1)
        self.page.reload()
        self.js("""fast(Math.ceil(total()/2))
             winter112.shift({c:2,id:0,fee:90000000,deal:contract(2,0,3,1)})
             loyalty215.open(201)""")
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth+1"))
        self.assertEqual(self.js("g.loyalty215.teams[201].scar"),65)
        self.assertEqual(self.js("g.loyalty215.log[0].k"),"broken")
        self.assertEqual(self.js("loyalty215.stats(200).r.scar"),0)
        self.assertTrue(self.js("""() => {
            const a={events:[],plan:{other:201},track:{tn:['Real Madrid','Barcelona'],cl:'en',cm:[]}}
            loyalty215.kickoff(a)
            return a.events[0].includes('la ó')&&a.track.cm[0][1].includes('whistle')
        }"""))
        self.js("loyalty215.match(201);loyalty215.match(201)")
        self.assertEqual(self.js("g.loyalty215.log.filter(e=>e.k==='hostile').length"),1)
        self.js("""g.day++;celeb181.state().cur={k:'d'+g.day,l:[[30,6,1]]};loyalty215.match(201)""")
        self.assertEqual(self.js("g.loyalty215.teams[201].scar"),60)
        self.js("""fast(total());delete g.ap;market()
             L().offers=[{...contract(2,1,3,1),kind:'Chuyển nhượng',fee:5000}]
             nextYear(0);loyalty215.forgive()""")
        self.assertGreater(self.js("g.loyalty215.teams[201].scar"),0)
        self.assertEqual(self.js("g.loyalty215.log[0].k"),'wary')
        self.js("fast(7);loyalty215.forgive();loyalty215.forgive();loyalty215.validate(g)")
        self.assertEqual(self.js("g.loyalty215.teams[201].scar"),0)
        self.assertEqual(self.js("g.loyalty215.log.filter(e=>e.k==='forgive').length"),1)

    def test_loyalty215_stay_loan_and_old_save(self):
        self.no_incidents()
        self.js("""create(); $('name').value='Minh'; sign(1,0);loyalty215.commit();fast(total())
          delete g.ap;g.deal.years=3;delete L().offers;market();nextYear(0)""")
        self.assertEqual(self.js("g.loyalty215.log[0].k"),"kept")
        self.assertEqual(self.js("g.loyalty215.teams[100].bonus"),10)
        self.js("""loyalty215.commit();fast(total());delete g.ap;g.deal.years=3;delete L().offers;market()
          const i=getOffers().findIndex(d=>d.ln);nextYear(i)""")
        self.assertEqual(self.js("g.loyalty215.teams[100].scar"),0)
        self.assertFalse(self.js("g.loyalty215.log.some(e=>['broken','rival'].includes(e.k))"))
        self.js("delete g.loyalty215;loyalty215.validate(g);loyalty215.open(100)")
        self.assertEqual(self.js("loyalty215.stats(100).years"),2)
        self.assertEqual(self.js("loyalty215.stats(100).apps"),self.js("career198.data().clubs.find(x=>x.id===100).apps"))

    def test_loyalty215_legend_and_reactions(self):
        self.js("""create();$('name').value='Minh';sign(9,0)
          L().opening=5*364;g.day=L().opening+1
          g.career198={prices:{},seasons:Array.from({length:5},(_,y)=>({y,rows:[{id:900,apps:24,titles:1,goals:2,assists:0}]}))}
          loyalty215.match(901);loyalty215.match(902);loyalty215.validate(g)""")
        self.assertTrue(self.js("loyalty215.stats(900).legend"))
        self.assertTrue(self.js("profile180.badges().some(b=>b[1].includes('Huyền thoại'))"))
        self.assertEqual(self.js("g.loyalty215.log.filter(e=>e.k==='legend').length"),1)
        self.assertTrue(self.js("""() => {
          const all=Object.values(loyaltyText215).flatMap(pair=>pair.flatMap(b=>b.split('|')))
          return all.length===224&&new Set(all).size===224
        }"""))
        self.js("""g.career198.seasons[0].rows.push({id:901,apps:2,titles:0,goals:0,assists:0})
          for(let i=0;i<3;i++){g.day++;loyalty215.match(901)}
          loyalty215.validate(g)""")
        lines=self.js("g.loyalty215.log.filter(e=>e.k==='reunion').reverse().flatMap(e=>e.lines)")
        self.assertEqual(len(lines),9)
        self.assertEqual(len(set(lines[:8])),8)
        self.assertTrue(self.js("""() => {
          const p=structuredClone(g);p.loyalty215.teams[900].scar=-10
          try{loyalty215.validate(p);return false}catch{return true}
        }"""))

    def test_personal214_rotation_and_tag(self):
        self.js("create(); $('name').value='Minh'; sign(9,0);compose()")
        self.assertTrue(self.js("""() => {
          const groups=Object.values(postText214)
          const rows=groups.flatMap(t=>['captions','vi','en','doubt','doubts','mate','mates'].flatMap(k=>t[k].split('|')))
          return groups.length===10 && rows.length===480 && new Set(rows).size===480
        }"""))
        self.js("personal214.suggest();pop.close();compose()")
        self.assertIsNone(self.js("M().rotation214"))
        posts=[]
        for i in range(8):
            if i==4:
                self.page.reload()
            post=self.js("""() => {
              if(M().lastPost===g.day)g.day++
              render();compose()
              $('topic').value='team';personal214.changeTopic();$('mate214').selectedIndex=1
              publish(false)
              const p=M().feed.find(x=>x.mine)
              personal214.validate(g)
              return p
            }""")
            posts.append(post)
            self.assertEqual(post["comments"][0]["name"],post["personal214"]["tag"])
            self.assertEqual(len(set(c["msg"] for c in post["comments"])),len(post["comments"]))
        self.assertEqual(len(set(p['text'] for p in posts)),8)
        self.assertEqual(len(set(p['comments'][0]['msg'] for p in posts[:4])),4)
        mate=posts[-1]['comments'][0]['mate']
        before=self.js(f'person({mate}).bond')
        self.js(f"sendReply({posts[-1]['id']},0,0)")
        self.assertEqual(self.js(f'person({mate}).bond'),before+3)

    def test_personal214_photo_and_import(self):
        self.page.set_viewport_size({'width':320,'height':720})
        self.js("create(); $('name').value='Minh'; sign(1,0);profile180.open()")
        self.page.locator('dialog button[onclick="compose()"]').click(timeout=2500)
        self.page.fill('#captionText','Một ngày đáng nhớ')
        self.page.select_option('#topic','life')
        self.assertEqual(self.page.input_value('#captionText'),'Một ngày đáng nhớ')
        self.page.select_option('#pic','local')
        self.assertTrue(self.page.locator('form .cta').is_disabled())
        self.page.locator('#file214').set_input_files({'name':'game.png','mimeType':'image/png','buffer':self.page.screenshot()})
        self.page.locator('#preview214 img').wait_for(timeout=4000)
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth+1"))
        self.page.locator('form .cta').click(timeout=3000)
        self.page.reload()
        self.js('profile180.open(6)')
        self.assertTrue(self.js("document.querySelector('.album214 img').src.startsWith('data:image/jpeg;base64,')"))
        self.page.locator('.album214 button').first.click(timeout=2500)
        self.assertIn('Một ngày đáng nhớ',self.js('pop.innerText'))
        self.js("importCareer(new File([JSON.stringify({game:'Football Life',version:210,data:g})],'a.json'))")
        self.assertEqual(self.js("$('title80').textContent"),"Nhập sự nghiệp")
        self.assertTrue(self.js("""() => {
          const bad=structuredClone(g)
          bad.media.feed.find(p=>p.mine).personal214.photo='https://example.org/abc'
          try{personal214.validate(bad);return false}catch{return true}
        }"""))

    def test_personal214_match_and_transfer(self):
        self.no_incidents()
        self.js("create(); $('name').value='Minh'; sign(1,0);fast(Math.ceil(total()/2))")
        self.js("debut.open();compose()")
        self.assertTrue(self.js("""() => {
          const f=matchFacts(),k=f.win?'win':f.loss?'loss':'draw'
          $('topic').value=k;personal214.changeTopic()
          return $('captionText').value.includes(f.line)
        }"""))
        self.js("winter112.shift({c:9,id:4,fee:123456,deal:contract(9,4,2,1)});debut.open();debut.shoot();compose()")
        self.page.select_option('#topic','arrival')
        self.assertEqual(self.page.input_value('#pic'),'debut')
        self.js("publish(false);g.day++;render();compose()")
        self.page.select_option('#topic','farewell')
        self.assertIn('Arsenal',self.page.input_value('#captionText'))
        self.js("$('mate214').selectedIndex=1;publish(false);personal214.validate(g)")
        self.assertTrue(self.js("person(M().feed.find(p=>p.mine).comments[0].mate).former"))
        self.assertTrue(self.js("""() => {
          const p=M().feed.find(p=>p.art==='debut')
          const before=graphic(p)
          M().debut.coach='New Manager';g.no='88'
          return before===graphic(p)&&before.includes(p.personal214.coach)
        }"""))

    def test_room213_arrival_challenge_and_reload(self):
        self.no_incidents()
        self.page.set_viewport_size({"width":320,"height":700})
        self.js("""create(); $('name').value='Minh'; $('pos').selectedIndex=3; sign(1,0);messages()""")
        asks=self.js("g.room213.asks")
        self.assertEqual([a["k"] for a in asks],["captain","rival","buddy"])
        self.assertEqual(self.js("person(g.room213.asks[1].id).playerId"),self.js("selection().rival.id"))
        self.page.locator('dialog button[onclick="room213.open()"]').click(timeout=2500)
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth+1"))
        self.assertTrue(all(a['en'] for a in asks))
        captain,rival,buddy=[a['id'] for a in asks]
        before=self.js(f"person({captain}).bond")
        self.page.locator(f'dialog button[onclick="chatWith({captain})"]').first.click(timeout=2500)
        self.page.locator(f'dialog button[onclick="room213.reply({captain},0)"]').click(timeout=2500)
        self.js(f"room213.reply({captain},0)")
        self.assertEqual(self.js(f"person({captain}).bond"),before+6)
        self.js(f"room213.reply({rival},1);render();render()")
        self.page.reload()
        self.assertEqual(self.js("g.room213.bet.id"),rival)
        self.assertEqual(self.js("g.room213.asks.length"),1)
        self.js("room213.after(8);room213.after(6);render();room213.validate(g)")
        self.assertIsNone(self.js("g.room213.bet"))
        self.assertEqual(self.js("g.room213.asks.at(-1).k"),"poor")
        self.assertEqual(self.js("g.room213.log.filter(x=>x[1].includes('HLV +3')).length"),1)
        self.js("room213.meet(0);room213.meet(1)")
        self.assertEqual(self.js("g.room213.log.length"),4)
        self.js("g.day+=7;render();room213.meet(1)")
        self.assertEqual(self.js("g.room213.log.length"),5)
        self.assertFalse(self.js(f"!!room213.pending({buddy})"))

    def test_room213_skip_match_and_rotate(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test'; sign(9,0)")
        self.assertTrue(self.js("g.room213.asks.every(a=>!a.en)"))
        self.js("room213.reply(g.room213.asks[1].id,1);rest(matchDay()-g.day);missedFixture('Nghỉ thi đấu')")
        self.assertIsNotNone(self.js("g.room213.bet"))
        self.js("fast(2);room213.validate(g)")
        self.assertIsNone(self.js("g.room213.bet"))
        self.assertTrue(self.js("""() => [roomText,roomEnglish].every(bank=>{
          const rows=Object.values(bank).flat()
          return rows.length===24 && rows.every(s=>s.split('|').length===4) &&
            new Set(rows.flatMap(s=>s.split('|'))).size===96
        })"""))

    def test_room213_window_and_legacy(self):
        self.no_incidents()
        self.js("""create(); $('name').value='Minh'; sign(1,6); fast(Math.ceil(total()/2))
            delete g.room213; render();room213.validate(g)""")
        self.assertEqual(self.js("g.room213.asks.length"),0)
        self.js("winter112.shift({c:9,id:4,fee:123456,deal:contract(9,4,2,1)})")
        self.assertEqual(self.js("g.room213.club"),904)
        self.assertTrue(self.js("g.room213.asks.length===3&&g.room213.asks.every(a=>mates().includes(person(a.id)))"))
        self.js("room213.reply(g.room213.asks[1].id,1);room213.after(5);room213.validate(g)")
        self.assertIn("HLV −1",self.js("g.room213.log[0][1]"))
        self.assertTrue(self.js("""() => {
          const p=structuredClone(g)
          p.room213.asks[0].id=0
          try{room213.validate(p);return false}catch{return true}
        }"""))

    def test_debut_derby_press_and_save(self):
        self.no_incidents()
        self.page.set_viewport_size({"width": 320, "height": 740})
        self.js("""create(); $('name').value='Minh'; sign(2,1); fast(Math.ceil(total()/2))
            winter112.shift({c:2,id:0,fee:90000000,deal:contract(2,0,3,1)})""")
        self.assertEqual(self.js("M().debut.qs.map(x=>x[0])"), ["reason","rival","fee"])
        self.page.locator('dialog button[onclick="debut.open()"]').click(timeout=2500)
        self.assertEqual(self.js("!!$('debutNo').querySelector('[value=\"1\"]')"), False)
        self.page.select_option('#debutNo', '77', timeout=2000)
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth+1"))
        self.page.locator('dialog button.cta').click(timeout=2500)
        self.assertEqual(self.js("g.no"), '77')
        self.assertIn("Số 77", self.js("M().feed.find(p=>p.signing&&!p.signing.out).text"))
        self.page.locator('dialog button.cta').click(timeout=2500)
        self.page.locator('dialog button.choice').first.click(timeout=2500)
        self.page.reload()
        self.js("debut.open()")
        self.assertEqual(self.js("M().debut.answers"), [0])
        old = self.js("opinion.state().seg[1][1]")
        self.page.locator('dialog button.choice').last.click(timeout=2500)
        self.assertLess(self.js("opinion.state().seg[1][1]"), old)
        self.js("debut.answer(1,2);debut.open()")
        self.assertIn('£90,000,000', self.js('pop.innerText'))
        self.js("debut.answer(2,1);debut.answer(2,1);debut.open();debut.validate(g)")
        self.assertEqual(self.js("M().debut.answers"), [0,2,1])
        self.assertEqual(self.js("M().news.filter(p=>p.tag==='Họp báo ra mắt').length"),3)
        self.assertEqual(self.js("pop.querySelectorAll('.log').length"),3)

    def test_debut_start_summer_and_expiry(self):
        self.no_incidents()
        self.js("create(); $('name').value='Minh'; sign(1,0); hub(2)")
        self.assertIn('Lễ ra mắt',self.js('pop.innerText'))
        self.js("debut.open();debut.shoot();debut.answer(0,0);debut.answer(1,1);debut.answer(2,1);debut.validate(g)")
        self.assertTrue(self.js("M().debut.photo"))
        self.js("fast(total());market();L().offers=[{...contract(2,0,3,1),kind:'Chuyển nhượng',fee:120000}];nextYear(0)")
        self.assertEqual(self.js("M().debut.old"), "Arsenal")
        self.assertFalse(self.js("M().debut.photo"))
        self.assertIn("fee",self.js("M().debut.qs.map(q=>q[0])"))
        self.js("g.day+=7;profile()")
        self.assertNotIn('Lễ ra mắt',self.js('pop.innerText'))
        self.assertTrue(self.js("""() => {
            const data=structuredClone(g)
            data.media.debut.qs[0]=['reason',500]
            try{debut.validate(data);return false}catch{return true}
        }"""))

    def test_debut_text_and_rotation(self):
        self.js("create(); $('name').value='Minh'; sign(1,0)")
        self.assertTrue(self.js("""() => {
            const rows=Object.values(debutText).flat()
            const lines=rows.flatMap(s=>s.split('|'))
            return rows.length===48 && lines.length===192 && new Set(lines).size===192
        }"""))
        self.assertTrue(self.js("""() => {
            const old={club:'Barcelona',country:2,city:'Barcelona'}
            for(const kind of ['free','buy','return','recall','loan','wloan','transfer','first']){
                const seen=new Set()
                for(let i=0;i<4;i++){
                    debut.begin(old,kind,1000)
                    const qs=M().debut.qs
                    if(new Set(qs.map(a=>a[0])).size!==3)return false
                    for(const [key,j] of qs){
                        if(seen.has(debutText[key][j]))return false
                        seen.add(debutText[key][j])
                    }
                }
            }
            return true
        }"""))

    def test_signing_rotation_across_saves(self):
        self.js("create(); $('name').value='Minh'; sign(1,0)")
        deal = '''() => {
            const old={...signingContext(),club:'Chelsea',form:8,rep:80}
            signingPosts(old,'transfer',90000000)
            const pair=M().feed.slice(0,2)
            const lines=pair.flatMap(p=>[p.text,...p.comments.map(c=>c.msg)])
            M().feed=M().feed.filter(p=>!p.signing)
            save()
            return lines
        }'''
        lines = []
        for i in range(4):
            if i == 2:
                self.page.reload()
            lines.extend(self.js(deal))
        self.assertEqual(len(lines), len(set(lines)))
        self.assertNotRegex(' '.join(lines), r'undefined|[{]')
        self.assertTrue(self.js('''() => {
            const pick=signingPicker({})
            return Object.entries(signingLines).every(([key,bank])=>{
                const n=bank.split('|').length
                const samples=Array.from({length:n},()=>pick(key))
                return n>=4 && new Set(samples).size===n && pick(key)!==samples.at(-1)
            })
        }'''))

    def test_signing_posts_derby_and_free_transfer(self):
        self.no_incidents()
        self.js('''create(); $('name').value='Minh'; sign(1,0); fast(Math.ceil(total()/2))
            winter112.shift({c:1,id:3,fee:90000000,deal:contract(1,3,3,1)})''')
        posts = "M().feed.filter(p=>p.signing)"
        pair = self.js(posts)
        self.assertEqual([p['author'] for p in pair], self.js('[teams[1][3],teams[1][0]]'))
        self.assertEqual([p['colour'] for p in pair], self.js('[kits[1][3],kits[1][0]]'))
        for p in pair:
            self.assertEqual(p['club'], p['author'])
            self.assertTrue(p['verified'])
            self.assertEqual(len(set(c['name'] for c in p['comments'])), len(p['comments']))
        self.assertIn('£90,000,000', pair[0]['text'])
        self.assertTrue(any('derby' in c['msg'] for c in pair[0]['comments']))
        self.assertTrue(any('£90,000,000' in c['msg'] and c['neg'] for c in pair[0]['comments']))
        self.page.reload()
        self.assertEqual(self.js(posts), pair)
        self.js('''fast(total()); delete g.ap; g.deal.years=1; delete L().offers; market()
            L().offers=[{...contract(2,0,2,1),kind:'Chuyển nhượng tự do',fee:0}]; nextYear(0)''')
        welcome, farewell = self.js(posts + '.slice(0,2)')
        self.assertIn('Hợp đồng 2 mùa', welcome['text'])
        self.assertIn('Chuyển nhượng tự do', welcome['text'])
        self.assertEqual(farewell['author'], pair[0]['author'])
        self.assertTrue(any('miễn phí' in c['msg'] for c in farewell['comments']))

    def test_career198_winter_summer_and_prices(self):
        self.no_incidents()
        self.js("""() => {
            create(); $('name').value='History'; $('pos').selectedIndex=0; sign(1,6)
            fast(Math.ceil(total()/2))
        }""")
        old = self.js("career198.data().seasons[0].rows[0]")
        winter = self.js("value()")
        self.assertTrue(self.js("""winter112.shift({c:9,id:4,fee:123456,
            deal:contract(9,4,2,1)})"""))
        split = self.js("career198.data()")
        self.assertEqual(split["seasons"][0]["rows"][0], old)
        self.assertEqual(split["seasons"][0]["rows"][1]["apps"], 0)
        self.assertEqual(split["moves"][0]["price"], winter)
        self.js("fast(total()); delete g.ap; g.deal.years=1; delete L().offers; market()")
        before = self.js("career198.data()")
        self.assertEqual([r["id"] for r in before["seasons"][0]["rows"]], [106, 904])
        self.assertEqual(before["total"]["apps"], self.js("matches71().length"))
        self.assertEqual(before["total"]["goals"], self.js("worth195.season().gl"))
        self.assertEqual(before["total"]["assists"], self.js("worth195.season().as"))
        self.assertEqual(before["total"]["titles"], self.js("Number(rank()===1)+g.cups.log.filter(m=>m.title).length+(g.cups.absentTitles||[]).length"))
        summer = self.js("value()")
        self.js("""L().offers=[{...contract(1,6,3,1),kind:'Chuyển nhượng tự do',fee:0}]; nextYear(0)
            career198.validate(g); profile()""")
        self.page.locator('dialog button[onclick="historyView()"]').click()
        self.assertEqual(self.page.locator(".career198 .team198").count(), 3)
        self.page.set_viewport_size({"width": 320, "height": 740})
        for tab in range(3):
            self.page.locator(".career198 nav button").nth(tab).click()
            self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        self.assertIn("£123,456", self.page.locator(".career198").inner_text())
        self.assertIn(self.js("pounds("+str(summer)+")"), self.page.locator(".career198").inner_text())
        self.js("""async () => {
            validateHonours(g)
            await importCareer(new File([JSON.stringify({game:'Football Life',version:210,data:g})],'winter.json'))
        }""")
        self.assertIn("Nhập sự nghiệp", self.page.locator("dialog").inner_text())
        result = self.js("career198.data()")
        self.assertEqual(result["seasons"][0], before["seasons"][0])
        self.assertEqual(result["total"]["fee"], 123456)
        self.assertEqual([m["price"] for m in result["moves"]], [winter, summer])
        self.assertEqual(result["clubs"][0]["years"], 2)
        self.assertEqual(len(result["clubs"]), 2)
        self.page.reload()
        self.assertEqual(self.js("career198.data()"), result)
        self.assertTrue(self.js("""() => {
            const s=g.career198
            return [{prices:{1:-1}},{prices:{99:42}},{seasons:[...s.seasons,...s.seasons]},
                    {seasons:[{y:0,rows:[]}]}].every(bad=>{
                try {career198.validate({...g,career198:{...s,...bad}})} catch {return true}
                return false
            })
        }"""))
        self.js("""() => {
            const old=structuredClone(g); delete old.career198
            localStorage.setItem('FL197-2',JSON.stringify(old))
            localStorage.setItem('FL197-current','2')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertTrue(self.js("active===2 && !!read('FL210-2')"))
        self.js("historyView()")
        self.assertIn("Tổng hai CLB", self.page.locator(".career198").inner_text())
        self.assertIn("Chưa ghi nhận", self.page.locator(".career198").inner_text())
        self.assertTrue(self.js("career198.data().seasons[0].combined.apps===g.honours[0].me.apps"))

    def test_career198_paid_loan_and_import(self):
        self.no_incidents()
        self.js("""create(); $('name').value='Loan'; sign(1,0); fast(total())
            g.deal.years=3; delete g.ap; delete L().offers; market()""")
        price = self.js("value()")
        self.js("nextYear(getOffers().findIndex(d=>d.ln?.fee>0)); validateTransfers(g); career198.validate(g)")
        move = self.js("career198.data().moves[0]")
        self.assertEqual(move["kind"], "loan")
        self.assertEqual(move["price"], price)
        self.assertGreater(move["fee"], 0)
        self.js("""async () => {
            await importCareer(new File([JSON.stringify({game:'Football Life',version:210,data:g})],'career.json'))
        }""")
        self.page.locator('button[onclick="restoreCareer(2)"]').click(timeout=5000)
        self.assertEqual(self.js("career198.data().moves[0]"), move)
        self.js("fast(total()); market()")
        back = self.js("value()")
        self.js("nextYear(0); career198.validate(g)")
        self.assertEqual(self.js("career198.data().moves.map(m=>m.price)"), [price,back])
        self.assertEqual(self.js("career198.data().total.fee"), move["fee"])

    def test_career198_positions_and_cups(self):
        self.js("create(); $('name').value='Cup'; sign(1,0)")
        rows = self.js("""() => {
            L().rounds=[{rating:8,hits:2,ast:1},{missed:'Suspended',rating:null,hits:9}]
            g.cups.log=[{c:1,day:1,rating:8,hits:1,gl:1,title:true}]
            g.cups.all[1].champ=cupId()
            g.cups.absentTitles=[0]; g.cups.all[0].champ=cupId()
            return [0,1,2,3].map(i=>{g.pos=i;return career198.data().total})
        }""")
        self.assertEqual([(r["apps"],r["goals"],r["assists"],r["titles"]) for r in rows],
                         [(2,3,1,2),(2,1,3,2),(2,1,1,2),(2,1,1,2)])

    def test_war197_transfer_war_on_social(self):
        self.no_incidents()
        self.js("""() => {
            create(); $('name').value='Truong Pro'; $('pos').selectedIndex=0; sign(9,4)
            g.c=75; g.deal.years=3
            g.age=18; g.attr=g.attr.map(a=>a.map(()=>86)); sync()
            delete g.war197
            localStorage.setItem('FL196-2',JSON.stringify(g))
            localStorage.setItem('FL196-current','2')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertTrue(self.js("active===2 && !!read('FL210-2')"))
        self.assertEqual(self.js("[g.war197.n,g.war197.floor]"), [1,-1])
        posts = self.js("M().feed.filter(p=>p.war197)")
        self.assertEqual([posts[0]["war197"]["k"], posts[0]["lang"]], ["reply","vi"])
        self.assertIn("KHÔNG BÁN", posts[0]["text"])
        for post in posts:
            self.assertEqual({c["side"] for c in post["comments"]}, {"home","buy","neutral"})
            self.assertEqual(len(set(c["msg"] for c in post["comments"])), 3)
            self.assertTrue(all(c["lang"] == post["lang"] for c in post["comments"]))
        self.page.reload()
        self.assertEqual(self.js("M().feed.filter(p=>p.war197)"), posts)
        self.js("hub(0)")
        self.assertTrue(self.js("pop.scrollWidth<=pop.clientWidth"))
        buyer = next(p for p in posts if p["war197"]["k"]=="want")
        self.assertTrue(buyer["verified"] and buyer["lang"]=="en")
        before = self.js("[g.c,M().heat,opinion.state().seg[0][1]]")
        for _ in range(3):
            self.page.locator('#heart'+str(buyer["id"])).click()
        self.assertEqual(self.js("[g.c,M().heat,opinion.state().seg[0][1]]"), [before[0]-3,before[1]+5,before[2]-6])
        self.assertEqual(self.js("g.war197.liked"), [buyer["id"]])
        self.page.locator('button[onclick^="war197.loyal"]').click()
        self.assertEqual(self.js("[g.c,g.war197.quiet,M().feed[0].war197.k]"), [before[0],6,"loyal"])
        self.js("war197.validate(g); fast(6); delete g.war197.skip; render()")
        self.assertEqual(self.js("g.war197.n"), 1)
        self.js("fast(1); delete g.war197.skip; g.attr=g.attr.map(a=>a.map(()=>96)); sync(); g.c=60; render()")
        self.assertTrue(self.js("g.war197.n===2 && g.war197.floor>value()"))
        self.assertTrue(self.js("""() => {
            war197.validate(g)
            return [{n:4},{floor:0},{clubs:[-1]},{liked:Array(10).fill(1)},{heat:{100:99}}].every(bad=>{
                try {war197.validate({...g,war197:{...g.war197,...bad}})} catch {return true}
                return false
            })
        }"""))

    def test_war197_newcastle_streak_and_limits(self):
        self.no_incidents()
        self.js("""() => {
            create(); $('name').value='Truong Pro'; $('pos').selectedIndex=0; sign(1,6)
            fast(4)
            g.age=18; g.attr=g.attr.map(a=>a.map(()=>83)); sync()
            L().rounds.forEach((m,i)=>Object.assign(m,{rating:8,hits:[2,2,3,3][i]}))
            g.c=80; g.deal.years=3
            delete g.war197
            localStorage.setItem('FL196-3',JSON.stringify(g))
            localStorage.setItem('FL196-current','3')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertEqual(self.js("[homeClub(),g.war197.n,g.war197.last]"), ["Newcastle",1,4])
        self.assertIn("NOT FOR SALE", self.js("M().feed.find(p=>p.war197?.k==='reply').text"))
        self.assertTrue(self.js("g.war197.clubs.every(id=>prestige196.score(id)>prestige196.score(cupId()))"))
        self.assertTrue(self.js("""() => {
            g.attr=g.attr.map(a=>a.map(()=>60)); sync()
            return value()<6e7 && war197.hot()
        }"""))
        self.js("""() => {
            for(const n of [3,1,4,4]){
                fast(n)
                delete g.war197.skip
                L().rounds.at(-1).hits=3
                L().rounds.at(-1).rating=9
                render()
            }
        }""")
        self.assertEqual(self.js("[g.war197.n,g.war197.last]"), [3,12])
        self.js("war197.validate(g); fast(total()); market(); nextYear(0)")
        self.assertTrue(self.js("!g.war197 || g.war197.y===yearNo() && g.war197.n===0"))

    def test_war197_midseason_floor_and_clause(self):
        self.star_half(False)
        self.js("""() => {
            delete g.ap; delete g.war197.skip; g.c=80
            render(); star111.after(); talk184.sync()
        }""")
        self.assertEqual(self.js("[g.war197.floor,g.ap.s]"), [-1,4])
        self.assertTrue(self.js("M().feed.some(p=>p.war197?.k==='report')"))
        self.js("star111.open()")
        self.assertIn("Làm căng để ra đi", self.page.locator("dialog").inner_text())
        self.js("g.ap.s=0; g.war197.floor=g.ap.fee+1; g.c=10; star111.leave()")
        self.assertEqual(self.js("g.ap.s"), 4)
        self.js("delete g.ap; g.war197.floor=-1; g.deal.rc=100000; star111.after()")
        self.assertEqual(self.js("[g.ap.f,g.ap.s]"), [1,0])
        self.js("star111.leave()")
        self.assertEqual(self.js("g.ap.s"), 1)

    def test_prestige196_club_prestige_table(self):
        self.js("create(); $('name').value = 'Prestige'; sign(1, 5)")
        self.assertTrue(self.js("""allClubs.every(id => {
            const c = cupCountry(id)
            return annualFunds(id) === Math.round((4 + 1.16 ** (clubBase(c,id%100)-64))*payScale[c]*1e6)
        })"""))
        self.js("""() => {
            delete W().prestige196
            localStorage.setItem('FL195-2', JSON.stringify(g))
            localStorage.setItem('FL195-current', '2')
            localStorage.removeItem('FL210-current')
        }""")
        self.page.reload()
        self.assertEqual(self.js("Object.keys(JSON.parse(read('FL210-2')).world.prestige196.p).length"), 164)
        self.js("worldHome()")
        self.page.locator('button[onclick="prestige196.show()"]').click()
        self.assertEqual(self.page.locator(".prestigeTable .wLink").count(), 50)
        self.assertEqual(self.page.locator(".prestigeTable .mine .wLink").inner_text(), self.js("homeClub()"))
        self.page.locator('button[onclick="prestige196.show(9)"]').click()
        self.assertEqual(self.page.locator(".prestigeTable .wLink").count(), 14)
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        self.assertTrue(self.js("""() => {
            const p = W().prestige196.p
            p[100] = 20
            const low = contract(1,0,2,1).wage
            p[100] = 100
            return contract(1,0,2,1).wage < low
        }"""))
        self.js("pop.close(); for (const id of prestige196.order(1)) W().prestige196.p[id]=70; fast(total())")
        self.assertTrue(self.js("""() => {
            prestige196.validate(g)
            const s = W().prestige196, rows = leagueRows(seasonData(1,true))
            return s.y === yearNo() && s.p[100+rows[0].id] > 70 && s.p[100+rows.at(-1).id] < 70 &&
                allClubs.every(id => s.p[id] >= 5 && s.p[id] <= (id >= 900 ? 60 : 100))
        }"""))
        state = self.js("W().prestige196")
        self.page.reload()
        self.assertEqual(self.js("W().prestige196"), state)
        self.assertTrue(self.js("""() => {
            const s = W().prestige196
            return [{p:{}}, {prev:[]}, {y:1000}, {p:{...s.p,100:101}}, {log:[{}]}].every(bad => {
                try { prestige196.validate({league:L(),world:{prestige196:{...s,...bad}}}) }
                catch { return true }
                return false
            })
        }"""))
        self.js("windowMarket()")
        self.assertIn("Danh tiếng", self.page.locator("dialog").inner_text())
        self.js("discuss(1)")
        self.assertIn("Danh tiếng", self.page.locator("dialog").inner_text())
        self.js("""M().rep=40; W().prestige196.p[200]=95
            L().offers=[{...contract(2,0,2,1),kind:'Chuyển nhượng',fee:0}]; nextYear(0)""")
        self.assertEqual(self.js("cupId()"), 200)
        self.assertGreaterEqual(self.js("M().rep"), 46)
        self.assertTrue(self.js("M().news.some(a=>a.tag==='Bảng xếp hạng quyền lực' && a.body.includes(homeClub()))"))

    def test_worth195_value_by_talent_and_output(self):
        # Giá trị: cơ bản × tài năng trẻ × thành tích × danh tiếng.
        self.no_incidents()
        self.js("create(); $('name').value = 'Worth'; $('pos').selectedIndex = 0; sign(1, 5)")
        self.assertEqual(self.js("[17, 18, 21, 24, 30].map(a => +worth195.youth(a).toFixed(2))"), [1.84, 1.72, 1.36, 1, 1])
        # Cầu thủ AI cũng có hệ số tài năng trẻ.
        self.assertTrue(self.js("""(() => { const all = compIds.flatMap(c => seasonData(c).players.filter(p => p.id))
            const pick = (age) => all.find(p => p.age === age && p.o === 80)
            const a = pick(19), b = pick(26); return !a || !b || a.worth > b.worth * 1.5 })()"""))
        # Thành tích: chưa đá thì ×1; ghi nhiều bàn tăng giá, tính dần theo số trận.
        out = self.js("""() => { const l = L(), keep = l.rounds.slice(), base = value(), rows = []
            for (const [n, hits] of [[2, 2], [10, 2], [10, 0], [10, 6]]) {
                l.rounds = keep.concat(Array.from({length: n}, () => ({games: [], rating: hits ? 8.4 : 5.8, hits, start: true, events: []})))
                rows.push([worth195.form().mul, value()]) }
            l.rounds = keep; return {base, rows, f0: worth195.form().mul} }""")
        self.assertEqual(out["f0"], 1)
        few, many, none, huge = out["rows"]
        self.assertGreater(many[0], few[0])      # cùng nhịp ghi bàn, nhiều trận hơn thì tính nhiều hơn
        self.assertLess(none[0], 1)              # tịt ngòi và đá tệ thì giảm
        self.assertGreaterEqual(none[0], 0.8)
        self.assertLessEqual(huge[0], 3.5 + 1e-9)  # có giới hạn
        self.assertGreater(many[1], out["base"] * 1.5)
        # Danh tiếng tới ×1,2.
        self.assertEqual(self.js("const r = M().rep; M().rep = 100; const f = worth195.fame(); M().rep = r; f"), 1.2)
        self.js("market()")
        self.assertIn("Tài năng trẻ", self.page.locator("dialog").inner_text())
        # Sang mùa: thành tích mùa cũ được chốt và tính nửa trọng số.
        self.js("fast(total() - round()); const i = getOffers().findIndex(d => d.kind === 'Gia hạn' || d.kind === 'Ở lại'); nextYear(i)")
        last = self.js("g.worth195")
        self.assertGreater(last["n"], 0)
        self.assertEqual(self.js("worth195.form().n"), 0)
        self.assertNotEqual(self.js("worth195.form().mul"), 1)
        self.assertTrue(self.js("g.worth195 = {n: -1, gl: 0, as: 0, rt: 0}; let bad = false; try { worth195.validate(g) } catch { bad = true }; bad"))

    def test_fire194_guaranteed_goal_cooldown(self):
        # Sút cháy lưới: chắc chắn ghi bàn, 1 lần mỗi trận, hồi sau 2 trận (1 lần mỗi 3 trận).
        self.no_incidents()
        self.js("create(); $('name').value = 'Fire'; $('pos').selectedIndex = 2; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        self.js("kick(false); const a = L().live; a.track.cx = []; a.track.deck[a.i] = 4; fixture()")
        self.assertFalse(self.page.locator('dialog button[data-k="4"]').is_disabled())
        before = self.js("[L().live.us, L().live.gl || 0, L().live.track.teams[0].shots]")
        self.page.locator('dialog button[data-k="4"]').click()
        after = self.js("[L().live.us, L().live.gl || 0, L().live.track.teams[0].shots, L().live.track.goals.at(-1)[2], L().live.track.fire, g.fire194.n]")
        self.assertEqual(after[:3], [before[0] + 1, before[1] + 1, before[2] + 1])
        self.assertEqual(after[3:], [self.js("g.name"), 1, 1])
        self.js("fixture()")
        if self.js("L().live && L().live.i < L().live.times.length"):
            self.assertIn("Đã dùng trong trận này", self.page.locator('dialog button[data-k="4"]').inner_text())
            self.js("touchBall(4, true)")  # đã dùng: thành lựa chọn thường
            self.assertEqual(self.js("[L().live.track.plays.at(-1).k, g.fire194.n]"), [0, 1])
        self.js("matchEngine.validate(g)")
        def finish_match():
            # Trận cúp có thể chờ người chơi chọn hướng sút sau hiệp phụ.
            self.js("""() => {
                for(let i=0;i<20&&L().live;i++){
                    const a=L().live
                    if(a.duel)takeCupPenalty(0)
                    else if(a.i<a.times.length)touchBall(0,true)
                    else closeGame()
                }
            }""")
            self.assertIsNone(self.js("L().live"))

        # Kết thúc trận: phải chờ 2 trận.
        finish_match()
        self.assertEqual(self.js("g.fire194.cd"), 2)
        for wait in (1, 0):
            self.js("rest(matchDay() - g.day); kick(false); fixture()")
            if wait:
                self.assertIn("Hồi sau 2 trận", self.page.locator('dialog button[data-k="4"]').inner_text())
                self.assertTrue(self.page.locator('dialog button[data-k="4"]').is_disabled())
                self.assertEqual(self.js("const a = L().live, n = a.us; touchBall(4, true); a.track.fire ?? 0"), 0)  # bị khóa: thành lựa chọn thường
            finish_match()
            self.assertEqual(self.js("g.fire194.cd"), wait)
        self.js("rest(matchDay() - g.day); kick(false); fixture()")
        self.assertFalse(self.page.locator('dialog button[data-k="4"]').is_disabled())
        # Pha cứu thua không dùng được; bản lưu sai bị từ chối.
        self.assertIn("phòng ngự", self.js("fire194.lock(L().live, {kind: 'save'})"))
        self.assertTrue(self.js("g.fire194.cd = 5; let bad = false; try { fire194.validate(g) } catch { bad = true }; g.fire194.cd = 0; bad"))

    def test_coach193_new_coach_new_identity(self):
        # CLB đổi HLV: giữa mùa khi thành tích tệ, hè theo thứ hạng. HLV mới có tên, sơ đồ và bản sắc mới.
        self.no_incidents()
        self.js("create(); $('name').value = 'Coach'; $('pos').selectedIndex = 0; sign(1, 5); fast(Math.floor(total() / 3))")
        hit = self.js("""() => { let hit = null
            const table = () => compIds.map(c => leagueRows(seasonData(c)).map(r => r.pts).join()).join('|')
            for (let k = 0; k < 60 && !hit; k++) { W().seed += 7; universe = null; ensureWorld(); W().coach193 = {y: -1, m: -1, h: {}, log: []}
                const c0 = g.c, pre = [manager(cupId()).name, table()]; coach193.midseason(clubs.length); hit = W().coach193.log[0] ? {...W().coach193.log[0], c0, c1: g.c, pre} : null }
            return hit }""")
        self.assertIsNotNone(hit)
        self.assertEqual(hit["why"], 1)
        self.assertNotEqual(hit["a"], hit["b"])
        self.assertEqual(hit["c1"], max(0, min(100, hit["c0"] + hit["d"])))
        self.assertEqual(self.js("manager(cupId()).name"), hit["b"])
        self.assertEqual(self.js(f"manager(cupId(), {hit['t'] - 1}).name"), hit["a"])  # trước mốc vẫn là HLV cũ
        self.assertEqual(self.js("style190.club(cupId())"), hit["s1"])
        self.assertEqual(self.js("style190.pair()[0]"), hit["s1"])
        self.js("render(); coachRoom()")
        self.assertIn("HLV mới", self.page.locator("dialog").inner_text())
        # Mốc đã xét không sa thải lần nữa.
        self.assertEqual(self.js("coach193.midseason(clubs.length); W().coach193.log.length"), 1)
        # Tải lại: HLV, bản sắc và kết quả các giải giữ nguyên.
        self.js("save()")
        self.page.reload()
        after = self.js("[manager(cupId()).name, compIds.map(c => leagueRows(seasonData(c)).map(r => r.pts).join()).join('|')]")
        self.assertEqual(after, [hit["b"], hit["pre"][1]])  # HLV mới, kết quả các vòng đã đá không đổi
        # Hè: sau vòng cuối, mỗi CLB xét đổi HLV, hiệu lực từ mùa sau.
        self.js("fast(total() - round()); render()")
        info = self.js("""() => { const s = W().coach193, y = yearNo(), t = (y + 1) * 1000
            const ids = Object.entries(s.h).filter(([, v]) => v.some(e => e[0] === t)).map(([k]) => +k)
            return {y: s.y, year: y, n: ids.length, same: ids.every(id => manager(id).name !== manager(id, t).name), ahead: coach193.ahead() === t,
                news: M().news.some(n => n.tag === 'Thay tướng')} }""")
        self.assertEqual(info["y"], info["year"])
        self.assertGreater(info["n"], 3)
        self.assertTrue(info["same"])
        self.assertTrue(info["ahead"])
        # Lời mời trong kỳ chuyển nhượng dùng bản sắc của HLV mùa sau.
        self.assertTrue(self.js("getOffers().every(d => fit192.styleOf(d) === style190.club(d.country * 100 + d.id, coach193.ahead()))"))
        self.js("render()")
        self.assertEqual(self.js("Object.values(W().coach193.h).flat().filter(e => e[0] === (yearNo() + 1) * 1000).length"), info["n"])  # không xét hè hai lần
        # Bản lưu sai bị từ chối.
        self.assertTrue(self.js("const s = W().coach193, o = JSON.stringify(s); s.h['x'] = [[1, 9]]; let bad = false; try { coach193.validate(g) } catch { bad = true }; W().coach193 = JSON.parse(o); bad"))
        self.js("coach193.validate(g)")

    def test_fit192_style_fit_in_transfers(self):
        # Lời mời chuyển nhượng ghi lối chơi CLB và độ hợp; độ hợp chỉnh lương, vai trò và độ tin tưởng ban đầu.
        self.no_incidents()
        self.js("create(); $('name').value = 'Fit'; $('pos').selectedIndex = 0; sign(9, 0); fast(total()); market()")
        rows = self.js("L().offers.map(d => [d.kind, d.f192 ?? 0, fit192.styleOf(d), !!(d.fixed || d.ln || d.parent || d.yt)])")
        moves = [r for r in rows if r[0] in ("Chuyển nhượng", "Chuyển nhượng tự do", "Theo yêu cầu")]
        self.assertTrue(moves)
        for kind, f, s, skip in rows:
            self.assertTrue(0 <= s <= 4)
            self.assertEqual(f == 0, skip or kind in ("Ở lại", "Gia hạn"), kind)
        self.js("windowMarket()")
        self.assertTrue(self.js("style190.names.some(n => document.querySelector('dialog').textContent.includes(n))"))
        # Cùng lời mời, bốn mức độ hợp: lương theo hệ số, Rất hợp hứa vai trò cao hơn.
        out = self.js("""() => { const base = L().offers.find(d => d.f192), raw = {country: base.country, id: base.id, years: 2, role: 2, wage: 10000, bonus: 1200, cup: 30000, kind: 'Chuyển nhượng'}
            const s = fit192.styleOf(raw), save = g.attr.map(r => r.slice()), out = []
            for (const lv of [-30, 0, 6, 30]) {
                g.attr = save.map(r => r.slice()); const all = g.attr.flat(), mean = all.reduce((n, x) => n + x, 0) / all.length
                style190.keys[s].forEach(([a, b]) => g.attr[a][b] = Math.max(1, Math.min(99, Math.round(mean + lv))))
                const d = {...raw}; fit192.adjust([d]); out.push([d.f192, d.wage, d.role, d.bonus, fit192.trust(d)]) }
            g.attr = save; return out }""")
        self.assertEqual([r[0] for r in out], [1, 2, 3, 4])
        self.assertEqual([r[1] for r in out], [9500, 10000, 10400, 10800])
        self.assertEqual([r[2] for r in out], [2, 2, 2, 1])
        self.assertEqual(out[3][3], round(10800 * .12))
        self.assertEqual([r[4] for r in out], [-6, 0, 3, 6])
        # Không chỉnh hai lần, không chỉnh hợp đồng hiện tại, thủ môn không áp dụng.
        self.assertEqual(self.js("const d = {...L().offers.find(d => d.f192)}, w = d.wage; fit192.adjust([d]); d.wage === w"), True)
        self.assertEqual(self.js("g.pos = 3; const d = {country: 1, id: 2, years: 2, role: 1, wage: 5000, kind: 'Chuyển nhượng'}; fit192.adjust([d]); g.pos = 0; d.f192 ?? 0"), 0)
        # Xem chi tiết rồi ký: độ tin tưởng ban đầu cộng theo độ hợp.
        i = self.js("L().offers.findIndex(d => d.f192 && !d.fixed)")
        self.js(f"discuss({i})")
        self.assertIn("Độ hợp của bạn", self.page.locator("dialog").inner_text())
        trust, role, f = self.js(f"const d = L().offers[{i}]; [fit192.trust(d), d.role, d.f192]")
        self.js(f"nextYear({i})")
        self.assertEqual(self.js("g.c"), min(100, max(0, [85, 70, 40][role] + trust)))
        # Bản lưu: f192 ngoài 1..4 bị từ chối.
        self.js("L().offers = [{country: 1, id: 1, f192: 9}]")
        self.assertTrue(self.js("try { fit192.validate(g); false } catch { true }"))
        self.js("L().offers = null")

    def test_pitch191_broadcast_follows_identity(self):
        # Sân 2D: đội hình và đường bóng theo bản sắc tấn công của đội cầm bóng.
        self.no_incidents()
        self.js("create(); $('name').value = 'Pitch'; $('pos').selectedIndex = 2; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        self.js("kick(false)")
        self.assertEqual(self.js("L().live.track.ids"), self.js("style190.pair()"))
        out = self.js("""() => { const a = L().live, s = a.track, holder = document.createElement('div')
            holder.innerHTML = broadcast.field(); document.body.append(holder); const svg = holder.querySelector('svg'), out = []
            for (const side of [0, 1]) for (let id = 0; id < 5; id++) {
                s.ids = side ? [-1, id] : [id, -1]; s.minute = 30
                const shot = broadcast.director(svg, a)({side, shot: true, onTarget: true, sh: null, events: []})
                const build = broadcast.director(svg, a)({side, events: []})
                shot(1); build(1)
                const ys = [...svg.querySelectorAll('.player79')].slice(side * 11 + 1, side * 11 + 11).map(n => +n.getAttribute('transform').match(/translate\\(([-\\d.]+) ([-\\d.]+)/)[2])
                out.push({side, id, shot: shot.kind, build: build.kind, lift: shot.lift, spread: Math.max(...ys) - Math.min(...ys), again: broadcast.director(svg, a)({side, shot: true, onTarget: true, sh: null, events: []}).route})
            }
            s.ids = [-1, -1]; const plain = broadcast.director(svg, a)({side: 0, shot: true, sh: null, events: []})
            holder.remove(); return {out, plain: plain.kind} }""")
        kinds = {0: "onetwo", 2: "run", 3: "long", 4: "drive"}
        for row in out["out"]:
            with self.subTest(row=row["id"], side=row["side"]):
                if row["id"] in kinds:
                    self.assertEqual(row["shot"], kinds[row["id"]])
                self.assertIn(row["build"], {0: "onetwo", 1: "cross", 3: "long"}.get(row["id"], ""))
        long_ball = next(r for r in out["out"] if r["id"] == 3 and r["side"] == 0)
        self.assertGreaterEqual(long_ball["lift"][0], 25)  # bóng dài bay bổng ngay đoạn đầu
        ban, wide = (next(r for r in out["out"] if r["id"] == i and r["side"] == 0) for i in (0, 1))
        self.assertLess(ban["spread"], wide["spread"])  # ban bật dồn hẹp, tạt cánh dàn rộng
        self.assertEqual(out["plain"], "")  # không rõ bản sắc: giữ cách vẽ cũ
        # Không ngẫu nhiên: cùng cảnh vẽ lại cho cùng đường bóng.
        again = self.js("""() => { const a = L().live, s = a.track, holder = document.createElement('div'); holder.innerHTML = broadcast.field(); document.body.append(holder)
            const svg = holder.querySelector('svg'); s.ids = [0, 2]; s.minute = 30
            const r = [0, 1].map(() => JSON.stringify(broadcast.director(svg, a)({side: 0, shot: true, sh: null, events: []}).route)); holder.remove(); return r[0] === r[1] }""")
        self.assertTrue(again)
        # Bản sắc lạ trong bản lưu bị bỏ qua.
        self.assertEqual(self.js("pitch191.ids({ids: [9, 'x']})"), [-1, -1])
        self.js("matchEngine.validate(g)")

    def test_goals189_conversion_by_chance(self):
        # Tỉ lệ dứt điểm theo độ ngon của cơ hội; sút xa giữ quanh 11% ở mọi trình độ.
        self.no_incidents()
        self.js("create(); $('name').value = 'Goal'; $('pos').selectedIndex = 0; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        rows = self.js("""() => { kick(false); const a = L().live; a.track.cx = []; const base = g.attr.map(r => r.slice()), out = []
            for (const lv of [-10, 0, 15, 30]) { g.attr = base.map(r => r.map(x => Math.max(1, Math.min(99, x + lv)))); sync()
                const row = {}; for (const [n, id] of [['tap', 10], ['one', 0], ['head', 1], ['long', 5], ['pen', 7]]) { a.track.deck[0] = id; row[n] = matchEngine.options(a).rates[0] }
                out.push(row) }
            return out }""")
        for r in rows:
            self.assertGreater(r["tap"], r["one"])
            self.assertGreater(r["one"], r["head"])
            self.assertGreater(r["head"], r["long"])
            self.assertTrue(8 <= r["long"] <= 15, r)
            self.assertLessEqual(r["pen"], 90)
        self.assertGreaterEqual(rows[-1]["tap"] - rows[0]["tap"], 25)  # cầu thủ giỏi hưởng lợi nhiều ở cơ hội ngon
        # Số tình huống tự dứt điểm trong bộ bài: tiền đạo khoảng 1/5 số pha, tiền vệ tối đa 2, hậu vệ tối đa 1.
        shots = {0: [0, 1, 3, 5, 8, 9, 10, 11, 12, 15], 1: [16, 17, 18], 2: [16, 17]}
        for pos in (0, 1, 2):
            with self.subTest(pos=pos):
                for _ in range(4):
                    deck = self.js(f"""() => {{ create(); $('name').value = 'Deck'; $('pos').selectedIndex = {pos}; sign(1, 5); rest(matchDay() - g.day)
                        if (nextCup()) {{ kick(true); rest(matchDay() - g.day) }}
                        g.setp187.r = [0, 0, 0]; kick(false); return L().live.track.deck }}""")
                    n = sum(1 for i in deck if i in shots[pos])
                    limit = max(1, int(len(deck) * .2 + .5 + .5)) if pos == 0 else [0, 2, 1][pos]
                    self.assertLessEqual(n, limit, deck)

    def test_facet188_attributes_drive_situations(self):
        # Chỉ số con của từng lựa chọn đổi tỉ lệ; chỉ số không liên quan thì không.
        self.no_incidents()
        self.js("create(); $('name').value = 'Facet'; $('pos').selectedIndex = 0; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        self.js("kick(false); L().live.track.cx = []")
        rates = self.js("""() => { const a = L().live, out = {}
            for (const v of [30, 95]) { g.attr[0][4] = v; g.attr[4][5] = v; g.attr[1][4] = v; g.attr[4][6] = v
                a.track.deck[0] = 1; const head = matchEngine.options(a)
                a.track.deck[0] = 5; const long = matchEngine.options(a)
                a.track.deck[0] = 4; const drib = matchEngine.options(a)
                out[v] = [head.rates.slice(0, 2), long.rates[0], head.facets[0], drib.rates[0], drib.facets[0]] }
            return out }""")
        low, high = rates["30"], rates["95"]
        self.assertEqual(low[2], [[0, 4], [4, 5]])  # Đánh đầu + Bật nhảy
        # Dứt điểm: chỉ số nhân tỉ lệ (V0.18.9), đánh đầu xG 18 chênh vài điểm; sút xa gần như không đổi.
        self.assertGreaterEqual(high[0][0] - low[0][0], 5)
        self.assertGreaterEqual(high[0][1] - low[0][1], 5)
        self.assertLessEqual(abs(high[1] - low[1]), 3)
        # Rê bóng: Rê bóng + Nhanh nhẹn cộng thẳng.
        self.assertEqual(low[4], [[1, 4], [4, 6]])
        self.assertGreaterEqual(high[3] - low[3], 12)
        # Màn hình lựa chọn ghi chỉ số đang dùng.
        self.js("L().live.track.deck[0] = 1; fixture()")
        self.assertIn("Đánh đầu 95 · Bật nhảy 95", self.page.locator("dialog").inner_text())
        # Thể lực: chỉ số cao tụt chậm hơn.
        self.assertEqual(self.js("g.attr[4][4] = 95; facet188.drain()"), 0.775)
        self.assertEqual(self.js("g.attr[4][4] = 30; facet188.drain()"), 1.1)
        # Thủ môn: Đổ người và Phản xạ quyết định pha cứu thua.
        save = self.js("""() => { create(); $('name').value = 'Keeper'; $('pos').selectedIndex = 3; sign(1, 5); rest(matchDay() - g.day)
            if (nextCup()) { kick(true); rest(matchDay() - g.day) }
            kick(false); const a = L().live; a.track.cx = []; a.track.deck[0] = 4; const out = []
            for (const v of [30, 95]) { g.attr[3][0] = v; g.attr[3][1] = v; out.push(matchEngine.options(a).rates[0]) }
            return out }""")
        self.assertGreaterEqual(save[1] - save[0], 12)

    def test_setp187_set_piece_roles(self):
        # Vai trò đá phạt cố định: HLV tự trao, tình huống 19–21 trong trận CLB, mất quyền khi hỏng 2 quả phạt đền.
        self.no_incidents()
        self.js("create(); $('name').value = 'Set Piece'; $('pos').selectedIndex = 0; sign(1, 5); rest(matchDay() - g.day); if (nextCup()) { kick(true); rest(matchDay() - g.day) }")
        self.assertEqual(self.js("g.setp187.r"), [0, 0, 0])
        self.js("g.c = 95; g.attr[0][5] = 90; g.attr[1][6] = 90; g.attr[1][2] = 90; render()")
        self.assertEqual(self.js("g.setp187.r"), [1, 1, 1])
        self.assertTrue(self.js("M().news.some(n => n.headline.startsWith('HLV trao quyền đá phạt đền'))"))
        self.assertEqual(self.js("(() => { const r = Math.random; try { Math.random = () => 0; return setp187.inject([0, 1, 2, 3]).filter(n => n >= 19).sort() } finally { Math.random = r } })()"), [19, 20, 21])
        info = self.js("""() => {
            kick(false); const a = L().live; a.track.deck[0] = 19; a.track.cx = []
            const o = matchEngine.options(a), r = Math.random
            try { Math.random = () => 0; touchBall(0, true) } finally { Math.random = r }
            a.track.deck[1] = 21; a.track.cx = []
            const c = matchEngine.options(a)
            try { Math.random = () => 0; touchBall(1, true) } finally { Math.random = r }
            matchEngine.validate(g)
            return [o.pk, o.kind, o.prompt.includes('Bạn là người được giao đá phạt đền'), c.kind, a.hits, a.ast, g.setp187.t, g.setp187.s]
        }""")
        self.assertEqual(info, [True, "finish", True, "pass", 1, 1, [1, 0, 1], [1, 0, 1]])
        # Bản lưu giữa trận với mã 19–21 hợp lệ; tải lại giữ nguyên.
        self.js("save()")
        self.page.reload()
        self.assertEqual(self.js("g.setp187.cs"), [1, 0, 1])
        self.js("while (L().live.i < L().live.times.length) touchBall(2, true); fixture(); render()")
        # Hỏng 2 quả phạt đền liên tiếp: mất quyền đá phạt đền.
        self.js("g.c = 60; setp187.record(0, false); setp187.record(0, false); render()")
        self.assertEqual(self.js("g.setp187.r"), [0, 1, 1])
        self.assertTrue(self.js("M().news.some(n => n.headline.includes('mất quyền đá phạt đền'))"))
        # Xin lại: thành công khi được chấp thuận, sau đó phải chờ 14 ngày nếu bỏ vai trò.
        self.js("g.setp187.ask[0] = -99; const r = Math.random; try { Math.random = () => 0; setp187.ask(0) } finally { Math.random = r }")
        self.assertEqual(self.js("g.setp187.r[0]"), 1)
        self.js("setp187.give(0)")
        self.assertIn("Có thể xin lại sau 14 ngày", self.page.locator("dialog").inner_text())
        # Chuyển CLB: bắt đầu lại.
        self.js("g.setp187.club = 999; render()")
        self.assertEqual(self.js("g.setp187.r"), [0, 0, 0])
        self.js("coachRoom()")
        self.assertIn("Đá phạt cố định", self.page.locator("dialog").inner_text())
        # Thủ môn không có vai trò; dữ liệu sai bị từ chối khi nhập.
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,setp187:{...g.setp187,miss:5}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)
        self.js("pop.close(); create(); $('name').value = 'Keeper'; $('pos').selectedIndex = 3; sign(1, 5); g.c = 100; g.attr = g.attr.map(r => r.map(() => 99)); render(); setp187.open()")
        self.assertEqual(self.js("g.setp187.r"), [0, 0, 0])
        self.assertEqual(self.page.locator("dialog").inner_text().count("Vị trí của bạn không đảm nhận vai trò này."), 3)

    def test_goals186_non_forward_goals_corners(self):
        # Tiền vệ, hậu vệ tự dứt điểm (mã 16–17); bàn tính vào a.gl, không vào hits.
        self.no_incidents()
        for pos in (1, 2):
            with self.subTest(pos=pos):
                info = self.js("""pos => {
                    create(); $('name').value = 'Goal'; $('pos').selectedIndex = pos; sign(1, 5); rest(matchDay() - g.day)
                    if (nextCup()) { kick(true); rest(matchDay() - g.day) }
                    kick(false)
                    const a = L().live; a.track.deck[0] = pos === 1 ? 16 : 17; a.track.cx = []; a.track.minute = a.times[0]
                    const o = matchEngine.options(a), rng = Math.random, before = a.us
                    try { Math.random = () => 0; touchBall(0, true) } finally { Math.random = rng }
                    matchEngine.validate(g)
                    const goal = a.track.goals.at(-1)
                    return [o.kind, o.safe, a.gl, a.hits, a.us - before, goal[2] === g.name, goal[3]]
                }""", pos)
                self.assertEqual(info, ["finish", "Chuyền về giữ nhịp", 1, 0, 1, True, ""])
                self.js("while (L().live.i < L().live.times.length) touchBall(2, true); fixture(); render()")
                self.assertEqual(self.js("L().rounds.at(-1).gl"), 1)
                self.assertGreaterEqual(self.js("stats161.find(0).goals"), 1)
                self.assertGreaterEqual(self.js("matches71().reduce((n, m) => n + (m.gl || 0), 0)"), 1)
        # Thủ môn: mã 16 không có trong bộ bài, chỉ xuất hiện khi bị dẫn từ phút 88.
        info = self.js("""() => {
            create(); $('name').value = 'Keeper'; $('pos').selectedIndex = 3; sign(1, 5); rest(matchDay() - g.day)
            if (nextCup()) { kick(true); rest(matchDay() - g.day) }
            kick(false)
            const a = L().live, s = a.track, inDeck = s.deck.includes(16)
            while (a.i < a.times.length - 1) touchBall(2, true)
            a.times[a.i] = Math.max(89, a.times[a.i]); s.minute = a.times[a.i]; a.them = a.us + 1
            let tries = 0; while (matchEngine.options(a).id !== 16 && tries < 200) { s.seed = Math.floor(Math.random() * 2e9) + 1; tries++ }
            const o = matchEngine.options(a), rng = Math.random
            try { Math.random = () => 0; touchBall(0, true) } finally { Math.random = rng }
            return [inDeck, o.id, o.kind, a.gl, a.track.goals.at(-1)[2] === g.name]
        }""")
        self.assertEqual(info, [False, 16, "finish", 1, True])
        self.js("fixture(); render()")
        self.assertTrue(self.js("M().feed.some(p => p.text.includes('THỦ MÔN GHI BÀN'))"))
        self.assertTrue(self.js("M().news.some(n => n.headline.includes('Thủ môn Keeper ghi bàn'))"))
        self.assertEqual(self.js("L().rounds.at(-1).gl"), 1)
        # gl ngoài khoảng hợp lệ bị từ chối khi nhập.
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,league:{...g.league,rounds:g.league.rounds.map(r => ({...r, gl: 12}))}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_talk184_comments_on_topic_and_varied(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Văn Toàn'; $('pos').selectedIndex = 1; sign(1, 2); g.wallet = 5e6; M().fans = 300000; M().rep = 60; render()")
        # Bài chào mừng lúc ký hợp đồng được viết lại theo chủ đề.
        welcome = self.js("M().feed.find(p => p.text.includes('chào đón'))")
        self.assertEqual(welcome["t184"], 1)
        bank = self.js("talk184.banks.welcome.vi.flat()")
        fill = lambda s: s.replace("{s}", "Toàn").replace("{club}", self.js("homeClub()")).replace("{no}", self.js("g.no")).replace("{city}", self.js("g.city"))
        self.assertTrue(all(c["msg"] in [fill(x) for x in bank] for c in welcome["comments"]))
        # Quỹ từ thiện: bình luận về từ thiện, không phải câu chung chung cũ.
        self.js("charity183.found(); render()")
        post = self.js("M().feed.find(p => p.charity183)")
        generic = self.js("[...supporter, ...critic]")
        self.assertFalse(any(c["msg"] in generic for c in post["comments"]))
        charity = [fill(x).replace("{fund}", "Quỹ Văn Toàn") for x in self.js("talk184.banks.charity.vi.flat()")]
        self.assertTrue(all(c["msg"] in charity for c in post["comments"]))
        # Một mùa: không bài nào có câu trùng nhau, và câu lặp lại không dày đặc.
        self.js("for (let i = 0; i < 20; i++) { fast(1); render() }")
        feed = self.js("M().feed.filter(p => p.t184).map(p => p.comments.map(c => c.msg))")
        self.assertGreater(len(feed), 20)
        self.assertTrue(all(len(set(c)) == len(c) for c in feed))
        flat = [m for c in feed for m in c if not m.startswith("📊") and "′ •" not in m]
        self.assertGreater(len(set(flat)) / len(flat), 0.55)
        # Bài kết quả trận: không khen "0 kiến tạo", không còn câu mẫu cũ lặp mỗi vòng.
        results = self.js("M().feed.filter(p => p.art === 'result' && p.t184).flatMap(p => p.comments.map(c => c.msg))")
        self.assertFalse(any(m.startswith("0 ") for m in results))
        self.assertFalse(any("hành trình dài" in m for m in results))
        # Viết lại một lần: render lại không đổi.
        snap = self.js("JSON.stringify(M().feed.map(p => p.comments))")
        self.js("render(); render()")
        self.assertEqual(self.js("JSON.stringify(M().feed.map(p => p.comments))"), snap)
        # Bản lưu cũ: bài của các ngày trước giữ nguyên.
        self.js("delete g.talk184; M().feed.forEach(p => delete p.t184); render()")
        self.assertTrue(self.js("M().feed.filter(p => p.day < g.day).every(p => !p.t184)"))
        self.js("talk184.validate(g)")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,talk184:{from:-5,n:0}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_charity183_foundation_projects_pledge(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Heart Star'; sign(1, 5)")
        # U17 chưa lập được quỹ; chuyên nghiệp mà thiếu tiền cũng không.
        self.js("g.wallet = 1000; charity183.found()")
        self.assertFalse(self.js("charity183.founded()"))
        self.js("g.wallet = 2000000; M().fans = 200000; M().rep = 50; M().heat = 30; render()")
        rep = self.js("M().rep")
        self.js("charity183.found()")
        self.assertTrue(self.js("charity183.founded()"))
        self.assertEqual(self.js("g.charity183.fund"), 25000)
        self.assertEqual(self.js("g.wallet"), 2000000 - 25000)
        self.assertEqual(self.js("M().feed[0].charity183"), 1)
        self.assertEqual(self.js("M().news[0].tag"), "Cộng đồng")
        self.assertGreater(self.js("M().rep"), rep)
        self.page.locator("#pop").get_by_text("Quỹ từ thiện").first.wait_for(timeout=3000)
        # Góp tiền, khởi công dự án lớn khi quỹ đủ.
        self.js("charity183.donate(1000000)")
        self.assertEqual(self.js("g.charity183.fund"), 1025000)
        self.assertEqual(self.js("g.charity183.given"), 1025000)
        self.js("charity183.start(3, 0)")
        self.assertEqual(self.js("g.charity183.proj.length"), 0)  # chưa có lời kêu gọi cứu trợ
        self.js("charity183.start(0, 1)")
        cost = self.js("charity183.costOf(0, 1)")
        self.assertEqual(self.js("g.charity183.fund"), 1025000 - cost)
        self.js("charity183.start(0, 0)")
        self.assertEqual(self.js("g.charity183.proj.length"), 1)  # mỗi loại một dự án
        # Hoàn thành: tăng uy tín, giảm tranh cãi, có bài báo.
        before = self.js("({rep: M().rep, heat: M().heat, fans: M().fans})")
        self.js("g.charity183.proj[0].end = g.day; render()")
        self.assertEqual(self.js("g.charity183.proj.length"), 0)
        self.assertEqual(self.js("g.charity183.cnt[0]"), 1)
        self.assertEqual(self.js("g.charity183.done[0].pr"), 0)
        self.assertGreater(self.js("M().rep"), before["rep"])
        self.assertLess(self.js("M().heat"), before["heat"])
        self.assertGreater(self.js("M().fans"), before["fans"])
        # Đang vướng tranh cãi: bị nghi đánh bóng tên tuổi, không giảm tranh cãi.
        self.js("M().heat = 65; charity183.start(1, 0); g.charity183.proj[0].end = g.day; render()")
        self.assertEqual(self.js("g.charity183.done[0].pr"), 1)
        self.assertEqual(self.js("M().heat"), 65)
        self.assertTrue(self.js("M().news.some(n => n.headline === 'Từ thiện hay đánh bóng tên tuổi?')"))
        # Cam kết theo pha đóng góp.
        self.js("M().heat = 20; charity183.setPledge(2)")
        wallet = self.js("g.wallet")
        self.assertEqual(self.js("charity183.match({hits: 2})"), 10000)
        self.assertEqual(self.js("g.wallet"), wallet - 10000)
        self.assertEqual(self.js("g.charity183.ps"), 10000)
        # Không đủ tiền thì thất hứa và cam kết bị hủy.
        self.js("g.wallet = 100")
        self.assertEqual(self.js("charity183.match({hits: 1})"), 0)
        self.assertEqual(self.js("g.charity183.pledge"), 0)
        self.assertIn("thất hứa", self.js("M().news[0].headline"))
        # Gala: mỗi mùa một lần.
        fund = self.js("g.charity183.fund")
        x = self.js("charity183.galaAmount()")
        self.js("charity183.gala()")
        self.assertEqual(self.js("g.charity183.fund"), fund + x)
        self.js("charity183.gala()")
        self.assertEqual(self.js("g.charity183.fund"), fund + x)
        # Lời kêu gọi cứu trợ xuất hiện theo vòng, mở dự án cứu trợ.
        self.js("g.wallet = 2000000; charity183.donate(100000)")
        self.js("while (round() < charity183.appealRound()) fast(1); render()")
        self.assertTrue(self.js("charity183.appealOn()"))
        self.js("charity183.start(3, 0)")
        self.assertEqual(self.js("g.charity183.ap.done"), 1)
        self.assertTrue(self.js("g.charity183.proj.some(p => p.k === 3)"))
        # Tải lại không đổi kết quả đã chốt.
        snap = self.js("JSON.stringify(g.charity183)")
        self.js("render(); render()")
        self.assertEqual(self.js("JSON.stringify(g.charity183)"), snap)
        # Lối vào từ Ngoài sân cỏ và huy hiệu trang cá nhân.
        self.js("offPitch.open()")
        self.page.locator("#pop").get_by_role("button", name="Quỹ", exact=True).click()
        self.page.locator("#pop").get_by_text("ĐÃ HOÀN THÀNH").wait_for(timeout=3000)
        self.assertIn("Quỹ từ thiện • dự án hoàn thành", [b[1] for b in self.js("profile180.badges()")])
        # Xuất/nhập JSON: dữ liệu sai bị từ chối.
        self.js("charity183.validate(g); save()")
        bad = self.js("JSON.stringify({game:'Football Life',version:210,data:{...g,charity183:{...g.charity183,pledge:9}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": bad.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_loan113_summer_terms_buy_option(self):
        self.no_incidents()
        offers = self.js("""() => { create(); $('name').value = 'Loan Test'; sign(1, 0); fast(total());
            g.deal.years = 3; delete L().offers; market()
            return getOffers().filter(d => d.ln).map(d => ({c: d.country, id: d.id, wage: d.wage, ln: d.ln, py: d.parent.years})) }""")
        self.assertEqual([o["ln"]["min"] for o in offers], [0.7, 0.5, 0])
        self.assertEqual(len({(o["c"], o["id"]) for o in offers}), 3)
        self.assertTrue(all(o["wage"] == self.js("g.deal.wage") and o["py"] == 1 for o in offers))
        self.page.get_by_text("Cho mượn • " + self.js(f"teams[{offers[0]['c']}][{offers[0]['id']}]")).click()
        self.page.get_by_text("Cam kết đá chính 70%").wait_for(timeout=3000)
        self.js("nextYear(L().offers.findIndex(d => d.ln?.min === .7))")
        self.assertEqual(self.js("[cupId(), loan113.owner(), g.deal.ln.day === g.day]"), [offers[0]["c"] * 100 + offers[0]["id"], 100, True])
        # HLV không tin tưởng nhưng CLB mượn vẫn phải giữ cam kết suất đá chính.
        self.js("threshold = () => 200; fast(total())")
        s = self.js("loan113.stats()")
        self.assertGreaterEqual(s["starts"], int(0.7 * s["rounds"]))
        self.js("L().rounds.forEach(r => { if (r.rating != null) r.rating = 8 }); market()")
        kinds = self.js("getOffers().map(d => d.kind)")
        self.assertEqual(kinds[:2], ["Trở về CLB chủ quản", "Mua đứt sau mượn"])
        self.assertEqual(self.js("L().offers[0].role"), 0)
        fee = self.js("L().offers[1].fee")
        self.js("nextYear(1); validateTransfers(g); loan113.validate(g)")
        self.assertEqual(self.js("M().feed.filter(p=>p.signing?.kind==='buy').map(p=>p.author)"),
                         [self.js("homeClub()"), "Arsenal"])
        self.assertEqual(self.js("[cupId(), !!g.deal.parent, g.deal.years]"), [offers[0]["c"] * 100 + offers[0]["id"], False, 3])
        self.assertEqual(self.js("transferData().windows.at(-1).moves[0].slice(2)"),
                         [100, offers[0]["c"] * 100 + offers[0]["id"], fee, "transfer"])
        self.page.reload()
        self.assertEqual(self.js("cupId()"), offers[0]["c"] * 100 + offers[0]["id"])

    def test_loan113_winter_loan_recall_and_parent_clause(self):
        self.no_incidents()
        self.js("create(); $('name').value = 'Loan Test'; sign(1, 0); g.deal.years = 3; threshold = () => 200; fast(Math.ceil(total() / 2)); market()")
        self.assertTrue(self.js("loan113.need()"))
        self.page.get_by_text("CLB đề xuất cho mượn nửa mùa").click()
        target = self.js("L().lo.offers[0]")
        self.page.get_by_text(self.js(f"teams[{target['c']}][{target['id']}]") + " • ").click()
        self.assertEqual(self.js("[cupId(), loan113.owner(), L().wi.t, g.deal.parent.years]"), [target["c"] * 100 + target["id"], 100, 0, 2])
        self.assertEqual(self.js("transferData().winter.at(-1)[4]"), "wloan")
        self.page.reload()
        self.js("threshold = () => 200; fast(total()); market()")
        self.assertEqual(self.js("getOffers()[0].kind"), "Trở về CLB chủ quản")
        self.assertIn("Cho mượn ở kỳ đông", self.js("moveHistory(0)"))
        # Mượn cả mùa trong cùng giải: không đá với CLB chủ quản, gọi về ở kỳ đông.
        self.js("""() => { create(); $('name').value = 'Loan Two'; sign(1, 0); fast(total()); g.deal.years = 3; delete L().offers
            const o = getOffers(), i = o.findIndex(d => d.ln?.recall); o[i].country = 1; o[i].id = 15; nextYear(i) }""")
        self.assertEqual(self.js("[cupId(), loan113.owner()]"), [115, 100])
        blocked = self.js("""() => { const out = []; while (round() < Math.ceil(total() / 2)) { if (loan113.blocked()) out.push(round()); fast(1) } return out }""")
        self.assertGreaterEqual(len(blocked), 1)
        self.assertIn("Điều khoản CLB chủ quản", self.js("medical().missed.map(m => m.reason)"))
        self.js("L().rounds.forEach(r => { if (r.rating != null) r.rating = 8 }); market()")
        self.page.get_by_text("Báo cáo cho mượn").click()
        self.page.get_by_text("Trở về Arsenal ngay").click()
        self.assertEqual(self.js("[cupId(), !!g.deal.parent, g.deal.years, transferData().winter.at(-1)[4]]"), [100, False, 2, "recall"])
        self.js("winter112.validate(g); loan113.validate(g)")
        # Tệp hỏng: điều khoản mượn sai bị từ chối.
        raw = self.js("""() => { const p = JSON.parse(JSON.stringify(g)); p.deal = {...p.deal, ln: {fee: 0, share: 60, min: .7, buy: 0, recall: 1, day: 1}, parent: {...p.deal, country: 2, id: 0}}
            return JSON.stringify({game: 'Football Life', version: 130, data: p}) }""")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({"name": "bad-loan.json", "mimeType": "application/json", "buffer": raw.encode()})
        self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_winter112_window_rules_and_cup_tied(self):
        ap = self.star_half(True)
        # Chưa chốt ra đi thì chưa có nút chuyển ngay.
        self.assertFalse(self.js("winter112.ready()"))
        self.js("star111.leave()")
        # Kỳ đông đóng sau 3 vòng tính từ giữa mùa.
        self.assertTrue(self.js("winter112.open()"))
        self.js("const r = L().rounds; const extra = r.slice(-3).map(x => JSON.parse(JSON.stringify(x))); r.push(...extra)")
        self.assertFalse(self.js("winter112.open()"))
        self.js("L().rounds.length -= 3")
        # Đã đá cúp cho CLB cũ thì không được đá cúp đó cho CLB mới.
        self.js("g.cups.log.push({c: 0, r: 0, day: g.day - 1, title: false, paid: 0, rating: 7, hits: 0, start: true})")
        self.js("winter112.move()")
        self.assertTrue(self.js("winter112.tied(0)"))
        self.assertFalse(self.js("winter112.tied(pro()) && pro() !== L().wi.c"))
        self.assertTrue(self.js("!nextCup() || nextCup().c !== 0"))
        raw = self.js("({game:'Football Life',version:210,data:g})")
        for change in (lambda d: d["league"]["wi"].update(n=999), lambda d: d["league"]["wi"]["rounds"].pop(),
                       lambda d: d["world"]["transfers"]["winter"][0].append(1)):
            broken = json.loads(json.dumps(raw))
            change(broken["data"])
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def fonts_ready(self, page):
        page.evaluate("document.fonts.ready")
        return page.evaluate("""() => ['800 italic 20px "FL Display"', '400 15px "FL Sans"', '700 15px "FL Sans"']
            .filter(font => !document.fonts.check(font, 'Đội tuyển'))""")

    def test_split_sources_load_in_order(self):
        # Every module shares one global scope, so a late file must see helpers from earlier files.
        self.assertEqual(self.js("[typeof render, typeof matchEngine, typeof broadcast, typeof offPitch]"),
                         ["function", "object", "object", "object"])
        self.page.locator("#name").fill("Test Player")
        self.page.locator('button[onclick="europe()"]').click()
        self.assertEqual(self.fonts_ready(self.page), [])

    def test_bundle_is_standalone(self):
        with tempfile.TemporaryDirectory() as tmp:
            bundle = Path(tmp) / "footlife.html"
            subprocess.run([sys.executable, str(ROOT / "tools" / "build.py"), "-o", str(bundle)],
                           check=True, capture_output=True)
            html = bundle.read_text(encoding="utf-8")
            self.assertNotIn('<script src=', html)
            self.assertNotIn('<link rel=stylesheet', html)
            context = self.browser.new_context(viewport={"width": 390, "height": 844})
            self.addCleanup(context.close)
            page, extra = context.new_page(), []
            page.on("pageerror", lambda exc: self.errors.append(str(exc)))

            def only_bundle(route):
                if route.request.url == URL:
                    return route.fulfill(path=bundle, content_type="text/html")
                extra.append(route.request.url)
                route.abort()

            page.route("**/*", only_bundle)
            page.goto(URL)
            self.assertIn("Football Life", page.title())
            page.locator("#name").fill("Test Player")
            page.locator('button[onclick="europe()"]').click()
            self.assertEqual(self.fonts_ready(page), [])
            self.assertEqual(extra, [])

    # V0.20.0 • Báo chí và mạng xã hội đa dạng lời
    def test_voice200_banks_outlets_and_accounts_append(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        info = self.js("""() => ({
            outlets: press81.outlets.map(o => o.join('|')), accounts: feed82text.accounts.length,
            press: g.opinion.press.length, good: press81.comments.vi.pos.good.length,
            unique: new Set(press81.comments.vi.pos.good).size, memes: Object.keys(feed82text.memes.vi)})""")
        # Thứ tự cũ giữ nguyên vì bản lưu ghi theo chỉ số. Báo mới nằm ở cuối, dùng một trong ba giọng gốc.
        self.assertEqual(info["outlets"][:6], ["Tin Nhanh 90+|vi|tabloid", "Chiến Thuật Số|vi|analyst", "Nhật báo {city}|vi|warm",
                                               "The Touchline Tattler|en|tabloid", "Pitchside Analyst|en|analyst", "Asia Goal Wire|en|warm"])
        self.assertEqual(len(info["outlets"]), 12)
        self.assertTrue(all(o.split("|")[2] in ("tabloid", "analyst", "warm") for o in info["outlets"]))
        self.assertEqual(info["accounts"], 15)
        self.assertEqual(info["press"], 12)
        self.assertGreaterEqual(info["good"], 15)
        self.assertEqual(info["good"], info["unique"])
        self.assertIn("bench", info["memes"])
        # Bản lưu cũ có 6 tòa soạn: nhập được, quan hệ với báo mới bắt đầu từ 50.
        raw = self.js("({game:'Football Life',version:198,data:{...g,opinion:{...g.opinion,press:g.opinion.press.slice(0,6).map(()=>70)}}})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "v198.json", "mimeType": "application/json", "buffer": json.dumps(raw).encode()})
        self.page.locator('button[onclick="restoreCareer(1)"]').click(timeout=4000)
        self.assertEqual(self.js("g.opinion.press"), [70] * 6 + [50] * 6)
        self.js("profile180.open()")
        self.assertFalse(self.js("document.querySelector('#pop').textContent.includes('NaN')"))
        # Quá 12 tòa soạn hoặc ít hơn 6 bị từ chối.
        for press in ([50] * 13, [50] * 5):
            broken = json.loads(json.dumps(raw))
            broken["data"]["opinion"]["press"] = press
            self.js("slots()")
            self.page.locator("input[type=file]").set_input_files({
                "name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(broken).encode()})
            self.page.get_by_text("Không thể nhập", exact=True).wait_for(timeout=3000)

    def test_voice200_articles_vary_and_fill_every_variable(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); render()")
        self.js("fast(4)")
        ctx = self.js("voice200.ctx()")
        for key in ("apps", "avg", "pos", "posEn", "pts", "coach", "value", "valueEn", "age"):
            self.assertIn(key, ctx)
        # Mọi trận đã ra sân, kể cả trận cúp trong lúc tua.
        self.assertEqual(ctx["apps"], self.js("matches71().filter(m => typeof m.rating === 'number').length"))
        self.assertRegex(ctx["valueEn"], r"^£[\d.]+(m|k)$")
        self.assertRegex(ctx["value"], r"^£[\d,]+ (triệu|nghìn)$")
        self.js("M().news = []")
        for k in range(10):
            self.js("k => { opinion.publish('star', opinion.vars({rival:'Rival FC', line:'Chelsea 3 – 0 Rival FC', r:9, feat:'2 bàn thắng', featEn:'2 goals'})); g.day += 1 }", k)
        news = self.js("M().news.filter(n => n.outlet != null && !n.h201).map(n => ({lang:n.lang, tag:n.tag, outlet:n.outlet, text:n.headline + ' ' + n.body, head:n.headline}))")
        self.assertEqual(len(news), 20)
        marks = lambda text: any(ch in self.VI_MARKS for ch in text.lower())
        for n in news:
            self.assertNotRegex(n["text"], r"\{\w+\}", n)
            if n["lang"] == "en":
                self.assertFalse(marks(n["text"]), n)
        for lang in ("vi", "en"):
            heads = [n["head"] for n in news if n["lang"] == lang]
            # Mỗi tòa soạn có nhiều mẫu, ưu tiên tiêu đề chưa dùng rồi tới tiêu đề lâu chưa xuất hiện.
            self.assertGreaterEqual(len(set(heads)), 7, heads)
            for a, b in zip(heads, heads[1:]):
                self.assertNotEqual(a, b, heads)
        self.assertEqual({n["lang"] for n in news}, {"vi", "en"})

    def test_voice200_specialty_outlets_and_comments_avoid_repeats(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        # Luôn nhường bài cho tòa soạn chuyên mục: tin chuyển nhượng về tay báo hậu trường hoặc báo chuyển nhượng.
        self.js("Math.random = () => 0.1; opinion.rumor('Big Club FC')")
        art = self.js("M().news[0]")
        self.assertIn(art["tag"], ("Hậu Trường Sân Cỏ", "Góc Chuyển Nhượng"))
        self.assertIn(art["outlet"], (6, 7))
        self.assertTrue(self.js("voice200.beat(M().news[0].outlet) !== ''"))
        self.assertIn("Big Club FC", art["headline"] + art["body"])
        # Bình luận không lặp lại câu vừa xuất hiện ở bài trước khi kho còn câu khác.
        self.js("""() => { const r = Math.random; let x = 7; Math.random = () => (x = x * 16807 % 2147483647) / 2147483647 }""")
        msgs = []
        for _ in range(4):
            msgs += self.js("""() => { const comments = opinion.comments('star', 'vi', opinion.vars({r: 9}), 4)
                M().news.unshift({id: ++M().id, tag: 'x', headline: 'x', body: 'x', comments}); return comments.map(c => c.msg) }""")
        self.assertEqual(len(set(msgs)), len(msgs), msgs)

    def test_voice200_new_accounts_post_and_comment(self):
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("Math.random = () => 0.2")
        self.opinion_match(rating=4.8, lost=True, line="Home FC 0 – 3 Rival FC")
        post = self.js("M().feed.find(p => p.v200)")
        self.assertIsNotNone(post)
        self.assertIn(post["v200"], ("rivalfan", "stats"))
        self.assertTrue(post["verified"])
        self.assertGreaterEqual(post["acct"], 6)
        self.assertNotRegex(post["author"] + post["text"], r"\{\w+\}")
        self.assertEqual(len(post["comments"]), 3)
        # Tối đa một bài như vậy mỗi ngày.
        self.js("g.opinion.last = {}")
        self.opinion_match(rating=4.6, lost=True, line="Home FC 0 – 4 Rival FC")
        self.assertEqual(self.js("M().feed.filter(p => p.v200 && p.day === g.day).length"), 1)
        # Bài thách đấu của bạn có bình luận của tài khoản mới, hiển thị đúng loại tài khoản.
        self.js("social(g.name, 'Hẹn gặp cuối tuần!', 0, '', true); feed82.afterPost(M().feed[0], 2, -1)")
        c = self.js("M().feed[0].comments.find(c => c.acct >= 6)")
        self.assertIsNotNone(c)
        self.assertIn(c["kind"], ("rivalfan", "kol"))
        self.js("comments(M().feed[0].id)")
        label = self.js("k => feed82.kindName(k)", c["kind"])
        self.assertTrue(self.page.locator("#pop").get_by_text(label).first.is_visible())
        self.assertEqual(self.js("voice200.kindName('rivalfan')"), "Anti-fan")

    def test_voice200_off_pitch_comments_stay_on_topic(self):
        self.js("create(); $('name').value='Test Player'; sign(1,6); render()")
        ran = 0
        for story, option in ((3, 0), (3, 1), (1, 1), (2, 1), (7, 0), (0, 1), (4, 1), (5, 0), (7, 1), (1, 0)):
            if not self.js("""([s, i]) => { const st = g.offPitch, top = M().feed[0]?.id; st.event = s; st.next = g.day + 7
                    offPitch.decide(s, i); render(); return M().feed[0]?.id !== top && M().feed[0].text.includes(' — ') }""", [story, option]):
                continue  # Câu chuyện cần người thân hoặc người đại diện mà sự nghiệp thử chưa có.
            key = f"{story}-{option}"
            bank = self.js("""k => voice200text.offPitch[k].flat().map(s => s.replaceAll('{p}', g.name).replaceAll('{no}', g.no)
                .replaceAll('{club}', homeClub()).replaceAll('{city}', g.city))""", key)
            post = self.js("M().feed[0]")
            news = self.js("M().news.find(n => n.tag === 'Ngoài sân cỏ')")
            for target in (post, news):
                self.assertEqual(len(target["comments"]), 4, key)
                for c in target["comments"]:
                    # {who} là tên người trong câu chuyện, khớp bất kỳ tên nào.
                    self.assertTrue(any(re.fullmatch(re.escape(t).replace(re.escape("{who}"), ".+"), c["msg"]) for t in bank), (key, c))
                    self.assertNotRegex(c["msg"], r"\{\w+\}")
            self.assertTrue(post.get("t184"))
            ran += 1
            self.js("g.day += 1")
        self.assertGreaterEqual(ran, 7)
        # talk184 không ghi đè bình luận đã viết theo chủ đề.
        before = self.js("M().feed.find(p => p.text.includes(' — ')).comments.map(c => c.msg)")
        self.js("talk184.sync(); render()")
        self.assertEqual(self.js("M().feed.find(p => p.text.includes(' — ')).comments.map(c => c.msg)"), before)
        # Thử thách 7 điểm: giữ lời chúc mừng, lỡ hẹn bị trách. Bình luận đầu của bài giữ nguyên.
        for rating, key, first in ((8.1, "pledgeKeep", "Đã hứa là làm được!"), (5.2, "pledgeMiss", "Trận sau cố lên nhé!")):
            self.js("r => { g.offPitch.pledge = true; offPitch.result(r); render() }", rating)
            post = self.js("M().feed.find(p => p.author === 'Khán đài')")
            self.assertEqual(post["comments"][0]["msg"], first)
            bank = self.js("k => voice200text.offPitch[k].flat().map(s => s.replaceAll('{p}', g.name).replaceAll('{no}', g.no))", key)
            self.assertTrue(all(c["msg"] in bank for c in post["comments"][1:]), post["comments"])

    def test_voice200_show_off_couple_comments_and_post_limit(self):
        self.js("create(); $('name').value='Test Player'; sign(1,6); render()")
        fill = "t => t.replaceAll('{p}', g.name).replaceAll('{no}', g.no).replaceAll('{city}', g.city).replaceAll('{club}', homeClub())"
        for item, kind in ((7, "car"), (2, "home"), (13, "style"), (21, "biz")):
            self.js("i => { life().assets.push({i, paint: 1, price: 1, city: 'x', up: [], rent: false, manager: false, result: 0}); M().lastPost = -1 }", item)
            # Trước V0.20.0, showOff báo lỗi ở cuối hàm nên không ghi nhận lượt đăng trong ngày.
            self.js("i => showOff(i)", item)
            self.assertEqual(self.js("M().lastPost"), self.js("g.day"))
            self.assertEqual(self.js("postLimit()"), "Hôm nay bạn đã đăng bài")
            bank = self.js(f"([i, k]) => voice200text.showOff[k].flat().map(t => ({fill})(t).replaceAll('{{item}}', goods[i][0]))", [item, kind])
            post, news = self.js("[M().feed[0], M().news[0]]")
            self.assertEqual(post["comments"][0]["name"], "Hà Vy")
            for c in post["comments"][1:] + news["comments"]:
                self.assertIn(c["msg"], bank, (kind, c))
            self.assertTrue(post.get("t184"))
            self.js("g.day += 1")
        # Khoe đồ ngay sau trận thua: đa số bình luận chê thời điểm đăng.
        self.js("""() => { matchFacts = () => ({day: g.day, loss: true, star: false, stampLine: ''}); M().lastPost = -1
            Math.random = (() => { let x = 11; return () => (x = x * 16807 % 2147483647) / 2147483647 })(); showOff(7) }""")
        bad = self.js("voice200text.showOff.bad[1].map(t => t.replaceAll('{item}', 'Raven SUV'))")
        # Bài khoe sau trận thua còn kéo theo tin tranh cãi, nên tìm đúng bài theo nội dung.
        comments = self.js("M().feed.find(p => p.text.endsWith('Raven SUV') && p.day === g.day).comments.slice(1).concat(M().news.find(n => n.tag === 'Đời sống').comments)")
        self.assertGreaterEqual(sum(c["msg"] in bad for c in comments), 2, comments)
        # Công khai tình cảm.
        self.js("social(g.name, 'Chúng mình đang hạnh phúc bên nhau • Lan', 1, 'stands', true, 'Chúc hai bạn luôn hạnh phúc!'); voice200.couple([M().feed[0]], 'Lan', M().feed[0].comments[0])")
        couple = self.js(f"voice200text.couple.flat().map(t => ({fill})(t).replaceAll('{{who}}', 'Lan'))")
        post = self.js("M().feed[0]")
        self.assertEqual(post["comments"][0]["msg"], "Chúc hai bạn luôn hạnh phúc!")
        self.assertTrue(all(c["msg"] in couple for c in post["comments"][1:]), post["comments"])

    # V0.20.1 • Tin nóng theo đợt, tin đồn leo thang, khẩu chiến, phỏng vấn lên báo sáng
    def test_heat201_news_waves_follow_big_events(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(2)")
        self.js("() => { M().news = []; M().feed = []; g.heat201 = undefined; heat201.state() }")
        self.js("opinion.publish('star', opinion.vars({rival:'Rival FC', line:'A 3 – 0 Rival FC', r:9, feat:'2 bàn thắng', featEn:'2 goals'}))")
        # Tin nhanh của báo lá cải có ngay, nằm dưới bài chính.
        news = self.js("M().news.map(n => [n.h201 || '', n.outlet, n.headline])")
        self.assertEqual(news[-1][0], "flash")
        self.assertIn(news[-1][1], [0, 6])
        self.assertTrue(news[-1][2].startswith("⚡"))
        self.assertEqual(self.js("g.heat201.q.map(x => x.k + ':' + x.d)"),
                         [k + ":" + str(self.js("g.day") + d) for k, d in (("analysis", 1), ("fans", 1), ("meme", 2))])
        # Cùng nhóm tin trong vòng 7 ngày không mở sóng mới.
        self.js("opinion.publish('streak', opinion.vars({rival:'Rival FC', line:'A 1 – 0 Rival FC', r:8, feat:'1 bàn thắng'}))")
        self.assertEqual(self.js("M().news.filter(n => n.h201 === 'flash').length"), 1)
        self.js("() => { g.day++; morning(); render() }")
        self.assertEqual(self.js("M().news[0].h201"), "analysis")
        self.assertIn(self.js("M().news[0].outlet"), [1, 8])
        fans = self.js("M().feed.find(p => p.h201 === 'fans')")
        self.assertTrue(fans and fans["t184"] and len(fans["comments"]) == 3)
        self.assertIsNone(self.js("M().feed.find(p => p.h201 === 'meme') || null"))
        self.js("() => { g.day++; morning(); render() }")
        meme = self.js("M().feed.find(p => p.h201 === 'meme')")
        self.assertTrue(meme)
        self.assertEqual(self.js("g.heat201.q.length"), 0)
        for text in self.js("[...M().news.map(n => n.headline + n.body), ...M().feed.map(p => p.text)]"):
            self.assertNotRegex(text, r"\{\w+\}")
        # Đóng góp bằng 0 không xuất hiện trong tin nhanh.
        self.js("() => { g.heat201.w = {}; heat201.wave('star', {p:g.name, no:g.no, club:homeClub(), city:g.city, line:'A 1 – 0 B', r:8.5, feat:'0 bàn thắng'}) }")
        self.assertNotIn("0 bàn thắng", self.js("M().news[0].headline + M().news[0].body"))
        # Bài sóng tin và tin nhanh bằng tiếng Anh khi đá ở nước ngoài.
        self.js("() => { create(); $('name').value='Test Player'; sign(1,3); render(); g.heat201 = undefined; heat201.wave('slump', opinion.vars({rival:'Rival FC', line:'A 0 – 2 Rival FC', r:5, feat:'0 goals'})) }")
        flash = self.js("M().news.find(n => n.h201 === 'flash')")
        self.assertEqual(flash["lang"], "en")
        self.assertIn(flash["outlet"], [3, 9])
        self.assertFalse(any(ch in self.VI_MARKS for ch in (flash["headline"] + flash["body"]).lower()))

    def test_heat201_rumors_escalate_and_outlets_earn_trust(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(2)")
        self.js("() => { g.heat201 = undefined; heat201.state().rum = []; Math.random = () => 0.99 }")
        # Math.random = 0.99: chọn tòa soạn cuối danh sách (Góc Chuyển Nhượng) và tin sai.
        self.assertTrue(self.js("heat201.rumor('Rival FC')"))
        r = self.js("g.heat201.rum[0]")
        self.assertEqual((r["o"], r["s"], r["t"], r["b"]), (7, 0, False, -1))
        stage0 = self.js("M().news[0]")
        self.assertEqual(stage0["r201"], r["id"])
        self.assertIn("Rival FC", stage0["headline"])
        # Đọc tin: có lựa chọn tin, không tin và chặn nguồn.
        self.js("id => readStory(id)", stage0["id"])
        pop = self.js("document.querySelector('#pop').textContent")
        for text in ("Tin nguồn này", "Không tin", "Chặn tin đồn từ Góc Chuyển Nhượng", "Giai đoạn 1/3"):
            self.assertIn(text, pop)
        rep = self.js("M().rep")
        self.js("id => heat201.trust(id, 0)", stage0["id"])
        self.assertEqual(self.js("g.heat201.rum[0].b"), 0)
        self.assertNotIn("Tin nguồn này", self.js("document.querySelector('#pop').textContent"))
        # Hai ngày sau: đang đàm phán. Hai ngày nữa: bị báo chuyên môn bác bỏ, tòa soạn mất uy tín.
        cred = self.js("g.heat201.cred[7]")
        self.js("() => { for (let i = 0; i < 2; i++) { g.day++; morning() } }")
        self.assertEqual(self.js("g.heat201.rum[0].s"), 1)
        self.assertEqual(self.js("M().news.filter(n => n.r201 === 1).length"), 2)
        self.js("() => { for (let i = 0; i < 2; i++) { g.day++; morning() } }")
        self.assertEqual(self.js("g.heat201.rum[0].s"), 3)
        debunk = self.js("M().news.find(n => n.h201 === 'debunk')")
        self.assertEqual(debunk["outlet"], 1)
        self.assertEqual(self.js("g.heat201.cred[7]"), cred - 15)
        # Không tin một tin vịt: được khen tỉnh táo.
        self.assertEqual(self.js("M().rep"), min(100, rep + 3))
        # Tin đúng: tòa soạn được tin hơn, có thông báo xác nhận.
        self.js("() => { Math.random = () => 0.01 }")
        self.assertTrue(self.js("heat201.rumor('Other FC')"))
        r2 = self.js("g.heat201.rum.at(-1)")
        self.assertTrue(r2["t"])
        before = self.js("g.heat201.cred[" + str(r2["o"]) + "]")
        self.js("() => { for (let i = 0; i < 4; i++) { g.day++; morning() } }")
        self.assertEqual(self.js("g.heat201.rum.at(-1).s"), 3)
        self.assertEqual(self.js("g.heat201.cred[" + str(r2["o"]) + "]"), min(95, before + 8))
        self.assertTrue(self.js("M().news.some(n => n.r201 === " + str(r2["id"]) + " && n.headline.startsWith('✅'))"))
        # Chặn nguồn: tin đồn sau không dùng tòa soạn này nữa, Dư luận ghi đã chặn.
        self.js("id => heat201.block(id)", stage0["id"])
        self.assertEqual(self.js("g.heat201.block"), [7])
        self.js("() => { Math.random = () => 0.99; heat201.rumor('Third FC') }")
        self.assertNotEqual(self.js("g.heat201.rum.at(-1).o"), 7)
        self.js("opinion.open()")
        self.assertIn("Góc Chuyển Nhượng VI", self.js("[...document.querySelectorAll('#pop .log')].map(x => x.textContent).find(t => t.includes('đã chặn')) || ''"))
        # Bản lưu hợp lệ, bản lưu hỏng bị từ chối.
        self.js("heat201.validate(g)")
        for bad in ("g.heat201.rum[0].o = 99", "g.heat201.block = ['x']", "g.heat201.q = [{d:0,k:'boom',e:'x',l:'vi',v:{}}]"):
            self.assertTrue(self.js("() => { const keep = JSON.stringify(g.heat201); {bad}; let fail = false; try { heat201.validate(g) } catch { fail = true }; g.heat201 = JSON.parse(keep); return fail }".replace("{bad}", bad)), bad)

    def test_heat201_comment_war_and_player_joins(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(2)")
        post = self.js("M().feed.find(p => p.art === 'result')")
        self.js("id => { const p = M().feed.find(x => x.id === id); delete p.arg201; p.day = g.day }", post["id"])
        self.js("heat201.match({rival:'Rival FC', line:'A 2 – 0 Rival FC', won:true, lost:false, derby:true, rating:7, hits:1})")
        arg = self.js("id => M().feed.find(x => x.id === id).arg201", post["id"])
        self.assertEqual([t[0] for t in arg["t"]], ["r", "h", "r", "n"])
        self.assertEqual(arg["j"], -1)
        bank = self.js("heat201text.argue.vi.win")
        fill = lambda t: t.replace("{club}", arg["v"]["club"]).replace("{rival}", "Rival FC").replace("{line}", arg["v"]["line"]).replace("{p}", arg["v"]["p"]).replace("{no}", arg["v"]["no"]).replace("{feat}", arg["v"]["feat"])
        self.assertTrue(any(arg["t"][0][2] == fill(line) for line in bank["r"]), arg)
        self.assertIn("Rival FC", arg["t"][0][1])
        self.js("id => comments(id)", post["id"])
        pop = self.js("document.querySelector('#pop').textContent")
        self.assertIn("Khẩu chiến dưới bài", pop)
        self.assertIn("Vào cuộc tranh luận", pop)
        heat, rival = self.js("[M().heat, g.opinion.seg[2][1]]")
        self.js("id => heat201.join(id, 1)", post["id"])
        arg = self.js("id => M().feed.find(x => x.id === id).arg201", post["id"])
        self.assertEqual(arg["j"], 1)
        self.assertEqual(arg["t"][4][0], "me")
        self.assertIn("Rival FC", arg["t"][4][2])
        self.assertEqual(arg["t"][5][0], "r")
        self.assertEqual(self.js("M().heat"), min(100, heat + 10))
        self.assertLess(self.js("g.opinion.seg[2][1]"), rival)
        self.assertIn("Bạn đã tham gia", self.js("document.querySelector('#pop').textContent"))
        # Tham gia một lần mỗi bài. Cà khịa thì sáng hôm sau lên báo lá cải.
        self.js("id => heat201.join(id, 0)", post["id"])
        self.assertEqual(len(self.js("id => M().feed.find(x => x.id === id).arg201.t", post["id"])), 6)
        self.js("() => { g.day++; morning(); render() }")
        self.assertIn("khẩu chiến với CĐV Rival FC", self.js("M().news[0].headline"))
        self.assertIn(self.js("M().news[0].outlet"), [6])

    def test_heat201_post_match_jab_makes_next_day_headline(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(1)")
        self.js("() => { matchFacts = () => ({day:g.day, win:true, loss:false, star:false, key:true, n:1, us:2, score:7.8, feat:'1 bàn thắng', hat:false, line:homeClub()+' 2 – 0 Rival FC', stampLine:'x'}); M().questions = []; question('post', 'Sau trận • x', 'Bạn thấy sao?') }")
        self.js("interview(0)")
        labels = self.js("[...document.querySelectorAll('#pop button')].map(b => b.textContent)")
        jab = [l for l in labels if "Đá xoáy đối thủ" in l]
        self.assertEqual(len(jab), 1)
        self.assertIn("Rival FC nói nhiều trước trận", jab[0])
        self.js("answer(0, 5)")
        self.assertEqual(self.js("g.heat201.q.filter(x => x.k === 'quote').map(x => x.e)"), ["2"])
        rival, home = self.js("[g.opinion.seg[2][1], g.opinion.seg[0][1]]")
        self.js("() => { g.day++; morning(); render() }")
        quote = self.js("M().news.find(n => n.h201 === 'quote')")
        self.assertIn("Rival FC", quote["headline"])
        self.assertEqual(quote["outlet"], 6)
        self.assertTrue(quote["headline"].startswith("“Rival FC nói nhiều") or "đá xoáy" in quote["headline"].lower() or "cà khịa" in quote["headline"].lower(), quote)
        self.assertLess(self.js("g.opinion.seg[2][1]"), rival)
        self.assertGreater(self.js("g.opinion.seg[0][1]"), home)
        self.assertTrue(self.js("M().feed.some(p => p.h201 === 'rivalPost' && p.author === 'Ultras Rival FC')"))
        # Khiêm tốn và tự tin cho bài báo sáng theo giọng khác. Trách đồng đội không tạo bài báo sáng.
        self.assertEqual([self.js(f"heat201.toneOf({i})") for i in range(6)], [0, 0, 1, 1, -1, 2])
        self.js("() => { matchFacts = () => ({day:g.day, win:false, loss:true, star:false, key:false, n:0, us:0, score:5.5, feat:'0 bàn thắng', hat:false, line:homeClub()+' 0 – 1 Rival FC', stampLine:'x'}); heat201.quote(5, 'Hôm nay Rival FC gặp may. Lượt về sẽ khác.', matchFacts()) }")
        self.assertEqual(self.js("g.heat201.q.at(-1).e"), "backfire")
        self.js("() => { heat201.quote(0, 'Cảm ơn cả đội.', matchFacts()); g.day++; morning() }")
        heads = self.js("M().news.slice(0, 2).map(n => [n.outlet, n.headline])")
        self.assertEqual(sorted(h[0] for h in heads), [2, 6])

    # V0.20.2 • Khủng hoảng truyền thông, kình địch khịa công khai, bảng xu hướng tuần
    def test_storm202_media_crisis_escalates_and_responses(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(1)")
        # Tranh cãi thấp: chưa thành khủng hoảng.
        self.js("() => { M().heat = 10; M().questions = []; controversy('Lý do thử.') }")
        self.assertIsNone(self.js("g.storm202?.cr ?? null"))
        self.js("() => { M().heat = 60; M().questions = []; controversy('Bạn bị quay lại cảnh cãi nhau với CĐV.') }")
        c = self.js("g.storm202.cr")
        self.assertEqual((c["lvl"], c["plan"], c["l"]), (1, -1, "vi"))
        self.assertEqual(c["tag"], "#PlayerLênTiếngĐi")
        self.assertTrue(self.js("M().news[0].c202 === 1 && M().news[0].outlet === 6"))
        self.assertTrue(self.js("M().feed.some(p => p.c202 && p.tags[0] === '#PlayerLênTiếngĐi')"))
        self.js("hub(0)")
        self.assertIn("KHỦNG HOẢNG TRUYỀN THÔNG", self.js("document.querySelector('#pop').textContent"))
        # Mỗi sáng không xử lý lên một cấp, hashtag gắt hơn.
        self.js("() => { M().heat = 60; g.day++; morning() }")
        self.assertEqual(self.js("g.storm202.cr.lvl"), 2)
        self.js("() => { M().heat = 60; g.day++; morning() }")
        self.assertEqual(self.js("[g.storm202.cr.lvl, g.storm202.cr.tag]"), [3, "#TẩyChayPlayer"])
        # Xin lỗi ở cấp 3 là xin lỗi muộn.
        self.js("storm202.open()")
        self.assertIn("Xin lỗi công khai", self.js("document.querySelector('#pop').textContent"))
        self.js("storm202.respond(0)")
        self.assertIsNone(self.js("g.storm202.cr"))
        self.assertEqual(self.js("g.storm202.past[0].how"), "late")
        self.assertFalse(self.js("M().questions.some(q => q.type === 'crisis')"))
        # Trong 7 ngày sau khủng hoảng không mở khủng hoảng mới.
        self.js("() => { M().heat = 70; M().questions = []; controversy('Lần nữa.') }")
        self.assertIsNone(self.js("g.storm202.cr"))
        # Xin lỗi sớm: giảm 25 tranh cãi.
        self.js("() => { g.storm202.cl = -99; M().heat = 60; M().questions = []; controversy('Lần nữa.') }")
        heat = self.js("M().heat")
        self.js("storm202.respond(0)")
        self.assertEqual(self.js("g.storm202.past[0].how"), "apology")
        self.assertEqual(self.js("M().heat"), max(0, heat - 25))
        # Phản bác: đánh cược theo uy tín.
        for rnd, how in ((0, "rebut"), (0.999, "backfire")):
            self.js("r => { g.storm202.cl = -99; M().heat = 60; M().questions = []; controversy('Lần nữa.'); Math.random = () => r; storm202.respond(2) }", rnd)
            self.assertEqual(self.js("g.storm202.past[0].how"), how)
        # Im lặng: kết thúc sau ngày thứ 4. Trả lời ở phòng họp báo cũng khép khủng hoảng.
        self.js("() => { g.storm202.cl = -99; M().heat = 60; M().questions = []; controversy('Lần nữa.'); storm202.respond(1) }")
        self.assertEqual(self.js("g.storm202.cr.plan"), 1)
        self.js("() => { for (let i = 0; i < 4; i++) { M().heat = 60; g.day++; morning() } }")
        self.assertIn(self.js("g.storm202.past[0].how"), ["quiet", "flare"])
        self.js("() => { g.storm202.cl = -99; M().heat = 60; M().questions = []; controversy('Lần nữa.') }")
        idx = self.js("questions().findIndex(q => q.type === 'crisis')")
        self.js("i => answer(i, 0)", idx)
        self.assertIsNone(self.js("g.storm202.cr"))
        self.assertEqual(self.js("g.storm202.past[0].how"), "apology")
        # Tranh cãi tụt dưới 30 thì tự hạ nhiệt.
        self.js("() => { g.storm202.cl = -99; M().heat = 60; M().questions = []; controversy('Lần nữa.'); M().heat = 10; g.day++; morning() }")
        self.assertEqual(self.js("g.storm202.past[0].how"), "calm")
        self.js("storm202.validate(g)")
        for bad in ("g.storm202.cr = {d0: 0, lvl: 9, plan: -1, reason: '', tag: '', l: 'vi'}", "g.storm202.past = [{d0: 0, end: 0, how: 'x', lvl: 1}]", "g.storm202.b = [{t: 'x', n: -1, k: 'match', me: true, mv: 0}]"):
            self.assertTrue(self.js("() => { const keep = JSON.stringify(g.storm202); BAD; let fail = false; try { storm202.validate(g) } catch { fail = true }; g.storm202 = JSON.parse(keep); return fail }".replace("BAD", bad)), bad)

    def test_storm202_rival_jabs_and_player_answers(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(1,3); render()")
        self.js("let n = 0; while (!g.rival160 && n++ < 10) fast(1)")
        self.assertTrue(self.js("!!g.rival160"))
        rival = self.js("g.rival160.name")
        self.js("() => { g.storm202.jd = -99; Math.random = () => 0; M().feed = M().feed.filter(p => !p.j202); storm202.match({us: 0, them: 2}, 5.2, 3) }")
        post = self.js("M().feed[0]")
        self.assertEqual(post["author"], rival)
        self.assertEqual(post["j202"]["k"], "bad")
        self.assertIn("5.2/10", post["text"])
        self.assertEqual(len(post["comments"]), 3)
        self.assertTrue(post["tags"][0].startswith("#PlayerVs"))
        # Trong 5 ngày không khịa thêm.
        self.js("() => storm202.match({us: 0, them: 2}, 5.1, 4)")
        self.assertEqual(self.js("M().feed.filter(p => p.j202).length"), 1)
        # Trận bình thường không có bài khịa.
        self.js("() => { g.storm202.jd = -99; storm202.match({us: 1, them: 1}, 7, 5) }")
        self.assertEqual(self.js("M().feed.filter(p => p.j202).length"), 1)
        self.js("id => comments(id)", post["id"])
        pop = self.js("document.querySelector('#pop').textContent")
        for text in ("Kình địch lên tiếng", "Đáp trả", "Phớt lờ", "Khen lại lịch sự"):
            self.assertIn(text, pop)
        heat, rheat = self.js("[M().heat, g.rival160.heat]")
        self.js("id => storm202.answer(id, 0)", post["id"])
        j = self.js("id => M().feed.find(p => p.id === id).j202", post["id"])
        self.assertEqual(j["j"], 0)
        self.assertEqual(j["t"][0][0], "me")
        self.assertIn(rival, j["t"][0][1])
        self.assertEqual(j["t"][1][0], "rival")
        self.assertEqual(self.js("M().heat"), min(100, heat + 8))
        self.assertEqual(self.js("g.rival160.heat"), min(100, rheat + 15))
        self.assertIn("Bạn đã xử lý bài khịa này", self.js("document.querySelector('#pop').textContent"))
        self.js("id => storm202.answer(id, 2)", post["id"])
        self.assertEqual(self.js("id => M().feed.find(p => p.id === id).j202.j", post["id"]), 0)

    def test_storm202_weekly_trending_board(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(1)")
        self.js("() => { g.storm202 = undefined; storm202.tick() }")
        week = self.js("Math.floor(g.day / 7)")
        self.assertEqual(self.js("g.storm202.wk"), week)
        self.assertEqual(self.js("g.storm202.b"), [])
        self.js("hub(0)")
        self.assertNotIn("BẢNG XU HƯỚNG TUẦN", self.js("document.querySelector('#pop').textContent"))
        # Một tuần có bài kết quả, meme và tin đồn.
        self.js("""() => { const d = g.day
            social('Khán đài', 'Kết quả', 1, 'result'); M().feed[0].likes = 30000
            social('Meme', 'Meme', 0); Object.assign(M().feed[0], {h201: 'meme', likes: 40000})
            g.heat201 = undefined; heat201.state().rum.push({id: 1, o: 0, rival: 'Rival FC', s: 0, t: true, d: d + 2, b: -1, l: 'vi', day: d}); g.heat201.n = 1
            Math.random = () => 0; buzz152.world = () => {}; if (g.buzz152) g.buzz152.tags = []; M().fans = 200000
            while (Math.floor(g.day / 7) === Math.floor(d / 7)) g.day++
            morning() }""")
        board = self.js("g.storm202.b")
        tags = [b["t"] for b in board]
        self.assertIn("#MemePlayer", tags)
        self.assertIn("#ThépXanhNamĐịnh", tags)
        # Tin đồn trong tuần cũng là một chủ đề (có thể bị đẩy khỏi top 6 bởi chủ đề lớn hơn).
        self.assertIn("#PlayerĐếnRivalFC", self.js("w => storm202.board(w * 7, w * 7 + 7).map(b => b.t)", week))
        self.assertLessEqual(len(board), 6)
        self.assertEqual([b["n"] for b in board], sorted((b["n"] for b in board), reverse=True))
        self.assertTrue(all(b["mv"] == 99 for b in board))
        # Math.random = 0: chủ đề chung thấp hơn chủ đề lớn nhất của bạn, nên bạn đứng đầu và lên báo.
        self.assertTrue(board[0]["me"], board)
        self.assertIn(board[0]["t"], self.js("M().news.find(n => n.w202 === 1).headline"))
        self.js("hub(0)")
        self.assertIn("BẢNG XU HƯỚNG TUẦN", self.js("document.querySelector('#pop').textContent"))
        self.js("storm202.week()")
        pop = self.js("document.querySelector('#pop').textContent")
        self.assertIn("#1", pop)
        self.assertIn("MỚI", pop)
        # Tuần sau: chủ đề còn trên bảng có mũi tên so với tuần trước.
        self.js("""() => { const d = g.day
            social('Meme', 'Meme 2', 0); Object.assign(M().feed[0], {h201: 'meme', likes: 30000})
            while (Math.floor(g.day / 7) === Math.floor(d / 7)) g.day++
            morning() }""")
        meme = self.js("g.storm202.b.find(b => b.t === '#MemePlayer')")
        self.assertEqual(meme["mv"], self.js("1") - 1 + (tags.index("#MemePlayer") + 1) - (self.js("g.storm202.b.findIndex(b => b.t === '#MemePlayer')") + 1))
        self.js("storm202.validate(g)")

    # V0.20.3 • Fan phản ứng khi chấn thương
    def hurt_case(self, role, rating, home, kind=1, source="training", games=5):
        # Hạt giống chọn câu lấy từ ID bài, nên gọi nhiều lần sẽ ra các tổ hợp khác nhau.
        return self.js("""([role, rating, home, kind, source, games]) => {
            g.deal.role = role; matches71 = () => Array.from({length: games}, (_, i) => ({rating, day: i}))
            opinion.state().seg[0][1] = home
            const rec = {day: g.day, until: g.day + [6, 18, 84, 154][kind], type: kind, source, rehab: 0, cost: 0}
            hurt203.post(rec)
            const p = M().feed.find(x => x.id === rec.fan)
            return {rec, post: p}
        }""", [role, rating, home, kind, source, games])

    def test_hurt203_regret_follows_role_and_form(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(2)")
        bank = self.js("hurt203text.lines.vi")
        gaps = set(bank["gap"]) | {l for pos in bank["gapPos"] for l in pos}
        fill = lambda t: t.replace("{s}", "Player").replace("{no}", "10").replace("{club}", self.js("homeClub()")).replace("{days}", "18")
        gaps = {fill(l) for l in gaps}
        for role, want in ((0, 3), (1, 2), (2, 1)):
            post = self.hurt_case(role, 7.6, 20)["post"]
            self.assertEqual(post["hurt203"]["regret"], want)
            msgs = [c["msg"] for c in post["comments"]]
            self.assertEqual(len(msgs), 4)
            self.assertEqual(len(set(msgs)), 4)
            self.assertEqual(sum(m in gaps for m in msgs), want, msgs)
            self.assertTrue(post["t184"])
            self.assertIn("dự kiến nghỉ 18 ngày", post["text"])
            self.assertEqual(post["author"], self.js("homeClub()"))
            # Luôn có lời động viên ở câu đầu.
            self.assertTrue(post["comments"][0]["k203"].startswith("cheer"))
            self.assertTrue(all({"name", "msg", "neg", "seg", "lang"} <= set(c) for c in post["comments"]))
        # Ngôi sao đá dở: 1 câu tiếc nuối. Fan nhà bất mãn có thể cà khịa, “Đáng đời” chỉ khi hạt giống rơi vào 10%.
        kinds = set()
        for _ in range(60):
            post = self.hurt_case(0, 6.2, -60)["post"]
            self.assertEqual(post["hurt203"]["regret"], 1)
            ks = [c["k203"] for c in post["comments"]]
            kinds |= set(ks)
            self.assertLessEqual(sum(c["neg"] for c in post["comments"]), 2)
            if "gloat" in ks:
                self.assertIn("defend", ks)
                self.assertEqual(ks.count("gloat"), 1)
        self.assertIn("gloat", kinds)
        self.assertIn("benchJab", kinds)
        # Cùng phong độ nhưng fan nhà yêu mến: động viên, không hả hê.
        post = self.hurt_case(0, 6.2, 60)["post"]
        ks = [c["k203"] for c in post["comments"]]
        self.assertEqual(ks[0], "cheerSlump")
        self.assertFalse({"gloat", "benchJab"} & set(ks))
        # Chưa đủ 3 trận: không phạt phong độ.
        post = self.hurt_case(0, 5.0, -60, games=2)["post"]
        self.assertEqual(post["hurt203"]["regret"], 2)
        self.assertFalse({"gloat", "benchJab", "cheerSlump"} & {c["k203"] for c in post["comments"]})

    def test_hurt203_heavy_relapse_camp_and_save(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; sign(9,0); render()")
        self.js("fast(2)")
        # Ca nặng và tái phát không bao giờ hả hê.
        for kind, source in ((2, "match"), (3, "training"), (1, "relapse")):
            for _ in range(30):
                post = self.hurt_case(0, 6.0, -80, kind, source)["post"]
                ks = [c["k203"] for c in post["comments"]]
                self.assertFalse({"gloat", "benchJab", "rival"} & set(ks), (kind, source, ks))
            self.assertEqual(ks[0], "cheerRelapse" if source == "relapse" else "cheerHeavy")
            if source == "relapse":
                self.assertIn("relapse", ks)
                self.assertIn("tái phát", post["text"])
        # Tập trung đội tuyển: bài của đội tuyển, có fan tuyển.
        post = self.hurt_case(1, 7.0, 0, 0, "camp")["post"]
        self.assertEqual(post["author"], "Đội tuyển Việt Nam")
        self.assertIn("camp", [c["k203"] for c in post["comments"]])
        # Hồ sơ đã có bài thì không đăng lại.
        rec = self.hurt_case(1, 7.0, 0)["rec"]
        n = self.js("M().feed.filter(p => p.hurt203).length")
        self.js("r => hurt203.post(r)", rec)
        self.assertEqual(self.js("M().feed.filter(p => p.hurt203).length"), n)
        # Chấn thương thật qua newInjury: đúng 1 tin Y tế và 1 bài, lưu ID bài vào hồ sơ, render và tải lại không đổi bình luận.
        self.js("() => { M().feed = M().feed.filter(p => !p.hurt203); medical().injuries = []; matches71 = () => [] }")
        news = self.js("M().news.filter(n => n.tag === 'Y tế').length")
        self.js("newInjury(1, 'training')")
        self.assertEqual(self.js("M().news.filter(n => n.tag === 'Y tế').length"), news + 1)
        rec = self.js("injury()")
        post = self.js("id => M().feed.find(p => p.id === id)", rec["fan"])
        self.assertEqual(post["hurt203"]["days"], rec["until"] - rec["day"])
        self.assertIn(str(rec["until"] - rec["day"]) + " ngày", post["text"])
        self.js("render(); save(); load(active); render(); hub(0)")
        again = self.js("id => M().feed.find(p => p.id === id)", rec["fan"])
        self.assertEqual([c["msg"] for c in again["comments"]], [c["msg"] for c in post["comments"]])
        self.js("validateMedical(g)")
        self.assertTrue(self.js("() => { const keep = injury().fan; injury().fan = 'x'; let fail = false; try { validateMedical(g) } catch { fail = true }; injury().fan = keep; return fail }"))
        # Bảng xu hướng tuần nhận bài chấn thương.
        self.assertEqual(self.js("id => storm202.board(0, 1e6).find(b => b.k === 'hurt')?.t", rec["fan"]), "#MauKhỏePlayer")
        # Ở nước ngoài: bài và bình luận fan nhà bằng tiếng Anh.
        self.js("() => { create(); $('name').value='Test Player'; sign(1,3); render(); g.deal.role = 0; matches71 = () => [] }")
        post = self.hurt_case(0, 7.0, 0)["post"]
        self.assertIn("Medical update", post["text"])
        self.assertTrue(all(c["lang"] == "en" for c in post["comments"] if c["seg"] == 0))
        self.assertEqual(post["tags"], ["#GetWellPlayer"])

    def club_id(self, name):
        return self.js("n => allClubs.find(i => cupName(i) === n)", name)

    def test_finance204_plan_examples_and_revenue(self):
        self.js("create(); $('name').value='Test Player'; sign(1,4); render()")
        mu, spurs = self.club_id("Manchester United"), self.club_id("Tottenham")
        # Ba tình huống kiểm tra của kế hoạch (triệu £).
        case = """([id, R, O, C, S, N]) => {
            const s = finance204.state(), m = 1e6
            s.t[id] = [R*m, 0, 0, 0, 0, O*m, 30, C*m, S*m, 0]
            s.h[id] = N ? [[s.y - 1, N*m, 0]] : []
            const x = finance204.sheet(id)
            return [x.left, x.year, x.three, x.avail].map(v => v / m).concat(x.by)
        }"""
        self.assertEqual(self.js(case, [mu, 600, 50, 20, 0, 300]), [250, 270, 360, 250, "left"])
        self.assertEqual(self.js(case, [spurs, 500, 30, 20, 125, 300]), [300, 350, 375, 300, "left"])
        self.assertEqual(self.js(case, [spurs, 500, 30, 20, 125, 520]), [300, 350, 155, 155, "three"])
        # Tottenham mua £140 + £100 + £60 triệu: chi £300 triệu, chi ròng £175 triệu, còn £0.
        self.js(case, [spurs, 500, 30, 20, 0, 300])
        self.assertEqual(self.js("id => finance204.avail(id, 125e6, 300e6)", spurs), 0)
        self.assertEqual(self.js("id => finance204.avail(id, 125e6, 40e6)", spurs), 260e6)
        # MU bán thêm £62,5 triệu: hạn mức từ £250 lên £300 triệu.
        self.js(case, [mu, 600, 50, 20, 0, 300])
        self.assertEqual(self.js("id => finance204.avail(id, 62.5e6, 0)", mu), 300e6)
        # Quy mô sân: 19 trận sân nhà, thu £50 mỗi khán giả.
        self.js("window.keep204 = finance204data.clubs['Tottenham']")
        gate = """([cap, d]) => {
            finance204data.clubs['Tottenham'] = {cap, gate: 50}
            const id = allClubs.find(i => cupName(i) === 'Tottenham')
            return finance204.revenue(id, 5, 20, -1, false, [50, 50, 50, d])
        }"""
        self.assertEqual(self.js(gate, [40000, 60000])[1], 38e6)
        self.assertEqual(self.js(gate, [70000, 60000])[1], 57e6)
        self.assertEqual(self.js(gate, [40000, 30000])[1], 28.5e6)
        self.assertEqual(self.js(gate, [70000, 30000])[1], 28.5e6)
        # Mỗi yếu tố chỉ đổi đúng nguồn thu liên quan.
        diff = self.js("""id => {
            const base = finance204.revenue(id, 5, 20, -1, false, [50, 50, 50, 30000])
            const ch = r => r.map((v, i) => v !== base[i] ? i : -1).filter(i => i >= 0)
            return [ch(finance204.revenue(id, 5, 20, -1, false, [50, 80, 50, 30000])),
                ch(finance204.revenue(id, 5, 20, -1, false, [50, 50, 90, 30000])),
                ch(finance204.revenue(id, 5, 20, 2, false, [50, 50, 50, 30000])),
                ch(finance204.revenue(id, 0, 20, -1, false, [50, 50, 50, 30000]))]
        }""", spurs)
        self.assertEqual(diff, [[3], [2], [4], [0, 4]])
        self.js("finance204data.clubs['Tottenham'] = keep204")
        # Khoảng mục tiêu kỳ hè đầu tiên (triệu £), trước khi bán người.
        self.js("create(); $('name').value='Test Player'; sign(1,4); render()")
        target = {"Manchester City": (180, 300), "Chelsea": (150, 300), "Manchester United": (150, 300),
                  "Arsenal": (130, 250), "Tottenham": (100, 220), "Newcastle": (100, 250),
                  "Real Madrid": (150, 300), "Barcelona": (50, 150)}
        for name, (lo, hi) in target.items():
            with self.subTest(club=name):
                v = self.js("id => fundsFor(id) / 1e6", self.club_id(name))
                self.assertTrue(lo <= v <= hi, (name, v))
        # Cùng danh tiếng không có nghĩa cùng ngân sách: chủ sở hữu và doanh thu khác nhau.
        self.assertNotEqual(self.js("id => finance204.sheet(id).O", self.club_id("Newcastle")),
                            self.js("id => finance204.sheet(id).O", self.club_id("Tottenham")))
        # V.League không dùng bản quyền Premier League.
        self.assertLess(self.js("id => finance204.R(id)", self.club_id("Hà Nội FC")), 20e6)
        # Màn hình ngân sách và lối vào từ trang CLB.
        self.js("clubView(1, 2)")
        self.page.locator("#pop button", has_text="Ngân sách • Có thể chi").click()
        self.page.get_by_text("CÓ THỂ CHI THÊM", exact=False).first.wait_for(timeout=3000)
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        self.page.set_viewport_size({"width": 320, "height": 700})
        self.js("finance204.show(%d)" % mu)
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))

    def test_finance204_cash_flows_star_bid_and_save(self):
        self.js("create(); $('name').value='Test Player'; sign(1,4); render()")
        mu, city = self.club_id("Manchester United"), self.club_id("Manchester City")
        # Một ngôi sao £170 triệu: đội giàu trả đủ phí, bên bán thu đúng một lần.
        report = self.js("""([mu, city]) => {
            const plan = planTransfers(yearNo() + 1, {country: 1, id: 2, fee: 170e6})
            const S = Object.values(plan.cash).reduce((a, c) => a + c[0], 0)
            const P = Object.values(plan.cash).reduce((a, c) => a + c[1], 0)
            const star = plan.later.find(l => l[0] === mu && l[1] === city), late = plan.later.reduce((a, l) => a + l[2] + l[3], 0)
            return {first: plan.moves[0], cityPaid: plan.cash[city][1] >= 68e6, muGot: plan.cash[mu][0] >= 68e6,
                    split: JSON.stringify(star) === JSON.stringify([mu, city, 51e6, 51e6]),
                    balanced: S === P && P + late === plan.moves.reduce((a, m) => a + m[4], 0),
                    rounds: plan.moves.length > 165, cap: plan.moves.length <= maxMoves + 1,
                    multi: Object.values(plan.moves.reduce((a, m) => (a[m[3]] = (a[m[3]] || 0) + 1, a), {})).some(n => n > 1),
                    room: allClubs.every(t => plan.funds[t] >= 0)}
        }""", [mu, city])
        self.assertEqual(report["first"], [0, None, mu, city, 170e6, "transfer"])
        self.assertEqual([k for k, v in report.items() if v is False], [])
        # Kỳ đông: ghi hai phía, xóa dự báo cũ.
        flow = self.js("""([mu, city]) => {
            marketHub(); const before = [finance204.state().t[mu][8], finance204.state().t[city][9], finance204.avail(city)]
            finance204.book(mu, city, 30e6)
            return [finance204.state().t[mu][8] - before[0], finance204.state().t[city][9] - before[1],
                    before[2] - finance204.avail(city), universe.forecast === undefined]
        }""", [mu, city])
        self.assertEqual(flow, [30e6, 30e6, 30e6, True])
        # Chốt mùa: lịch sử chu kỳ, tiền dư ≤ 10% doanh thu, tin tài chính, dự báo khớp giao dịch thật.
        out = self.js("""([mu, city]) => {
            fast(total()); marketHub(); const forecast = JSON.stringify(universe.forecast)
            const oldR = Object.fromEntries(allClubs.map(t => [t, finance204.R(t)]))
            // V0.20.7: chu kỳ mới mở bằng phần trả góp đến hạn (kỳ đông và kỳ hè vừa xong).
            const y = finance204.state().y, due = {}
            const add = (from, to, a) => { if (!a) return; (due[from] ??= [0, 0])[0] += a; (due[to] ??= [0, 0])[1] += a }
            for (const id in finance204.state().d || {}) for (const [c, r, p] of finance204.state().d[id]) if (c === y + 1) { (due[id] ??= [0, 0])[0] += r; due[id][1] += p }
            for (const [from, to, a] of planTransfers(y, null).later) add(from, to, a)
            market(); nextYear(0); validateTransfers(g); finance204.validate(g)
            const s = finance204.state(), w = transferData().windows.at(-1)
            return {forecast: forecast === JSON.stringify(w.moves), y: s.y === yearNo() + 1,
                    hist: s.h[city].at(-1)[0] === 1 && s.h[city].at(-1)[1] >= 30e6 && s.h[mu].at(-1)[2] >= 30e6,
                    carry: allClubs.every(t => s.t[t][7] <= Math.floor(.1 * oldR[t]) && s.t[t][7] >= -oldR[t]),
                    reset: allClubs.every(t => s.t[t][8] === (due[t]?.[0] || 0) && s.t[t][9] === (due[t]?.[1] || 0)),
                    news: M().news.some(n => n.tag === 'Tài chính CLB' && n.headline.includes('Manchester United')),
                    legacy: Object.keys(transferData().funds).length === 0}
        }""", [mu, city])
        self.assertEqual([k for k, v in out.items() if not v], [])
        # Lưu và tải lại không đổi tiền, không thu phí lần hai.
        state = self.js("JSON.stringify(finance204.state())")
        self.js("render(); save(); load(active); render()")
        self.assertEqual(self.js("JSON.stringify(finance204.state())"), state)
        raw = self.js("({game:'Football Life',version:210,data:g})")
        self.js("slots()")
        self.page.locator("input[type=file]").set_input_files({
            "name": "ok.json", "mimeType": "application/json", "buffer": json.dumps(raw).encode()})
        self.page.wait_for_timeout(300)
        self.assertEqual(self.js("JSON.stringify(finance204.state())"), state)
        self.assertLess(len(json.dumps(raw)), 2_000_000)
        for path, bad in (("t", "x"), ("q", 90), ("b", 120), ("h", "dup")):
            broken = json.loads(json.dumps(raw))
            f = broken["data"]["world"]["finance204"]
            key = str(city)
            if path == "t": f["t"][key][0] = "x"
            if path == "q": f["t"][key][6] = 90
            if path == "b": f["b"][key][2] = 120
            if path == "h": f["h"][key] = f["h"][key] * 2
            with self.subTest(bad=path):
                self.assertTrue(self.js("p => { try { finance204.validate(p) } catch { return true } return false }", broken["data"]))
        # Bản cũ (FL203): khởi tạo một lần từ số dư cũ, dựng lại kỳ đông và bỏ cộng dồn.
        legacy = self.js("""([mu, city]) => {
            delete W().finance204
            transferData().funds = {[mu]: 5e6, [city]: 1e6}
            ;(transferData().winter ??= []).push([yearNo() + 1, mu, city, 4e6])
            const s = finance204.state()
            return [s.t[mu][7], s.t[mu][8], s.t[city][9], Object.keys(transferData().funds).length]
        }""", [mu, city])
        self.assertEqual(legacy, [1e6, 4e6, 4e6, 0])

    def test_finance207_installments_debt_and_owners(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); sign(1,4); render()")
        mu, city = self.club_id("Manchester United"), self.club_id("Manchester City")
        # Phí nhỏ trả ngay, phí lớn trả 40% rồi chia đều hai kỳ sau.
        self.assertEqual(self.js("id => finance204.split(10e6, id)", city), [10e6, 0, 0])
        self.assertEqual(self.js("id => finance204.split(150e6, id)", city), [60e6, 45e6, 45e6])
        # Kỳ đông: chỉ phần trả ngay vào hạn mức kỳ này, phần còn lại lên lịch hai phía.
        flow = self.js("""([mu, city]) => {
            const s = finance204.state(), a = finance204.avail(city), y = s.y
            finance204.book(mu, city, 150e6)
            return [a - finance204.avail(city), s.t[mu][8], JSON.stringify(s.d[city]), JSON.stringify(s.d[mu]),
                    finance204.owed(city), finance204.owing(mu), y]
        }""", [mu, city])
        y = flow[6]
        self.assertEqual(flow[0], 60e6)
        self.assertEqual(flow[1], 60e6)
        self.assertEqual(flow[2], "[[%d,0,45000000],[%d,0,45000000]]" % (y + 1, y + 2))
        self.assertEqual(flow[3], "[[%d,45000000,0],[%d,45000000,0]]" % (y + 1, y + 2))
        self.assertEqual(flow[4:6], [90e6, 90e6])
        # Trần nợ trả góp: 50% doanh thu.
        cap = self.js("id => [finance204.fits(id, 150e6, 0, 0, finance204.R(id) * .5), finance204.reach(id) > finance204.avail(id)]", city)
        self.assertEqual(cap, [False, True])
        self.js("finance204.show(%d)" % city)
        self.assertIn("Trả góp các kỳ sau", self.js("pop.textContent"))
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        # Chốt mùa, ép mọi CLB bị chủ rút vốn: kỳ mới nhận khoản đến hạn, chủ cũ đòi lại tiền hỗ trợ thành nợ.
        out = self.js("""([mu, city]) => {
            const X = finance204data.plan207, keep = {...X}
            X.owner = 1; X.takeover = 0
            const O = finance204.state().t[mu][5]
            fast(total()); market(); nextYear(0); validateTransfers(g); finance204.validate(g)
            Object.assign(X, keep)
            const s = finance204.state(), me = cupId()
            return {due: s.t[city][9] >= 45e6 && s.t[mu][8] >= 45e6, left: s.d[city].length === 1 && s.d[city][0][0] === s.y + 1,
                    owner: s.o[mu][3] === 1 && s.t[mu][5] === 0 && s.t[mu][6] === 24 && s.o[mu][2] === s.y,
                    debt: finance204.debt(mu) >= O && finance204.label(mu).startsWith('Đang nợ'),
                    news: M().news.some(n => n.tag === 'Tài chính CLB' && n.headline.includes('rút vốn')),
                    chat: npc206.state().th.some(t => t.k === 'austerity') && npc206.state().mem.fin === s.y,
                    zero: finance204.avail(mu) === 0 || finance204.sheet(mu).base < finance204.sheet(mu).left + 1}
        }""", [mu, city])
        self.assertEqual([k for k, v in out.items() if not v], [])
        # Mùa sau, CLB đang nợ dễ được giải cứu: chủ mới xóa nợ.
        rescue = self.js("""mu => {
            const X = finance204data.plan207, keep = {...X}
            X.owner = 0; X.broke = 1
            finance204.state().t[mu][7] = -Math.floor(finance204.R(mu))
            fast(total()); market(); nextYear(0); finance204.validate(g)
            Object.assign(X, keep)
            const s = finance204.state()
            return [s.o[mu][3], s.t[mu][7] >= 0, s.t[mu][5] > 0]
        }""", mu)
        self.assertEqual(rescue, [2, True, True])
        # Lưu, tải lại, tệp hỏng.
        state = self.js("JSON.stringify(finance204.state())")
        self.js("render(); save(); load(active); render()")
        self.assertEqual(self.js("JSON.stringify(finance204.state())"), state)
        for bad in ("unbalanced", "past", "owner"):
            broken = self.js("""b => {
                const p = JSON.parse(JSON.stringify(g)), f = p.world.finance204, id = Object.keys(f.t)[0]
                f.d ??= {}; f.o ??= {}
                if (b === 'unbalanced') f.d[id] = [[f.y + 1, 5, 0]]
                if (b === 'past') { f.d[id] = [[f.y, 5, 0]]; f.d[Object.keys(f.t)[1]] = [[f.y, 0, 5]] }
                if (b === 'owner') f.o[id] = [0, 24, f.y, 7]
                try { finance204.validate(p) } catch { return true } return false
            }""", bad)
            with self.subTest(bad=bad):
                self.assertTrue(broken)

    def test_family208_milestones(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); sign(1,4); render(); g.wallet = 1e6")
        has = "k => npc206.candidates().find(c => c[0] === k)"
        self.js("window.has208 = " + has)
        self.js("window.open208 = k => { npc206.state().th = []; const c = has208(k); if (!c) return null; npc206.open(c[0], c[1], c[2]); return c[1].id }")
        # Bố nghỉ hưu: đổi nghề, thu nhập giảm, gửi tiền hằng tháng qua hóa đơn gia đình rồi có thể ngừng.
        retire = self.js("""() => {
            const dad = person(0); dad.age = 61; const income = dad.income
            const id = open208('retire'); npc206.answer(id, 0)
            const fee = family208.state().allow[0][1], w = g.wallet; familyBill()
            visit(id); const shown = pop.textContent.includes('Bạn đang gửi')
            const b = dad.bond; family208.stop(id)
            return [dad.job, dad.income < income, fee === Math.round(300 * living[1] / 1600), w - g.wallet >= fee, shown,
                    family208.state().allow.length, b - dad.bond, !has208('retire')]
        }""")
        self.assertEqual(retire, ["Đã nghỉ hưu", True, True, True, True, 0, 4, True])
        # Mẹ ốm nặng: em gái báo, xưng hô đúng; lo viện phí thì mẹ khỏe lại.
        sick = self.js("""() => {
            const mum = person(1); mum.age = 60; mum.ill = true; mum.health = 40
            let sis = R().all.find(p => p.role === 'Em gái'); if (!sis) sis = npc('Minh Châu', 'Em gái', 17, 'Học sinh', true, 70)
            const c = has208('sick'); npc206.state().th = []; npc206.open(c[0], c[1], c[2])
            const html = npc206.quick(c[1]); npc206.answer(c[1].id, 1)
            return [c[2], html.includes(({'Em gái': 'anh', 'Anh trai': 'em'}[c[1].role] || 'con') + ' lo chi phí'), mum.health, mum.ill, !has208('sick')]
        }""")
        self.assertEqual(sick[0], 1)
        self.assertTrue(sick[1])
        self.assertEqual(sick[2:], [75, False, True])
        # Em gái thi trượt, anh lo phí ôn thi: năm sau đỗ và nhắc lại chuyện cũ, học phí gửi đến 22 tuổi.
        uni = self.js("""() => {
            const sis = R().all.find(p => p.role === 'Em gái'); sis.age = 18
            const chance = [0, 1, 2].map(() => family208.admitted(sis, false))
            npc206.state().th = []; npc206.open('uniNo', sis, -1)
            npc206.answer(sis.id, 0)
            g.day += 364; sis.age = 19; npc206.state().th = []
            const c = has208('uniYes'); npc206.open(c[0], c[1], c[2])
            const text = sis.chat.at(-1)[1]; npc206.answer(sis.id, 0)
            const a = family208.state().allow.find(x => x[0] === sis.id)
            g.day -= 364
            return [text.includes('lần này'), a[2], sis.job]
        }""")
        self.assertEqual(uni, [True, 22, "Sinh viên"])
        # Anh chị em cưới rồi hai năm sau có con.
        wed = self.js("""() => {
            const sis = R().all.find(p => p.role === 'Em gái'); sis.age = 27 + (sis.id * 7) % 6
            const id = open208('sibWed'); const text = sis.chat.at(-1)[1]; npc206.answer(id, 1)
            const spouse = sis.spouse; sis.wed = g.day - 730; family208.tick()
            return [!!spouse && text.includes(spouse), !!sis.baby, R().book.some(b => b[2].includes('sinh con'))]
        }""")
        self.assertEqual(wed, [True, True, True])
        # Con: gọi "bố", thử việc học viện (năng khiếu cao thì đỗ), sinh nhật.
        kid = self.js("""() => {
            const wife = R().all.find(p => p.role === 'date'); wife.met = true; R().partner = wife.id; R().stage = 3; wife.city = here(); wife.living = true
            const kid = npc('Minh An', 'Con', 12, 'Học sinh', false, 85)
            kid.born = g.day - 364 * 12 - 30; kid.city = here(); kid.talent = 60; kid.foot = g.foot; kid.mother = wife.id; kid.academy = true
            const first = has208('firstWord')?.[1].id === wife.id
            const id = open208('trial'); const t = kid.talent; npc206.answer(id, 0)
            g.day += 7; family208.tick(); g.day -= 7
            return [first, kid.talent - t, kid.youth, M().news.some(n => n.tag === 'Gia đình' && n.headline.includes('Minh An'))]
        }""")
        self.assertEqual(kid, [True, 6, True, True])
        # Kỷ niệm ngày cưới: quên thì năm sau bị nhắc lại.
        anniv = self.js("""() => {
            const day = n => new Date(Date.UTC(2027, 6, 11 + n)), t = day(g.day + 1)
            let w = g.day + 1 - 366; while (day(w).getUTCMonth() !== t.getUTCMonth() || day(w).getUTCDate() !== t.getUTCDate()) w++
            R().wedDay = w
            const id = open208('anniv'); const first = partner().chat.at(-1)[1]; npc206.answer(id, 2)
            const mem = npc206.state().mem.anniv
            family208.state().done.an = 0
            open208('anniv'); const again = partner().chat.at(-1)[1]
            return [first.includes('1 năm'), mem, again.includes('Năm ngoái')]
        }""")
        self.assertEqual(anniv, [True, "forgot", True])
        # Lưu, tải lại, tệp hỏng.
        state = self.js("JSON.stringify(g.family208)")
        self.js("render(); save(); load(active); render()")
        self.assertEqual(self.js("JSON.stringify(g.family208)"), state)
        self.js("family208.validate(g)")
        for bad in ("allow", "dup", "trial", "done"):
            broken = self.js("""b => {
                const p = JSON.parse(JSON.stringify(g)), s = p.family208
                if (b === 'allow') s.allow = [[9999, 10, null]]
                if (b === 'dup') s.allow = [[0, 10, null], [0, 20, null]]
                if (b === 'trial') s.trial = {pid: 0, day: 'x'}
                if (b === 'done') s.done.x = 'y'
                try { family208.validate(p) } catch { return true } return false
            }""", bad)
            with self.subTest(bad=bad):
                self.assertTrue(broken)

    def test_pot209_always_99(self):
        # Cầu thủ của người chơi luôn có tiềm năng 99, chấn thương nặng không trừ, bản cũ được nâng khi tải.
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); sign(1,4); render()")
        self.assertEqual(self.js("g.pot"), 99)
        self.js("newInjury(3, 'training'); render()")
        self.assertEqual(self.js("g.pot"), 99)
        self.assertNotIn("tiềm năng", self.js("R().book[0][2]"))
        # Bản lưu cũ có tiềm năng 80: tải lại thành 99 và tập vượt 80.
        self.js("g.pot = 80; g.attr[g.pos] = g.attr[g.pos].map(() => 80); localStorage.setItem(storeKey(active), JSON.stringify(g)); load(active)")
        self.assertEqual(self.js("g.pot"), 99)
        self.js("for (let i = 0; i < 40; i++) train(g.pos, 6)")
        self.assertGreater(self.js("Math.max(...g.attr[g.pos])"), 80)
        self.assertLessEqual(self.js("Math.max(...g.attr[g.pos])"), 99)

    def test_celeb210_live_broadcast_prompt(self):
        # Trực tiếp 2D: bạn ghi bàn thì hiện lựa chọn ăn mừng ngay dưới sân, chọn xong trận chạy tiếp.
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); sign(1,4); render(); rest(matchDay()-g.day); kick(false,false,true); L().live.live79.speed = 4")
        found = False
        for _ in range(160):
            self.page.wait_for_timeout(250)
            st = self.js("""() => {
                const box = $('decide79'); if (!box) return 'none'
                if (box.querySelector('[data-cel]')) return 'cel'
                const btn = box.querySelector('button[data-k], button')
                if (btn && L().live.track.ht != null || btn && !matchEngine.talkDue(L().live)) {
                    const r = Math.random; Math.random = () => 0.01; try { btn.click() } finally { Math.random = r }
                    return 'clicked'
                }
                if (btn) { btn.click(); return 'talk' }
                return 'wait'
            }""")
            if st == "cel":
                found = True
                break
        self.assertTrue(found)
        self.assertGreaterEqual(self.js("g.celeb181.pend"), 0)
        self.assertTrue(self.js("$('pause79').disabled"))
        out = self.js("""() => {
            const before = g.celeb181.man[3]
            document.querySelector('#decide79 [data-cel="3"]').click()
            return [g.celeb181.pend, g.celeb181.man[3] - before, $('voice79').textContent.includes('Ôm đồng đội'), $('decide79').children.length, $('pause79').disabled]
        }""")
        self.assertEqual(out, [-1, 1, True, 0, False])
        # Mở lại trận khi bàn thắng còn chờ: hiện lại lựa chọn. Bật tự động lúc đó thì dùng kiểu mặc định.
        auto = self.js("""() => {
            const a = L().live; g.celeb181.pend = a.track.minute
            fixture()
            const again = !!document.querySelector('#decide79 [data-cel]')
            const before = g.celeb181.cnt.reduce((x, y) => x + y, 0)
            const box = $('auto79'); box.checked = true; box.onchange()
            return [again, g.celeb181.pend, g.celeb181.cnt.reduce((x, y) => x + y, 0) - before]
        }""")
        self.assertEqual(auto, [True, -1, 1])
        # Mô phỏng nhanh vẫn tự chọn mặc định.
        self.assertFalse(self.js("celeb181.after(L().live, true)"))

    def test_daily205_pro_life_and_mailbox(self):
        self.no_incidents()
        # U17 giữ sinh hoạt cũ.
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); actions(1)")
        self.assertIn("Phụ quán cà phê", self.js("pop.textContent"))
        # Chuyên nghiệp ở Anh: món theo quốc gia, trả bằng ví £, không còn làm thêm.
        self.js("sign(1,4); render(); g.wallet = 50000; g.h = 7; g.e = 60; actions(1)")
        text = self.js("pop.textContent")
        self.assertIn("Sunday roast", text)
        self.assertIn("Học tiếng Anh", text)
        self.assertNotIn("Phụ quán", text)
        self.assertNotIn("₫", text)
        self.assertTrue(self.js("pop.scrollWidth <= pop.clientWidth"))
        self.js("daily205.act(0)")
        self.assertEqual(self.js("g.wallet"), 50000 - 28)
        self.assertIn(40, self.js("g.done"))
        self.js("daily205.act(0)")
        self.assertEqual(self.js("g.wallet"), 50000 - 28)
        # Hồi phục giảm tải, ngoại ngữ lên mốc thì HLV tin hơn.
        load = self.js("() => { medical().load = 60; medical().last = g.day; g.h = 7; daily205.act(2); return fitLoad() }")
        self.assertEqual(load, 40)
        mile = self.js("() => { g.h = 7; g.e = 80; daily205.state().lang.en = 24; const c = g.c; daily205.act(4); return [daily205.level(), g.c - c, R().book[0][2]] }")
        self.assertGreaterEqual(mile[0], 25)
        self.assertEqual(mile[1], 2)
        self.assertIn("Tiếng Anh", mile[2])
        # Hộp thư: người gửi thật, ngữ cảnh, không lặp tin hôm trước, tiếng Anh kèm bản dịch.
        days = self.js("""() => {
            const out = []
            for (let i = 0; i < 24; i++) {
                if (gameDay()) fast(1)
                const t = daily205.today()
                inbox()
                out.push({k: t.k, head: pop.querySelector('h2,h1,header')?.textContent || pop.textContent.slice(0, 60), text: pop.textContent})
                g.day++; morning()
            }
            return out
        }""")
        keys = [d["k"] for d in days]
        self.assertTrue(all(a != b for a, b in zip(keys, keys[1:])))
        self.assertGreaterEqual(len(set(keys)), 6)
        # Tên thật của đồng đội có thể chứa Tuấn. Chỉ loại các mẫu thư U17.
        youth_messages = self.js("mail.filter(m=>m[0]==='Tuấn').map(m=>m[1])")
        self.assertTrue(all(msg not in d["text"] for d in days for msg in youth_messages))
        self.assertTrue(all("Bản dịch" in d["text"] for d in days))
        self.js("() => { daily205.state().lang.en = 60; daily205.state().mail = null; while (gameDay()) fast(1); inbox() }")
        self.assertNotIn("Bản dịch", self.js("pop.textContent"))
        # Chấn thương: chỉ nhận giáo án phục hồi.
        self.js("() => { daily205.state().mail = null; newInjury(1, 'training'); render() }")
        self.assertEqual(self.js("daily205.today().k"), "rehab")
        # Trả lời một lần, hiệu ứng áp dụng đúng một lần.
        once = self.js("() => { g.read = false; g.h = 7; g.m = 50; const m = g.m; daily205.reply(true); daily205.reply(true); return [g.m - m, g.read, g.reply] }")
        self.assertEqual(once[0], 6)
        self.assertEqual(once[2], "Theo giáo án phục hồi")
        # Mới đến CLB: đội trưởng chào mừng có trong ngữ cảnh.
        self.assertTrue(self.js("() => { daily205.state().since = g.day; return daily205.context().new }"))
        # Lưu, tải lại, nhập tệp hỏng.
        state = self.js("JSON.stringify(g.daily205)")
        self.js("render(); save(); load(active); render()")
        self.assertEqual(self.js("JSON.stringify(g.daily205)"), state)
        self.js("daily205.validate(g)")
        for bad in ("lang", "mail", "meet"):
            broken = self.js("b => { const p = JSON.parse(JSON.stringify(g)); if (b === 'lang') p.daily205.lang.xx = 5; if (b === 'mail') p.daily205.mail = {day: 1, k: 'nope', p: -1}; if (b === 'meet') p.daily205.meet = 'x'; try { daily205.validate(p) } catch { return true } return false }", bad)
            with self.subTest(bad=bad):
                self.assertTrue(broken)
        # V.League: tin tiếng Việt, không có bản dịch, món Việt.
        self.js("create(); $('name').value='Test Player'; sign(9,2); render(); g.wallet = 5000; actions(1)")
        self.assertIn("Phở bò", self.js("pop.textContent"))
        self.js("() => { while (gameDay()) fast(1); inbox() }")
        text = self.js("pop.textContent")
        self.assertNotIn("Bản dịch", text)
        self.assertNotIn("Coach", text)
    def test_npc206_everyday_threads(self):
        self.no_incidents()
        self.js("create(); $('name').value='Test Player'; $('f').requestSubmit(); sign(1,4); render(); g.wallet = 50000")
        # Lịch: Tết rơi vào 1–10 ngày tới thì bố/mẹ nhắn.
        cal = self.js("""() => {
            const d = Math.round((Date.UTC(2028,0,20) - Date.UTC(2027,6,11)) / 864e5), keep = g.day
            g.day = d; const n = npc206.tetIn(), has = npc206.candidates().some(c => c[0] === 'tet'); g.day = keep
            return [n, has]
        }""")
        self.assertEqual(cal, [6, True])
        # Mạch nhiều lượt: Tết → hẹn gọi video → giao thừa.
        tet = self.js("""() => {
            const s = npc206.state(); s.th = []
            const p = person(0); npc206.open('tet', p, 5); s.th[0].v = 1
            const q = npc206.quick(p), before = p.chat.length
            npc206.answer(p.id, 1)
            const t = npc206.pending(p.id), mid = p.chat.slice(before).map(c => c[1])
            npc206.answer(p.id, 1)
            return [q, t?.st, mid, !!npc206.pending(p.id), s.mem.tet]
        }""")
        self.assertIn("TRẢ LỜI", tet[0])
        self.assertIn("gọi video", tet[0])
        self.assertEqual(tet[1], 1)
        self.assertEqual(len(tet[2]), 3)
        self.assertIn("Giao thừa", tet[2][2])
        self.assertFalse(tet[3])
        self.assertEqual(tet[4], "call")
        # Không trả lời Tết: hết hạn, năm sau bố mẹ nhắc lại chuyện cũ.
        again = self.js("""() => {
            const s = npc206.state(); s.th = []; s.cd = {}
            const p = person(0); npc206.open('tet', p, 5)
            s.th[0].day = g.day - 4; s.day = -1; s.cd.tet = 9999; npc206.tick()
            const gone = !npc206.pending(p.id); s.th = []
            npc206.open('tet', p, 5)
            return [gone, s.mem.tet, p.chat.at(-1)[1]]
        }""")
        self.assertTrue(again[0])
        self.assertEqual(again[1], "no")
        self.assertIn("Năm ngoái", again[2])
        # Sinh nhật bố/mẹ: quà làm người được nhắc vui hơn, trừ ví £ theo mức sống.
        bday = self.js("""() => {
            const s = npc206.state(); s.th = []
            const by = person(1), dad = person(0); dad.bond = 50; by.block = false
            npc206.open('bday', by, dad.id)
            const w = g.wallet; npc206.answer(by.id, 0)
            return [dad.bond, w - g.wallet, s.mem.bday]
        }""")
        self.assertEqual(bday[0], 57)
        self.assertGreater(bday[1], 0)
        self.assertEqual(bday[2], "gift")
        # Không đủ tiền thì lựa chọn tốn tiền bị khóa và không áp dụng.
        poor = self.js("""() => {
            const s = npc206.state(); s.th = []
            const p = person(0); npc206.open('hometown', p, -1)
            g.wallet = 0; const html = npc206.quick(p), b = p.bond
            npc206.answer(p.id, 1)
            const r = [html.includes('disabled'), p.bond - b, !!npc206.pending(p.id)]
            g.wallet = 50000; s.th = []
            return r
        }""")
        self.assertEqual(poor, [True, 0, True])
        # Ở Anh: đồng đội chào bằng tiếng Anh, nhóm chat trả lời có tên người nói.
        abroad = self.js("""() => {
            const s = npc206.state(); s.th = []
            const m = mates()[1]; npc206.open('welcome', m, -1)
            const hello = m.chat.at(-1)[1]
            const grp = inbox83.groupContact(); npc206.open('banter', grp, mates()[0].id)
            npc206.answer(grp.id, 0)
            return [hello, grp.chat.at(-1)[1], mates().some(x => grp.chat.at(-1)[1].startsWith(x.name + ': '))]
        }""")
        self.assertIn("Hey", abroad[0])
        self.assertTrue(abroad[2])
        # Người đại diện báo tin thị trường bằng ngân sách thật của CLB mua.
        market = self.js("""() => {
            const s = npc206.state(); s.th = []
            g.agent = 1; const b = npc206.buyer(), a = inbox83.agentContact()
            if (b < 0 || !a) return null
            npc206.open('market', a, b)
            return [cupName(b), a.chat.at(-1)[1], pounds(finance204.avail(b))]
        }""")
        self.assertIsNotNone(market)
        self.assertIn(market[0], market[1])
        self.assertIn(market[2], market[1])
        # Danh bạ báo đang chờ trả lời.
        self.js("messages()")
        self.assertIn("ĐANG CHỜ", self.js("pop.textContent").upper())
        # Lưu, tải lại, nhập tệp hỏng.
        state = self.js("JSON.stringify(g.npc206)")
        self.js("render(); save(); load(active); render()")
        self.assertEqual(self.js("JSON.stringify(g.npc206)"), state)
        self.js("npc206.validate(g)")
        for bad in ("thread", "dup", "mem"):
            broken = self.js("""b => {
                const p = JSON.parse(JSON.stringify(g)), s = p.npc206
                if (b === 'thread') s.th = [{pid: 0, k: 'nope', st: 0, v: 0, day: 0, lang: 'vi', x: -1}]
                if (b === 'dup') s.th = [{pid: 0, k: 'tet', st: 0, v: 0, day: 0, lang: 'vi', x: 1}, {pid: 0, k: 'tet', st: 0, v: 0, day: 0, lang: 'vi', x: 1}]
                if (b === 'mem') s.mem.tet = {x: 1}
                try { npc206.validate(p) } catch { return true } return false
            }""", bad)
            with self.subTest(bad=bad):
                self.assertTrue(broken)
        # Chạy nhiều ngày: không lỗi, tối đa 4 mạch, kích thước gọn.
        sim = self.js("""() => {
            npc206.state().th = []
            let most = 0
            for (let i = 0; i < 60; i++) { if (gameDay()) fast(1); g.day++; morning(); most = Math.max(most, npc206.state().th.length) }
            return [most, JSON.stringify(g.npc206).length]
        }""")
        self.assertLessEqual(sim[0], 4)
        self.assertLess(sim[1], 2000)


if __name__ == "__main__":
    unittest.main()
