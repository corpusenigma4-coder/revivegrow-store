"""Análisis de comportamiento y backtest de estrategias de scalping/intradía.

Datos: velas M1 (bid) de HistData.com, hora EST fija (UTC-5) -> se convierten a UTC.
Entrenamiento (elección de parámetros): 2025.  Prueba fuera de muestra: ene-oct 2026.
"""
from __future__ import annotations

import glob
import itertools
import json
import sys
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(sys.argv[1])
OUT = Path(sys.argv[2])

INSTR = {
    #          pip     costes ida+vuelta en precio: bajo / típico / alto        valor USD por unidad de precio con 0,01 lote
    "EURUSD": {"pip": 0.0001, "cost": (0.00006, 0.00012, 0.00020), "usd": lambda dp, px: dp * 1000},
    "GBPUSD": {"pip": 0.0001, "cost": (0.00009, 0.00016, 0.00025), "usd": lambda dp, px: dp * 1000},
    "USDJPY": {"pip": 0.01, "cost": (0.008, 0.014, 0.022), "usd": lambda dp, px: dp * 1000 / px},
    "XAUUSD": {"pip": 0.1, "cost": (0.15, 0.30, 0.50), "usd": lambda dp, px: dp * 1.0},
}
TRAIN = ("2025-01-01", "2026-01-01")
TEST = ("2026-01-01", "2026-11-01")


def load(pair: str) -> pd.DataFrame:
    frames = []
    for z in sorted(glob.glob(str(DATA / f"{pair}_*.zip"))):
        with zipfile.ZipFile(z) as zf:
            name = [n for n in zf.namelist() if n.endswith(".csv")][0]
            df = pd.read_csv(zf.open(name), sep=";", header=None, names=["dt", "o", "h", "l", "c", "v"])
        frames.append(df)
    df = pd.concat(frames)
    df["dt"] = pd.to_datetime(df["dt"], format="%Y%m%d %H%M%S") + pd.Timedelta(hours=5)  # EST fijo -> UTC
    df = df.drop_duplicates("dt").sort_values("dt").set_index("dt")[["o", "h", "l", "c"]].astype(float)
    return df


def m5(df: pd.DataFrame) -> pd.DataFrame:
    r = df.resample("5min", label="left", closed="left").agg({"o": "first", "h": "max", "l": "min", "c": "last"})
    return r.dropna()


def rsi(s: pd.Series, n: int) -> pd.Series:
    d = s.diff()
    up = d.clip(lower=0).ewm(alpha=1 / n, adjust=False).mean()
    dn = (-d.clip(upper=0)).ewm(alpha=1 / n, adjust=False).mean()
    return 100 - 100 / (1 + up / dn.replace(0, np.nan))


def atr(b: pd.DataFrame, n: int = 14) -> pd.Series:
    tr = pd.concat([b.h - b.l, (b.h - b.c.shift()).abs(), (b.l - b.c.shift()).abs()], axis=1).max(axis=1)
    return tr.ewm(alpha=1 / n, adjust=False).mean()


# ---------------------------------------------------------------------------
# Simulador: entrada en la apertura de la siguiente vela M5; salidas revisadas
# minuto a minuto (M1). Si SL y TP se tocan en el mismo minuto -> cuenta el SL.
# ---------------------------------------------------------------------------
class Sim:
    def __init__(self, m1: pd.DataFrame):
        self.t = m1.index.values
        self.o, self.h, self.l, self.c = (m1[k].values for k in ("o", "h", "l", "c"))

    def run(self, signals: list[tuple], max_minutes: int) -> pd.DataFrame:
        """signals: (time_entry, dir, sl_price_offset, tp_price_offset_or_level, kind, hard_exit_time|None)"""
        trades = []
        busy_until = np.datetime64("1970-01-01")
        for ts, d, sl_off, tp, tp_is_level, hard_exit in signals:
            ts = np.datetime64(ts)
            if ts < busy_until:
                continue
            i = np.searchsorted(self.t, ts)
            if i >= len(self.t) or (self.t[i] - ts) > np.timedelta64(10, "m"):
                continue
            entry = self.o[i]
            sl = entry - d * sl_off
            tpl = tp if tp_is_level else entry + d * tp
            if d * (tpl - entry) <= 0:
                continue
            end = min(len(self.t), i + max_minutes)
            if hard_exit is not None:
                end = min(end, np.searchsorted(self.t, np.datetime64(hard_exit)))
            if end <= i:
                continue
            hh, ll = self.h[i:end], self.l[i:end]
            if d > 0:
                sl_hit, tp_hit = ll <= sl, hh >= tpl
            else:
                sl_hit, tp_hit = hh >= sl, ll <= tpl
            k_sl = np.argmax(sl_hit) if sl_hit.any() else 10**9
            k_tp = np.argmax(tp_hit) if tp_hit.any() else 10**9
            if k_sl == 10**9 and k_tp == 10**9:
                k, exit_px, why = end - 1 - i, self.c[end - 1], "tiempo"
            elif k_sl <= k_tp:
                k, exit_px, why = k_sl, sl, "SL"
            else:
                k, exit_px, why = k_tp, tpl, "TP"
            trades.append((self.t[i], d, entry, exit_px, why, k + 1))
            busy_until = self.t[min(i + k + 1, len(self.t) - 1)]
        return pd.DataFrame(trades, columns=["t", "dir", "entry", "exit", "why", "mins"])


# ------------------------------- estrategias --------------------------------

def s_bollinger(b, p):
    """Reversión a la media en la sesión asiática (22-05 UTC)."""
    k, slm, (lo, hi) = p
    mid = b.c.rolling(20).mean()
    sd = b.c.rolling(20).std()
    r, a = rsi(b.c, 14), atr(b)
    hour = b.index.hour
    sess = (hour >= 22) | (hour < 5)
    sig = []
    longs = sess & (b.c < mid - k * sd) & (r < lo)
    shorts = sess & (b.c > mid + k * sd) & (r > hi)
    nxt = b.index + pd.Timedelta(minutes=5)
    for idx in np.flatnonzero(longs.values):
        sig.append((nxt[idx], 1, slm * a.iloc[idx], mid.iloc[idx], True, None))
    for idx in np.flatnonzero(shorts.values):
        sig.append((nxt[idx], -1, slm * a.iloc[idx], mid.iloc[idx], True, None))
    return sorted(sig, key=lambda x: x[0]), 60


def s_asian_breakout(b, p):
    """Ruptura del rango asiático (00-07 UTC) entre 07 y 10 UTC; cierre a las 16 UTC."""
    slf, rr = p
    sig = []
    for day, g in b.groupby(b.index.normalize()):
        if day.dayofweek >= 5:
            continue
        rng = g.between_time("00:00", "06:55")
        if len(rng) < 60:
            continue
        hi, lo = rng.h.max(), rng.l.min()
        width = hi - lo
        win = g.between_time("07:00", "09:55")
        for ts, row in win.iterrows():
            d = 1 if row.c > hi else -1 if row.c < lo else 0
            if d:
                risk = slf * width
                sig.append((ts + pd.Timedelta(minutes=5), d, risk, rr * risk, False, day + pd.Timedelta(hours=16)))
                break
    return sig, 9 * 60


def s_ema_momentum(b, p):
    """Cruce de EMAs a favor de la tendencia (EMA200), 07-17 UTC."""
    (f, s), slm, rr = p
    ef, es, e200, a = b.c.ewm(span=f).mean(), b.c.ewm(span=s).mean(), b.c.ewm(span=200).mean(), atr(b)
    hour = b.index.hour
    sess = (hour >= 7) & (hour < 17)
    up = (ef > es) & (ef.shift() <= es.shift()) & (b.c > e200) & sess
    dn = (ef < es) & (ef.shift() >= es.shift()) & (b.c < e200) & sess
    nxt = b.index + pd.Timedelta(minutes=5)
    sig = [(nxt[i], 1, slm * a.iloc[i], rr * slm * a.iloc[i], False, None) for i in np.flatnonzero(up.values)]
    sig += [(nxt[i], -1, slm * a.iloc[i], rr * slm * a.iloc[i], False, None) for i in np.flatnonzero(dn.values)]
    return sorted(sig, key=lambda x: x[0]), 240


def s_rsi2(b, p):
    """RSI(2) en extremo a favor de la tendencia (EMA200), 07-20 UTC."""
    thr, (tpm, slm) = p
    r2, e200, a = rsi(b.c, 2), b.c.ewm(span=200).mean(), atr(b)
    hour = b.index.hour
    sess = (hour >= 7) & (hour < 20)
    lg = sess & (b.c > e200) & (r2 < thr)
    sh = sess & (b.c < e200) & (r2 > 100 - thr)
    nxt = b.index + pd.Timedelta(minutes=5)
    sig = [(nxt[i], 1, slm * a.iloc[i], tpm * a.iloc[i], False, None) for i in np.flatnonzero(lg.values)]
    sig += [(nxt[i], -1, slm * a.iloc[i], tpm * a.iloc[i], False, None) for i in np.flatnonzero(sh.values)]
    return sorted(sig, key=lambda x: x[0]), 120


STRATS = {
    "Reversión Bollinger (Asia)": (s_bollinger, list(itertools.product([2.0, 2.5], [1.0, 2.0], [(30, 70), (25, 75)]))),
    "Ruptura rango asiático (Londres)": (s_asian_breakout, list(itertools.product([0.5, 1.0], [1.0, 1.5, 2.0]))),
    "Momentum EMA + tendencia": (s_ema_momentum, list(itertools.product([(9, 21), (20, 50)], [1.5, 2.5], [1.5, 2.0]))),
    "RSI(2) extremo + tendencia": (s_rsi2, list(itertools.product([5, 10], [(1.0, 1.5), (1.0, 2.0)]))),
}


def stats(tr: pd.DataFrame, pair: str, cost: float) -> dict:
    cfg = INSTR[pair]
    if tr.empty:
        return {"trades": 0}
    gross = tr["dir"] * (tr["exit"] - tr["entry"])
    net = gross - cost
    usd = cfg["usd"](net, tr["entry"])  # por operación con 0,01 lote
    eq = usd.cumsum()
    dd = (eq - eq.cummax()).min()
    wins = usd[usd > 0].sum()
    losses = -usd[usd < 0].sum()
    return {
        "trades": int(len(tr)),
        "win_rate": round(float((net > 0).mean() * 100), 1),
        "net_pips_per_trade": round(float(net.mean() / cfg["pip"]), 2),
        "usd_total_0.01lot": round(float(usd.sum()), 2),
        "profit_factor": round(float(wins / losses), 2) if losses > 0 else None,
        "max_drawdown_usd_0.01lot": round(float(dd), 2),
        "avg_minutes": round(float(tr["mins"].mean()), 1),
    }


def behaviour(pair: str, m1: pd.DataFrame) -> dict:
    cfg = INSTR[pair]
    daily = m1.resample("1D").agg({"h": "max", "l": "min", "o": "first", "c": "last"}).dropna()
    daily = daily[daily.index.dayofweek < 5]
    b5 = m5(m1)
    r5 = (b5.h - b5.l) / cfg["pip"]
    by_hour = r5.groupby(r5.index.hour).mean().round(1)
    px = {}
    for label, (a, z) in {"2025": TRAIN, "2026_ene_oct": TEST}.items():
        seg = m1.loc[a:z]
        px[label] = {"inicio": float(seg.o.iloc[0]), "fin": float(seg.c.iloc[-1]),
                     "cambio_pct": round(float((seg.c.iloc[-1] / seg.o.iloc[0] - 1) * 100), 2)}
    typ_cost_pips = cfg["cost"][1] / cfg["pip"]
    return {
        "rango_diario_medio_pips": round(float(((daily.h - daily.l) / cfg["pip"]).mean()), 1),
        "rango_medio_vela_5min_pips": round(float(r5.mean()), 2),
        "coste_tipico_pips": round(typ_cost_pips, 2),
        "coste_vs_vela_5min_pct": round(float(typ_cost_pips / r5.mean() * 100), 1),
        "volatilidad_por_hora_utc_pips_5min": {int(k): float(v) for k, v in by_hour.items()},
        "precio": px,
    }


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    report = {"behaviour": {}, "results": []}
    for pair in INSTR:
        m1 = load(pair)
        print(f"{pair}: {len(m1):,} velas M1 {m1.index[0]} -> {m1.index[-1]}", flush=True)
        report["behaviour"][pair] = behaviour(pair, m1)
        b = m5(m1)
        sim = Sim(m1)
        for sname, (fn, grid) in STRATS.items():
            for p in grid:
                sig, maxm = fn(b, p)
                tr = sim.run(sig, maxm)
                tr["t"] = pd.to_datetime(tr["t"])
                train = tr[(tr.t >= TRAIN[0]) & (tr.t < TRAIN[1])]
                test = tr[(tr.t >= TEST[0]) & (tr.t < TEST[1])]
                row = {"pair": pair, "strategy": sname, "params": str(p)}
                for ci, cname in enumerate(("bajo", "tipico", "alto")):
                    row[f"train_{cname}"] = stats(train, pair, INSTR[pair]["cost"][ci])
                    row[f"test_{cname}"] = stats(test, pair, INSTR[pair]["cost"][ci])
                report["results"].append(row)
            print(f"   {sname}: {len(grid)} variantes", flush=True)
    (OUT / "report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False, default=str))
    print("OK")


if __name__ == "__main__":
    main()
