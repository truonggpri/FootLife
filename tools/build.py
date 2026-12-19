"""Ghép mã nguồn FootLife thành một tệp HTML độc lập.

    python3 tools/build.py              # ghi dist/footlife.html
    python3 tools/build.py -o duong/dan.html

Đọc index.html, chèn trực tiếp mọi <link rel=stylesheet> và <script src> theo đúng thứ tự,
đổi phông chữ trong css/fonts.css thành data URI. Tệp kết quả chạy được khi mở trực tiếp,
không cần máy chủ hay mạng.
"""
import argparse
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r'<link rel=stylesheet href="([^"]+)">')
SCRIPT = re.compile(r'<script src="([^"]+)"></script>')
FONT = re.compile(r"url\(\.\./(fonts/[^)]+\.woff2)\)")


def inline_fonts(css):
    def data_uri(m):
        data = base64.b64encode((ROOT / m.group(1)).read_bytes()).decode("ascii")
        return f"url(data:font/woff2;base64,{data})"

    return FONT.sub(data_uri, css)


def build():
    lines = (ROOT / "index.html").read_text(encoding="utf-8").splitlines()
    head, markup, styles, scripts = lines[0], [], [], []
    for line in lines[1:]:
        if m := LINK.fullmatch(line):
            styles.append(m.group(1))
        elif m := SCRIPT.fullmatch(line):
            scripts.append(m.group(1))
        elif line != "</html>":
            markup.append(line)
    if not styles or not scripts:
        raise SystemExit("index.html không có <link> hoặc <script src> nào")

    css = "".join(inline_fonts((ROOT / p).read_text(encoding="utf-8")) for p in styles)
    js = "".join((ROOT / p).read_text(encoding="utf-8") for p in scripts)
    return "\n".join([head, "<style>", css + "</style>", *markup, "<script>", js + "</script></html>"]) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "dist" / "footlife.html")
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(build(), encoding="utf-8")
    print(f"Đã ghi {args.output} ({args.output.stat().st_size:,} byte)")


if __name__ == "__main__":
    main()
