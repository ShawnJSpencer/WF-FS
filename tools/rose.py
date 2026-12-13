"""Shared rose drawings for WF-FS (side-view bloom, top-view rosette)."""

def head(fill):
    """Side-view rose bloom. Local coords: bottom centre at (0,0), about 44 wide, 36 tall.
    `fill` is a CSS value (a var() or a colour). Shading uses black/white overlays so any colour works."""
    f = f'style="fill:{fill}"'
    return (
        f'<path d="M-18 -19 C -23 -31, -11 -39, -1 -33 C 9 -40, 23 -31, 18 -19 Z" {f}/>'
        '<path d="M-18 -19 C -23 -31, -11 -39, -1 -33 C 9 -40, 23 -31, 18 -19 Z" fill="#000" opacity=".17"/>'
        f'<path d="M-10 -22 C -11 -31, 1 -35, 6 -30 C 11 -26, 8 -20, 2 -20 Z" {f}/>'
        '<path d="M-5 -26 C -3 -31, 5 -30, 5 -26 C 5 -22, -1 -22, -1 -25.5" fill="none" stroke="#000" stroke-opacity=".24" stroke-width="1.6" stroke-linecap="round"/>'
        f'<path d="M-19 -21 C -28 -21, -29 -7, -17 -2 C -15 -9, -16 -15, -19 -21 Z" {f}/>'
        '<path d="M-19 -21 C -28 -21, -29 -7, -17 -2 C -15 -9, -16 -15, -19 -21 Z" fill="#000" opacity=".1"/>'
        f'<path d="M19 -21 C 28 -21, 29 -7, 17 -2 C 15 -9, 16 -15, 19 -21 Z" {f}/>'
        '<path d="M19 -21 C 28 -21, 29 -7, 17 -2 C 15 -9, 16 -15, 19 -21 Z" fill="#000" opacity=".1"/>'
        f'<path d="M-20 -22 C -23 -8, -12 0, 0 0 C 12 0, 23 -8, 20 -22 C 14 -15, 7 -21, 0 -17 C -7 -21, -14 -15, -20 -22 Z" {f}/>'
        '<path d="M-20 -22 C -18 -11, -9 -5, 1 -9 C -6 -14, -12 -14, -20 -22 Z" fill="#fff" opacity=".24"/>'
        '<path d="M-13 -9 C -5 -4, 7 -5, 14 -12" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1.4" stroke-linecap="round"/>'
        '<path d="M-6 -1 C -9 3, -12 3.5, -15 2 C -11 0, -8 -1.5, -6 -1 Z M6 -1 C 9 3, 12 3.5, 15 2 C 11 0, 8 -1.5, 6 -1 Z" fill="#5c8c57"/>'
    )

def rosette(cx, cy, r, petal='#fff', line='rgba(0,0,0,.2)', lw=None):
    """Top-view rose: five rounded outer petals and a spiral heart."""
    import math
    lw = lw or r * .13
    out = []
    for k in range(5):
        a = k * 72 + 18
        x = cx + math.cos(math.radians(a)) * r * .45
        y = cy + math.sin(math.radians(a)) * r * .45
        out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r * .58:.2f}" fill="{petal}"/>')
    s = r / 10
    sp = (f'M{cx:.2f} {cy:.2f} c{1.6*s:.2f} {-1*s:.2f} {3.2*s:.2f} {.8*s:.2f} {2*s:.2f} {2.4*s:.2f} '
          f'c{-1.4*s:.2f} {2*s:.2f} {-5*s:.2f} {1.4*s:.2f} {-5*s:.2f} {-1.4*s:.2f} '
          f'c0 {-3.6*s:.2f} {4.4*s:.2f} {-5.4*s:.2f} {7.2*s:.2f} {-3*s:.2f} '
          f'c{2.6*s:.2f} {2.4*s:.2f} {1.6*s:.2f} {7.4*s:.2f} {-2.2*s:.2f} {8.2*s:.2f}')
    out.append(f'<path d="{sp}" fill="none" stroke="{line}" stroke-width="{lw:.2f}" stroke-linecap="round"/>')
    return ''.join(out)
