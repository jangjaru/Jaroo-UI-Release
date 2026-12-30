"""Run with Python 3 from a clone with both remote branches fetched."""
import hashlib,json,pathlib,subprocess,sys
path=pathlib.Path(__file__).resolve().parent
lock=json.loads((path/'manifest.json').read_text())
matrix=json.loads((path/'consumers.json').read_text())
if lock['version']!=matrix['version']:raise SystemExit('Asset release mismatch')
def verify(data,expected):
 if hashlib.sha256(data).hexdigest()!=expected:raise SystemExit('Asset drift: '+name)
for name,sha in lock['files'].items():verify((path/name).read_bytes(),sha)
for index,app in enumerate(matrix['apps']):
 for item in app['files']:
  name=item['path']
  data=(pathlib.Path(sys.argv[1])/str(index)/pathlib.Path(name).name).read_bytes() if len(sys.argv)>1 else subprocess.check_output(['git','show','origin/'+app['branch']+':'+name])
  verify(data,item['sha256'])
  if matrix['assetsCommit'].encode() not in data:raise SystemExit('Missing asset version: '+name)
  if item['catalog']:
   for file in ['one-ink.js','ink.js']:
    if (path/('v'+lock['version'])/file).read_bytes() not in data:raise SystemExit('Rebuild ONE INK: '+name)
  if name.endswith('.js'):subprocess.run(['node','--check'],input=data,check=True)
  print('OK',name,item['version'])
subprocess.run(['node',str(path/'check.cjs')],check=True)
