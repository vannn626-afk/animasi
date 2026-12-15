import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 55.10
N = int(DUR * SR)
rng = np.random.default_rng(31)

def T(n): return np.arange(n) / SR
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# Procedural 3D Anatomy & Physics SFX
def whoosh(dur=.8, up=False):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 180, 900), bp(x, 1200, 4800)
    k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
    return (lo * (1 - k) + hi * k) * e * 1.2
def thud(f0=62, dur=.42, g=1.0):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 25))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
    x += lp(rng.standard_normal(n), 750) * np.exp(-t * 32) * .5
    return x * g
def heartbeat(rate_g=1.0):
    out = np.zeros(int(.65 * SR))
    place(out, thud(56, .24, .85 * rate_g), 0)
    place(out, thud(48, .24, .65 * rate_g), .21)
    return out
def sonar_ping(f=1180, dur=1.1):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.0 * t)) * np.exp(-t * 4.2) * np.minimum(1, t / .005) * .45
def electric_zap(dur=.65):
    n = int(dur * SR); t = T(n)
    crack = hp(rng.standard_normal(n), 2200) * (0.5 + .5 * np.sin(2 * np.pi * 65 * t))
    sweep = np.sin(2 * np.pi * np.cumsum(1400 * np.exp(-t * 4.5) + 180) / SR) * .35
    return (crack * .55 + sweep) * np.exp(-t * 4.5)
def power_down(dur=1.4):
    n = int(dur * SR); t = T(n)
    f = 320 * np.exp(-t * 1.6) + 55
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) * .4

sfx = np.zeros(N)
# Shot 0: falling wind whoosh (3.4s) -> sudden bed jerk thud (5.15s)
place(sfx, whoosh(1.5, False), 3.4, .55)
place(sfx, thud(58, .48, .9), 5.15)
# Shot 1: brainstem sonar alarm pings
place(sfx, sonar_ping(1180, 1.1), 7.6, .5)
place(sfx, sonar_ping(1320, 1.1), 9.2, .45)
# Shot 2: slowing heartbeats
for k, ht in enumerate([11.4, 12.6, 14.0, 15.6, 17.3]):
    place(sfx, heartbeat(0.85), ht, .5)
# Shot 3: power-down hum + low battery beep
place(sfx, power_down(1.6), 19.0, .55)
for k in range(4): place(sfx, sonar_ping(1760, .25), 22.8 + k * .65, .3)
# Shot 4: brainstem false alarm sonar + low tension riser
for k in range(4): place(sfx, sonar_ping(1046, .9), 28.3 + k * 1.6, .5)
# Shot 5: electric nerve impulses firing down spine!
place(sfx, electric_zap(.75), 36.7, .65)
place(sfx, electric_zap(.75), 39.2, .65)
place(sfx, electric_zap(.75), 41.8, .65)
# Shot 6: sudden muscle contraction thud + snap
place(sfx, thud(54, .45, .95), 45.6)
place(sfx, electric_zap(.45), 45.6, .45)
# Shot 7: startled wake-up sheet rustle + fast heartbeat
place(sfx, whoosh(.38, True), 50.2, .5)
place(sfx, thud(60, .4, .8), 50.25)
for k in range(5): place(sfx, heartbeat(1.0), 50.8 + k * .62, .55)

# Subtle atmospheric underscore pad (D minor / F major ambient)
music = np.zeros(N)
t_all = T(N)
for f, g in [(146.83, .16), (220.0, .12), (261.63, .10), (329.63, .07)]:
    music += np.sin(2 * np.pi * f * t_all * (1 + .002 * np.sin(2 * np.pi * .25 * t_all))) * g
music = lp(music, 900)

# Mix with Alfin voiceover
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
if vsr != SR: vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 80)
vo = vo / (np.max(np.abs(vo)) + 1e-9) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]

venv = lp(np.abs(VO), 6); vtrack = np.clip(venv / .05, 0, 1)
duck = 1 - .62 * vtrack
mix = VO * 1.0 + music * .18 * duck + sfx * .52
out = np.stack([mix, mix], 1)
fade = np.ones(N); fl = int(.45 * SR); fade[-fl:] = np.linspace(1, 0, fl); out *= fade[:, None]
pk = np.max(np.abs(out))
if pk > 0: out = out / pk * .89
sf.write('audio/mix.wav', out, SR)
print('audio/mix.wav written:', out.shape)
