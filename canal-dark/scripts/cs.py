import re,sys,urllib.request,urllib.parse,time
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) VideoDark/1.0"}
get=lambda u: urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read().decode('utf-8','ignore')
q=sys.argv[1]
h=get("https://commons.wikimedia.org/w/index.php?"+urllib.parse.urlencode({"search":q,"ns6":1,"fulltext":1,"limit":25}))
fs=[]
for f in re.findall(r'href="/wiki/(File:[^"#]+)"',h):
    if f not in fs: fs.append(f)
for f in fs[:int(sys.argv[2]) if len(sys.argv)>2 else 12]: print(urllib.parse.unquote(f))
