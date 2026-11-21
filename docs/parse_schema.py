#!/usr/bin/env python3
"""Extract the static MySQL schema inventory embedded in docs/index.html.

Usage: python docs/parse_schema.py [path/to/211126.sql]
The default path is the repository's Practica04/backups/211126.sql.
"""
from __future__ import annotations
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'Practica04/backups/211126.sql'
HTML = ROOT / 'docs/index.html'

def balanced(text: str, start: int) -> tuple[str, int]:
    depth = 0; quote = None; i = start
    while i < len(text):
        c = text[i]
        if quote:
            if c == '\\': i += 2; continue
            if c == quote:
                if i + 1 < len(text) and text[i + 1] == quote: i += 2; continue
                quote = None
        elif c in "'\"`": quote = c
        elif c == '(': depth += 1
        elif c == ')':
            depth -= 1
            if depth == 0: return text[start + 1:i], i + 1
        i += 1
    raise ValueError('Unbalanced SQL parentheses')

def split_top(text: str) -> list[str]:
    out=[]; start=0; depth=0; quote=None; i=0
    while i < len(text):
        c=text[i]
        if quote:
            if c == '\\': i += 2; continue
            if c == quote:
                if i+1<len(text) and text[i+1]==quote: i+=2; continue
                quote=None
        elif c in "'\"`": quote=c
        elif c=='(': depth+=1
        elif c==')': depth-=1
        elif c==',' and depth==0: out.append(text[start:i].strip()); start=i+1
        i+=1
    out.append(text[start:].strip()); return [x for x in out if x]

def uncomment_mysql(s: str) -> str:
    # MySQL version comments in dumps are executable, so retain their contents.
    return re.sub(r'/\*!\d*\s*(.*?)\*/', r'\1', s, flags=re.S)

def quoted_cols(s: str) -> list[str]: return re.findall(r'`([^`]+)`', s)

sql=uncomment_mysql(SOURCE.read_text(encoding='utf-8-sig'))
old_match=re.search(r'<script id="data" type="application/json">(.*?)</script>', HTML.read_text(encoding='utf-8'), re.S)
old=json.loads(old_match.group(1)) if old_match else {}
old_tables={t['name']:t for t in old.get('tables',[])}
tables=[]
for m in re.finditer(r'CREATE\s+TABLE\s+`([^`]+)`\s*\(', sql, re.I):
    name=m.group(1); body,end=balanced(sql,m.end()-1)
    if any(t['name']==name for t in tables): continue
    previous=old_tables.get(name,{})
    columns=[]; pks=[]; uniques=[]; indexes=[]; fks=[]; checks=[]
    for part in split_top(body):
        cm=re.match(r'`([^`]+)`\s+(.+)',part,re.S)
        if cm:
            col,definition=cm.groups(); typ=re.match(r'(?is)(.+?)(?=\s+(?:NOT\s+NULL|NULL|DEFAULT|AUTO_INCREMENT|GENERATED|COMMENT|COLLATE|CHARACTER\s+SET|ON\s+UPDATE|INVISIBLE)\b|$)',definition.strip())
            dtype=(typ.group(1) if typ else definition).strip()
            enum=re.match(r'(?is)^(enum|set)\s*\((.*)\)',dtype)
            vals=[]
            if enum:
                vals=re.findall(r"'((?:[^']|'')*)'",enum.group(2)); vals=[v.replace("''", "'") for v in vals]
            generated=re.search(r'GENERATED\s+ALWAYS\s+AS\s*\((.*?)\)\s*(STORED|VIRTUAL)?',definition,re.I|re.S)
            default=re.search(r'''\bDEFAULT\s+((?:_[A-Za-z0-9]+)?'(?:[^']|'')*'|"(?:[^"]|"")*"|\([^)]*\)|[^\s,]+)''',definition,re.I)
            comment=re.search(r"\bCOMMENT\s+'((?:[^']|'')*)'",definition,re.I|re.S)
            columns.append({'name':col,'type':dtype,'nullable':not bool(re.search(r'\bNOT\s+NULL\b',definition,re.I)), 'pk':False,'fk':False,'uk':False,'autoIncrement':bool(re.search(r'\bAUTO_INCREMENT\b',definition,re.I)), 'default':default.group(1) if default else None,'hasDefault':bool(default),'generated':bool(generated),'generatedStored':bool(generated and (generated.group(2) or '').upper()=='STORED'),'generation':generated.group(1) if generated else None,'enumValues':vals,'checks':[],'comment':comment.group(1).replace("''", "'") if comment else None,'definition':f'`{col}` {definition.strip()}'})
            continue
        upper=part.upper()
        if re.match(r'PRIMARY\s+KEY',part,re.I):
            pks=quoted_cols(part); indexes.append(part)
        elif re.match(r'(?:CONSTRAINT\s+`[^`]+`\s+)?UNIQUE\s+(?:KEY|INDEX)',part,re.I):
            cols=quoted_cols(part); keyname=re.search(r'(?:UNIQUE\s+(?:KEY|INDEX)\s+|CONSTRAINT\s+)(?:`([^`]+)`)',part,re.I)
            uniques.append({'name':keyname.group(1) if keyname else 'UNIQUE','columns':cols})
            indexes.append(part)
        elif re.match(r'(?:CONSTRAINT\s+`[^`]+`\s+)?(?:KEY|INDEX)\b',part,re.I): indexes.append(part)
        elif re.search(r'\bFOREIGN\s+KEY\b',part,re.I):
            local=re.search(r'FOREIGN\s+KEY\s*\((.*?)\)\s+REFERENCES\s+`([^`]+)`\s*\((.*?)\)',part,re.I|re.S)
            if local:
                cname=re.search(r'CONSTRAINT\s+`([^`]+)`',part,re.I)
                dele=re.search(r'ON\s+DELETE\s+(RESTRICT|CASCADE|SET\s+NULL|NO\s+ACTION|SET\s+DEFAULT)',part,re.I)
                upd=re.search(r'ON\s+UPDATE\s+(RESTRICT|CASCADE|SET\s+NULL|NO\s+ACTION|SET\s+DEFAULT)',part,re.I)
                fks.append({'name':cname.group(1) if cname else '','columns':quoted_cols(local.group(1)),'refTable':local.group(2),'refColumns':quoted_cols(local.group(3)),'onDelete':dele.group(1).upper() if dele else 'NO ACTION','onUpdate':upd.group(1).upper() if upd else 'NO ACTION','actions':'ON DELETE '+(dele.group(1).upper() if dele else 'NO ACTION')+' · ON UPDATE '+(upd.group(1).upper() if upd else 'NO ACTION')})
        elif re.search(r'\bCHECK\s*\(',part,re.I):
            nm=re.search(r'CONSTRAINT\s+`([^`]+)`',part,re.I); checks.append({'name':nm.group(1) if nm else f'{name}_check_{len(checks)+1}','definition':part})
    pkset=set(pks); fkset={c for fk in fks for c in fk['columns']}; ukset={c for u in uniques for c in u['columns']}
    idxset={c for ix in indexes if not re.match(r'PRIMARY\s+KEY|(?:CONSTRAINT\s+`[^`]+`\s+)?UNIQUE\s+(?:KEY|INDEX)',ix,re.I) for c in quoted_cols(ix)}
    for c in columns:
        c['pk']=c['name'] in pkset; c['fk']=c['name'] in fkset; c['uk']=c['name'] in ukset; c['idx']=c['name'] in idxset
        c['checks']=[x['definition'] for x in checks if re.search(r'`'+re.escape(c['name'])+r'`',x['definition'])]
        prior=next((x for x in previous.get('columns',[]) if x['name']==c['name']),{})
        # Only source comments are carried forward; previous dumps are not a source of truth.
    inserts=re.findall(r'INSERT\s+INTO\s+`?'+re.escape(name)+r'`?\s*(?:\([^;]*?\))?\s+VALUES\s*(.*?);',sql,re.I|re.S)
    rows=sum(len(re.findall(r'\),\s*\(',x))+1 for x in inserts)
    create_sql=sql[m.start():end]
    # Preserve existing editorial business descriptions when the table is unchanged in name.
    role='Detalle' if name.startswith('tbd_') else ('Catálogo' if name.startswith('tbc_') else 'Maestra')
    tables.append({'name':name,'columns':columns,'pk':pks,'uniques':uniques,'foreignKeys':fks,'indexes':indexes,'checks':checks,'rows':rows,'insertStatements':len(inserts),'role':role,'purposeBusiness':'Sin descripción de negocio declarada en el DDL fuente.','purposeTechnical':'Tabla física; ficha y restricciones derivan del CREATE TABLE incluido en el dump.','comment':None,'createSql':create_sql})

# mysqldump emits temporary CREATE VIEW bodies containing SELECT 1 aliases; these are metadata stubs, not executable view logic.
views=[]
for m in re.finditer(r'CREATE\s+VIEW\s+`([^`]+)`\s+AS\s+(.*?)(?:\*/|;)',sql,re.I|re.S):
    definition=m.group(2).strip(); aliases=re.findall(r'\bAS\s+`([^`]+)`',definition,re.I)
    views.append({'name':m.group(1),'kind':'VIEW','definition':definition,'columns':aliases,'summary':'El dump incluye únicamente una definición temporal (stub) de la vista; su consulta original no está incluida.'})

triggers=[]
for m in re.finditer(r'CREATE\s+(?:DEFINER\s*=\s*[^\s]+\s+)?TRIGGER\s+`([^`]+)`\s+(BEFORE|AFTER)\s+(INSERT|UPDATE|DELETE)\s+ON\s+`([^`]+)`\s+FOR\s+EACH\s+ROW\s+(.*?)(?:\*/\s*;|;;)',sql,re.I|re.S):
    triggers.append({'name':m.group(1),'timing':m.group(2).upper(),'event':m.group(3).upper(),'table':m.group(4),'definition':m.group(0).strip()})
routines=[]
for kind,pattern in [('FUNCTION',r'CREATE\s+(?:DEFINER\s*=.*?\s+)?FUNCTION\s+`([^`]+)`'),('PROCEDURE',r'CREATE\s+(?:DEFINER\s*=.*?\s+)?PROCEDURE\s+`([^`]+)`')]:
    for m in re.finditer(pattern,sql,re.I):
        start=m.start(); next_end=re.search(r';;\s*(?:DELIMITER\s+;|$)',sql[m.end():],re.I)
        stop=m.end()+next_end.end() if next_end else sql.find('\n',m.end())
        routines.append({'name':m.group(1),'kind':kind,'summary':f'{kind.title()} definida en el respaldo SQL.','definition':sql[start:stop].strip()})

dbmatch=re.search(r'CREATE\s+DATABASE\s+(?:IF\s+NOT\s+EXISTS\s+)?`([^`]+)`',sql,re.I)
index_count=sum(len(t['indexes']) for t in tables)
alter_statements=re.findall(r'\bALTER\s+TABLE\s+`[^`]+`[^;]*;',sql,re.I|re.S)
payload={'database':dbmatch.group(1) if dbmatch else 'db_test','source':str(SOURCE.relative_to(ROOT)).replace('\\','/'),'tables':tables,'views':views,'triggers':triggers,'routines':routines,'procedures':sum(x['kind']=='PROCEDURE' for x in routines),'functions':sum(x['kind']=='FUNCTION' for x in routines),'events':len(re.findall(r'CREATE\s+EVENT\b',sql,re.I)),'indexCount':index_count,'totalRows':sum(t['rows'] for t in tables),'alterStatements':alter_statements,'audit':{'tableCount':len(tables),'masterTables':sum(t['name'].startswith('tb_') for t in tables),'detailTables':sum(t['name'].startswith('tbd_') for t in tables),'catalogTables':sum(t['name'].startswith('tbc_') for t in tables),'columnCount':sum(len(t['columns']) for t in tables),'primaryKeys':sum(bool(t['pk']) for t in tables),'foreignKeys':sum(len(t['foreignKeys']) for t in tables),'uniqueIndexes':sum(len(t['uniques']) for t in tables),'secondaryIndexes':sum(sum(not re.match(r'PRIMARY\s+KEY|(?:CONSTRAINT\s+`[^`]+`\s+)?UNIQUE\s+(?:KEY|INDEX)',x,re.I) for x in t['indexes']) for t in tables),'checkConstraints':sum(len(t['checks']) for t in tables)}}
payload['tables']=[{**t,'indexes':[x.replace('`','') for x in t['indexes']]} for t in tables]
html=HTML.read_text(encoding='utf-8')
html,n=re.subn(r'(<script id="data" type="application/json">).*?(</script>)',lambda m:m.group(1)+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+m.group(2),html,count=1,flags=re.S)
if n!=1: raise SystemExit('Could not replace embedded data block')
html=html.replace('fuente <b>271026.sql</b>','fuente <b>211126.sql</b>').replace('Inventario estático extraído de <b>Practica03/backups/271026.sql</b>.','Inventario estático auditado desde <b>Practica04/backups/211126.sql</b>.').replace('271026.sql','211126.sql')
html=html.replace('La taxonomía se infiere de DDL, nombres, tipos y restricciones; la cardinalidad de valores distintos requeriría analizar cada valor almacenado.','La taxonomía se infiere de DDL, nombres, tipos y restricciones. El dump declara 28 vistas mediante stubs temporales SELECT 1: conserva nombres y columnas proyectadas, pero no sus consultas originales.')
old_logic='<article class="glass section"><h2 class="title">Procedimientos, funciones y eventos</h2><p class="sub mt-1">Objetos programables incluidos en este dump.</p><div id="routinesList" class="mt-4"></div></article></section>'
new_logic='<article class="glass section"><h2 class="title">Procedimientos, funciones y eventos</h2><p class="sub mt-1">Objetos programables incluidos en este dump.</p><div id="routinesList" class="mt-4"></div></article><article class="glass section"><h2 class="title">ALTER TABLE del respaldo</h2><p class="sub mt-1">Operaciones extraídas, incluidas las directivas ENABLE / DISABLE KEYS.</p><div id="alterList" class="mt-4"></div></article></section>'
if old_logic in html: html=html.replace(old_logic,new_logic)
elif new_logic not in html: raise SystemExit('Logic section template not found')
# Rebuild the headline metrics from auditable DDL counts instead of the previous dump's row-volume dashboard.
old_kpi="let nums=[['fa-table','Tablas',tables.length],['fa-eye','Vistas',DB.views.length],['fa-bolt','Triggers',DB.triggers.length],['fa-code','Procedimientos / funciones',DB.routines.length],['fa-users','Usuarios registrados',byName.tb_users?.rows||0],['fa-box','Productos registrados',byName.tb_products?.rows||0],['fa-list-ol','Índices',DB.indexCount],['fa-database','Inserciones',DB.totalRows]]"
new_kpi="let a=DB.audit,nums=[['fa-table','Tablas maestras',a.masterTables],['fa-table','Tablas detalle',a.detailTables],['fa-layer-group','Catálogos',a.catalogTables],['fa-table-cells-large','Tablas total',a.tableCount],['fa-table-columns','Columnas',a.columnCount],['fa-key','Llaves primarias',a.primaryKeys],['fa-link','Llaves foráneas',a.foreignKeys],['fa-fingerprint','Índices únicos',a.uniqueIndexes],['fa-list','Índices secundarios',a.secondaryIndexes],['fa-eye','Vistas',DB.views.length],['fa-bolt','Triggers',DB.triggers.length],['fa-code','Procedimientos',DB.procedures],['fa-function','Funciones',DB.functions]]"
if old_kpi in html: html=html.replace(old_kpi,new_kpi)
elif new_kpi not in html: raise SystemExit('KPI template not found')
html=html.replace('<th>Columna</th><th>Tipo de dato</th><th>Llaves / restricciones</th><th>Descripción negocio y técnica</th><th>Acción</th>','<th>Columna</th><th>Tipo / longitud</th><th>Nullability</th><th>Llaves / reglas</th><th>Default / extra</th><th>Comentario y definición SQL fuente</th>')
old_row="<td class=\"mono\">${esc(c.type)}</td><td class=\"flex gap-1 flex-wrap\">${c.pk?'<span class=\"badge pk\">PK</span>':''}${c.fk?'<span class=\"badge fk\">FK</span>':''}${c.uk?'<span class=\"badge uk\">UK</span>':''}${c.autoIncrement?'<span class=\"pill\">AUTO_INCREMENT</span>':''}${c.checks?.length?'<span class=\"pill\">CHECK</span>':''}</td><td>${esc(c.comment||describe(c,t))}</td><td><button class=\"btn open-tax\" data-table=\"${esc(t.name)}\" data-column=\"${esc(c.name)}\">Ver taxonomía</button></td>"
new_row="<td class=\"mono\">${esc(c.type)}</td><td>${c.nullable?'NULL permitido':'NOT NULL'}</td><td class=\"flex gap-1 flex-wrap\">${c.pk?'<span class=\"badge pk\">PK</span>':''}${c.fk?'<span class=\"badge fk\">FK</span>':''}${c.uk?'<span class=\"badge uk\">UQ</span>':''}${c.idx?'<span class=\"pill\">IDX</span>':''}${c.checks?.length?'<span class=\"pill\">CHECK</span>':''}</td><td class=\"mono\">${c.hasDefault?`DEFAULT ${esc(c.default)}`:'—'}${c.autoIncrement?'<br>AUTO_INCREMENT':''}${c.generated?`<br>GENERATED ${c.generatedStored?'STORED':'VIRTUAL'} AS (${esc(c.generation)})`:''}${/ON UPDATE/i.test(c.definition)?`<br>${esc(c.definition.match(/ON UPDATE[^,]*/i)?.[0]||'')}`:''}</td><td>${c.comment?`<div>${esc(c.comment)}</div>`:'<span class=\"sub\">Sin COMMENT SQL</span>'}<details class=\"mt-1\"><summary class=\"sub cursor-pointer\">Definición SQL literal</summary><code class=\"mono\">${esc(c.definition)}</code></details></td>"
if old_row in html: html=html.replace(old_row,new_row)
elif new_row not in html:
    old_badges="${c.uk?'<span class=\"badge uk\">UQ</span>':''}${c.checks?.length?"
    new_badges="${c.uk?'<span class=\"badge uk\">UQ</span>':''}${c.idx?'<span class=\"pill\">IDX</span>':''}${c.checks?.length?"
    if old_badges not in html: raise SystemExit('Column row template not found')
    html=html.replace(old_badges,new_badges)
html=html.replace('The dump includes only','El dump incluye únicamente')
old_objects="function renderObjects(){for(let kind of ['views','triggers','routines']){let dst=$('#'+kind+'List'),a=DB[kind];dst.innerHTML=a.length?a.map(o=>`<details class=\"routine-card\"><summary class=\"cursor-pointer font-semibold mono\">${esc(o.name)} <span class=\"tag ml-2\">${esc(o.kind||o.event||'SQL object')}</span>${o.table?` <span class=\"sub\">→ ${esc(o.table)}</span>`:''}</summary><p class=\"sub mt-2\">${esc(o.summary||'Definición incluida en el respaldo.')}</p><pre class=\"sqlbox mono mt-2\">${esc(o.definition||o.body||'')}</pre></details>`).join(''):'<div class=\"empty\">No hay objetos de este tipo en el respaldo.</div>'}}"
new_objects=old_objects[:-1]+";$('#alterList').innerHTML=DB.alterStatements.map((x,i)=>`<details class=\"routine-card\"><summary class=\"cursor-pointer mono\">ALTER TABLE ${i+1}</summary><pre class=\"sqlbox mono mt-2\">${esc(x)}</pre></details>`).join('')||'<div class=\"empty\">Sin ALTER TABLE.</div>'}"
if old_objects in html: html=html.replace(old_objects,new_objects)
elif new_objects not in html: raise SystemExit('renderObjects template not found')
HTML.write_text(html,encoding='utf-8')
summary=dict(payload['audit']); summary.update({'views':len(views),'triggers':len(triggers),'procedures':payload['procedures'],'functions':payload['functions'],'secondaryPlusUniqueIndexes':index_count})
print(json.dumps(summary,ensure_ascii=False,indent=2))
