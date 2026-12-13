from PIL import Image, ImageStat
from pathlib import Path
import json,sys
paths=sys.argv[1:] or [str(Path('screenshots')/x['name']) for x in json.loads(Path('shots.json').read_text())]
for path in paths:
    p=Path(path)
    with Image.open(p) as im:
        assert im.format=='JPEG', path
        assert im.size==(1280,720), (path,im.size)
        assert 10240<p.stat().st_size<=262144, (path,p.stat().st_size)
        assert min(ImageStat.Stat(im.convert('RGB')).stddev)>20, 'Blank or dark frame: '+path
    print(path,p.stat().st_size,'bytes; 1280x720; nonblank')
