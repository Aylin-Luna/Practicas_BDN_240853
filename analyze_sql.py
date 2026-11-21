#!/usr/bin/env python3
"""Forensic static audit of the MySQL dump; writes schema-data.js JSON payload."""
import json,re,sys,datetime
from pathlib import Path
ROOT=Path(__file__).resolve().parent
SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'Practica04/backups/211126.sql'
raw=SOURCE.read_text(encoding='utf-8-sig')

def matching(s,start,op='(',cl=')'):
    depth=0;q=None;i=start
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\': i+=2;continue
            if c==q:
                if i+1<len(s) and s[i+1]==q:i+=2;continue
                q=None
        elif c in "'\"`":q=c
        elif c==op:depth+=1
        elif c==cl:
            depth-=1
            if depth==0:return s[start+1:i],i+1
        i+=1
    raise ValueError('unbalanced SQL')
def split_top(s):
    out=[];start=0;d=0;q=None;i=0
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\':i+=2;continue
            if c==q:
                if i+1<len(s) and s[i+1]==q:i+=2;continue
                q=None
        elif c in "'\"`":q=c
        elif c=='(':d+=1
        elif c==')':d-=1
        elif c==',' and d==0:out.append(s[start:i].strip());start=i+1
        i+=1
    out.append(s[start:].strip());return [x for x in out if x]
def tuples(s):
    out=[];i=0;q=None;d=0;start=None
    while i<len(s):
        c=s[i]
        if q:
            if c=='\\':i+=2;continue
            if c==q:
                if i+1<len(s) and s[i+1]==q:i+=2;continue
                q=None
        elif c in "'\"`":q=c
        elif c=='(':
            if d==0:start=i+1
            d+=1
        elif c==')':
            d-=1
            if d==0 and start is not None:out.append(s[start:i]);start=None
        i+=1
    return out
def statements(s):
    """Yield semicolon-terminated SQL while respecting quoting and comments."""
    i=0;start=0;q=None;line=False;block=False
    while i<len(s):
        c=s[i];n=s[i+1] if i+1<len(s) else ''
        if line:
            if c=='\n':line=False
        elif block:
            if c=='*' and n=='/':block=False;i+=1
        elif q:
            if c=='\\':i+=2;continue
            if c==q:
                if i+1<len(s) and n==q:i+=2;continue
                q=None
        elif c in "'\"`":q=c
        elif c=='-' and n=='-' and (i+2==len(s) or s[i+2].isspace()):line=True;i+=1
        elif c=='#':line=True
        elif c=='/' and n=='*':block=True;i+=1
        elif c==';':yield s[start:i+1];start=i+1
        i+=1
    if s[start:].strip():yield s[start:]
def safe_sample(row,cols):
    vals=split_top(row);o={}
    for c,v in zip(cols,vals):
        if re.search(r'pass|password|hash|token|secret|card_number|credit_card',c,re.I):o[c]='[REDACTED]'
        else:o[c]=v[:300]
    return o
def canon(v):
    v=v.strip()
    v=re.sub(r'^(?:_binary\s+|_[A-Za-z0-9]+\s+)','',v,flags=re.I)
    if v.upper()=='NULL':return None
    if len(v)>=2 and v[0] in "'\"" and v[-1]==v[0]:
        q=v[0];return v[1:-1].replace(q+q,q).replace('\\\\','\\').replace("\\'", "'").replace('\\"','"')
    return v
def table_label(n):
    x=re.sub(r'^(?:tbd_|tbc_|tb_)','',n)
    return ' '.join(w.capitalize() for w in x.split('_'))
sql=raw
tables=[]; byname={}
for m in re.finditer(r'CREATE\s+TABLE\s+`([^`]+)`\s*\(',sql,re.I):
    name=m.group(1)
    if name in byname:continue
    body,end=matching(sql,m.end()-1)
    cols=[];pk=[];unique=[];indexes=[];fks=[];checks=[]
    for part in split_top(body):
        cm=re.match(r'`([^`]+)`\s+(.+)',part,re.S)
        if cm:
            cn,definition=cm.groups();ty=re.match(r'(?is)(.+?)(?=\s+(?:NOT\s+NULL|NULL|DEFAULT|AUTO_INCREMENT|GENERATED|COMMENT|COLLATE|CHARACTER\s+SET|ON\s+UPDATE|INVISIBLE)\b|$)',definition.strip())
            dtype=(ty.group(1) if ty else definition).strip();enum=re.match(r'(?is)(enum|set)\s*\((.*)\)',dtype)
            ev=re.findall(r"'((?:[^']|'')*)'",enum.group(2)) if enum else []
            default=re.search(r'''\bDEFAULT\s+((?:_[\w]+)?'(?:[^']|'')*'|"(?:[^"]|"")*"|\([^)]*\)|[^\s,]+)''',definition,re.I)
            comment=re.search(r"\bCOMMENT\s+'((?:[^']|'')*)'",definition,re.I|re.S)
            gen=re.search(r'GENERATED\s+ALWAYS\s+AS\s*\((.*?)\)\s*(STORED|VIRTUAL)?',definition,re.I|re.S)
            cols.append(dict(name=cn,type=dtype,nullable=not bool(re.search(r'\bNOT\s+NULL\b',definition,re.I)),pk=False,fk=False,uk=False,idx=False,autoIncrement=bool(re.search(r'\bAUTO_INCREMENT\b',definition,re.I)),default=default.group(1) if default else None,hasDefault=bool(default),enumValues=[x.replace("''","'") for x in ev],checks=[],comment=comment.group(1) if comment else None,definition=f'`{cn}` {definition.strip()}',generation=gen.group(1) if gen else None,generatedStored=bool(gen and (gen.group(2) or '').upper()=='STORED')));continue
        if re.match(r'PRIMARY\s+KEY',part,re.I):pk=re.findall(r'`([^`]+)`',part);indexes.append(dict(name='PRIMARY',type='PRIMARY',columns=pk,unique=True))
        elif re.search(r'\bFOREIGN\s+KEY\b',part,re.I):
            z=re.search(r'FOREIGN\s+KEY\s*\((.*?)\)\s+REFERENCES\s+`([^`]+)`\s*\((.*?)\)',part,re.I|re.S)
            if z:
                dn=re.search(r'CONSTRAINT\s+`([^`]+)`',part,re.I);de=re.search(r'ON\s+DELETE\s+(RESTRICT|CASCADE|SET\s+NULL|NO\s+ACTION|SET\s+DEFAULT)',part,re.I);up=re.search(r'ON\s+UPDATE\s+(RESTRICT|CASCADE|SET\s+NULL|NO\s+ACTION|SET\s+DEFAULT)',part,re.I)
                fks.append(dict(name=dn.group(1) if dn else '',columns=re.findall(r'`([^`]+)`',z.group(1)),refTable=z.group(2),refColumns=re.findall(r'`([^`]+)`',z.group(3)),onDelete=de.group(1).upper() if de else 'NO ACTION',onUpdate=up.group(1).upper() if up else 'NO ACTION'))
        elif re.match(r'(?:CONSTRAINT\s+`[^`]+`\s+)?UNIQUE\s+(?:KEY|INDEX)',part,re.I):
            cs=re.search(r'\((.*?)\)',part,re.S);nm=re.search(r'UNIQUE\s+(?:KEY|INDEX)\s+`([^`]+)`',part,re.I);ix=dict(name=nm.group(1) if nm else 'UNIQUE',type='UNIQUE',columns=re.findall(r'`([^`]+)`',cs.group(1)) if cs else [],unique=True);unique.append(ix);indexes.append(ix)
        elif re.match(r'(?:CONSTRAINT\s+`[^`]+`\s+)?(?:KEY|INDEX)\b',part,re.I):
            cs=re.search(r'\((.*?)\)',part,re.S);nm=re.search(r'(?:KEY|INDEX)\s+`([^`]+)`',part,re.I);indexes.append(dict(name=nm.group(1) if nm else 'INDEX',type='INDEX',columns=re.findall(r'`([^`]+)`',cs.group(1)) if cs else [],unique=False))
        elif re.search(r'\bCHECK\s*\(',part,re.I):nm=re.search(r'CONSTRAINT\s+`([^`]+)`',part,re.I);checks.append(dict(name=nm.group(1) if nm else 'CHECK',definition=part))
    for c in cols:
        c['pk']=c['name'] in pk;c['fk']=any(c['name'] in f['columns'] for f in fks);c['uk']=any(c['name'] in x['columns'] for x in unique);c['idx']=any(c['name'] in x['columns'] and not x['unique'] for x in indexes);c['checks']=[x['definition'] for x in checks if f"`{c['name']}`" in x['definition']]
    tail=sql[end:sql.find(';',end)+1];eng=re.search(r'ENGINE\s*=\s*(\w+)',tail,re.I);coll=re.search(r'\bCOLLATE\s*=\s*([\w]+)|\bCOLLATE\s+([\w]+)',tail,re.I);ai=re.search(r'AUTO_INCREMENT\s*=\s*(\d+)',tail,re.I)
    role='Detalle/Transaccional' if name.startswith('tbd_') else ('Catálogo' if name.startswith('tbc_') else ('Auditoría' if 'log' in name.lower() else 'Maestra'))
    t=dict(name=name,logicalName=table_label(name),role=role,module=table_label(name.split('_')[1] if len(name.split('_'))>1 else name),columns=cols,pk=pk,uniques=unique,foreignKeys=fks,indexes=indexes,checks=checks,rows=0,sampleRows=[],engine=eng.group(1) if eng else None,collation=(coll.group(1) or coll.group(2)) if coll else None,autoIncrement=int(ai.group(1)) if ai else None,purpose=f'Tabla {role.lower()} para {table_label(name).lower()}; descripción funcional inferida del nombre y sus relaciones DDL.',createSql=sql[m.start():end])
    tables.append(t);byname[name]=t

insert_total=0; row_values={t['name']:[] for t in tables}
for st in statements(sql):
    m=re.match(r'\s*(INSERT|REPLACE)\s+INTO\s+`?([^`\s(]+)`?\s*(.*?)\s+VALUES\s*(.*)',st,re.I|re.S)
    if not m:continue
    kind,name,head,values=m.groups();t=byname.get(name)
    if not t:continue
    names=re.findall(r'`([^`]+)`',head.split('VALUES')[0]);names=names or [c['name'] for c in t['columns']]
    rows=tuples(values);t['rows']+=len(rows);insert_total+=len(rows)
    for row in rows:
        values_row=dict(zip(names,[canon(x) for x in split_top(row)]));row_values[name].append(values_row)
        if len(t['sampleRows'])<3:t['sampleRows'].append(safe_sample(row,names))

totalcols=sum(len(t['columns']) for t in tables);totalrows=sum(t['rows'] for t in tables)
for t in tables:
    t['rowShare']=round(t['rows']/totalrows*100,4) if totalrows else 0
    for c in t['columns']:
        raw_values={r.get(c['name']) for r in row_values[t['name']] if r.get(c['name']) is not None}
        observed=sorted(raw_values,key=lambda x:str(x))
        if c['enumValues']: c['domain']=c['enumValues'];c['domainSource']='ENUM DDL'
        elif re.search(r'pass|password|hash|token|secret|card_number|credit_card',c['name'],re.I): c['domain']=[];c['domainSource']='Omitido por sensibilidad'
        else: c['domain']=observed[:40];c['domainSource']='Valores INSERT distintos observados'+(' (muestra; dominio cardinalidad alta)' if len(observed)>40 else '')
        c['distinctObserved']=len(raw_values)
        c['description']=c['comment'] or ('Identificador principal.' if c['pk'] else ('Referencia a '+', '.join(f['refTable'] for f in t['foreignKeys'] if c['name'] in f['columns'])+'.' if c['fk'] else f'Campo {c["name"].replace("_"," ")}; significado inferido por nombre/tipo.'))
    for fk in t['foreignKeys']:
        fk['cardinality']='N:1';fk['participation']='Obligatoria' if all(not next(c for c in t['columns'] if c['name']==x)['nullable'] for x in fk['columns']) else 'Opcional'
        parent=byname.get(fk['refTable']); parent_values=set()
        if parent:
            parent_values={tuple(r.get(col) for col in fk['refColumns']) for r in row_values[fk['refTable']]}
        missing=[];checked=0
        for rr in row_values[t['name']]:
            key=tuple(rr.get(col) for col in fk['columns'])
            if any(v is None for v in key):continue
            checked+=1
            if key not in parent_values and len(missing)<8:missing.append(key)
        fk['verifiedRows']=checked;fk['orphanSamples']=[list(x) for x in missing]
        fk['integrity']=f'OK · {checked:,} referencias verificadas' if not missing else f'FALLA · referencias huérfanas detectadas (ejemplos: {missing})'

views=[]
# View definitions in this dump are commented executable stubs; capture stub select and aliases without claiming source query.
for m in re.finditer(r'/\*!50001\s+CREATE\s+VIEW\s+`([^`]+)`\s+AS\s+(.*?)\*/\s*;',sql,re.I|re.S):
    d=m.group(2).strip();views.append(dict(name=m.group(1),definition=d,columns=re.findall(r'\bAS\s+`([^`]+)`',d,re.I),baseTables=[],summary='Stub temporal de mysqldump; no contiene la consulta original de la vista.'))
triggers=[]
for m in re.finditer(r'/\*!50003\s+CREATE\s*\*/\s*/\*!50017\s+DEFINER=.*?\*/\s*/\*!50003\s+TRIGGER\s+`([^`]+)`\s+(BEFORE|AFTER)\s+(INSERT|UPDATE|DELETE)\s+ON\s+`([^`]+)`\s+FOR\s+EACH\s+ROW\s+(.*?)\*/\s*;',sql,re.I|re.S):triggers.append(dict(name=m.group(1),timing=m.group(2),event=m.group(3),table=m.group(4),definition=m.group(0)))
routines=[]
for kind in ('PROCEDURE','FUNCTION'):
 for m in re.finditer(r'CREATE\s+(?:DEFINER\s*=.*?\s+)?'+kind+r'\s+`([^`]+)`',sql,re.I):routines.append(dict(kind=kind,name=m.group(1)))
db=re.search(r'CREATE\s+DATABASE\s+(?:IF\s+NOT\s+EXISTS\s+)?`([^`]+)`',sql,re.I);use=re.search(r'\bUSE\s+`([^`]+)`',sql,re.I);ver=re.search(r'--\s*Server version\s+([^\r\n]+)',sql);gen=re.search(r'--\s*Dump completed on\s+([^\r\n]+)',sql,re.I);coll=re.search(r'DEFAULT CHARACTER SET\s+(\w+)\s+COLLATE\s+(\w+)',sql,re.I)
counts=dict(tableCount=len(tables),masterTables=sum(x['role']=='Maestra' or x['role']=='Auditoría' for x in tables),detailTables=sum(x['name'].startswith('tbd_') for x in tables),catalogTables=sum(x['name'].startswith('tbc_') for x in tables),otherTables=sum(not x['name'].startswith(('tb_','tbd_','tbc_')) for x in tables),populated=sum(x['rows']>0 for x in tables),empty=sum(x['rows']==0 for x in tables),coverage=round(sum(x['rows']>0 for x in tables)/len(tables)*100,2) if tables else 0,totalRows=totalrows,insertTupleCount=insert_total,columnCount=totalcols,avgColumns=round(totalcols/len(tables),2) if tables else 0,wideTable=max(tables,key=lambda x:len(x['columns']))['name'],largestTable=max(tables,key=lambda x:x['rows'])['name'],primaryKeys=sum(bool(x['pk']) for x in tables),foreignKeys=sum(len(x['foreignKeys']) for x in tables),uniqueIndexes=sum(len(x['uniques']) for x in tables),secondaryIndexes=sum(sum(not ix['unique'] and ix['type']!='PRIMARY' for ix in x['indexes']) for x in tables),checks=sum(len(x['checks']) for x in tables),views=len(views),triggers=len(triggers),procedures=sum(x['kind']=='PROCEDURE' for x in routines),functions=sum(x['kind']=='FUNCTION' for x in routines),indexes=sum(len(x['indexes']) for x in tables))
payload=dict(source=str(SOURCE.relative_to(ROOT)).replace('\\','/'),fileSize=SOURCE.stat().st_size,generated=gen.group(1) if gen else None,database=db.group(1) if db else (use.group(1) if use else None),usedDatabase=use.group(1) if use else None,serverVersion=ver.group(1) if ver else None,characterSet=coll.group(1) if coll else None,defaultCollation=coll.group(2) if coll else None,engine='InnoDB' if re.search(r'ENGINE\s*=\s*InnoDB',sql,re.I) else 'Mixto/No determinado',counts=counts,tables=tables,views=views,triggers=triggers,routines=routines,integrityNote='FK verificadas mediante comparación estática de las tuplas cargadas en el dump; FOREIGN_KEY_CHECKS estuvo deshabilitado durante la importación original.',verification='Conteo de tuplas INSERT/REPLACE realizado por escaneo de sentencias y paréntesis conscientes de comillas; integridad referencial verificada estáticamente; rutinas y triggers detectados en SQL fuente.')
Path(ROOT/'schema-data.js').write_text('window.SCHEMA_DATA = '+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print(json.dumps({'file':str(SOURCE),'bytes':payload['fileSize'],'counts':counts,'database':payload['database'],'version':payload['serverVersion'],'collation':payload['defaultCollation'],'viewDefinitionsCaptured':len(views)},ensure_ascii=False,indent=2))
