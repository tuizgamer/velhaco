"""As falas do trailer de 30 s, cortadas das vozes que o usuário escolheu (vozes sintéticas do Qwen3-TTS VoiceDesign, Apache 2.0; nenhuma pessoa foi gravada nem imitada).
python voz.py <pasta>   lê referencias-design/trailer/vozes/todas/ e grava <pasta>/vozes/<fala>.wav e duracoes.json (em quadros)
Precisa de: pip install numpy soundfile, e do ffmpeg em <pasta>/ffmpeg.exe"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

P = sys.argv[1]
FONTE = os.path.join(os.path.dirname(__file__), "../../referencias-design/trailer/vozes/todas")
# fala: [arquivo, de, até (s), pressa, pausa máxima (s), reforço (dB)], ...; vários pedaços são colados em ordem
FALAS = {
    "quando": [("cand3/re-3", 0.08, 3.1, 1.06, 0.14, 0)],
    "meu": [("cand3/re-3", 5.18, 7.86, 1.06, 0.2, 0)],
    "empatou": [("cand3/re-3", 8.2, 9.75, 1.06, 0.14, 0)],
    "nome": [("cand3/re-3", 10.68, 13.14, 1.06, 0.14, 0)],
    "limpo1": [("cand3/re-3", 15.22, 17.0, 1.06, 0.14, 0)],
    "limpo2": [("cand3/re-3", 17.05, 18.8, 1.06, 0.14, 0)],
    "deu1": [("cand3/regua-1", 0.6, 1.58, 1, 1, 0)],
    "deu2": [("cand3/regua-4", 0, 1.3, 1, 1, 0)],
    "deu3": [("cand3/ligeira-5", 0.04, 1.45, 1, 1, 0)],
    "gelo": [("geada/a4", 4.25, 5.44, 1, 1, 0)],
    "reta": [("cand3/regua-4", 3.4, 4.2, 1, 1, 0)],
    "eclipse": [("cand3/penumbra-6", 1.9, 2.66, 1, 0.1, 13), ("cand3/penumbra-6", 3.14, 4.2, 1, 1, 2)],  # a respiração, e a palavra
    "apressada": [("cand3/ligeira-5", 3.4, 4.75, 1, 1, 0)],
    "ladra": [("cand3/maoleve-6", 2.18, 3.66, 1.1, 0.06, 4), ("cand3/maoleve-0", 2.36, 3.64, 1.06, 1, 0)],  # a risada de uma, a palavra da outra
    "desbotada": [("cand3/anil-6", 3.98, 4.46, 1, 1, 11), ("cand3/anil-1", 3.74, 5.02, 1, 1, 4)],
    "risca": [("cand3/re-3", 13.74, 14.98, 1.06, 0.14, 0)],
}
SR = 24000

def pedaco(arq, de, ate, pressa, pausa, db):
    a, sr = sf.read(f"{FONTE}/{arq}.wav")
    ref = np.sqrt(np.mean(a[np.abs(a) > 0.05 * np.abs(a).max()] ** 2))  # o volume da voz inteira: a respiração continua baixa ao lado da palavra
    a = a[int(de * sr): int(ate * sr)] * 0.13 / ref * 10 ** (db / 20)
    q, piso = sr // 100, 0.02 * np.abs(a).max()
    mudo, fica = 0, []
    for i in range(0, len(a) - q, q):
        mudo = mudo + 1 if np.abs(a[i: i + q]).max() < piso else 0
        if mudo <= pausa * 100: fica.append(a[i: i + q])
    a = np.concatenate(fica)
    alto = np.flatnonzero(np.abs(a) > 2 * piso); a = a[max(0, alto[0] - 3 * q): alto[-1] + 8 * q]  # tira o vazio das pontas
    n = sr // 100; a[:n] *= np.linspace(0, 1, n); a[-3 * n:] *= np.linspace(1, 0, 3 * n)
    if pressa != 1:  # mais rápido sem afinar a voz
        r = subprocess.run([f"{P}/ffmpeg.exe", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={pressa}", "-f", "f32le", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
        a = np.frombuffer(r.stdout, np.float32)
    return a

if __name__ == "__main__":
    os.makedirs(f"{P}/vozes", exist_ok=True)
    dur = {}
    for nome, ps in FALAS.items():
        try: partes = [pedaco(*p) for p in ps]
        except sf.LibsndfileError as e: print("FALTA", nome, e); continue
        a = np.concatenate(partes)
        a = np.interp(np.arange(0, len(a) - 1, 0.5), np.arange(len(a)), a)
        sf.write(f"{P}/vozes/{nome}.wav", np.clip(a, -0.98, 0.98).astype(np.float32), 48000)
        dur[nome] = [round(len(p) / SR * 60) for p in partes]
    json.dump(dur, open(f"{P}/vozes/duracoes.json", "w"))
    print(dur)
