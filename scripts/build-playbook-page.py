"""Build public/playbook/index.html.

Inputs (all in this repo, so CI can run it without access to the private kit):
  playbook-src/index.src.html  hand-made demos and layout (the template)
  playbook-src/shared/         the playbook and CSS, copied from add-pwa-kit by its scripts/sync.mjs (PLAYBOOK 7.10).
                               Never edit these here: change the kit, then sync.
In the template, {{kofi: Tip box heading}} is replaced by that row of the Ko-fi wording table in PLAYBOOK 5.10.
Usage: python3 scripts/build-playbook-page.py [OUT]   (default public/playbook/index.html)
"""
import sys, os, re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / 'playbook-src'
SHARED = SRC_DIR / 'shared'
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/playbook/index.html'

md = (SHARED / 'PLAYBOOK.md').read_text(encoding='utf-8').split('\n')
css = '\n'.join((SHARED / 'components' / f).read_text(encoding='utf-8') for f in ('kit.css', 'kofi.css'))
src = (SRC_DIR / 'index.src.html').read_text(encoding='utf-8')
src = src.replace('/*KITCSS*/', css)

# --- live Ko-fi wording, from the table the kit makes out of lib/kofi.ts ---
a, b = md.index('<!-- kofi-wording:start -->'), md.index('<!-- kofi-wording:end -->')
wording = dict([c.strip() for c in l.strip('|').split('|')] for l in md[a + 3:b])
src = re.sub(r'\{\{kofi: ([^}]+)\}\}', lambda m: html.escape(wording[m.group(1)], quote=False), src)

# --- pager and icon step (from the original build) ---
P={'add':'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z','send':'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z','login':'M11 7L9.6 8.4l2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5zm9 12h-8v2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-8v2h8v14z',
'refresh':'M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
'delete':'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
'bar':'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
'loop':'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
'back':'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
'next':'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
'chevl':'M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z',
'chevr':'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z'}
EXT='<svg class="kit-ext-icon" aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h5v5M14 2L7.5 8.5M12 9.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3.5"/></svg>'
def ico(n): return EXT if n=='ext' else '<svg class="kit-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="%s"/></svg>'%P[n]
# pagers
blocks=re.findall(r'<section class="block" id="([a-z0-9]+)" aria-labelledby="[^"]+">\n  <h2 id="[^"]+">([^<]+)</h2>',src)
ids=[b[0] for b in blocks]; T=dict(blocks)
for i,bid in enumerate(ids):
    m=re.search(r'<section class="block" id="%s".*?\n</section>\n'%bid,src,re.S)
    out='  <nav class="pager" aria-label="Move from %s to another section">\n'%T[bid]
    out+=('    <a class="kit-btn pager-back" href="#%s" rel="prev"><i data-ico="back"></i>Back: %s</a>\n'%(ids[i-1],T[ids[i-1]])) if i>0 else '    <span></span>\n'
    if i<len(ids)-1: out+='    <a class="kit-btn kit-primary pager-next" href="#%s" rel="next">Next: %s<i data-ico="next"></i></a>\n'%(ids[i+1],T[ids[i+1]])
    out+='  </nav>\n'
    src=src[:m.end()-len('</section>\n')]+out+'</section>\n'+src[m.end():]
src=re.sub(r'<i data-ico="([a-z]+)"></i>',lambda m:ico(m.group(1)),src)
assert 'data-ico' not in src

# --- rules step ---
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return t

def ident(title):
    s = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
    return 'r-' + s[:60]

def render(lines):
    out, i, para, ul, ol = [], 0, [], False, False
    def flush_para():
        nonlocal para
        if para:
            out.append('<p>%s</p>' % inline(' '.join(para))); para = []
    def close_ul():
        nonlocal ul, ol
        if ul: out.append('</ul>'); ul = False
        if ol: out.append('</ol>'); ol = False
    while i < len(lines):
        l = lines[i]
        if l.startswith('<!--'):  # markers for scripts, not for readers
            i += 1; continue
        if re.match(r'^\d+\. ', l):  # numbered item (kit PLAYBOOK lists)
            flush_para()
            if not ol: close_ul(); out.append('<ol>'); ol = True
            out.append('<li>%s</li>' % inline(re.sub(r'^\d+\. ', '', l)))
        elif l.startswith('- '):
            flush_para()
            if ol: out.append('</ol>'); ol = False
            if not ul: out.append('<ul>'); ul = True
            imgs = re.findall(r'assets/examples/([\w.-]+\.png)', l)
            pics = ''.join('<img src="/playbook/examples/%s" alt="Example screenshot: %s" style="max-width:100%%;height:auto;border:1px solid var(--kit-line);margin:8px 0">' % (f, f.replace('-', ' ').replace('.png', '')) for f in imgs)
            out.append('<li>%s%s</li>' % (inline(l[2:]), pics))
        elif l.startswith('|') and i + 1 < len(lines) and re.match(r'^\|[\s\-:|]+\|$', lines[i+1]):
            flush_para(); close_ul()
            head = [c.strip() for c in l.strip('|').split('|')]
            rows = []
            i += 2
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip('|').split('|')]); i += 1
            t = '<table><thead><tr>' + ''.join('<th scope="col">%s</th>' % inline(h) for h in head) + '</tr></thead><tbody>'
            for r in rows:
                t += '<tr>' + ''.join('<td>%s</td>' % inline(c) for c in r) + '</tr>'
            out.append('<div class="tablewrap" role="region" tabindex="0" aria-label="Table: %s, scrolls sideways">' % html.escape(', '.join(head)) + t + '</tbody></table></div>')
            continue
        elif l.strip() == '':
            flush_para(); close_ul()
        else:
            close_ul(); para.append(l.strip())
        i += 1
    flush_para(); close_ul()
    return '\n'.join(out)

# split into chapters: "## " headings start a chapter; "### " start subsections
chapters, cur, buf = [], None, []
body_start = next(i for i, l in enumerate(md) if l.startswith('# PWA Playbook')) + 1
for l in md[body_start:]:
    if l.startswith('## '):
        if cur: chapters.append((cur, buf))
        cur, buf = l[3:].strip(), []
    else:
        buf.append(l)
if cur: chapters.append((cur, buf))

parts = []
toc = []
names = [(ident(t), t) for t, _ in chapters]
for ci, (title, lines) in enumerate(chapters):
    cid = ident(title)
    toc.append('<li><a href="#%s">%s</a></li>' % (cid, inline(title)))
    sec = ['<section class="block rules" id="%s" aria-labelledby="%s-h">' % (cid, cid), '  <h2 id="%s-h">%s</h2>' % (cid, inline(title))]
    # sub-headings
    chunk = []
    def emit(chunk):
        if chunk: sec.append(render(chunk))
    for l in lines:
        if l.startswith('### '):
            emit(chunk); chunk = []
            sec.append('  <h3 id="%s">%s</h3>' % (ident(l[4:]), inline(l[4:].strip())))
        else:
            chunk.append(l)
    emit(chunk)
    # section navigation: previous, next and back to contents, at the end of every section
    nav = ['  <nav class="rules-nav" aria-label="Move from %s to another section">' % html.escape(title)]
    if ci > 0:
        nav.append('    <a href="#%s" rel="prev">Previous: %s</a>' % (names[ci-1][0], inline(names[ci-1][1])))
    nav.append('    <a href="#contents">Back to contents</a>')
    if ci < len(chapters) - 1:
        nav.append('    <a href="#%s" rel="next">Next: %s</a>' % (names[ci+1][0], inline(names[ci+1][1])))
    nav.append('  </nav>')
    sec.append('\n'.join(nav))
    sec.append('</section>')
    parts.append('\n'.join(sec))

rules = ('<nav class="block toc" id="contents" aria-labelledby="contents-h"><details><summary id="contents-h">Contents (all rules)</summary>'
         '<p>Generated from PLAYBOOK.md in add-pwa-kit. Edit the playbook, then rebuild; do not edit this page by hand.</p>'
         '<ol>' + ''.join(toc) + '</ol></details></nav>\n' + '\n'.join(parts))

# hand-made demos stay in the template; the generated rules go before the footer
marker = '</main>'
assert src.count(marker) == 1, 'footer marker missing'
extra = '<style>.toc{margin:16px 0}.toc summary{display:flex;align-items:center;min-height:44px;font-weight:600;cursor:pointer;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.3em}.toc li{margin:0}.toc a{display:inline-flex;align-items:center;min-height:44px}.rules-nav{display:flex;flex-wrap:wrap;gap:8px 24px;margin:24px 0 8px;border-top:1px solid #b9c7e0;padding-top:12px}.rules-nav a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.3em}focus-visible{outline:3px solid #ffdd00;box-shadow:0 0 0 6px #0a1f44}.rules{padding:0 var(--kit-gutter,16px);margin:0 auto;max-width:var(--kit-page-max,1100px)} .rules li,.rules p,.rules td{overflow-wrap:anywhere} .demo,.tour,.tour-stage{max-width:100%;box-sizing:border-box} .demo img,.tour img{max-width:100%;height:auto} .rules .tablewrap{overflow-x:auto;display:block}</style>'
page = src.replace('/*KITCSS*/', css).replace(marker, '<div class="wrap">\n' + rules + '\n</div>\n' + marker, 1).replace('</head>', extra + '</head>', 1)
# tidy: the old hand-typed "Generated from PLAYBOOK.md" note is replaced by the generated list
page = page.replace('src="img/', 'src="/playbook/img/').replace("'img/", "'/playbook/img/").replace('url(fonts/', 'url(/playbook/fonts/')
# speed: images below the fold load only when near the screen, and each one reserves its space (no layout shift)
import struct
def _png_size(path):
    # width and height from the PNG header (IHDR), so no image library is needed
    with open(path, 'rb') as f:
        head = f.read(24)
    return struct.unpack('>II', head[16:24])
def _img(m):
    tag = m.group(0)
    src = re.search(r'src="(/[^"]+)"', tag)
    if 'loading=' not in tag:
        tag = tag.replace('<img ', '<img loading="lazy" decoding="async" ', 1)
    if src and 'width=' not in tag and src.group(1).lower().endswith('.png'):
        path = ROOT / 'public' / src.group(1).lstrip('/')
        if path.exists():
            w, h = _png_size(path)
            tag = tag.replace('<img ', '<img width="%d" height="%d" ' % (w, h), 1)
    return tag
page = re.sub(r'<img\b[^>]*>', _img, page)
pathlib.Path(OUT).write_text(page, encoding='utf-8')
print('chapters', len(chapters), 'bytes', len(page))
