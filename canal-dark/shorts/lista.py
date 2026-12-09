import glob, os
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proj/src/shorts')
fs = sorted(os.path.basename(f)[:-5] for f in glob.glob(d + '/*.json'))
v = lambda s: 's_' + s.replace('-', '_')
open(d + '/lista.ts', 'w').write(''.join(f'import {v(f)} from "./{f}.json";\n' for f in fs) + 'export const SHORTS = [' + ', '.join(map(v, fs)) + '];\n')
print(fs)
