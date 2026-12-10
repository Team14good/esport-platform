"""把測試指令的實際輸出畫成終端機畫面，給 F〈壹、二〉與〈貳〉當結果截圖。

輸入是實際執行時存下的輸出（保留 ANSI 顏色碼），這裡只負責排版，不改內容；
中間省略的行會明確標出「中略 N 行」。
用法：py docs/final/charts/terminal_shots.py <輸出資料夾>
  需要 <輸出資料夾>/unit.txt、vitest.txt、it.txt（指令見 SHOTS），以及本機的 Chrome 或 Edge。
"""

import html
import re
import subprocess
import sys
import tempfile
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "shots" / "F-charts"
BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]
COLORS = {31: "#f14c4c", 32: "#23d18b", 33: "#f5f543", 36: "#29b8db", 90: "#8a8a8a"}
SGR = re.compile(r"\x1b\[([0-9;]*)m")

# (輸出檔名, 截圖名, 顯示的指令, 保留前幾行, 保留後幾行)
SHOTS = [
    (
        "unit.txt",
        "result-backend-unit",
        "docker compose exec backend pytest tests/ -m unit -q --disable-warnings",
        None,
        None,
    ),
    (
        "vitest.txt",
        "result-frontend-unit",
        "docker compose exec frontend bun run test:unit",
        ("RUN", 9),
        9,
    ),
    (
        "it.txt",
        "result-integration",
        "docker compose exec backend pytest <〈貳、二、（二）〉的 12 個整合測試> -m integration -v --disable-warnings",
        None,
        None,
    ),
]


def to_html(line: str) -> str:
    out, style, pos = [], {}, 0
    for m in SGR.finditer(line):
        out.append(span(line[pos : m.start()], style))
        for code in [int(c) for c in m.group(1).split(";") if c] or [0]:
            if code == 0:
                style = {}
            elif code == 1:
                style["b"] = True
            elif code == 2:
                style["dim"] = True
            elif code == 22:
                style.pop("b", None)
                style.pop("dim", None)
            elif code == 39:
                style.pop("c", None)
            elif code in COLORS:
                style["c"] = COLORS[code]
        pos = m.end()
    out.append(span(line[pos:], style))
    return "".join(out)


def span(text: str, style: dict) -> str:
    if not text:
        return ""
    css = []
    if "c" in style:
        css.append(f"color:{style['c']}")
    if style.get("b"):
        css.append("font-weight:bold")
    if style.get("dim"):
        css.append("opacity:.65")
    body = html.escape(text)
    return f'<span style="{";".join(css)}">{body}</span>' if css else body


def pick(lines: list[str], head, tail) -> list[str]:
    plain = [SGR.sub("", s) for s in lines]
    if head is None:
        return lines
    marker, count = head
    start = next(i for i, s in enumerate(plain) if marker in s)
    end = len(lines) - tail
    kept = lines[start : start + count]
    skipped = end - (start + count)
    note = f"\x1b[90m   ⋯（中略 {skipped} 行：其餘測試檔的逐項結果）\x1b[39m"
    return kept + ["", note, ""] + lines[end:]


def main(src: Path) -> None:
    browser = next(b for b in BROWSERS if Path(b).exists())
    OUT.mkdir(parents=True, exist_ok=True)
    for name, shot, command, head, tail in SHOTS:
        lines = (src / name).read_text(encoding="utf-8").rstrip("\n").split("\n")
        lines = [s for s in pick(lines, head, tail)]
        while lines and not SGR.sub("", lines[0]).strip():
            lines.pop(0)
        rows = [f'<span style="color:#23d18b">$</span> {html.escape(command)}'] + [
            to_html(s) for s in lines
        ]
        height = 36 + 19 * len(rows) + 24
        # 寬度依最長一行（全形字算兩格），縮到 A4 時字才不會太小
        longest = max(
            sum(2 if ord(ch) > 0x2E80 else 1 for ch in SGR.sub("", s))
            for s in [command, *lines]
        )
        width = min(1180, int(longest * 7.6) + 48)
        page = (
            "<!DOCTYPE html><meta charset=utf-8><style>"
            "html,body{margin:0;background:#1e1e1e}"
            ".bar{height:26px;background:#2d2d2d;display:flex;align-items:center;gap:7px;padding-left:12px}"
            ".bar i{width:11px;height:11px;border-radius:50%;display:inline-block}"
            "pre{margin:0;padding:10px 14px;color:#d4d4d4;"
            'font:12.5px/19px "Cascadia Mono",Consolas,"Microsoft JhengHei",monospace;white-space:pre}'
            "</style><div class=bar><i style=background:#ff5f56></i><i style=background:#ffbd2e></i>"
            "<i style=background:#27c93f></i></div><pre>" + "\n".join(rows) + "</pre>"
        )
        with tempfile.TemporaryDirectory() as tmp:
            page_path = Path(tmp) / "t.html"
            page_path.write_text(page, encoding="utf-8")
            subprocess.run(
                [
                    browser,
                    "--headless=new",
                    "--hide-scrollbars",
                    "--force-device-scale-factor=2",
                    f"--window-size={width},{height}",
                    f"--screenshot={OUT / (shot + '.png')}",
                    page_path.as_uri(),
                ],
                check=True,
                capture_output=True,
            )
        print(shot, len(rows), "行")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
