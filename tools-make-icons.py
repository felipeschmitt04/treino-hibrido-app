#!/usr/bin/env python3
"""
Gera os ícones do Treino Híbrido sem dependência nenhuma.
Marca: um "H" que também é uma barra com anilhas.
Rasteriza em 4x e reduz, pra ter anti-aliasing de verdade.
"""
import zlib, struct, os

SS = 4  # supersampling

MARK      = (0x0D, 0x0E, 0x10)   # a marca inteira em quase-preto
BG_TOP    = (0xFF, 0x6E, 0x3D)   # laranja claro no canto superior esquerdo
BG_BOTTOM = (0xE8, 0x43, 0x1A)   # mais fechado embaixo à direita

PLATE = BAR = MARK

# geometria da marca em coordenadas normalizadas (caixa 0..1, centro .5/.5)
PLATE_W, PLATE_H = 0.13, 0.48
NUB_W,   NUB_H   = 0.055, 0.27
BAR_W,   BAR_H   = 0.18, 0.105
PLATE_L, PLATE_R = 0.28, 0.59
NUB_L,   NUB_R   = 0.205, 0.740


def rrect(px, py, x, y, w, h, r):
    """ponto dentro de um retângulo de cantos arredondados"""
    if px < x or px > x + w or py < y or py > y + h:
        return False
    cx = min(max(px, x + r), x + w - r)
    cy = min(max(py, y + r), y + h - r)
    dx, dy = px - cx, py - cy
    return dx * dx + dy * dy <= r * r


def shapes(size, scale):
    """devolve [(cor, x, y, w, h, r)] já em pixels"""
    def X(n):  # normalizado -> pixel, centrado
        return size / 2 + (n - 0.5) * size * scale
    def L(n):  # comprimento normalizado -> pixel
        return n * size * scale

    out = []
    y_plate = X(0.5 - PLATE_H / 2)
    y_nub   = X(0.5 - NUB_H / 2)
    y_bar   = X(0.5 - BAR_H / 2)
    r_small = L(0.022)

    # a barra entra primeiro, as anilhas cobrem as pontas
    out.append((BAR, X(0.5 - BAR_W / 2), y_bar, L(BAR_W), L(BAR_H), L(0.028)))
    for x in (NUB_L, NUB_R):
        out.append((PLATE, X(x), y_nub, L(NUB_W), L(NUB_H), r_small))
    for x in (PLATE_L, PLATE_R):
        out.append((PLATE, X(x), y_plate, L(PLATE_W), L(PLATE_H), L(0.042)))
    return out


def render(size, scale, corner):
    """corner = raio do canto do fundo em fração do tamanho (0 = quadrado cheio)"""
    n = size * SS
    big_corner = corner * n
    objs = [(c, x * SS, y * SS, w * SS, h * SS, r * SS)
            for (c, x, y, w, h, r) in shapes(size, scale)]

    rows = []
    for py in range(n):
        row = bytearray()
        for px in range(n):
            p = px + 0.5
            q = py + 0.5
            if big_corner and not rrect(p, q, 0, 0, n, n, big_corner):
                row += b"\x00\x00\x00\x00"
                continue

            # gradiente diagonal, claro em cima à esquerda
            t = (p / n + q / n) / 2
            col = tuple(int(BG_TOP[i] + (BG_BOTTOM[i] - BG_TOP[i]) * t) for i in range(3))

            for (c, x, y, w, h, r) in objs:
                if rrect(p, q, x, y, w, h, r):
                    col = c
            row += bytes(col) + b"\xff"
        rows.append(bytes(row))

    # reduz SS x SS -> 1
    out = bytearray()
    for y in range(size):
        for x in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(SS):
                r = rows[y * SS + sy]
                base = (x * SS) * 4
                for sx in range(SS):
                    o = base + sx * 4
                    acc[0] += r[o]; acc[1] += r[o + 1]
                    acc[2] += r[o + 2]; acc[3] += r[o + 3]
            k = SS * SS
            out += bytes(v // k for v in acc)
    return bytes(out)


def png(size, rgba):
    raw = b"".join(b"\x00" + rgba[y * size * 4:(y + 1) * size * 4] for y in range(size))
    def chunk(tag, data):
        return (struct.pack(">I", len(data)) + tag + data
                + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF))
    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9))
            + chunk(b"IEND", b""))


ICONS = [
    ("icon-512.png",      512, 1.15, 0.22),
    ("icon-192.png",      192, 1.15, 0.22),
    ("maskable-512.png",  512, 0.95, 0.0),   # Android recorta: sangra e fica no miolo
    ("apple-touch-180.png", 180, 1.10, 0.0), # o iOS arredonda sozinho
]

dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(dest, exist_ok=True)
for name, size, scale, corner in ICONS:
    data = png(size, render(size, scale, corner))
    open(os.path.join(dest, name), "wb").write(data)
    print(f"{name}: {size}x{size}, {len(data)} bytes")
