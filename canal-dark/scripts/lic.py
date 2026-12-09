import re,sys,urllib.request,urllib.parse,time,json
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) VideoDark/1.0"}
for f in sys.argv[1:]:
    h=urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/wiki/"+urllib.parse.quote(f),headers=UA),timeout=30).read().decode('utf-8','ignore')
    cats=re.search(r'"wgCategories":(\[[^\]]*\])',h); cats=json.loads(cats.group(1)) if cats else []
    lic=[c for c in cats if re.search(r'PD|CC|Public domain|GFDL|domain|Copyright',c,re.I)]
    url=re.search(r'https://upload\.wikimedia\.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^"?]+',h)
    print(f,'|',lic,'|',url.group(0) if url else None); time.sleep(1.5)
