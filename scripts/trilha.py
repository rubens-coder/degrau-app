"""Trilha instrumental própria da DEGRAU (gerada por código, sem direitos de terceiros).
Batida eletrônica leve em 112 BPM: bumbo, chimbal, baixo e acordes.
Uso: python3 scripts/trilha.py SAIDA.wav SEGUNDOS [semente]"""
import sys, wave
import numpy as np

SR = 44100
def env(n, a=0.005, d=0.25):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def bumbo(n):
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18)

def chimbal(n, rng):
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))  # puxa para o agudo
    return x * env(n, 0.001, 0.03) * 0.25

def nota(freq, n, forma="saw", d=0.5):
    t = np.arange(n) / SR
    if forma == "saw":
        s = 2 * (t * freq % 1) - 1
    else:
        s = np.sin(2 * np.pi * freq * t)
    return s * env(n, 0.01, d)

def gerar(seg, semente=7):
    rng = np.random.default_rng(semente)
    bpm = 112; beat = int(SR * 60 / bpm); total = int(SR * seg)
    out = np.zeros(total + SR)
    # progressão Am - F - C - G (em Hz)
    acordes = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [261.6, 329.6, 392.0], [196.0, 246.9, 293.7]]
    baixos = [110.0, 87.3, 130.8, 98.0]
    for b in range(total // beat + 1):
        i = b * beat; compasso = (b // 4) % 4
        if i >= total: break
        out[i:i + beat] += bumbo(beat) * 0.9
        h = i + beat // 2
        out[h:h + beat // 2] += chimbal(beat // 2, rng)
        if b % 2 == 1:  # palma leve no 2 e 4
            out[i:i + beat // 2] += chimbal(beat // 2, rng) * 1.6
        bn = nota(baixos[compasso], beat, "saw", 0.18) * 0.22
        out[i:i + beat] += bn
        if b % 4 == 0:
            n = beat * 4
            pad = sum(nota(f, n, "sin", 1.6) for f in acordes[compasso]) * 0.10
            out[i:i + n] += pad[: len(out) - i]
    out = out[:total]
    fade = int(SR * 1.2)
    out[:int(SR * 0.3)] *= np.linspace(0, 1, int(SR * 0.3))
    out[-fade:] *= np.linspace(1, 0, fade)
    out = out / (np.abs(out).max() + 1e-9) * 0.8
    return out

if __name__ == "__main__":
    saida, seg = sys.argv[1], float(sys.argv[2])
    sem = int(sys.argv[3]) if len(sys.argv) > 3 else 7
    x = (gerar(seg, sem) * 32767).astype(np.int16)
    st = np.stack([x, x], axis=1)
    with wave.open(saida, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    print("ok", saida)
