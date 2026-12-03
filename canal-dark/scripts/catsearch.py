import re,sys,urllib.request,urllib.parse
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) VideoDark/1.0"}
h=urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/index.php?"+urllib.parse.urlencode({"search":sys.argv[1],"ns14":1,"fulltext":1,"limit":8}),headers=UA),timeout=30).read().decode('utf-8','ignore')
seen=[];[seen.append(c) for c in re.findall(r'href="/wiki/(Category:[^"#]+)"[^>]*data-serp-pos',h) if c not in seen]
r=re.findall(r'<a href="/wiki/(Category:[^"#]+)" title="[^"]+" data-serp-pos="\d+">.*?</a>.*?(\d+ (?:members|files|member))?',h)
for c in seen: print(urllib.parse.unquote(c))
