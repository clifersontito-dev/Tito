import re,sys,urllib.request,urllib.parse
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) VideoDark/1.0"}
h=urllib.request.urlopen(urllib.request.Request("https://en.wikipedia.org/wiki/"+sys.argv[1],headers=UA),timeout=30).read().decode('utf-8','ignore')
fs=[];[fs.append(f) for f in re.findall(r'href="/wiki/(File:[^"#]+)"',h) if f not in fs and not re.search(r'(?i)flag|icon|svg|logo|symbol|emblem',f)]
for f in fs: print(' ',urllib.parse.unquote(f))
