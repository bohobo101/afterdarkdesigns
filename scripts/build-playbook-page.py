"""Build public/playbook/index.html from playbook-src/index.src.html (hand-made demos) and PLAYBOOK.md (all rules).
Usage: python3 build.py PLAYBOOK.md KIT_CSS OUT_HTML SRC_HTML"""
import re, sys, html, pathlib

playbook, kit_css, out, src_path = sys.argv[1:5]
md = pathlib.Path(playbook).read_text(encoding='utf-8').split('\n')
css = pathlib.Path(kit_css).read_text(encoding='utf-8')
src = pathlib.Path(src_path).read_text(encoding='utf-8')

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return t

def ident(title):
    s = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
    return 'r-' + s[:60]

def render(lines):
    out, i, para, ul = [], 0, [], False
    def flush_para():
        nonlocal para
        if para:
            out.append('<p>%s</p>' % inline(' '.join(para))); para = []
    def close_ul():
        nonlocal ul
        if ul: out.append('</ul>'); ul = False
    while i < len(lines):
        l = lines[i]
        if l.startswith('- '):
            flush_para()
            if not ul: out.append('<ul>'); ul = True
            out.append('<li>%s</li>' % inline(l[2:]))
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
            out.append('<div class="tablewrap">' + t + '</tbody></table></div>')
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
for title, lines in chapters:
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
    sec.append('</section>')
    parts.append('\n'.join(sec))

rules = ('<nav class="block" aria-label="Rules chapters"><h2 id="rules-h">Full rules</h2>'
         '<p>Generated from PLAYBOOK.md in add-pwa-kit. Edit the playbook, then rebuild; do not edit this page by hand.</p>'
         '<ol>' + ''.join(toc) + '</ol></nav>\n' + '\n'.join(parts))

# hand-made demos stay in the template; the generated rules go before the footer
marker = '<footer class="page">'
assert src.count(marker) == 1, 'footer marker missing'
extra = '<style>.rules{padding:0 var(--kit-gutter,16px);margin:0 auto;max-width:var(--kit-page-max,1100px)} .rules li,.rules p,.rules td{overflow-wrap:anywhere} .rules .tablewrap{overflow-x:auto;display:block}</style>'
page = src.replace('/*KITCSS*/', css).replace(marker, rules + '\n' + marker, 1).replace('</head>', extra + '</head>', 1)
# tidy: the old hand-typed "Generated from PLAYBOOK.md" note is replaced by the generated list
pathlib.Path(out).write_text(page, encoding='utf-8')
print('chapters', len(chapters), 'bytes', len(page))
