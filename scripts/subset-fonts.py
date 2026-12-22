"""픽셀 글꼴에서 쓰는 글자만 남겨 src/shared/ui/fonts/ 에 쓴다. 원본은 npm 의 galmuri 2.40.3 이다(OFL).

글자를 더해 테스트가 "글꼴에 없는 글자"를 알리면 다시 돌린다.
사용법: python3 scripts/subset-fonts.py <galmuri 패키지의 dist 폴더>   (fonttools 가 필요하다)
"""
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1])
OUT = ROOT / "src/shared/ui/fonts"

# 픽셀 글꼴이 그리는 글은 화면 코드와 규칙 제목에만 있다. 책의 본문은 Pretendard 다.
sources = [*(ROOT / "src").rglob("*.ts"), *(ROOT / "src").rglob("*.tsx"), ROOT / "content/rules.toml"]
used = {char for path in sources for char in path.read_text(encoding="utf-8") if char.isprintable()}
used |= {chr(code) for code in range(0x20, 0x7F)}

for name in ("Galmuri11", "Galmuri11-Bold"):
    options = subset.Options(flavor="woff", layout_features=["*"])
    font = subset.load_font(str(SOURCE / f"{name}.ttf"), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[ord(char) for char in used])
    subsetter.subset(font)
    subset.save_font(font, str(OUT / f"{name}.woff"), options)
    kept = sorted(font.getBestCmap())
    print(name, len(kept), "글자", (OUT / f"{name}.woff").stat().st_size, "바이트")

(OUT / "characters.txt").write_text("".join(map(chr, kept)) + "\n", encoding="utf-8")
