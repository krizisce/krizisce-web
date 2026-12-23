"""Static V2 components. All destination data is resolved at build time."""
from html import escape as esc
import json
import re
from urllib.parse import urlencode

import build_tool as base
from resource_cards import TOOLS_BY_SLUG as tools, PRACTICES, START, guide_link
from kz_icons import inline_icon as icon

DBS = 'odkrivanje-svetega-pisma'
SETS = 'svetopisemski-sklopi'
LANGS = ('en', 'sl')
ROOT = base.ROOT


def read(key):
    return json.loads((ROOT / 'content' / (key + '.json')).read_text(encoding='utf8'))


def source(slug, lang):
    return read('tools/' + slug)[lang]['blocks'][0]


LABELS = read('resource-labels')
for key, translations in LABELS.items():
    if set(translations) != set(LANGS) or not all(translations.values()):
        raise ValueError('Missing translation for ' + key)
    if len({tuple(sorted(re.findall(r'\{\w+\}', text))) for text in translations.values()}) != 1:
        raise ValueError('Different placeholders for ' + key)

GROUPS = {'pathway': START}
for movement in ('abide', 'sow', 'root', 'grow', 'harvest', 'network'):
    GROUPS[movement] = [slug for slug, t in tools.items()
                        if slug not in START and (t['movement'] == movement or
                        (movement == 'network' and t['ring']))]


def link(slug, lang, mode='facilitate', **params):
    url = tools[slug]['url_' + lang]
    if tools[slug]['family'] == 'meeting':
        return url + '?' + urlencode(dict(mode=mode, **params))
    return url


def search_data():
    aliases = read('search-aliases')
    records = {}

    def add(key, **data):
        if key in records:
            raise ValueError('Duplicate search destination ' + key)
        parent, kind, anchor = key.split('|') if '|' in key else (key, 'tool', '')
        hrefs = []
        for lang in LANGS:
            teaching = anchor and not (parent == DBS and anchor == 'b1-picker')
            path = link(parent, lang, 'guide' if teaching else 'facilitate')
            fragment = data.get('anchors', {}).get(lang, anchor)
            hrefs.append(path + ('#' + fragment if fragment else ''))
        records[key] = dict(key=key, p=parent, k=kind, id=anchor or parent,
                            href=hrefs, **aliases.get(key, {}), **data)

    def pair(fn):
        return [fn(l) for l in LANGS]

    for slug, t in tools.items():
        if t['family'] == 'training':
            continue
        for lang in LANGS:
            if not all(t.get(field+'_'+lang) for field in ('grid','action','card','url')):
                raise ValueError(f'Incomplete V2 resource {slug} ({lang})')
        add(slug, n=pair(lambda l: t.get('card_title_'+l) or t['title_'+l]),
            short=pair(lambda l: t['grid_'+l]), action=pair(lambda l: t['action_'+l]),
            body=pair(lambda l: t['card_'+l]), search=pair(lambda l: [t.get('aliases', []),
                t.get('keywords_'+l, ''), t['card_'+l]]))
    libraries = {l: {s['id']: s for s in base.scripture_library(l)['sections']} for l in LANGS}
    for key in libraries['en']:
        def readings(l):
            return [r for g in base.library_set(libraries[l][key], l)['groups'] for r in g['items']]
        add(SETS+'|set|'+key, n=pair(lambda l: libraries[l][key]['title']),
            refs=pair(lambda l: [r['ref'] for r in readings(l)]),
            info=pair(lambda l: ' '.join([libraries[l][key].get('description','')] +
                [re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',r.get('t') or '') for r in readings(l)])))
    challenges = {l: {r['id']: r for g in source('izzivi',l)['groups'] for r in g['items']} for l in LANGS}
    for key in challenges['en']:
        add('izzivi|challenge|'+key, n=pair(lambda l: challenges[l][key]['prompt']),
            info=pair(lambda l: challenges[l][key]['search_terms']+'||'+challenges[l][key]['guidance']))
    for key, part in read('section-links').items():
        slug, _, anchor = key.split('|')
        def title(l):
            if anchor.startswith('b1-stage-'):
                return source(slug,l)['stages'][int(anchor[-1])-1]['title']
            return part['label'][l]
        add(key, anchors=part['anchors'], n=pair(title), info=['',''])
    for key, p in PRACTICES.items():
        add(p['parent']+'|part|'+key, practice=True,
            n=pair(lambda l: (str(p['number'])+'. ' if p['number'] else '')+p['title_'+l]),
            info=pair(lambda l:p['card_'+l]))
    songs = {l: {s['id']:s for s in source('pesmarica',l)['songs']} for l in LANGS}
    for key in songs['en']:
        add('pesmarica|song|'+key, n=pair(lambda l:songs[l][key]['title']),
            anchors={l:key+'-'+l for l in LANGS}, info=['',''])
    if aliases.keys() - records.keys():
        raise ValueError(aliases.keys() - records.keys())
    payload = dict(groups=list(GROUPS.values()), records=list(records.values()),
                   suggested=source(DBS,'en')['passage_ids'])
    (ROOT/'public/viri/catalog.js').write_text('const catalogue = '+json.dumps(payload,ensure_ascii=False)+';\n')


def label(key, lang):
    return esc(LABELS[key][lang])


def control(name):
    return icon('ui/'+name)


def logo():
    return ('<img class="light" src="/assets/logo.svg" alt="Križišče">'
            '<img class="dark" src="/assets/resource-reversed.svg" alt="Križišče">')


def dialog(key, title, body, lang, toolbar=""):
    focus = ' tabindex="0"' if key == 'picker' else ''
    return f'''<dialog id="{key}" aria-labelledby="{key}-heading"><div class="dialog-head">
    <h2 id="{key}-heading">{title}</h2><form method="dialog"><button aria-label="{label('ui/close',lang)}">×</button></form>
    </div>{toolbar}<div class="dialog-body"{focus}>{body}</div></dialog>'''


def shell(lang, slug, body, page, extras=''):
    l = lambda key: label(key,lang)
    other = 'sl' if lang == 'en' else 'en'
    u = base.UI[lang]
    home = u['index']
    alternate = tools[slug]['url_'+other] if slug else base.UI[other]['index']
    title = esc(tools[slug]['title_'+lang])+' | Križišče' if slug else l('meta/title')
    desc = esc(tools[slug]['card_'+lang]) if slug else l('meta/description')
    credit = f'<small>{esc(u["credit"])}</small>'
    print_button = f'<button id="print">{control("print")}{l("ui/print-this-page")}</button>'
    pdf, bookmark = '', ''
    if slug == DBS:
        pdf = f'''<a href="{base.pdf_url(read('tools/'+slug),lang)}">{control('download-pdf')}{l('ui/download-pdf')}</a>'''
        bookmark = f'''<a class="download-bookmark" href="{home}pdf/{"dbs-bookmark" if lang=="en" else "dbs-zaznamek"}.pdf">{control('download-pdf')}{l('meeting/bookmark')}</a>'''
    share = dialog('share',esc(tools[slug]['title_'+lang]) if slug else l('ui/resources'),f'''
    <div id="selection"></div><div id="qr"></div><input readonly type="url" aria-label="{l('ui/page-link')}">
    <div class="actions">{pdf or print_button}<button id="copy">{control('copy-link')}{l('ui/copy-link')}</button>
    {bookmark}</div><p role="status"></p>''',lang)
    labels = {key:value[lang] for key,value in LABELS.items() if key.startswith(('ui/','sets/','counts/','finder/','search/','izzivi/prompt/')) or
              (slug==DBS and key.startswith(('meeting/','dbs/recap/')))}
    scripts = ['assets/vendor/qrcode-2.0.4.js','viri/catalog.js','viri/search.js','viri/resource-v2.js']
    if page=='finder':
        scripts.append('assets/brand.js')
    if page!='sets':
        scripts.append('viri/'+page+'.js')
    scripts.extend(['assets/site.js','viri/contact.js'])
    family = ' data-family="'+tools[slug]['family']+'"' if slug else ''
    if slug:
        related=base.related_section(slug,lang,all_resources=l('ui/all-resources'))
        for key in base.RELATED_TOOLS[slug]:
            href=esc(guide_link(tools[key]['url_'+lang]))
            related=related.replace(f'class="tool-card" href="{href}"',f'class="tool-card" href="{href}" data-slug="{key}"')
        related=related.replace('</span></a></li>', '</span><i class="arrow"></i></a></li>')
        body+=related
    if slug in (SETS,DBS):
        extras+=category_dialog(lang)
    tags = ''.join(f'<script defer src="/{s}"></script>' for s in scripts)
    # Embed each licensed icon once per document, including the 760 bookmark controls.
    for key in base.RELATED_TOOLS.get(slug,[]):
        body=re.sub(r'(<a class="tool-card" [^>]+data-slug="'+key+r'"[^>]*>)',lambda m:m[1]+icon('tool/'+key),body)
    symbols = {}
    def reuse(match):
        svg=match.group()
        sid=symbols.setdefault(svg, 'drawing-'+str(len(symbols)))
        return f'<svg class="kz-icon" aria-hidden="true"><use href="#{sid}" width="100%" height="100%"></use></svg>'
    body,share,extras=[re.sub(r'<svg class="kz-icon".*?</svg>', reuse, s, flags=re.S) for s in (body,share,extras)]
    sprites=''.join(svg.replace('width="24" height="24"', '').replace('<svg ',f'<symbol id="{sid}" ',1).replace('</svg>','</symbol>') for svg,sid in symbols.items())
    return f'''<!doctype html>
<html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="description" content="{desc}">
<title>{title}</title><meta name="theme-color" content="#F8F3E8">
<link rel="alternate" hreflang="{other}" href="{alternate}">
<script src="/assets/resource-theme.js"></script>
<link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/resource-v2.css">
<script type="application/json" id="labels">{json.dumps(labels,ensure_ascii=False)}</script>{tags}
</head><body class="{page}"{family}>
<svg style="position:absolute;width:0;height:0" aria-hidden="true">{sprites}</svg><header><div class="wrap"><a href="{home}">{logo()}<em>{l('ui/resources')}</em></a>
<button data-share aria-haspopup="dialog" aria-label="{l('ui/share-page')}">{control('share')}</button></div></header>
<main>{body}</main>
<footer><div class="wrap"><a class="footer-brand" href="/">{logo()}</a>
<div class="footer-tools"><a id="language" hreflang="{other}" aria-label="{l('ui/switch-to-slovenian-sloven-ina')}" href="{alternate}">{control('language')}</a>
<button id="theme-system" hidden>{control('system-theme')}</button>
<button class="theme-choice" type="button" aria-label="{'Tema' if lang=='sl' else 'Theme'}"><span class="dark">{control('light-mode')}</span><span class="light">{control('dark-mode')}</span></button>
</div>
{credit}<a class="privacy" href="/zasebnost">{esc(u['priv'])}</a></div></footer>
{share}{extras}</body></html>
'''


def finder(lang, home=False):
    key = 'ui/search-resources' if home else 'sets/search'
    return f'''<div class="field">{control('search')}<input type="search" id="query" aria-label="{label(key,lang)}"
    placeholder="{label('finder/example-1' if home else 'sets/placeholder',lang)}" spellcheck="false">
    <button id="clear" hidden aria-label="{label('ui/clear-search',lang)}">×</button></div>'''


def contact(lang):
    from build_viri import contact_form,SL,EN
    return f'''<div class="contact-panel" id="contact-panel" hidden><div class="coach-content">{contact_form(SL if lang=="sl" else EN)}
    <a id="contact-email" href="mailto:info@krizisce.com">info@krizisce.com</a></div></div>'''


def home_page(L):
    lang=L['lang']
    l=lambda key:label(key,lang)
    groups=grid=''
    for movement, slugs in GROUPS.items():
        mark = {'pathway':icon('tool/pot-delanja-ucencev'), 'network':icon('browse/network')}.get(movement)
        cards=''
        for slug in slugs:
            t=tools[slug]
            title=esc(t.get('card_title_'+lang) or t['title_'+lang])
            lead=movement!='pathway' and slug==slugs[0]
            text=esc(t[('card_' if lead else 'action_')+lang])
            url=link(slug,lang)
            drawing=icon('tool/'+slug)
            grid+=f'''<a href="{url}" class="{movement}" aria-label="{title}">{drawing}<span>{esc(t["grid_"+lang])}</span></a>'''
            cards+=f'''<a class="row {"lead" if lead else ""}" data-tool="{slug}" href="{url}">{drawing}<span><b>{title}</b><small>{text}</small></span><i class="arrow"></i></a>'''
        legacy={'network':'leaders','pathway':'start'}.get(movement)
        if legacy:
            groups+=f'<span id="{legacy}"></span>'
        heading = f'<b>{l("heading/"+movement)}</b><small>{l("heading/"+movement+"/subtitle")}</small>'
        if mark:
            heading = f'<span class="mark">{mark}</span><span>{heading}</span>'
        else:
            heading = f'<span class="movement-name">{heading}</span>'
        groups+=f'''<details id="{movement}" class="group {movement}"><summary>{heading}</summary><div>{cards}</div></details>'''
    invites=''
    for key in ('next-step','coaching'):
        symbol=icon('invitation/'+key)
        prefix='resources/'+key+'/'
        tag='a' if key=='next-step' else 'button'
        attrs=('href="'+link('izzivi',lang)+'#getting-started"') if tag=='a' else 'id="contact-toggle" aria-controls="contact-panel" aria-expanded="false" data-inline-coach'
        action=l(prefix+'action') if tag=='a' else l('ui/connect')
        invites+=f'''<section class="invite"><{tag} {attrs}>{symbol}<span><b>{l(prefix+'title')}</b>
        <small class="wide">{l(prefix+'description')}</small><small class="narrow">{l(prefix+'mobile-action')}</small>
        <strong><span class="wide">{action}</span><i class="{'arrow' if tag=='a' else 'plus'}"></i></strong></span></{tag}>{contact(lang) if tag=='button' else ''}</section>'''
    training=''.join(f'''<a href="{link(key,lang)}"><b>{icon('tool/'+key)}{name}</b><small>{l('resources/training/'+key)}</small>
        <strong>{L["training"][key][1]}<i class="arrow"></i></strong></a>''' for key,name in [('myfriends','MyFriends'),('itgm','ITGM')])
    first,last=l('finder/headline').splitlines()
    art='''<svg class="art" aria-hidden="true" viewBox="0 0 111 92">
<path fill="var(--slate)" d="M-2 -10 L66 -10 L52 40 Q50 48 44 43 L1 5 Q-4 0 -2 -10Z"/>
<path fill="var(--orange)" d="M68 -6 L119 -6 L119 56 L113 65 Q108 73 102 63 L65 5 Q60 -4 68 -6Z"/>
<path fill="var(--gold)" d="M69 45 Q73 41 75 47 L82 72 Q84 78 78 76 L51 69 Q45 68 49 63Z"/></svg>'''
    search_icons=''.join(f'<template id="icon-{kind}">{icon(key)}</template>' for kind,key in (
        ('tools','search/tools'),('challenge','tool/izzivi'),('set','tool/'+SETS),('song','tool/pesmarica')))
    return shell(lang,None,f'''<div class="wrap home-layout">
    <section class="hero">{art}<h1>{first}<em>{last}</em></h1>{finder(lang,True)}</section>
    <div id="trail" aria-hidden="true" hidden><svg viewBox="-80 -80 160 160"><path/></svg></div>
    <section id="library" tabindex="0" aria-label="{l('resources/browse')}"><button aria-controls="collection" class="narrow" id="browse" aria-expanded="false"><span>{l('resources/browse')}</span></button>
    <div id="collection"><div id="tool-library"><div id="groups">{groups}</div><div id="grid" hidden>{grid}</div></div>
    <div class="actions"><button id="view" aria-controls="tool-library">{control('grid-view')}{control('list-view')}</button>
    <button id="bulk" aria-controls="groups" aria-label="{l('ui/expand-all')}">{control('expand-all')}{control('collapse-all')}</button></div></div>
    {search_icons}<div id="results" hidden><div id="filters"></div><div id="matches" aria-live="polite"></div></div></section>
    <div class="invitations" id="starting-help">{invites}<h2>{esc(L['training_title'])}</h2><div class="training">{training}</div></div></div>''','finder')


def introduction(lang,slug,long):
    margin = ('Uvod' if lang == 'sl' else 'Introduction') if slug == DBS or len(long) > 1 else ''
    return f'''<details class="intro"><summary><span>{esc(tools[slug]['card_'+lang])}</span>
    <strong><span>{label('ui/read-more',lang)}</span><span>{label('ui/read-less',lang)}</span></strong></summary>
    <div class="intro-body"><div>{''.join('<p>'+base.rich(p)+'</p>' for p in long)}</div><b>{margin}</b></div></details>'''


def title_row(lang,slug,end=''):
    return f'''<div class="wrap title root"><span class="tile">{icon('tool/'+slug)}</span><h1>{esc(tools[slug]['title_'+lang])}</h1>{end}</div>'''


def passages(section,lang,picker=False):
    key=section['id']
    data=base.library_set(section,lang)
    html='<div class="passage-card">'
    # A missing destination leaves a blank tool cell, even for an entire group.
    first_tools=next((group for group in data['groups']
                      if any(i.get('practice') or '](/viri/' in (i['t'] or '')
                             for i in group['items'])),None)
    paired=not picker and first_tools is not None
    for g in data['groups']:
        heading=f'<h4>{esc(g["h"])}</h4>' if g.get('h') else ''
        if paired and g is first_tools:
            heading=f'<div class="practice-heading">{heading}<small class="practice-label">{esc(data["practice_columns"][-1])}</small></div>'
        html+=heading+'<div class="readings">'
        for number,item in enumerate(g['items'],1):
            ref=item['ref']
            topic=item['t'] or ''
            linked=re.fullmatch(r'\[(.+?)\]\((/viri/[^)]+)\)',topic)
            practice=item.get('practice',[])
            if linked:
                topic=linked[1]
                practice=[dict(title=topic,href=linked[2])]
            if g.get('numbered'):
                topic=str(number)+'. '+topic
            body=f'''<span>{esc(topic)}</span><u><span>{esc(ref)}</span></u>'''
            if picker:
                action=f'''<button class="choose">{body}</button><button class="save" aria-label="{label('meeting/passage/save-passage-on-this-device',lang)}">{control('save-for-later')}</button>'''
            else:
                href=link(DBS,lang,set=key,ref=ref)
                arrow='' if paired else '<i class="arrow"></i>'
                action=f'<a href="{esc(href)}">{body}{arrow}</a>'
                if paired:
                    links=' '.join(f'''<a href="{esc(guide_link(t['href']))}" aria-label="{esc(data['practice_columns'][-1])} · {esc(t['title'])}"><span>{esc(t['title'])}</span></a>''' for t in practice)
                    action+='<span>'+links+'</span>'
            html+=f'''<div class="reading {"paired" if paired else ""}" data-ref="{esc(ref)}">{action}</div>'''
        html+='</div>'
    return html+'</div>'


def collapse(lang,title,category=False):
    text=label('ui/collapse-all' if category else 'ui/collapse',lang)
    return f'<button data-collapse aria-label="{text} · {esc(title)}">{text}<i class="arrow"></i></button>'


def passage_set(s,lang,picker=False,embedded=False):
    key=s['id']
    data=base.library_set(s,lang)
    intro=[i for i in s.get('content',[]) if isinstance(i,str)]
    lead=data.get('lead') or []
    intro.extend([lead] if isinstance(lead,str) else lead)
    description=esc(s.get('description',''))
    body=''.join('<p>'+base.rich(p)+'</p>' for p in intro) or (f'<p>{description}</p>' if description else '')
    attrs='class="passage-set"' if embedded else f'class="set {"long" if intro else ""}" id="{key}"'
    heading=f'<b>{esc(s["title"])}</b>'
    if not embedded:
        heading=f'<span>{heading}<small>{description}</small></span>'
    share=hint=''
    if not picker and not embedded:
        share=f'''<button data-share="{key}" aria-haspopup="dialog" aria-label="{label('ui/share-section',lang)} · {esc(s['title'])}">{control('share')}</button>'''
        hint=f'''<small>{label('sets/passage-hint',lang)}</small>'''
    return f'''<details {attrs}>
        <summary>{heading}</summary>
        {share}<div class="set-body">{body}{hint}{passages(s,lang,picker)}</div>
        {collapse(lang,s['title'])}</details>'''


def category_dialog(lang):
    options = [('', label('sets/all',lang))]
    options.extend((c['id'],esc(c['title'])) for c in base.scripture_library(lang)['categories'])
    buttons = ''.join(f'<button data-category="{key}"><span>{title}</span><small></small></button>'
                      for key,title in options)
    return dialog('categories',label('sets/all',lang),buttons,lang)


def library_toolbar(lang, picker):
    l=lambda key:label(key,lang)
    field=finder(lang)
    if picker:
        field=field.replace(l('sets/placeholder'),l('meeting/passage/search-sets-topics-or-passages'))
    return f'''<div class="searchbar"><div class="wrap">{field}
    <button id="category" data-open="categories" aria-haspopup="dialog" aria-label="{l('sets/all')}">{control('filter')}<span>{l('sets/all')}</span></button>
    <output id="count"></output></div></div>'''


def sets(lang,picker=False,before_sets=''):
    l=lambda key:label(key,lang)
    d=base.scripture_library(lang)
    cats=''
    for cat in d['categories']:
        cid=cat['id']
        entries=''
        for s in d['sections']:
            if s['category']!=cid:
                continue
            entries+=passage_set(s,lang,picker)
        cats+=f'''<details class="category" id="{cid}"><summary><b>{esc(cat['title'])}</b>
        <small>{l(SETS+'/guide/'+cid)}</small><span class="active-title"></span></summary>
        <div class="entries">{entries}</div><div class="category-end">{collapse(lang,cat['title'],True)}</div></details>'''
    toolbar='' if picker else library_toolbar(lang,False)
    return f'''{toolbar}{before_sets}<div class="wrap" id="sets">
    <button id="empty" hidden>{l('sets/empty')} {l('sets/reset')}</button>{cats}</div>'''


def example(key,lang):
    prefix='dbs/examples/'+key+'/'
    if prefix+'1' not in LABELS:
        return ''
    scene='<p>'+label(prefix+'scene',lang)+'</p>' if prefix+'scene' in LABELS else ''
    turns=''
    for i in range(1,6):
        if prefix+str(i) in LABELS:
            speaker=label('meeting/speaker/'+('friend' if i%2 else 'you'),lang)
            turns+=f'<p><b>{speaker}</b> {label(prefix+str(i),lang)}</p>'
    return f'''<details id="dbs-{key}-example" class="example"><summary>{label("meeting/example",lang)}</summary>
    <div>{scene}<blockquote>{turns}</blockquote></div></details>'''


def questions(stage,number,lang):
    notes={n.get('anchor_prompt') or stage['prompts'].index(n['prompt'])+1:n for n in stage['notes']}
    html=''
    for i,prompt in enumerate(stage['prompts'],1):
        note=notes.get(i,{})
        key={(1,4):'last-step',(1,5):'sharing',(3,3):'next-meeting'}.get((number,i))
        text=label('dbs/notes/'+key,lang) if key else base.rich(note.get('text',''))
        if key=='sharing':
            text=label('dbs/first/sharing',lang)+' '+text
        if text:
            anchor=note.get('id','dbs-'+(key or f'q-{number}-{i}'))
            first=''
            if i in stage.get('returning_prompts',[]):
                first=f'''<button data-first>{label('dbs/first/activate',lang)}</button>'''
            html+=f'''<details class="question {"returning" if first else ""}" id="{anchor}">
            <summary><span>{esc(prompt)}</span></summary><div class="note">{text}{first}{example(anchor[4:],lang)}</div></details>'''
        else:
            html+=f'<p class="question">{esc(prompt)}</p>'
        if (number,i)==(2,1):
            html+=f'''<div id="passage"><button id="b1-picker" data-open="picker" aria-haspopup="dialog">{control('choose-a-passage')}<span>{label('meeting/choose',lang)}</span><i class="arrow"></i></button>
            <div class="choice-actions" hidden><button id="save-choice">{control('save-for-later')}</button>
            <button id="clear-choice" aria-label="{label('meeting/clear',lang)}">×</button>
            <button data-open="picker">{label('ui/change',lang)}<i class="arrow"></i></button></div><output id="save-status"></output></div><p class="guide" id="guide-selection" hidden></p>'''
    return html


def meeting(lang):
    l=lambda k:label(k,lang)
    settings=lambda k:l('meeting/settings/'+k)
    recap=lambda k:l('dbs/recap/'+k)
    rec=lambda k:l('meeting/recorder/'+k)
    d=source(DBS,lang)
    title=title_row(lang,DBS,f'''<button data-open="settings" aria-haspopup="dialog" aria-label="{settings('meeting-settings')}">{control('settings')}</button>''')
    nav=stages=''
    for i,s in enumerate(d['stages'],1):
        short,mark=[('back','ui/recent-items'),('up','tool/'+DBS),('forward','extra/disciple-making-lifestyle')][i-1]
        heading=f'''<span class="tile">{icon(mark)}</span><span>{esc(s['title'])}</span>'''
        nav+=f'''<button data-stage="{i}" aria-label="{esc(s['title'])}">{heading}<strong>{l('dbs/stage/'+short)}</strong></button>'''
        record=f'''<div class="response-boundary"><div class="record-actions"><button id="record" aria-controls="editor">{control('record-responses')}<span>{recap('action')}</span></button>
        <button id="record-help" aria-controls="record-guidance" aria-expanded="false" aria-label="{recap('info')}"><i class="plus"></i></button></div>
        <div id="record-guidance" hidden><div class="note">{recap('explanation')}</div></div></div>''' if i==3 else ''
        stages+=f'''<section class="stage" id="b1-stage-{i}"><div class="wrap columns">
        <h2 class="stage-title">{heading}</h2><div class="questions">{questions(s,i,lang)}{record}</div></div></section>'''
    tips=''.join('<li>'+base.rich(t)+'</li>' for t in d['tips'])
    group=''.join(f'''<li id="{t['id']}">{base.rich(t['t'])}</li>''' if isinstance(t,dict) else '<li>'+base.rich(t)+'</li>' for t in d['group_tips'])
    library=base.scripture_library(lang)
    def section_heading(title):
        # Keep the second phrase together in the narrow desktop margin.
        words = title.split()
        split = 2 if title.startswith('Tips for ') else 1
        return f'<h2 class="ruled">{esc(" ".join(words[:split]))} <span>{esc(" ".join(words[split:]))}</span></h2>'
    recommended=''.join(passage_set(s,lang,embedded=True) for key in d['passage_ids'] for s in library['sections'] if s['id']==key)
    editor=f'''<aside id="editor" hidden><div class="dialog-head"><h2>{recap('action')}</h2>
    <button id="expand" aria-expanded="false" aria-label="{rec('expand-recorder')}">{control('expand-all')}{control('collapse-all')}</button><button id="done" aria-label="{l('ui/close')}">×</button></div>
    <details><summary>{recap('help')}</summary><p>{recap('explanation')}</p></details>
    <template id="remove-icon">{control('remove-a-person')}</template><div id="people"></div><button id="undo" hidden>{rec('entry-removed')} · {rec('undo')}</button>
    <button id="add">{control('add-a-person')}{recap('add')}</button>
    <label>{recap('meeting')}<textarea id="next" autocomplete="off"></textarea></label>
    <div class="actions"><button id="copy-recap">{control('copy-link')}{recap('copy')}</button><button id="send-recap" hidden>{control('share')}{recap('share')}</button>
    </div><button id="erase">{recap('clear')}</button><output></output><textarea hidden readonly aria-label="{recap('title')}"></textarea></aside>'''
    body=f'''{title}<div class="guide wrap">{introduction(lang,DBS,[d['guide_intro']])}
    <h2 class="guide-subtitle">{esc(d['guide_subtitle'])}</h2><details class="facilitator"><summary>{esc(d['notes_title'])}</summary><div class="note">{base.rich(d['notes_intro'])}</div></details></div>
    <div id="meeting"><nav aria-label="{settings('meeting-stages')}">{nav}</nav><div class="guide-flow"><div id="stages">{stages}</div>
    <div class="wrap" id="tips">{section_heading(d['tips_title'])}<ul>{tips}</ul></div></div>{editor}
    <button id="invitation">{l('dbs/guide/invitation')}<i class="arrow"></i></button></div>
    <div class="guide wrap columns group-tips">{section_heading(d['group_tips_title'])}<ul>{group}</ul></div>
    <section class="guide set-area" id="b1-passages"><div class="wrap columns">{section_heading(d['passages_title'])}
    <div><p>{base.rich(d['passages_intro'])}</p>{recommended}
    <a class="browse-sets" href="{d['related']['url']}">{esc(d['related']['label'])}<i class="arrow"></i></a></div></div></section>'''
    options=f'''<fieldset class="modes" aria-label="{settings('meeting-view')}"><button data-mode="facilitate">{settings('facilitate')}</button>
    <button data-mode="guide">{l('meeting/guide')}</button></fieldset>
    <fieldset id="layouts"><legend>{settings('facilitate-view')}</legend><button data-layout="scroll"><span class="sketch" aria-hidden="true"><i></i><i></i><i></i></span>{settings('continuous-scroll')}</button>
    <button data-layout="pages"><span class="sketch" aria-hidden="true"><i></i><i></i><i></i></span>{settings('three-pages')}</button></fieldset>
    <label><input id="first" role="switch" type="checkbox">{l('meeting/first')}<small>{l('meeting/first_help')}</small></label>
    <label><input id="awake" role="switch" type="checkbox">{settings('keep-screen-awake')}<small id="wake-info"></small></label>'''
    extras=dialog('settings',settings('meeting-settings'),options,lang)
    suggested=f'''<button id="remove-ref">{l('meeting/clear')}</button>
    <div id="saved"></div><div id="suggested" data-ids="{' '.join(d['passage_ids'])}"></div>'''
    suggested+=f'''<h3 class="browse-label">{l('meeting/passage/browse-by-category')}</h3>'''
    extras+=dialog('picker',l('meeting/choose'),sets(lang,True,suggested),lang,library_toolbar(lang,True))
    extras+=dialog('confirm',recap('switch-title'),f'''<p>{recap('switch-body')}</p><form method="dialog">
    <button value="keep">{recap('keep')}</button><button value="clear">{recap('reset')}</button><button>{recap('cancel')}</button></form>''',lang)
    extras+=f'<script type="application/json" class="dbs-reference-translations">{json.dumps(base.reference_translations(lang),ensure_ascii=False)}</script>'
    return shell(lang,DBS,body,'meeting',extras)


def tool_page(slug,lang):
    if slug==DBS:
        return meeting(lang)
    body=title_row(lang,SETS)+'<div class="wrap">'+introduction(lang,SETS,base.scripture_library(lang)['nav_intro'])+'</div>'
    return shell(lang,SETS,body+sets(lang),'sets')
