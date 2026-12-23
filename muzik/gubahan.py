"""13 lagu gubahan asal untuk game JawiZ. Setiap fungsi memulangkan campuran stereo yang berulang tanpa sambungan."""
from enjin import *
R4 = lambda n: range(n)

def kereta():  # Kereta Api Huruf: country, dram seperti roda di atas rel
    s = Lagu(112, 16); K = "G G C G G Em D D C C G Em C D G G".split()
    for b, k in enumerate(K):
        a, n = kod(k, 43); v = dekat(n, 64)
        for i in (0, 8): s.not_("bes", "besakustik", a - 12 if a > 48 else a, b * 16 + i, 5, .8) if i == 0 else s.not_("bes", "besakustik", (a - 12 if a > 48 else a) + 7 - (12 if a + 7 > 50 else 0), b * 16 + i, 5, .7)
        r = [v[0], v[1], v[2], v[0] + 12, v[1], v[2], v[0] + 12, v[1]]
        for i in range(16): s.not_("banjo", "banjo", r[(i * 3 + b) % 8], b * 16 + i, 2, .26 if i % 4 else .36, .35)
        for i in (4, 12): [s.not_("gitar", "gitar", x, b * 16 + i, 2, .2, -.35) for x in v]
    s.melodi("lagu", "harmonika", "r:2 D5:2 G5:4 B5:4 A5:2 G5:2 | D5:8 r:4 B4:2 D5:2 | E5:4 G5:4 A5:2 G5:2 E5:4 | D5:12 r:4 | r:2 D5:2 G5:4 B5:4 D6:4 | B5:4 G5:4 E5:4 G5:4 | A5:6 B5:2 A5:4 F#5:4 | D5:12 r:4", 0, .4)
    s.melodi("lagu", "harmonika", "E5:4 E5:2 G5:2 C6:4 B5:2 A5:2 | G5:6 E5:2 C5:8 | D5:4 G5:4 B5:4 D6:4 | B5:8 G5:8 | C6:4 B5:2 A5:2 G5:4 E5:4 | F#5:4 A5:4 D6:4 C6:4 | B5:4 G5:2 A5:2 G5:8 | r:16", 8, .42)
    s.dram(R4(16), kick="x.......x.......", berus="..-.x.-...-.x.-.", berus2="ooxooxoxooxooxox", chuf="x.o.x.o.x.o.x.o.")
    for m in (67, 71, 74): s.not_("wisel", "organ", m, 15 * 16 + 4, 3, .22); s.not_("wisel", "organ", m, 15 * 16 + 8, 6, .22)
    s.fx("lagu", .16, .12); s.fx("banjo", .1); s.fx("wisel", .5, .2)
    return s.campur(lagu=.85, dram=.5, bes=1, banjo=.9, wisel=.6)

def pengembaraan():  # Pengembaraan Jawi: seruling, bonang, gong dan kompang
    s = Lagu(96, 16); K = "Dm Dm C Dm F F C Dm Dm Bb C Am Bb C Dm Dm".split()
    for b, k in enumerate(K):
        a, n = kod(k, 38); v = dekat(n, 62)
        s.not_("bes", "bes", a if a < 46 else a - 12, b * 16, 7, .7); s.not_("bes", "bes", a if a < 46 else a - 12, b * 16 + 10, 4, .5)
        for i in range(0, 16, 2): s.not_("bonang", "bonang", v[(i // 2) % 3] + (12 if i % 8 == 6 else 0), b * 16 + i, 2, .3, -.4)
        for i in range(1, 16, 2): s.not_("bonang", "bonang", v[(i // 2 + 1) % 3] + 12, b * 16 + i, 1, .17, .4)
        for m in v: s.not_("pad", "padlembut", m, b * 16, 15, .1)
    for b in (0, 4, 8, 12): s.not_("gong", "gong", 38, b * 16, 16, .55)
    s.melodi("lagu", "seruling", "r:4 A5:4 D6:6 C6:2 | A5:8 G5:4 A5:4 | G5:6 E5:2 C5:4 E5:4 | D5:12 r:4 | C6:6 A5:2 F5:4 G5:4 | A5:8 C6:4 D6:4 | C6:4 G5:4 A5:2 G5:2 E5:4 | D5:12 r:4", 0, .4, .1)
    s.melodi("lagu", "seruling", "D6:6 E6:2 F6:4 E6:2 D6:2 | D6:8 Bb5:4 D6:4 | C6:6 D6:2 E6:4 C6:4 | A5:12 r:4 | Bb5:4 D6:4 F6:4 D6:4 | E6:4 C6:4 G5:4 C6:4 | A5:2 C6:2 D6:12 | r:16", 8, .4, .1)
    s.dram(R4(16), dung="x..x..x.x...x...", tak="..o..o.o..o.o.oo", shaker="-.o.-.o.-.o.-.o.")
    s.dram((7, 15), dung="........x.x.x.x.", tak="xoxoxoxo.x.x.x.x")
    s.fx("lagu", .4, .18); s.fx("bonang", .3, .14); s.fx("gong", .3); s.fx("dram", .12)
    return s.campur(lagu=.8, dram=.7, bes=.9, pad=1)

def hujan():  # Hujan Suku Kata: lo-fi lembut, titisan kotak muzik
    s = Lagu(82, 12, ayun=.18); K = "Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 G Em7 Am7 Dm7 G Cmaj7 Cmaj7".split(); r = np.random.default_rng(11)
    for b, k in enumerate(K):
        a, n = kod(k, 41 if k[0] in "FG" else 48); v = dekat(n, 62)
        for i, d, q in ((0, 6, .24), (7, 3, .15), (10, 5, .2)): [s.not_("kunci", "rhodes", m, b * 16 + i, d, q, -.2) for m in v]
        a = a - 12 if a > 43 else a
        s.not_("bes", "bes", a, b * 16, 6, .75); s.not_("bes", "bes", a + 7 if a < 40 else a, b * 16 + 10, 4, .55)
        for i in range(0, 16, 2):
            if r.random() < .5: s.not_("titis", "kotak", r.choice([72, 74, 76, 79, 81, 84, 88]), b * 16 + i, 2, .1 + .1 * r.random(), r.uniform(-.8, .8))
    s.melodi("lagu", "kalimba", "r:4 A4:2 C5:2 E5:4 G5:4 | E5:6 D5:2 B4:8 | r:2 D5:2 F5:4 A5:4 F5:4 | E5:12 r:4 | A5:4 G5:2 E5:2 C5:4 E5:4 | D5:8 B4:4 D5:4 | E5:4 G5:4 B5:4 G5:4 | A5:12 r:4 | F5:4 A5:4 D6:4 C6:2 A5:2 | B5:6 G5:2 D5:8 | E5:4 G5:2 E5:2 C5:8 | r:16", 0, .5, .1)
    s.dram(R4(12), kicklembut="x......x..x.....", rim="....x.......x...", hat="o.-.o.-.o.-.o.--")
    h = tapis(putih(s.N), 1800, 7000); s.bus("hujan")[:] = np.stack([h, np.roll(h, 9001)], 1) * .012
    for _ in range(46): s.taruh("titis2", DRAM["titis"], r.random() * s.N / SR, .05 + .08 * r.random(), r.uniform(-1, 1))
    s.fx("lagu", .35, .22); s.fx("titis", .5, .3); s.fx("titis2", .5); s.fx("kunci", .2)
    return s.campur(dram=.75, bes=.85, lagu=.95)

def lompat():  # Lompat Jawi: cip permainan lama
    s = Lagu(144, 20); K = "C G Am F C G F G C E Am F Dm G C C Am F G G".split()
    for b, k in enumerate(K):
        a, n = kod(k, 48); v = dekat(n, 64)
        for i in range(0, 16, 2): s.not_("bes", "segitiga", a - 12 + (12 if i % 4 == 2 else 0), b * 16 + i, 1.6, .75)
        for i in range(16): s.not_("arp", "cip2", (v + [v[0] + 12])[i % 4] , b * 16 + i, 1, .11, .45)
    s.melodi("lagu", "cip", "E5:2 G5:2 C6:2 G5:2 E5:4 C5:4 | D5:2 G5:2 B5:2 G5:2 D5:4 r:4 | C6:3 B5:1 A5:2 E5:2 C5:4 E5:4 | F5:2 A5:2 C6:4 A5:4 r:4 | E5:2 G5:2 C6:2 E6:2 D6:4 C6:4 | B5:2 D6:2 G5:4 B5:4 r:4 | A5:2 C6:2 F6:2 E6:2 D6:2 C6:2 A5:2 C6:2 | B5:4 D6:4 G5:8", 0, .5, -.15)
    s.melodi("lagu", "cip", "E6:2 r:1 E6:1 r:2 E6:2 C6:2 E6:2 G6:4 | G#5:2 B5:2 E6:4 D6:2 B5:2 G#5:4 | A5:2 C6:2 E6:2 C6:2 A5:4 r:4 | F5:2 A5:2 C6:2 A5:2 F6:4 E6:4 | D6:3 E6:1 F6:2 D6:2 A5:4 D6:4 | B5:2 D6:2 G6:4 F6:2 D6:2 B5:4 | C6:4 E5:2 G5:2 C6:8 | r:16", 8, .5, -.15)
    s.melodi("lagu", "cip2", "A5:1 C6:1 E6:1 C6:1 A5:1 C6:1 E6:1 C6:1 A5:1 C6:1 E6:1 A6:1 E6:1 C6:1 A5:2 | F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 C6:1 F6:1 C6:1 A5:1 F5:2 | G5:1 B5:1 D6:1 B5:1 G5:1 B5:1 D6:1 B5:1 G5:1 B5:1 D6:1 G6:1 D6:1 B5:1 G5:2 | G5:2 A5:2 B5:2 C6:2 D6:2 E6:2 F6:2 B5:2", 16, .55, -.15)
    s.dram(R4(20), kick="x.....x.x.......", cip_s="....x.......x...", cip_h="o.o.o.o.o.o.o.oo")
    s.dram((7, 15, 19), cip_s="........o.o.xxxx")
    s.fx("lagu", .06, .16, 3)
    return s.campur(dram=.8, bes=.75, lagu=1.15)

def tarik():  # Tarik Tali: joget, tiga lawan dua
    s = Lagu(126, 24, 4, 3); K = "D D A7 D D G A7 D G G D Bm Em A7 D D Bm Bm Em A7 G A7 D D".split()
    for b, k in enumerate(K):
        a, n = kod(k, 45); v = dekat(n, 64); a = a - 12 if a > 48 else a
        for i, m in ((0, a), (4, a + 7 if a < 43 else a - 5), (6, a), (9, a + 7 if a < 43 else a - 5)): s.not_("bes", "besakustik", m, b * 12 + i, 2.6, .75)
        for i in (2, 5, 8, 11): [s.not_("gitar", "ukulele", x, b * 12 + i, 1.5, .2, .4) for x in v]
    s.melodi("lagu", "akordion", "A5:2 F#5:1 D5:2 F#5:1 A5:3 D6:3 | B5:2 A5:1 F#5:3 A5:6 | G5:2 E5:1 C#5:2 E5:1 G5:3 B5:3 | A5:2 G5:1 F#5:3 D5:6 | A5:2 F#5:1 D5:2 F#5:1 A5:3 D6:3 | D6:2 B5:1 G5:3 B5:6 | A5:2 G5:1 E5:2 C#5:1 E5:3 G5:3 | F#5:3 E5:3 D5:6", 0, .42, -.1)
    s.melodi("lagu", "akordion", "B5:2 D6:1 G5:2 B5:1 D6:3 G5:3 | B5:3 A5:3 G5:6 | F#5:2 A5:1 D6:2 A5:1 F#5:3 A5:3 | B5:9 r:3 | G5:2 B5:1 E6:2 B5:1 G5:3 E5:3 | A5:2 C#6:1 E6:2 C#6:1 A5:3 G5:3 | F#5:3 A5:3 D6:6 | r:12", 8, .42, -.1)
    s.melodi("lagu", "klarinet", "F#5:6 B5:6 | D6:3 C#6:3 B5:6 | E5:3 G5:3 B5:3 E6:3 | C#6:6 A5:6 | B5:3 D6:3 G5:3 B5:3 | A5:3 C#6:3 E6:3 C#6:3 | D6:3 A5:3 D6:6 | r:12", 16, .45, .1)
    s.dram(R4(24), dung="x..x..x..x.x", tak="..o.x...o.x.", kayu="o.oo.oo.oo.o", tepuk="...o.....o..")
    s.dram((7, 15, 23), dung="x.x.x.x.xxxx", tak="xoxoxoxoxoxo")
    s.fx("lagu", .16, .06, 3); s.fx("dram", .1)
    return s.campur(dram=.72, bes=.95, lagu=.85, gitar=.9)

def pancing():  # Pancing Jawi: reggae santai di tepi tasik
    s = Lagu(80, 12); K = "F Bb C F F Dm Gm C Bb C F F".split()
    BS = {0: [0, 0, 7, 12], 1: [0, 7, 0, 4]}
    for b, k in enumerate(K):
        a, n = kod(k, 41 if k[0] in "FG" else 36); v = dekat(n, 65); m3 = 3 if "m" in k else 4
        for i, q, d in ((2, 0, 3), (6, 0, 1.6), (8, m3, 1.6), (10, 7, 3), (14, 7, 1.6)): s.not_("bes", "bes", a + q, b * 16 + i, d, .85)
        for i in (4, 12): [s.not_("skank", "organ", x, b * 16 + i, 1.3, .3, -.35) for x in v]
        for i in (2, 6, 10, 14): [s.not_("skank2", "ukulele", x + 12, b * 16 + i, 1, .17, .35) for x in v]
    s.melodi("lagu", "besi", "C5:2 F5:2 A5:4 C6:2 A5:2 F5:4 | D6:4 Bb5:2 D6:2 F6:8 | E6:2 C6:2 G5:4 C6:2 Bb5:2 G5:4 | A5:8 F5:4 r:4 | C5:2 F5:2 A5:4 C6:4 F6:4 | F6:4 D6:4 A5:8 | Bb5:2 D6:2 G6:4 F6:2 D6:2 Bb5:4 | C6:12 r:4", 0, .5, .12)
    s.melodi("lagu", "besi", "D6:2 D6:2 Bb5:4 D6:2 F6:2 D6:4 | E6:2 E6:2 C6:4 G5:4 C6:4 | A5:4 C6:2 A5:2 F5:8 | r:16", 8, .5, .12)
    s.dram(R4(12), kick="........x.......", rim="........x.......", hat="o.-.o.-.o.-.o.-.", conga="..o.....o...o...", conga2="......o.......oo")
    r = np.random.default_rng(5)
    for _ in range(18): f = r.uniform(500, 900); t = masa(.09); s.taruh("air", hujung(np.sin(2 * np.pi * (f * t + 3200 * t * t)) * np.exp(-t / .03)), r.random() * s.N / SR, .12, r.uniform(-.9, .9))
    s.fx("lagu", .22, .2); s.fx("skank", .12, .2, 3); s.fx("air", .5)
    return s.campur(dram=.8, bes=1, lagu=.75, air=.6)

def menara():  # Menara Imbuhan: swing 12 bar untuk kerja kren
    s = Lagu(136, 24, 4, 3); K = "C7 F7 C7 C7 F7 F7 C7 A7 Dm7 G7 C7 G7".split() * 2
    for b, k in enumerate(K):
        a, n = kod(k, 36 if k[0] not in "FGA" else 29); v = dekat(n[1:], 63); m3 = 3 if "m" in k else 4; nx = kod(K[(b + 1) % 24], 36 if K[(b + 1) % 24][0] not in "FGA" else 29)[0]
        jalan = [a, a + m3, a + 7, nx - 1 if nx > a + 7 or abs(nx - a) > 8 else nx + 1] if b % 2 == 0 else [a, a + 12, a + 7, nx + 2 if nx < a + 6 else nx - 1]
        for i, m in enumerate(jalan): s.not_("bes", "besakustik", m, b * 12 + i * 3, 2.8, .85)
        for i, q in ((0, .2), (5, .26)) if b % 2 == 0 else ((3, .18), (8, .24)): [s.not_("piano", "piano", x, b * 12 + i, 1.4, q, -.3) for x in v]
    M = "r:3 G4:2 A4:1 C5:2 D5:1 E5:3 | Eb5:2 D5:1 C5:3 A4:6 | r:3 G4:2 A4:1 C5:2 E5:1 G5:3 | E5:2 D5:1 C5:3 r:6 | r:3 C5:2 D5:1 F5:2 A5:1 C6:3 | A5:2 F5:1 Eb5:3 C5:6 | r:3 E5:2 G5:1 A5:2 G5:1 E5:3 | C#5:3 E5:3 G5:6 | F5:2 E5:1 D5:2 C5:1 A4:3 D5:3 | B4:2 D5:1 F5:2 G5:1 B5:6 | C6:2 G5:1 E5:3 C5:6 | r:12"
    s.melodi("lagu", "vibra", M, 0, .42, .2)
    s.melodi("lagu", "klarinet", "E5:3 G5:3 C6:4 r:2 | A5:2 G5:1 Eb5:3 C5:6 | E5:3 G5:3 A5:2 G5:1 E5:3 | C5:6 r:6 | F5:3 A5:3 C6:4 r:2 | Eb6:2 C6:1 A5:3 F5:6 | G5:2 E5:1 C5:2 E5:1 G5:3 C6:3 | C#6:2 A5:1 E5:3 A5:6 | D6:2 C6:1 A5:2 F5:1 D5:3 F5:3 | G5:3 B5:3 D6:3 F6:3 | E6:2 C6:1 G5:3 C6:6 | r:6 G5:2 A5:1 B5:3", 12, .42, -.15)
    s.dram(R4(24), hat="x..o.ox..o.o", berus="...x.....x..", kicklembut="x.....o.....", kayu="........o..o")
    s.dram((11, 23), tom="......x.x...", tom2="...x.x......", snare=".........xxx")
    for b in (3, 7, 11, 15, 19, 23): [s.not_("tiup", "tiup", m, b * 12 + 8, 1, .3, .3) for m in (60, 64, 67, 70)]
    s.fx("lagu", .2, .1, 3); s.fx("tiup", .25)
    return s.campur(dram=.7, bes=1, tiup=.6, lagu=.95)

def potong():  # Potong Tali: waltz sarkas dengan petikan tali
    s = Lagu(174, 32, 3, 4); K = "C C G G G7 G7 C C C C F F Dm G C C Am Am E7 E7 Am Am D7 G C C F F Dm G C C".split()
    for b, k in enumerate(K):
        a, n = kod(k, 41 if k[0] in "FGA" else 36); v = dekat(n, 62)
        s.not_("tuba", "tiup", a if b % 2 == 0 else (a + 7 if a < 38 else a - 5), b * 12, 3, .55)
        for i in (4, 8): [s.not_("pizz", "pizz", x, b * 12 + i, 2, .42, .3) for x in v]
    M = "G5:4 E5:4 G5:4 | C6:8 G5:4 | F5:4 D5:4 F5:4 | B5:8 G5:4 | F5:4 D5:4 B4:4 | D5:4 F5:4 A5:4 | G5:4 F#5:4 G5:4 | E5:8 r:4 | G5:4 E5:4 G5:4 | C6:4 E6:4 G6:4 | A6:4 F6:4 C6:4 | A5:8 C6:4 | F6:4 D6:4 A5:4 | B5:4 D6:4 G6:4 | E6:4 D6:4 C6:4 | C6:8 r:4"
    s.melodi("lagu", "kotak", M, 0, .5, -.15); s.melodi("lagu2", "pizz", M, 0, .4, .1, -12)
    N = "A5:4 C6:4 E6:4 | E6:4 D6:4 C6:4 | B5:4 G#5:4 B5:4 | D6:8 B5:4 | C6:4 A5:4 C6:4 | E6:4 C6:4 A5:4 | F#5:4 A5:4 D6:4 | B5:8 G5:4 | G5:2 A5:2 G5:2 E5:2 G5:4 | C6:4 E6:4 G6:4 | F6:2 G6:2 F6:2 C6:2 A5:4 | A5:4 C6:4 F6:4 | D6:4 F6:4 A6:4 | G6:4 D6:4 B5:4 | C6:4 G5:4 E5:4 | C5:4 r:8"
    s.melodi("lagu", "akordion", N, 16, .3, -.15); s.melodi("lagu2", "kotak", N, 16, .4, .1)
    s.dram(R4(32), kicklembut="x...........", hat="....o...o...", tak="....-...-...")
    s.dram((7, 15, 23, 31), kayu="x...x...x...", simbal="x...........")
    s.fx("lagu", .22); s.fx("pizz", .14); s.fx("lagu2", .15)
    return s.campur(dram=.55, tuba=1.1, pizz=.95, lagu2=.6, lagu=.85)

def irama():  # Irama Dewan: 142.857 BPM, satu ketukan tepat 0.42 saat (sama dengan rentak game)
    s = Lagu(60 / .42, 24); K = "C G Am F C G F G Am F C G Am F G G C G Am F Dm G C C".split()
    for b, k in enumerate(K):
        a, n = kod(k, 48 if k[0] in "CD" else 41 if k[0] in "FG" else 45); v = dekat(n, 66); a -= 12
        for i in range(0, 16, 2): s.not_("bes", "besgergaji", a + (12 if i % 4 == 2 else 0), b * 16 + i, 1.5, .5)
        for i in (3, 6, 11, 14): [s.not_("stab", "pluk", x, b * 16 + i, 1.6, .25, -.3) for x in v]
        for m in v: s.not_("pad", "pad", m - 12, b * 16, 15, .09)
        if b >= 8:
            for i in range(16): s.not_("arp", "pluk", (v + [v[0] + 12, v[1] + 12, v[0] + 12])[i % 6] + 12, b * 16 + i, 1, .1, .4)
    s.melodi("lagu", "lead", "G5:4 E5:2 G5:2 A5:4 G5:4 | D5:6 E5:2 G5:8 | C6:4 A5:2 C6:2 E6:4 D6:2 C6:2 | A5:12 r:4 | G5:4 E5:2 G5:2 C6:4 E6:4 | D6:6 B5:2 G5:8 | A5:2 C6:2 F6:4 E6:4 C6:4 | D6:12 r:4", 0, .38)
    s.melodi("lagu", "loceng", "E5:4 A5:4 C6:4 A5:4 | A5:4 F5:4 C6:8 | E6:4 G5:4 C6:4 E6:4 | D6:8 B5:8 | E6:4 D6:2 C6:2 A5:4 C6:4 | C6:4 A5:4 F5:4 A5:4 | B5:4 D6:4 G6:8 | r:16", 8, .36)
    s.melodi("lagu", "lead", "E6:4 E6:2 D6:2 C6:4 G5:4 | B5:4 D6:4 G5:8 | C6:4 E6:4 A6:4 E6:4 | F6:6 E6:2 C6:8 | D6:2 F6:2 A5:4 D6:4 F6:4 | G6:4 F6:2 D6:2 B5:4 D6:4 | C6:4 G5:2 E5:2 C6:8 | r:16", 16, .38)
    s.dram(R4(24), kick4="x...x...x...x...", tepuk="....x.......x...", hatbuka="..o...o...o...o.", hat="-.-.-.-.-.-.-.-.")
    s.dram((7, 15, 23), snare="........o.o.xxxx")
    s.pam("bes", .45); s.pam("pad", .6); s.pam("arp", .3); s.fx("lagu", .2, .24); s.fx("stab", .2, .1); s.fx("arp", .15, .2)
    return s.campur(dram=.8, bes=.8, lagu=.8)

def labirin():  # Labirin Jawi: mengendap-endap, D minor
    s = Lagu(104, 16, ayun=.22); K = "Dm Dm Gm A7 Dm Bb Gm A7 Bb F Gm Dm Bb Gm A7 Dm".split()
    for b, k in enumerate(K):
        a, n = kod(k, 38 if k[0] in "D" else 34 if k[0] == "B" else 41 if k[0] == "F" else 31 if k[0] == "G" else 33); v = dekat(n, 60); q = 3 if "m" in k else 4
        for i, m in ((0, 0), (4, 7), (8, 12), (10, 7), (12, q), (14, q - 1 if b % 2 else 7)): s.not_("bes", "pizz", a + 12 + m - 12, b * 16 + i, 2, .85)
        for i in (4, 12): [s.not_("pizz", "pizz", x + 12, b * 16 + i, 2, .24, .35) for x in v]
        if b % 2: [s.not_("celesta", "kotak", v[j % 3] + 24, b * 16 + 8 + j * 2, 2, .16, -.4) for j in range(4)]
        for m in v[:2]: s.not_("pad", "padlembut", m, b * 16, 15, .09)
    s.melodi("lagu", "klarinet", "D4:2 r:2 F4:2 r:2 A4:3 G#4:1 A4:4 | r:4 D5:2 C5:2 A4:4 r:4 | Bb4:2 r:2 G4:2 r:2 D5:3 C#5:1 D5:4 | r:4 C#5:2 E5:2 A4:4 r:4 | D5:2 r:2 A4:2 r:2 F5:3 E5:1 D5:4 | r:4 F5:2 D5:2 Bb4:4 r:4 | G4:2 Bb4:2 D5:2 G5:2 F5:4 D5:4 | E5:4 C#5:4 A4:8", 0, .5, -.1)
    s.melodi("lagu", "vibra", "D5:4 F5:4 Bb5:6 A5:2 | A5:4 F5:4 C5:8 | Bb4:4 D5:4 G5:6 F5:2 | F5:4 D5:4 A4:8 | D5:2 F5:2 Bb5:4 D6:4 Bb5:4 | G5:2 Bb5:2 D6:4 G5:8 | C#6:4 A5:4 G5:4 E5:4 | D5:8 r:8", 8, .42, .1)
    s.dram(R4(16), jentik="....x.......x...", kayu="o...-...o...-...", kayu2="..-...-...-...-.", kicklembut="x.......o.......", shaker="..-...-...-...-.")
    s.fx("lagu", .32, .18); s.fx("celesta", .5, .3); s.fx("pizz", .25); s.fx("dram", .22)
    return s.campur(dram=.7, bes=1, lagu=.85)

def kedai():  # Kedai Serba Ada: bossa nova di kaunter
    s = Lagu(132, 24, 4, 2); K = "Cmaj7 Cmaj7 Dm7 G7 Em7 Am7 Dm7 G7 Cmaj7 Cmaj7 Fmaj7 Fm Em7 Am7 Dm7 G7 Fmaj7 Fm Em7 Am7 Dm7 G7 Cmaj7 Cmaj7".split()
    for b, k in enumerate(K):
        a, n = kod(k, 36 if k[0] in "CDE" else 29 if k[0] in "FG" else 33); v = dekat(n, 62); l = a + 7 if a < 36 else a - 5
        for i, m, d in ((0, a, 2.6), (3, l, 1), (4, l, 2.6), (7, a, 1)): s.not_("bes", "besakustik", m, b * 8 + i, d, .8)
        for i in ((0, 3, 6) if b % 2 == 0 else (1, 4, 6)): [s.not_("nilon", "nilon", x, b * 8 + i, 1.5, .24, -.3) for x in v]
    s.melodi("lagu", "seruling", "r:1 E5:1 G5:2 B5:3 A5:1 | G5:6 r:2 | r:1 F5:1 A5:2 C6:3 B5:1 | A5:2 B5:4 r:2 | G5:3 B5:1 D6:3 B5:1 | C6:5 r:3 | A5:3 F5:1 D5:2 F5:2 | E5:2 D5:4 r:2", 0, .36, .15)
    s.melodi("lagu", "seruling", "r:1 E5:1 G5:2 B5:3 C6:1 | D6:3 C6:1 G5:4 | A5:3 C6:1 E6:3 C6:1 | Ab5:5 r:3 | G5:3 B5:1 E6:3 D6:1 | C6:3 A5:1 E5:4 | F5:2 A5:2 D6:3 C6:1 | B5:6 r:2", 8, .36, .15)
    s.melodi("lagu", "vibra", "A5:2 C6:2 E6:4 | Eb6:2 C6:2 Ab5:4 | G5:2 B5:2 D6:4 | C6:2 A5:2 E5:4 | F5:1 A5:1 C6:2 D6:4 | B5:2 G5:2 D5:4 | E5:2 G5:2 C6:4 | r:8", 16, .42, .15)
    s.dram(R4(24), kicklembut="x..ox..o", rim="x..x..x...x..x..", shaker="o-o-o-o-", hat="..-...-.")
    s.not_("kaunter", "loceng", 88, 23 * 8 + 4, 2, .2, .4); s.not_("kaunter", "loceng", 93, 23 * 8 + 5, 2, .2, .4)
    s.fx("lagu", .25, .1); s.fx("nilon", .12); s.fx("kaunter", .4)
    return s.campur(dram=.65, bes=1, nilon=1, lagu=.85)

def lastik():  # Lastik Jawi: koboi, siulan dan derap kuda
    s = Lagu(118, 16); K = "Am Am G Am Am F G E Am C G Am F G Am Am".split()
    for b, k in enumerate(K):
        a, n = kod(k, 45 if k[0] == "A" else 36 if k[0] == "C" else 40 if k[0] == "E" else 41 if k[0] == "F" else 43); v = dekat(n, 60); a = a - 12 if a > 41 else a
        for i in (0, 4, 8, 12): s.not_("bes", "besakustik", a if i % 8 == 0 else a + 7, b * 16 + i, 3, .8)
        for i in (0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15): [s.not_("gitar", "gitar", x, b * 16 + i, 1, .2 if i % 4 == 0 else .12, -.35) for x in v]
    s.melodi("lagu", "siul", "A5:4 E5:2 A5:2 C6:4 B5:2 A5:2 | E5:12 r:4 | D5:4 G5:2 B5:2 D6:4 B5:4 | A5:12 r:4 | C6:4 B5:2 A5:2 E6:4 C6:4 | A5:4 C6:4 F5:8 | G5:4 B5:4 D6:4 B5:4 | G#5:4 B5:4 E5:8", 0, .42, .1)
    s.melodi("lagu", "twang", "A3:2 C4:2 E4:4 A4:4 G4:2 E4:2 | G4:4 E4:4 C4:8 | B3:2 D4:2 G4:4 B4:4 A4:2 G4:2 | A4:8 E4:8", 8, .5, .15)
    s.melodi("lagu", "siul", "F5:4 A5:4 C6:6 A5:2 | B5:4 D6:4 G5:8 | A5:4 E5:4 A5:8 | r:16", 12, .42, .1)
    s.melodi("twang", "twang", "r:16 | r:8 E4:2 G4:2 A4:4 | r:16 | r:8 E4:2 D4:2 C4:4", 0, .4, .3)
    s.dram(R4(16), kayu="x.oxx.oxx.oxx.ox", kick="x.......x.......", snare="....o.......o...", tom="..........-...-.")
    s.dram((7, 15), tom="x.x.....x.x.x.x.", tom2="....x.x.........", snare="..............xx")
    s.not_("loceng", "loceng", 57, 0, 16, .35); s.not_("loceng", "loceng", 57, 8 * 16, 16, .35)
    s.fx("lagu", .4, .22); s.fx("twang", .4, .25); s.fx("dram", .1); s.fx("loceng", .4)
    return s.campur(dram=.62, bes=1, lagu=.85, gitar=.9)

def angkasa():  # Tembak Angka: synthwave di angkasa
    s = Lagu(116, 16); K = "Am Am F F C C G G Am Am F F Dm Dm E E".split()
    for b, k in enumerate(K):
        a, n = kod(k, 45 if k[0] == "A" else 41 if k[0] == "F" else 36 if k[0] == "C" else 43 if k[0] == "G" else 38 if k[0] == "D" else 40); v = dekat(n, 60); a = a - 12 if a > 39 else a
        for i in range(0, 16, 2): s.not_("bes", "besgergaji", a + (12 if i in (6, 14) else 0), b * 16 + i, 1.7, .55)
        for m in v: s.not_("pad", "pad", m, b * 16, 15.5, .13)
        p = [v[0], v[1], v[2], v[0] + 12, v[2], v[1] + 12, v[0] + 12, v[2]]
        for i in range(16): s.not_("arp", "pluk", p[i % 8] + 12, b * 16 + i, 1, .16, .5 * (-1) ** i)
    s.melodi("lagu", "lead", "E5:6 A5:2 C6:8 | B5:4 A5:4 E5:8 | F5:6 A5:2 C6:4 F6:4 | E6:4 C6:4 A5:8 | G5:6 C6:2 E6:8 | D6:4 C6:4 G5:8 | B5:6 D6:2 G6:4 D6:4 | B5:12 r:4 | A5:6 C6:2 E6:8 | A6:4 G6:4 E6:8 | F6:6 E6:2 C6:4 A5:4 | C6:12 r:4 | D6:6 F6:2 A5:8 | F6:4 E6:4 D6:8 | E6:4 B5:4 G#5:4 B5:4 | E5:8 r:8", 0, .36)
    s.dram(R4(16), kick4="x...x...x...x...", snare="....x.......x...", hat="..o...o...o...o.", tepuk="....o.......o...")
    s.dram((7, 15), tom="........x.x.....", tom2="....x.x.........", snare="............xxxx")
    s.pam("bes", .5); s.pam("pad", .6); s.fx("lagu", .35, .3); s.fx("arp", .3, .3); s.fx("dram", .16)
    return s.campur(dram=.75, bes=.8, lagu=.8)

ASAL = {"kereta-jawi": kereta, "pengembaraan-jawi": pengembaraan, "hujan-jawi": hujan, "lompat-jawi": lompat, "tarik-tali-jawi": tarik, "pancing-jawi": pancing, "menara-jawi": menara,
        "potong-tali-jawi": potong, "irama-jawi": irama, "labirin-jawi": labirin, "kedai-jawi": kedai, "lastik-jawi": lastik, "angkasa-angka": angkasa}
if __name__ == "__main__":
    import sys
    keluar = sys.argv[1]; pilih = sys.argv[2:] or list(ASAL)
    def buat(k): m = ASAL[k](); simpan(f"{keluar}/{k}.wav", m); return k, round(len(m) / SR, 2)
    import multiprocessing as mp
    with mp.get_context("fork").Pool(4) as p:
        for r in p.imap_unordered(buat, pilih): print(*r)
