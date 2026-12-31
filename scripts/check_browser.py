"""Optional keyboard and route smoke test for a running Vite preview."""
import argparse
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

GAMES = {
    "Prop Hunt": "/games/prop-hunt/",
    "NIPUN Tarang": "/games/nipun-tarang/",
    "Undead Overtime": "/games/undead-overtime/",
}


def validate(base, browser, with_media, simulate_no_webgl=False):
    for width, height in ((320, 568), (1366, 850)):
        page = browser.new_page(viewport={"width": width, "height": height})
        if simulate_no_webgl:
            page.add_init_script("""(() => {
              const getContext = HTMLCanvasElement.prototype.getContext;
              HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
                if (kind === 'webgl' || kind === 'webgl2') return null;
                return getContext.call(this, kind, ...options);
              };
            })()""")

        requests, media_responses = [], []
        page.on("request", lambda request: requests.append(urlparse(request.url).path))
        page.on("response", lambda response: media_responses.append(
            urlparse(response.url).path) if response.status in (200, 206) and urlparse(response.url).path.endswith(".mp4") else None)
        page.goto(base + "/?view=gallery#project-index", wait_until="load")
        expect(page.locator("#project-index")).to_be_focused()
        assert page.locator("html").evaluate("node=>node.scrollWidth") == width
        assert not any("CanvasContainer" in path or path.endswith(".glb") for path in requests)

        selected = page.get_by_role("navigation", name="Game showcases")
        assert [link.get_attribute("href") for link in selected.get_by_role("link").all()] == list(GAMES.values())
        trigger = page.locator("#direct-portfolio-btn")
        trigger.focus()
        page.keyboard.press("Enter")
        drawer = page.get_by_role("dialog", name="Direct Portfolio Index")
        expect(drawer.get_by_role("navigation", name="Game showcases").get_by_role("link")).to_have_count(3)
        expect(drawer.get_by_text("18 Technical breakdowns")).to_be_visible()
        case_links = drawer.locator('a[href^="/projects/"]')
        expect(case_links).to_have_count(18)
        assert len({link.get_attribute("href") for link in case_links.all()}) == 18
        hunter_link = drawer.locator('a[href="/projects/hunter-combat/"]')
        expect(hunter_link).to_have_accessible_name("Prop Hunt: Hunter Firing Effect")
        expect(drawer.get_by_role("button", name="Close Direct Portfolio Index")).to_be_focused()
        page.keyboard.press("Escape")
        expect(trigger).to_be_focused()

        services = page.get_by_role("button", name="Services", exact=True)
        services.focus()
        page.keyboard.press("Enter")
        service_case = page.get_by_role("dialog").get_by_role("link", name="See the Hunter firing study")
        expect(service_case).to_have_attribute("href", "/projects/hunter-combat/")
        service_case.focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("dialog")).to_contain_text("Hunter")
        page.wait_for_url("**/projects/hunter-combat/**")
        page.keyboard.press("Escape")
        expect(services).to_be_focused()

        search = page.get_by_role("searchbox", name="Find a project or skill")
        search.fill("prop-disguise")
        expect(page.get_by_role("status").filter(has_text="1 breakdown")).to_be_visible()
        expect(page.locator('#gallery-project-results a[href="/projects/prop-disguise/"]')).to_be_visible()
        search.fill("Prop Hunt")
        expect(page.get_by_role("status").filter(has_text="6 breakdowns")).to_be_visible()
        for term in ("multiplayer", "server rpc"):
            search.fill(term)
            expect(page.locator('#gallery-project-results a[href="/projects/prop-disguise/"]')).to_be_visible()
        for subgame in ("Flying Math", "Shabd Machine"):
            search.fill(subgame)
            nipun = page.locator('#gallery-project-results a[href="/projects/nipun-tarang/"]')
            expect(nipun).to_be_visible()
            expect(nipun.locator("xpath=ancestor::article")).to_contain_text(subgame)
            expect(page.get_by_role("status").filter(has_text="1 breakdown")).to_be_visible()
        search.fill("work-that-does-not-exist")
        expect(page.get_by_role("heading", name="No matching breakdowns")).to_be_visible()
        page.get_by_role("button", name="Show all breakdowns", exact=True).click()
        expect(search).to_be_focused()
        expect(page.get_by_role("status").filter(has_text="18 breakdowns")).to_be_visible()

        case = page.locator('#gallery-project-results a[href="/projects/undead-overtime/"]')
        expect(case).to_have_accessible_name("Undead Overtime")
        case.focus()
        page.keyboard.press("Enter")
        dialog = page.get_by_role("dialog")
        expect(dialog.get_by_role("link", name="Open the game showcase")).to_have_attribute("href", GAMES["Undead Overtime"])
        page.keyboard.press("Escape")
        expect(case).to_be_focused()

        page.goto(base + "/?view=studio", wait_until="load")
        tour = page.get_by_role("region", name="Cabinet tour")
        for name, path in GAMES.items():
            tour.get_by_role("button", name=name).click()
            open_game = tour.get_by_role("link", name=f"Open {name}")
            expect(open_game).to_have_attribute("href", path)
            open_game.click()
            expect(page.get_by_role("heading", name=name + ".", exact=True)).to_be_visible()
            assert page.locator("html").evaluate("node=>node.scrollWidth") == width
            expect(page.get_by_role("navigation", name="Other game showcases").get_by_role("link")).to_have_count(2)
            slug = path.strip("/").split("/")[-1]
            return_url = f"/?view=studio&cabinet={slug}"
            # Test explicit game-page links with no same-tab return state.
            fresh = browser.new_page(viewport={"width": width, "height": height})
            if simulate_no_webgl:
                fresh.add_init_script("""const getContext = HTMLCanvasElement.prototype.getContext;
                    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
                      return kind.startsWith('webgl') ? null : getContext.call(this, kind, ...args);
                    };""")
            for label in ("Back to Arcade", "Return to the Arcade"):
                fresh.goto(base + path)
                direct_return = fresh.get_by_role("link", name=label, exact=True)
                expect(direct_return).to_have_attribute("href", return_url)
                direct_return.focus()
                fresh.keyboard.press("Enter")
                fresh.wait_for_url(lambda url: parse_qs(urlparse(url).query).get("cabinet") == [slug])
                chosen = fresh.get_by_role("region", name="Cabinet tour")
                expect(chosen.get_by_role("link", name=f"Open {name}")).to_be_in_viewport()
                expect(chosen.get_by_role("button", name=name)).to_have_attribute("aria-current", "step")
            fresh.close()
            page.go_back()
            expect(tour.get_by_role("link", name=f"Open {name}")).to_be_visible()

        page.goto(base + "/?view=studio&cabinet=undead-overtime")
        retry = tour.get_by_role("button", name="Retry 3D room")
        retry.click()
        expect(page).to_have_url(base + "/?view=gallery&cabinet=undead-overtime")
        expect(retry).to_be_visible()
        expect(tour.get_by_role("link", name="Open Undead Overtime")).to_be_visible()
        expect(tour.get_by_role("button", name="Exit cabinet tour")).to_be_focused()
        expect(page.locator("#studio-renderer canvas")).to_have_count(0)

        # Reload a text Arcade link, then move between cabinets without
        # loading 3D or tabbing to the obscured Gallery behind the tour.
        page.goto(base + "/?view=gallery&cabinet=nipun-tarang")
        expect(tour).to_have_attribute("data-mode", "text")
        expect(page.locator(".portfolio-gallery")).to_have_attribute("inert", "")
        next_cabinet = tour.get_by_role("button", name="Next")
        next_cabinet.focus()
        page.keyboard.press("Enter")
        expect(tour.get_by_role("link", name="Open Undead Overtime")).to_be_visible()
        expect(page).to_have_url(base + "/?view=gallery&cabinet=undead-overtime")
        expect(page.locator("#studio-renderer canvas")).to_have_count(0)
        for _ in range(14):
            page.keyboard.press("Tab")
            assert not page.evaluate("()=>document.activeElement?.closest('.portfolio-gallery,.skip-link') !== null")
        tour.get_by_role("button", name="Exit cabinet tour").focus()
        page.keyboard.press("Escape")
        expect(tour).to_have_count(0)
        expect(page.locator("#view-mode-toggle-btn")).to_be_focused()
        assert page.locator(".portfolio-gallery").get_attribute("inert") is None

        media_responses.clear()
        page.goto(base + GAMES["Prop Hunt"], wait_until="load")
        # WebKit may announce deferred media as synthetic status-0 responses.
        # Assert actual transfers and player state, not those placeholders.
        assert not media_responses
        assert page.locator("video").evaluate_all(
            "(videos)=>videos.every(v=>v.preload==='none' && v.paused && v.currentTime===0)"
        )
        if with_media:
            page.locator(".shot-guide summary").click()
            for label, second in (("Jump to Textured swaps, 17 seconds", 17),
                                  ("Jump to Timeout reset notes, 24 seconds", 24)):
                page.get_by_role("link", name=label).focus()
                page.keyboard.press("Enter")
                page.wait_for_function(
                    "(s)=>{const v=document.querySelector('#trailer video');"
                    "return v && !v.paused && v.currentTime>s+.03 && v.currentTime<s+2}",
                    arg=second,
                )
            assert set(media_responses) == {GAMES["Prop Hunt"] + "prop-hunt-trailer.mp4"}
        page.close()

        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(base + "/?view=gallery#selected-work")
        gallery = page.locator(".portfolio-gallery")
        chosen = page.get_by_role("navigation", name="Game showcases").locator('a[href="/games/undead-overtime/"]')
        chosen.scroll_into_view_if_needed()
        chosen.focus()
        original_scroll = gallery.evaluate("node=>node.scrollTop")
        page.keyboard.press("Enter")
        expect(page.get_by_role("heading", name="Undead Overtime.", exact=True)).to_be_visible()
        page.go_back()
        expect(chosen).to_be_focused()
        assert abs(gallery.evaluate("node=>node.scrollTop") - original_scroll) <= 2
        page.close()

        plain = browser.new_page(viewport={"width": width, "height": height}, java_script_enabled=False)
        plain.goto(base + "/")
        plain.keyboard.press("Tab")
        expect(plain.get_by_role("link", name="Skip to main content")).to_be_focused()
        plain.keyboard.press("Enter")
        expect(plain.locator("#plain-profile")).to_be_focused()
        text_games = plain.get_by_role("region", name="Game showcases")
        assert [link.get_attribute("href") for link in text_games.get_by_role("link").all()] == list(GAMES.values())
        plain.goto(base + "/work/")
        expect(plain.get_by_role("navigation", name="Game showcases").get_by_role("link")).to_have_count(3)
        expect(plain.locator("article")).to_have_count(18)
        plain.close()
        print(f"{width}px: deep links, focus, all three cabinet routes and static fallback verified.", flush=True)

    for width, height, size in ((320, 568, "100%"), (320, 568, "200%"),
                                (390, 844, "100%"), (1366, 768, "100%")):
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(base + "/?view=gallery", wait_until="load")
        page.evaluate("(size)=>document.documentElement.style.fontSize=size", size)
        page.locator('#gallery-project-results a').last.focus()
        for _ in range(37):
            page.keyboard.press("Shift+Tab")
            page.evaluate("()=>new Promise(requestAnimationFrame)")
            obscured = page.evaluate("""()=>{
              const target=document.activeElement;
              if(!target?.closest('.portfolio-gallery') || target.classList.contains('portfolio-gallery')) return null;
              const r=target.getBoundingClientRect(), header=document.querySelector('header[role=banner]').getBoundingClientRect();
              return r.bottom>0 && r.bottom<=header.bottom && r.right>0 && r.left<innerWidth
                ? (target.textContent.trim() || target.getAttribute('aria-label') || target.tagName) : null;
            }""")
            assert obscured is None, (width, height, size, obscured)
        page.close()
    print("Reverse keyboard traversal keeps Gallery focus clear of the fixed header.", flush=True)

    for width, size in ((280, "100%"), (320, "200%")):
        page = browser.new_page(viewport={"width": width, "height": 568}, java_script_enabled=False)
        for path in ("/work/", *GAMES.values(), "/projects/physics-ragdoll/",
                     "/projects/ik-retargeting/", "/projects/prop-disguise/"):
            page.goto(base + path, wait_until="load")
            page.evaluate("(size)=>document.documentElement.style.setProperty('font-size',size,'important')", size)
            overflow = page.locator("html").evaluate("node=>node.scrollWidth")
            assert overflow <= width, (path, width, size, overflow)
        page.close()
        print(f"{width}px at {size} text: game showcases, representative technical cases and archive reflow.", flush=True)

    zoomed = browser.new_page(viewport={"width":320,"height":568})
    zoomed.goto(base + "/?view=gallery#selected-work", wait_until="load")
    featured = zoomed.get_by_role("navigation", name="Game showcases")
    expect(featured.get_by_role("link")).to_have_count(3)
    zoomed.evaluate("document.documentElement.style.setProperty('font-size','200%','important')")
    assert zoomed.locator(".portfolio-gallery").evaluate("n=>n.scrollWidth<=n.clientWidth")
    assert featured.get_by_role("link").evaluate_all(
        """links=>links.every(link=> {
            const area=link.getBoundingClientRect();
            return [...link.querySelectorAll('.gallery-featured-copy, .gallery-featured-copy p, .gallery-featured-copy strong')]
              .every(item=>item.getBoundingClientRect().right<=area.right+1 && item.scrollWidth<=item.clientWidth+1);
        })"""
    )
    zoomed.close()
    print("320px at 200% text: all three Gallery feature descriptions stay within their cards.", flush=True)


def validate_startup_recovery(base, browser):
    page = browser.new_page(viewport={"width": 320, "height": 568})
    page.route("**/assets/*.js", lambda request: request.abort())
    page.goto(base + "/?view=gallery", wait_until="domcontentloaded")
    expect(page.get_by_text("The interactive portfolio could not load.", exact=False)).to_be_visible()
    expect(page.get_by_role("progressbar", name="Loading portfolio")).to_have_count(0)
    archive = page.get_by_role("link", name="Project index", exact=True)
    expect(archive).to_be_in_viewport()
    archive.focus()
    page.keyboard.press("Enter")
    expect(page.get_by_role("navigation", name="Game showcases").get_by_role("link")).to_have_count(3)
    expect(page.locator("article")).to_have_count(18)
    page.close()
    print("Blocked JavaScript: an actionable fallback links to all projects at 320px.", flush=True)

    slow = browser.new_page(viewport={"width": 320, "height": 568})
    held = []
    slow.route("**/assets/Static2DView-*.js", lambda route: held.append(route))
    slow.goto(base + "/?view=gallery", wait_until="domcontentloaded")
    expect(slow.get_by_role("status").filter(has_text="Opening project gallery")).to_be_visible()
    direct = slow.get_by_role("link", name="Open the text portfolio", exact=True)
    expect(direct).to_be_in_viewport()
    expect(slow.get_by_role("link", name="Open Prop Hunt", exact=True)).to_have_attribute("href", GAMES["Prop Hunt"])
    assert held, "The Gallery module must still be held before using the native fallback."
    direct.focus()
    slow.keyboard.press("Enter")
    expect(slow).to_have_url(base + "/work/")
    expect(slow.locator("article")).to_have_count(18)
    slow.unroute_all(behavior="ignoreErrors")
    slow.close()
    switching = browser.new_page(viewport={"width": 320, "height": 568})
    loading = []
    switching.route("**/assets/Static2DView-*.js", lambda route: loading.append(route))
    switching.goto(base + "/?view=gallery", wait_until="domcontentloaded")
    game_link = switching.get_by_role("link", name="Open Prop Hunt", exact=True)
    game_link.focus()
    assert loading
    for request in loading:
        request.continue_()
    expect(switching.locator("#gallery-hero-game")).to_be_focused()
    switching.close()

    print("A slow Gallery module still offers the game and native project index.", flush=True)


def validate_gallery_player(base, browser):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    clip = "**/portfolio-media/project-clips/prop-disguise.mp4"
    fail_request = lambda route: route.abort()
    page.route(clip, fail_request)
    page.goto(base + "/?view=gallery", wait_until="load")
    watch = page.get_by_role("link", name="Watch disguise test")
    watch.focus()
    page.keyboard.press("Enter")
    demo = page.get_by_role("region", name="Prop Hunt disguise test")
    retry = demo.get_by_role("button", name="Try playing again", exact=False)
    expect(retry).to_be_focused()
    expect(demo.get_by_role("link", name="Open the MP4 directly")).to_be_visible()
    page.unroute(clip, fail_request)
    page.keyboard.press("Enter")
    video = demo.locator("video")
    page.wait_for_function(
        "()=>{const v=document.querySelector('#featured-demo video');"
        "return v && !v.paused && v.currentTime>.3}"
    )
    before = video.evaluate("v=>{v.pause();return v.currentTime}")
    watch.focus()
    page.keyboard.press("Enter")
    page.wait_for_function(
        "(before)=>{const v=document.querySelector('#featured-demo video');"
        "return v && !v.paused && v.currentTime>before+.05}",
        arg=before,
    )
    page.keyboard.press("Escape")
    expect(watch).to_be_focused()
    expect(demo).to_have_count(0)
    page.close()
    print("Gallery video: playback error, keyboard retry, resume and Close focus verified.", flush=True)


def validate_slow_panels(base, browser):
    # A late dynamic import must not reopen a panel that was cancelled.
    scenarios = (
        ("DirectNavigationMenu", "#direct-portfolio-btn", "Opening work index…", "direct-navigation-menu"),
        ("StudioPanel", 'button:has-text("About")', "Opening About…", "studio-panel-title"),
        ("ExhibitCard", '#gallery-project-results a[href="/projects/prop-disguise/"]', "Opening study…", "study-title"),
        ("TransformationBreakdownDrawer", "#inspect-transform-btn", "Opening architecture…", "transformation-breakdown-drawer"),
        ("StudioTour", ".gallery-footer button", "Opening cabinet tour…", "arcade-tour-heading"),
    )
    for chunk, selector, heading, mounted_id in scenarios:
        page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
        if chunk == "StudioTour":
            page.add_init_script('''const original = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
                  return kind.startsWith('webgl') ? null : original.call(this, kind, ...args);
                };''')
        delayed = []
        page.route(f"**/assets/{chunk}-*.js", lambda route: delayed.append(route))
        page.goto(base + "/?view=gallery#project-index")
        if chunk == "TransformationBreakdownDrawer":
            page.locator('#gallery-project-results a[href="/projects/prop-disguise/"]').click()
        origin = page.url
        trigger = page.locator(selector).first
        trigger.focus()
        page.keyboard.press("Enter")
        loading = page.get_by_role("dialog", name=heading, exact=True)
        cancel = loading.get_by_role("button", name="Cancel", exact=True)
        expect(cancel).to_be_focused()
        assert delayed, f"The {chunk} request should be held for this test."
        page.keyboard.press("Tab")
        expect(cancel).to_be_focused()
        page.keyboard.press("Escape")
        expect(loading).to_have_count(0)
        if chunk == "StudioTour":
            expect(page.locator("#view-mode-toggle-btn")).to_be_focused()
        else:
            expect(page).to_have_url(origin)
            expect(trigger).to_be_focused()
        with page.expect_response(lambda response: f"/assets/{chunk}-" in response.url):
            for route in delayed:
                route.continue_()
        expect(page.locator(f"#{mounted_id}")).to_have_count(0)
        page.close()
    print("Five held lazy panels cancel by keyboard, contain focus and stay closed when their code arrives.", flush=True)


def validate_all_case_media(base, browser):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.goto(base + "/work/", wait_until="domcontentloaded")
    links = page.locator('article a[href^="/projects/"]')
    paths = sorted(set(link.get_attribute("href") for link in links.all()))
    assert paths, "The text-only archive must link to the technical cases."
    count = 0
    for path in paths:
        page.goto(base + path, wait_until="domcontentloaded")
        for video in page.locator("main video").all():
            video.scroll_into_view_if_needed()
            assert video.evaluate("v=>v.paused && v.currentTime===0 && v.preload==='none'"), path
            dimensions = video.evaluate('''v=>new Promise((resolve,reject)=>{
              v.muted=true;
              const finish=(error)=>{
                clearTimeout(timer);
                v.removeEventListener('timeupdate',check);
                v.pause();
                if(error)reject(error);
                else resolve([v.videoWidth,v.videoHeight]);
              };
              const check=()=>{if(v.currentTime>=.08)finish();};
              const timer=setTimeout(()=>finish(new Error('Video did not start: '+v.currentSrc)),12000);
              v.addEventListener('timeupdate',check);
              v.play().then(check).catch(finish);
            })''')
            assert all(value > 0 for value in dimensions), (path, dimensions)
            count += 1
    page.close()
    print(f"Decoded {count} native case clips across {len(paths)} technical pages at 390px.", flush=True)


def validate_failure_paths(base, browser):
    for bundle, opener, title, action, href in (
        ("DirectNavigationMenu", "#direct-portfolio-btn", "work index", "Open the text portfolio", "/work/"),
        ("StudioPanel", 'button:has-text("About")', "About", "Open the text portfolio", "/work/"),
        ("ExhibitCard", '#gallery-project-results a[href="/projects/prop-disguise/"]', "study",
         "Open the static case", "/projects/prop-disguise/"),
        ("TransformationBreakdownDrawer", "#inspect-transform-btn", "architecture",
         "Read the evidence notes", "/projects/prop-disguise/#case-scope"),
    ):
        page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
        page.route(f"**/assets/{bundle}-*.js", lambda route: route.abort())
        page.goto(base + "/?view=gallery")
        if bundle == "TransformationBreakdownDrawer":
            page.locator('#gallery-project-results a[href="/projects/prop-disguise/"]').click()
        trigger = page.locator(opener).first
        trigger.click()
        failed = page.get_by_role("dialog", name="Couldn’t open " + title)
        close = failed.get_by_role("button", name="Close", exact=True)
        fallback = failed.get_by_role("link", name=action, exact=True)
        expect(close).to_be_focused()
        page.keyboard.press("Tab")
        expect(fallback).to_be_focused()
        page.keyboard.press("Tab")
        expect(close).to_be_focused()
        page.keyboard.press("Escape")
        expect(failed).to_have_count(0)
        expect(trigger).to_be_focused()
        page.keyboard.press("Enter")
        expect(fallback).to_have_attribute("href", href)
        fallback.click()
        expect(page).to_have_url(base + href)
        page.close()

    for path, media, chapter, start in (
        ("/games/prop-hunt/", "**/games/prop-hunt/prop-hunt-trailer.mp4", '[data-trailer-time="17"]', 17),
        ("/projects/physics-ragdoll/", "**/physics-ragdoll.mp4", None, 0),
    ):
        page = browser.new_page(viewport={"width": 320, "height": 568})
        page.goto(base + path)
        video = page.locator("main video").first
        assert video.evaluate("v=>v.paused && v.preload==='none'"), path
        def unavailable(route):
            route.fulfill(status=503, body="Deliberate transient failure in this test")
        page.route(media, unavailable)
        if chapter:
            link = page.locator(chapter)
            link.evaluate("node=>node.closest('details').open=true")
            link.focus()
            page.keyboard.press("Enter")
        else:
            video.scroll_into_view_if_needed()
            video.evaluate("v=>{v.muted=true;v.play().catch(()=>{})}")
        retry = page.get_by_role("button", name="Retry playback", exact=True)
        expect(retry).to_be_visible()
        page.unroute(media, unavailable)
        retry.focus()
        page.keyboard.press("Enter")
        expect(video).to_be_focused()
        expect(retry).to_have_count(0)
        page.wait_for_function("(s)=>{const v=document.querySelector('main video');"
                               "return !v.paused&&v.currentTime>s+.05&&v.currentTime<s+2}", arg=start)
        expect(page).to_have_url(base + path)
        page.close()
    print("Rejected panels preserve focus and static access; native clips recover from HTTP 503 without navigating away.", flush=True)



def validate_interactive_studies(base, browser):
    page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
    page.goto(base + "/?view=gallery&study=hunter-combat")
    study = page.get_by_role("region", name="Combat browser study")
    examples = study.get_by_role("group", name="Shot example")
    health = study.get_by_role("meter", name="Simulated target health")
    expect(health).to_have_attribute("value", "100")
    stage_one = study.get_by_role("button", name="Inspect stage 1: Input")
    stage_one.click()
    expect(stage_one).to_have_attribute("aria-current", "step")
    expect(study.get_by_role("button", name="Resume", exact=True)).to_have_count(0)
    for example, value in (("Miss", "100"), ("Hit", "60"), ("Health zero", "0")):
        examples.get_by_role("button", name=example, exact=True).click()
        study.get_by_role("button", name="Show simulated result", exact=True).click()
        expect(health).to_have_attribute("value", value)
    assert study.evaluate("el=>el.scrollWidth<=el.clientWidth+1"), "Study controls must fit a narrow viewport."
    page.close()

    page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
    page.goto(base + "/?view=gallery&study=prop-disguise")
    study = page.get_by_role("region", name="Transformation browser study")
    choices = study.get_by_role("group", name="Choose a disguise")
    choices.get_by_role("button", name="Crate").click()
    expect(study.get_by_role("status")).to_contain_text("Crate selected")
    study.get_by_role("button", name="Reset disguise").click()
    expect(study.get_by_role("status")).to_contain_text("Pawn ready")
    page.close()

    page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
    page.route("**/assets/InteractiveStudy-*.js", lambda route: route.abort())
    page.goto(base + "/?view=gallery&study=hunter-combat")
    case = page.get_by_role("dialog")
    expect(case.get_by_role("heading", name="Prop Hunt: Hunter Firing Effect", exact=True)).to_be_visible()
    expect(case.get_by_text("This browser simulation couldn’t open.", exact=False)).to_be_visible()
    expect(case.locator("video")).to_have_count(1)
    case.get_by_role("button", name="Close interactive study").click()
    expect(case.get_by_role("button", name="Try the interactive study")).to_be_focused()
    page.close()
    print("Both optional studies remain usable in reduced motion; a rejected study does not remove its case or recording.", flush=True)


def validate_sticky_keyboard_focus(base, browser):
    cases = (
        ('button:has-text("Services")', '.studio-panel', '.studio-panel-header',
         'link', 'Browse technical art studies'),
        ('#gallery-project-results a[href="/projects/prop-disguise/"]', '[role=dialog] > div',
         '[role=dialog] > div > div:first-child', 'button', 'Open architecture diagrams & evidence'),
    )
    for opener, scroller, header, role, label in cases:
        page = browser.new_page(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
        page.goto(base + "/?view=gallery")
        page.locator(opener).first.click()
        target = page.get_by_role("dialog").get_by_role(role, name=label)
        target.evaluate("""(node,{scroller,header})=>{
          const root=document.querySelector(scroller), bar=document.querySelector(header);
          const controls=[...root.querySelectorAll('button:not([disabled]),a[href],summary,input,select')]
            .filter(el=>el.getClientRects().length);
          const next=controls[controls.indexOf(node)+1];
          next.focus();
          root.scrollTop += node.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom + 3;
        }""", {"scroller":scroller,"header":header})
        page.keyboard.press("Shift+Tab")
        expect(target).to_be_focused()
        page.wait_for_function("""({label,header})=>{
          const target=document.activeElement, bar=document.querySelector(header);
          return target?.textContent.includes(label) && target.getBoundingClientRect().bottom > bar.getBoundingClientRect().bottom;
        }""",arg={"label":label,"header":header})
        page.close()
    print("Keyboard focus stays visible below the sticky Services and case-study headers.", flush=True)


def validate_rendered_arcade(base, browser):
    # An opt-in route check: unlike the fallback suite, require a live canvas.
    for width, height in ((390, 844), (1366, 850)):
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
        # Hold quality constant for a software-GPU smoke test, not a benchmark.
        page.add_init_script("""localStorage.setItem('ashish-studio-preferences',
                              JSON.stringify({quality:'low',motionPaused:false}));""")
        page.set_default_timeout(45000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "/?view=studio", wait_until="load")
        renderer = page.get_by_role("region", name="Interactive 3D arcade")
        canvas = page.locator("#studio-renderer canvas")
        expect(renderer).to_be_visible()
        expect(canvas).to_be_visible()
        assert canvas.evaluate(
            "c=>{const gl=c.getContext('webgl2');return !!gl && !gl.isContextLost()"
            " && gl.drawingBufferWidth>0 && gl.drawingBufferHeight>0;}"
        )
        overview = page.get_by_role("navigation", name="Arcade cabinet projects")
        assert [link.get_attribute("href") for link in overview.get_by_role("link").all()] == list(GAMES.values())
        tour = page.get_by_role("region", name="Cabinet tour")
        if width >= 850:
            # Click the scene hotspots, not the separate 2D overview links.
            for name, path in GAMES.items():
                hotspot = page.get_by_role("button", name=f"Inspect {name} cabinet")
                hotspot.click(timeout=20000)
                expect(tour.get_by_role("link", name=f"Open {name}")).to_have_attribute("href", path)
                tour.get_by_role("button", name="Exit cabinet tour").click()
                expect(hotspot).to_be_visible()
        page.get_by_role("button", name="Start cabinet tour").click()
        for name, path in GAMES.items():
            tour.get_by_role("button", name=name).click()
            open_game = tour.get_by_role("link", name=f"Open {name}")
            expect(open_game).to_have_attribute("href", path)
            open_game.click()
            expect(page.get_by_role("heading", name=name + ".", exact=True)).to_be_visible()
            page.go_back()
            expect(open_game).to_be_visible()
            expect(canvas).to_be_visible()
            expect(tour.get_by_text("The 3D room isn’t available", exact=False)).to_have_count(0)
        tour.get_by_role("button", name="Exit cabinet tour").click()
        expect(renderer).to_be_visible()
        page.get_by_role("button", name="Start cabinet tour").click()
        tour.get_by_role("button", name="NIPUN Tarang").click()
        chosen = tour.get_by_role("link", name="Open NIPUN Tarang")
        expect(chosen).to_have_attribute("href", GAMES["NIPUN Tarang"])
        canvas.evaluate('''c=>{
          const extension=c.getContext('webgl2')?.getExtension('WEBGL_lose_context');
          if(!extension)throw new Error('WebGL software test lacks the context loss extension');
          extension.loseContext();
        }''')
        expect(tour.get_by_text("The 3D room isn’t available", exact=False)).to_be_visible()
        expect(canvas).to_have_count(0)
        expect(chosen).to_be_visible()
        tour.get_by_role("button", name="Retry 3D room").click()
        expect(canvas).to_be_visible()
        expect(tour).to_have_attribute("data-mode", "room")
        expect(chosen).to_have_attribute("href", GAMES["NIPUN Tarang"])
        expect(tour.get_by_role("button", name="Exit cabinet tour")).to_be_focused()
        assert canvas.evaluate("c=>{const gl=c.getContext('webgl2');return !!gl&&!gl.isContextLost()}")
        chosen.click()
        expect(page.get_by_role("heading", name="NIPUN Tarang.", exact=True)).to_be_visible()
        page.go_back()
        expect(chosen).to_be_visible()
        assert not errors, errors
        page.close()
        print(f"{width}px: all three rendered cabinets, WebGL loss fallback and Browser Back verified.", flush=True)


def validate_rendered_study_recovery(base, browser):
    for failure in ("module", "context"):
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        if failure == "module":
            page.route("**/assets/StudyCanvas-*.js", lambda route: route.abort())
        page.goto(base + "/?view=gallery&study=prop-disguise")
        study = page.get_by_role("region", name="Transformation browser study")
        toggle = study.get_by_role("button", name="View in 3D")
        toggle.focus()
        page.keyboard.press("Enter")
        if failure == "context":
            canvas = study.locator("canvas")
            expect(canvas).to_be_visible()
            canvas.evaluate("""node=>{
                const extension=node.getContext('webgl2')?.getExtension('WEBGL_lose_context');
                if(!extension)throw Error('WebGL software test does not support context-loss simulation');
                extension.loseContext();
            }""")
        unavailable = study.get_by_role("button", name="3D preview unavailable")
        expect(unavailable).to_have_attribute("aria-disabled", "true")
        expect(unavailable).to_be_focused()
        expect(study.get_by_role("status").filter(has_text="All controls still work")).to_be_visible()
        page.keyboard.press("Tab")
        expect(study.get_by_role("button", name="Crate")).to_be_focused()
        page.keyboard.press("Enter")
        expect(study.get_by_role("status").filter(has_text="Crate selected")).to_be_visible()
        page.close()
    print("Failed optional 3D loading and context loss keep keyboard focus and the working still study.", flush=True)


if __name__ == "__main__":
    arguments = argparse.ArgumentParser()
    arguments.add_argument("base", nargs="?", default="http://127.0.0.1:4173")
    arguments.add_argument("--browser", choices=("chromium", "firefox", "webkit"), default="chromium")
    arguments.add_argument("--executable", help="Optional locally installed browser executable.")
    arguments.add_argument("--media", action="store_true", help="Also test playback on a browser with H.264 support.")
    arguments.add_argument("--slow-panels", action="store_true",
                           help="Check cancellation while the portfolio's lazy panel bundles are held.")
    arguments.add_argument("--all-case-media", action="store_true",
                           help="Decode every clip linked from the technical cases in a single browser.")
    arguments.add_argument("--failure-paths", action="store_true",
                           help="Check rejected panel bundles and retrying interrupted native videos.")
    arguments.add_argument("--rendered-arcade", action="store_true",
                           help="Check the actual WebGL Arcade with Chromium software rendering.")
    opts = arguments.parse_args()
    if opts.rendered_arcade and opts.browser != "chromium":
        arguments.error("--rendered-arcade requires Chromium")
    if sum((opts.rendered_arcade, opts.media, opts.all_case_media, opts.slow_panels, opts.failure_paths)) > 1:
        arguments.error("Choose one specialized browser check per run.")
    expect.set_options(timeout=18000)
    with sync_playwright() as playwright:
        if opts.browser == "chromium":
            args = ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"]
            args += (["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
                     if opts.rendered_arcade else ["--disable-webgl"])
            options = {"args": args}
        elif opts.browser == "firefox":
            options = {"firefox_user_prefs": {"webgl.disabled": True, "media.autoplay.default": 0}}
        else:
            options = {}
        if opts.executable:
            options["executable_path"] = opts.executable
        browser = getattr(playwright, opts.browser).launch(**options)
        if opts.rendered_arcade:
            validate_rendered_arcade(opts.base.rstrip("/"), browser)
            validate_rendered_study_recovery(opts.base.rstrip("/"), browser)
        elif opts.all_case_media:
            validate_all_case_media(opts.base.rstrip("/"), browser)
        elif opts.failure_paths:
            validate_failure_paths(opts.base.rstrip("/"), browser)
            validate_sticky_keyboard_focus(opts.base.rstrip("/"), browser)
            validate_interactive_studies(opts.base.rstrip("/"), browser)
        elif opts.slow_panels:
            validate_slow_panels(opts.base.rstrip("/"), browser)
        else:
            validate(opts.base.rstrip("/"), browser, opts.media, simulate_no_webgl=opts.browser == "webkit")
            validate_startup_recovery(opts.base.rstrip("/"), browser)
            if opts.media:
                validate_gallery_player(opts.base.rstrip("/"), browser)
        browser.close()
