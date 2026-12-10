"""F〈肆、效能或壓力測試〉的圖表。

原始 Locust HTML 報表沒有保留，這裡的數字全部抄自 F〈肆〉的表格（來源為 scripts/load/README.md，
2026-11-25 實測），只重新繪製，不另外推算。
執行：py docs/final/charts/load_charts.py（需要 matplotlib），輸出到 docs/final/shots/F-charts/。
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "shots" / "F-charts"
OUT.mkdir(parents=True, exist_ok=True)

BLUE, ORANGE = "#257de0", "#f47230"
INK, INK2, GRID = "#191919", "#666666", "#e6e6e6"
plt.rcParams.update(
    {
        "font.family": ["Microsoft JhengHei", "sans-serif"],
        "font.size": 10,
        "axes.edgecolor": INK2,
        "axes.labelcolor": INK,
        "axes.titlesize": 11,
        "axes.titleweight": "bold",
        "axes.titlelocation": "left",
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "axes.axisbelow": True,
        "grid.color": GRID,
        "grid.linewidth": 0.8,
        "xtick.color": INK2,
        "ytick.color": INK2,
        "legend.frameon": False,
        "lines.linewidth": 2,
    }
)
NOTE = "資料：2026-11-25 實測（scripts/load/README.md），原始 Locust 報表未保留"


def save(fig, name):
    fig.text(0.01, 0.01, NOTE, fontsize=7.5, color=INK2)
    fig.savefig(OUT / f"{name}.png", dpi=200)
    plt.close(fig)


def threshold(ax, y=1000, label="判定門檻 p95 = 1 秒"):
    ax.axhline(y, color=INK2, linewidth=1, linestyle=(0, (4, 3)))
    ax.annotate(label, (0, y), xycoords=("axes fraction", "data"), xytext=(4, 4),
                textcoords="offset points", fontsize=8, color=INK2)


# 1. 觀眾輪詢：延遲隨人數
viewers = [25, 50, 75, 100, 150, 200]
p50 = [50, 52, 52, 69, 270, 32000]
p95 = [83, 97, 120, 180, 900, 60000]
fig, ax = plt.subplots(figsize=(6.3, 3.2))
ax.plot(viewers, p95, color=BLUE, marker="o", markersize=5, label="p95")
ax.plot(viewers, p50, color=ORANGE, marker="o", markersize=5, label="p50")
ax.set_yscale("log")
ax.set_yticks([50, 100, 300, 1000, 3000, 10000, 60000])
ax.set_yticklabels(["50", "100", "300", "1 秒", "3 秒", "10 秒", "60 秒"])
ax.set_xticks(viewers)
ax.set_xlabel("同時觀眾數")
ax.set_ylabel("回應時間（對數刻度）")
ax.set_title("觀眾輪詢：回應時間與觀眾數")
threshold(ax)
ax.annotate("150 人 p95 900 ms", (150, 900), xytext=(-110, 14), textcoords="offset points",
            fontsize=8, color=INK, arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.8})
ax.annotate("200 人：69.1% 回 500", (200, 60000), xytext=(-125, -4), textcoords="offset points",
            fontsize=8, color=INK)
ax.legend(loc="upper left", bbox_to_anchor=(0, 0.92))
fig.tight_layout(rect=(0, 0.04, 1, 1))
save(fig, "load-viewers-latency")

# 2. 觀眾輪詢：backend 與 db 的 CPU
cpu_backend = [44, 46, 75, 94, 131, 71]
cpu_db = [8, 33, 26, 18, 35, 11]
fig, ax = plt.subplots(figsize=(6.3, 3.0))
ax.plot(viewers, cpu_backend, color=BLUE, marker="o", markersize=5, label="backend")
ax.plot(viewers, cpu_db, color=ORANGE, marker="o", markersize=5, label="db")
ax.axhline(100, color=INK2, linewidth=1, linestyle=(0, (4, 3)))
ax.annotate("單一核心 100%", (1, 100), xycoords=("axes fraction", "data"), xytext=(-4, 4),
            textcoords="offset points", fontsize=8, color=INK2, ha="right")
ax.annotate("200 人：連線池耗盡，CPU 反而下降", (200, 71), xytext=(-190, -26),
            textcoords="offset points", fontsize=8, color=INK,
            arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.8})
ax.set_xticks(viewers)
ax.set_ylim(0, 165)
ax.set_xlabel("同時觀眾數")
ax.set_ylabel("CPU 峰值（%）")
ax.set_title("觀眾輪詢：各階的 CPU 峰值")
ax.legend(loc="upper left", ncol=2)
fig.tight_layout(rect=(0, 0.04, 1, 1))
save(fig, "load-viewers-cpu")

# 3. 登入尖峰：p95 隨同時登入人數
logins = [5, 10, 20, 30, 40, 50]
login_p95 = [390, 620, 860, 930, 990, 3200]
login_p50 = [280, 340, 380, 570, 740, 2000]
fig, ax = plt.subplots(figsize=(6.3, 3.0))
ax.plot(logins, login_p95, color=BLUE, marker="o", markersize=5, label="p95")
ax.plot(logins, login_p50, color=ORANGE, marker="o", markersize=5, label="p50")
threshold(ax)
ax.annotate("40 人 p95 990 ms", (40, 990), xytext=(-105, 22), textcoords="offset points",
            fontsize=8, color=INK, arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.8})
ax.set_xticks(logins)
ax.set_ylim(0, 3500)
ax.set_xlabel("同時登入人數")
ax.set_ylabel("回應時間（ms）")
ax.set_title("登入尖峰：回應時間與同時登入人數")
ax.legend(loc="upper left", bbox_to_anchor=(0, 0.9))
fig.tight_layout(rect=(0, 0.04, 1, 1))
save(fig, "load-login-latency")

# 4. 800 人壓垮後的恢復過程（兩個量尺不同，分成上下兩張共用時間軸）
after = [75, 105, 192, 281, 369, 457, 545, 565]  # 停止加壓後的秒數
idle = [15, 15, 15, 15, 15, 15, 15, 0]
timeouts = [173, 213, 333, 453, 573, 693, 792, 824]
fig, (a1, a2) = plt.subplots(2, 1, figsize=(6.3, 3.9), sharex=True,
                             gridspec_kw={"height_ratios": [1, 1.3]})
a1.step(after, idle, where="post", color=BLUE)
a1.plot(after, idle, "o", color=BLUE, markersize=4)
a1.set_ylim(-1, 18)
a1.set_yticks([0, 5, 10, 15])
a1.set_ylabel("連線數")
a1.set_title("800 人壓垮後：idle in transaction 連線數（池上限 15）")
a1.annotate("9 分 25 秒：對戰表恢復 200", (565, 0), xytext=(-170, 14), textcoords="offset points",
            fontsize=8, color=INK, arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.8})
a2.plot(after, timeouts, color=ORANGE, marker="o", markersize=4)
a2.set_ylim(0, 900)
a2.set_ylabel("累計筆數")
a2.set_title("累計連線池逾時錯誤（約每 29 秒增加 40 筆）")
a2.set_xticks([0, 120, 240, 360, 480, 600])
a2.set_xticklabels(["0", "2 分", "4 分", "6 分", "8 分", "10 分"])
a2.set_xlim(0, 620)
a2.set_xlabel("停止加壓後的時間")
fig.tight_layout(rect=(0, 0.04, 1, 1))
save(fig, "load-recovery")

# 5. 對照實驗：每秒請求數
labels = ["原樣（池 5＋10、執行緒 40）", "A：連線池放大到 40", "B：執行緒池放大到 1,000"]
rps = [1.5, 1.5, 70]
fig, ax = plt.subplots(figsize=(6.3, 2.6))
bars = ax.barh(labels[::-1], rps[::-1], color=BLUE, height=0.5)
for b, text in zip(bars, ["70 RPS，錯誤率 1.3%", "1.5 RPS，錯誤率 65%", "1.4～1.5 RPS，錯誤率 75%～77%"]):
    ax.annotate(text, (b.get_width(), b.get_y() + b.get_height() / 2),
                xytext=(5, 0), textcoords="offset points", va="center", fontsize=8.5, color=INK)
ax.set_xlim(0, 100)
ax.tick_params(axis="y", labelsize=9)
ax.grid(axis="y", visible=False)
ax.set_xlabel("每秒請求數（RPS；原樣為 1.4～1.5，長條畫 1.5）")
ax.set_title("對照實驗：觀眾 800 人 90 秒的每秒請求數", loc="left")
fig.tight_layout(rect=(0, 0.04, 1, 1))
save(fig, "load-control")
print("ok", sorted(p.name for p in OUT.glob("*.png")))
