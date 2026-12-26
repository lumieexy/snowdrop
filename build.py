"""Wire tool and content files into the pages, then stage the two sites for publishing.

  python build.py            update script tags and content-index.js in place (for the dev server)
  python build.py OUTDIR     also copy the public site to OUTDIR/public and the tutor's room to OUTDIR/tutor

The public site never gets lesson content, lessons.js or paper.js: the lessons stay private to the tutor.
"""
import hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)
SITE = 'https://snowdrop-learning.netlify.app'

def seo_pages(pub):
    """A real page per tool (t/<id>/index.html) so Google can find each one, plus sitemap.xml and robots.txt."""
    from html import escape
    tools = json.loads(subprocess.run(['node', P('tools-seo', 'list.js'), pub], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
    home_path = os.path.join(pub, 'index.html')
    home = open(home_path, encoding='utf-8').read()
    assert home.count('<head>') == 1 and home.count('<title>') == 1, 'index.html head changed: update seo_pages'
    for t in tools:
        i, url = t['id'], f"{SITE}/t/{t['id']}/"
        assert re.fullmatch(r'[\w-]+', i), f'odd tool id {i!r}'
        title = f"{t['name']} – free {t['subject']} tool for {t['level']} | Snowdrop Learning"
        desc = t['blurb'] + (' Free, no sign-in, with easy, medium and hard practice questions.' if t['levels'] else '')
        a = escape(title), escape(desc)
        s = home.replace('<head>', f"<head>\n<base href=\"/\">\n<script>if (!location.hash) history.replaceState(null, '', '/t/{i}/#t/{i}');</script>", 1)
        s = re.sub(r'<title>.*?</title>', lambda _: f'<title>{a[0]}</title>', s, count=1, flags=re.S)
        s = re.sub(r'<meta name="description" content="[^"]*">', '', s, count=1)
        s = s.replace('</title>', f'</title>\n<meta name="description" content="{a[1]}">\n<link rel="canonical" href="{url}">\n'
                      f'<meta property="og:title" content="{a[0]}">\n<meta property="og:description" content="{a[1]}">\n<meta property="og:url" content="{url}">', 1)
        os.makedirs(os.path.join(pub, 't', i))
        open(os.path.join(pub, 't', i, 'index.html'), 'w', encoding='utf-8').write(s)
    open(home_path, 'w', encoding='utf-8').write(home.replace('</title>', f'</title>\n<link rel="canonical" href="{SITE}/">', 1))
    urls = [SITE + '/', SITE + '/games/'] + [f"{SITE}/t/{t['id']}/" for t in tools]
    open(os.path.join(pub, 'sitemap.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'<url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    open(os.path.join(pub, 'robots.txt'), 'w', encoding='utf-8').write(f'User-agent: *\nAllow: /\nDisallow: /tutor/\n\nSitemap: {SITE}/sitemap.xml\n')
    print(f'{len(tools)} tool pages, sitemap with {len(urls)} links')

# Hanzi Writer (MIT) and its stroke data (Arphic PL), copied byte-for-byte. Only characters the tools or lessons use.
HAN = re.compile(r'[\u3400-\u9fff]')
def hanzi_chars():
    s = set()
    for d in ('tools', 'content'):
        for f in os.listdir(P(d)):
            if f.endswith('.js'): s |= set(HAN.findall(open(P(d, f), encoding='utf-8').read()))
    return sorted(s)

def stage_hanzi(site):
    v = os.path.join(site, 'vendor', 'hanzi-writer'); data = os.path.join(v, 'data'); nm = P('node_modules')
    os.makedirs(data)
    shutil.copy(os.path.join(nm, 'hanzi-writer', 'dist', 'hanzi-writer.min.js'), v)
    shutil.copy(os.path.join(nm, 'hanzi-writer', 'LICENSE'), v)
    shutil.copy(os.path.join(nm, 'hanzi-writer-data', 'ARPHICPL.TXT'), data)
    missing = []
    for ch in hanzi_chars():
        src = os.path.join(nm, 'hanzi-writer-data', ch + '.json')
        if os.path.exists(src): shutil.copy(src, data)
        else: missing.append(ch)
    for f in (os.path.join(v, 'hanzi-writer.min.js'), os.path.join(v, 'LICENSE'), os.path.join(data, 'ARPHICPL.TXT')):
        assert os.path.isfile(f), f'missing script or licence: {f}'
    return missing

def join_scripts(pub):
    """One file instead of 217: a class on one school connection could reach the host's request limit."""
    run = re.compile(r'(?:<!--/?tools-->\s*|<script src="(?!https?:|/)[^"]+"></script>\s*){2,}')
    idx = open(os.path.join(pub, 'index.html'), encoding='utf-8').read()
    tags = run.findall(idx)
    assert len(tags) == 1, 'the local scripts must be one block in index.html'
    parts = []
    for f in re.findall(r'src="([^"]+)"', tags[0]): parts.append(open(os.path.join(pub, f), encoding='utf-8').read())
    code = '\n;\n'.join(parts).encode('utf-8')
    name = 'joined/' + hashlib.sha256(code).hexdigest()[:16] + '.js'
    os.makedirs(os.path.join(pub, 'joined'))
    open(os.path.join(pub, name), 'wb').write(code)
    subprocess.run(['node', '--check', os.path.join(pub, name)], check=True)
    pages = [os.path.join(dp, f) for dp, _, fs in os.walk(pub) for f in fs if f == 'index.html']
    for page in pages:
        html = open(page, encoding='utf-8').read()
        assert html.count(tags[0]) == 1, page
        open(page, 'w', encoding='utf-8').write(html.replace(tags[0], f'<script src="{name}"></script>\n'))
    print(f'joined {len(parts)} scripts into {name} for {len(pages)} pages')


def games_page(pub):
    """games/index.html with its own style sheet and one script. It does not load the tools."""
    d = os.path.join(pub, 'games')
    os.makedirs(d)
    icons = open(P('icons.js'), encoding='utf-8').read()
    top, cut, _ = icons.partition('  // ---------- existing tools ----------')
    assert cut
    icons = top + open(P('games', 'icons.js'), encoding='utf-8').read() + '})(globalThis.TT = globalThis.TT || {});'
    parts = ['snowy.js', 'app.js'] + ['games/' + f for f in ('kit.js', 'any.js', 'maths.js', 'science.js', 'language.js', 'world.js')]
    code = '\n;\n'.join([icons] + [open(P(*f.split('/')), encoding='utf-8').read() for f in parts]) + '\nG.boot();\n'
    name = 'games-' + hashlib.sha256(code.encode('utf-8')).hexdigest()[:12] + '.js'
    open(os.path.join(d, name), 'w', encoding='utf-8', newline='\n').write(code)
    css = open(P('games', 'games.css'), 'rb').read()
    style = 'games-' + hashlib.sha256(css).hexdigest()[:12] + '.css'
    open(os.path.join(d, style), 'wb').write(css)
    html = open(P('games', 'index.html'), encoding='utf-8').read()
    assert html.count('games.css') == 1 and html.count('games.js') == 1
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html.replace('games.css', style).replace('games.js', name))
    subprocess.run(['node', '--check', os.path.join(d, name)], check=True)


tools = sorted(f for f in os.listdir(P('tools')) if f.endswith('.js'))
tags = ''.join(f'<script src="tools/{f}"></script>' for f in tools)
for page in ('index.html', 'tutor.html'):
    s = open(P(page), encoding='utf-8').read()
    s = re.sub(r'<!--tools-->.*?<!--/tools-->', f'<!--tools-->{tags}<!--/tools-->', s, flags=re.S)
    open(P(page), 'w', encoding='utf-8').write(s)

keys = sorted(f[:-3] for f in os.listdir(P('content')) if f.endswith('.js'))
open(P('content-index.js'), 'w', encoding='utf-8').write('// Generated by build.py: lesson courses that exist.\nTT.contentKeys = ' + json.dumps(keys) + ';\n')
print(f'{len(tools)} tools, {len(keys)} courses')

if len(sys.argv) > 1:
    out = os.path.abspath(sys.argv[1])
    shared = ['site.css', 'site.js', 'snowy.js', 'app.js', 'langkit.js', 'clock.js', 'equation.js', 'graph.js', 'circuit.js', 'atom.js', 'balance.js', 'board.js', 'quiz.js', 'worksheet.js', 'myset.js', 'visits.js', 'motion.js', 'expert-questions.json', 'expert-missions.json', 'ink.js', 'numbers.js', 'icons.js', 'icons.css', 'favicon.svg']
    for site in ('public', 'tutor'):
        d = os.path.join(out, site)
        if os.path.isdir(d): shutil.rmtree(d)
        os.makedirs(os.path.join(d, 'tools'))
        for f in shared: shutil.copy(P(f), d)
        for f in tools: shutil.copy(P('tools', f), os.path.join(d, 'tools'))
    for site in ('public', 'tutor'): missing = stage_hanzi(os.path.join(out, site))
    print(f'hanzi data: {len(hanzi_chars()) - len(missing)} characters, {len(missing)} without data: {"".join(missing)}')
    shutil.copy(P('index.html'), os.path.join(out, 'public', 'index.html'))
    t = os.path.join(out, 'tutor')
    shutil.copy(P('tutor.html'), os.path.join(t, 'index.html'))
    for f in ('lessons.js', 'paper.js', 'content-index.js'): shutil.copy(P(f), t)
    os.makedirs(os.path.join(t, 'content'))
    for k in keys: shutil.copy(P('content', k + '.js'), os.path.join(t, 'content'))
    pub = os.path.join(out, 'public')
    for f in ('privacy.html', 'terms.html'):
        shutil.copy(P(f), pub)
    # Netlify reads _headers: no embedding in other sites, no guessing file types.
    open(os.path.join(pub, '_headers'), 'w', encoding='utf-8').write('/*\n'
                 '  X-Content-Type-Options: nosniff\n'
                 '  X-Frame-Options: SAMEORIGIN\n'
                 '  Referrer-Policy: strict-origin-when-cross-origin\n'
                 '  Content-Security-Policy: frame-ancestors \'self\'; object-src \'none\'; base-uri \'self\'\n'
                 # Named after its contents, so a browser may keep it for good.
                 '/joined/*\n  Cache-Control: public, max-age=31536000, immutable\n')
    seo_pages(pub)
    join_scripts(pub)
    games_page(pub)
    # Guard: nothing private in the public folder.
    for dp, _, fs in os.walk(pub):
        for f in fs:
            assert f not in ('lessons.js', 'paper.js', 'content-index.js') and not f.startswith('lessons-'), f'private file in public: {f}'
    assert not os.path.isdir(os.path.join(pub, 'content')), 'content/ folder in public'
    idx = open(os.path.join(pub, 'index.html'), encoding='utf-8').read()
    assert 'lessons.js' not in idx and 'paper.js' not in idx and 'href="#t/lessons' not in idx, 'lesson links in public index.html'
    print('staged', out)
