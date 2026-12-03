import re,sys,urllib.request,urllib.parse
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) VideoDark/1.0"}
h=urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/wiki/"+urllib.parse.quote(sys.argv[1]),headers=UA),timeout=30).read().decode('utf-8','ignore')
fs=[];[fs.append(f) for f in re.findall(r'href="/wiki/(File:[^"#]+)"',h) if f not in fs]
sub=sorted(set(re.findall(r'href="/wiki/(Category:[^"#]+)"',h)))
print(len(fs),'arquivos'); [print(' ',urllib.parse.unquote(f)) for f in fs[:40]]
print('subcats:',[urllib.parse.unquote(s) for s in sub if 'Hidden' not in s][:15])
