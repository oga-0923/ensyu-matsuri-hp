# 見出しの筆文字を、サイトで使う文字だけに絞って src/fonts/ に書き出す（python3 font.py → node build.mjs）
# 元の書体（青柳衡山氏・無料）を private/ に置く
#   kouzan-gyousho.ttf … https://opentype.jp/kouzangyousho.htm
#   kouzan-mouhitu.ttf … https://opentype.jp/kouzanmouhitufont.htm
import glob
from fontTools import subset

YOMI = 'るっもの日目見'  # 行書だと読み間違えやすい字は、同じ書家の毛筆フォントを使う（style.css の unicode-range と合わせる）

def write(src, out, text):
    o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = ['*']
    f = subset.load_font(src, o)
    for t in ('gasp', 'mort'):  # 壊れた表・不要な表
        if t in f: del f[t]
    have = f.getBestCmap()
    s = subset.Subsetter(o); s.populate(text=''.join(text)); s.subset(f)
    subset.save_font(f, out, o)
    return have

text = set(''.join(open(f, encoding='utf-8').read() for f in glob.glob('docs/**/*.html', recursive=True) + ['src/i18n.mjs', 'data/photos.txt']))
text |= {chr(c) for c in range(0x20, 0x7f)} | {chr(c) for c in range(0x3041, 0x30ff)}
have = write('private/kouzan-gyousho.ttf', 'src/fonts/kouzan.woff2', text)
write('private/kouzan-mouhitu.ttf', 'src/fonts/kouzan-yomi.woff2', YOMI)
print('書体にない漢字（中国語の略字は問題なし）:', ''.join(sorted(c for c in text if '\u4e00' <= c <= '\u9fff' and ord(c) not in have)))
