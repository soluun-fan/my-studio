"""Reference implementation of the tee, trouser and skirt drafts in this folder.

Run:  python3 reference_drafts.py      -> writes reference_points.json and prints checks
Units cm. x grows away from the first vertical line, y grows DOWN. No dependencies.
Curves are cubic approximations; only named points come from the sources.
"""
import json, math, pathlib

def dist(a, b): return math.hypot(a[0]-b[0], a[1]-b[1])
def plen(p): return sum(dist(p[i], p[i+1]) for i in range(len(p)-1))
def spline(pts, n=40):
    """Centripetal-free Catmull-Rom through pts (good enough for length checks)."""
    P = [(2*pts[0][0]-pts[1][0], 2*pts[0][1]-pts[1][1])] + pts + [(2*pts[-1][0]-pts[-2][0], 2*pts[-1][1]-pts[-2][1])]
    out = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for k in range(n):
            t = k/n
            out.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in (0, 1)))
    return out+[pts[-1]]
def bow(a, b, depth, n=40):
    """Curve a->b whose middle sits `depth` to the left of a->b (y down)."""
    L = dist(a, b); nx, ny = (b[1]-a[1])/L, -(b[0]-a[0])/L
    m = ((a[0]+b[0])/2+nx*depth, (a[1]+b[1])/2+ny*depth)
    return spline([a, m, b], n)
def bez(a, b, c, d, n=60):
    return [tuple((1-t)**3*a[j]+3*(1-t)**2*t*b[j]+3*(1-t)*t*t*c[j]+t**3*d[j] for j in (0, 1)) for t in (k/n for k in range(n+1))]
def on_line(a, b, y): return (a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]), y)

def tee(chest=100, half_back=20, nape_waist=44.2, scye=24.4, neck=40, sleeve=65, wrist=17.8, length=70, easy=False):
    e = easy; p = {}
    p['0'] = (0, 0); p['1'] = (0, nape_waist+1); p['2'] = (0, length)
    y3 = scye+(2.5 if e else 1); p['3'] = (0, y3); p['4'] = (0, y3/2); p['5'] = (0, y3/8)
    x7 = neck/5-1; p['6'] = (x7, 0); p['7'] = (x7, -1.5)
    x8 = half_back+(2 if e else 1); p['8'] = (x8, y3); p['9'] = (x8, y3/2); p['10'] = (x8, y3/8); p['11'] = (x8+.75, y3/8)
    x12 = chest/4+(4 if e else 2.5); p['12'] = (x12, y3); p['13'] = (x12, length); p['14'] = (0, neck/5-2)
    d = dist(p['11'], p['12']); h = y3/2; s = d+2.5
    x18 = math.sqrt(s*s-h*h)
    q = {'15': (0, 0), '16': (0, h), '17': (0, sleeve), '18': (x18, h), '19': (x18, sleeve)}
    q['20'] = (x18*2/3, h*2/3); q['21'] = (wrist/2+(3.5 if e else 3), sleeve)
    # vertical tangent at 9, horizontal at 12: the usual hollow underarm (handle lengths are a choice, not from the book)
    arm = bez(p['11'], (p['11'][0]-.5, p['11'][1]+(p['9'][1]-p['11'][1])*.4), (x8, y3/2-3), p['9'])+bez(p['9'], (x8, y3/2+(y3/2)*.6), (x8+(x12-x8)*.35, y3), p['12'])[1:]
    cap = bow(q['18'], q['20'], .75)+bow(q['20'], q['15'], -2)[1:]
    chk = {'diagonal_11_12': d, 'armhole_curve_one_side': plen(arm), 'half_cap_curve': plen(cap), 'cap_minus_armhole': plen(cap)-plen(arm),
           'shoulder_7_11': dist(p['7'], p['11']), 'finished_chest_incl_SA': 4*x12, 'finished_chest_minus_1cm_SA_each_side': 4*(x12-1)}
    return {'body': p, 'sleeve': q, 'armhole': arm, 'cap': cap, 'checks': chk}

def trousers(seat=102, rise=28.2, inleg=80, easy=False):
    e = easy; p = {}; y1 = rise+(4 if e else 2); y2 = y1+inleg; y3 = y1+inleg/2
    w = seat/4+(8 if e else 4); r = y1
    p['0'] = (0, 0); p['1'] = (0, y1); p['2'] = (0, y2); p['3'] = (0, y3); p['4'] = (w, y1); p['5'] = (w, 0); p['6'] = (w-1, 0)
    p['7'] = (w, y1-r/4); fork = w/4+(.5 if e else -.5); p['8'] = (w+fork, y1)
    x9 = w/2+1; p['9'] = (x9, y1); p['10'] = (x9, y3); p['11'] = (x9, y2); hw = w/3+1
    p['12'] = (x9-hw, y2); p['13'] = (x9+hw, y2); p['14'] = on_line(p['1'], p['12'], y3); p['15'] = (2*x9-p['14'][0], y3)
    p['16'] = (w-6, 0); p['17'] = (w-6, -4); p['18'] = (-(5 if e else 4), 0); p['19'] = (w, y1-r/2)
    p['20'] = (p['8'][0]+fork+(1 if e else .5), y1); p['21'] = (p['20'][0], y1+1)
    p['22'] = (p['12'][0]-1, y2); p['23'] = on_line(p['18'], p['22'], y3); p['24'] = (p['13'][0]+1, y2)
    p['25'] = (p['15'][0]+dist(p['14'], p['23']), y3)
    k = math.sqrt(.5); t = 3.25 if e else 3; u = 6 if e else 5.5
    ff = spline([p['7'], (w+t*k, y1-t*k), p['8']]); bf = spline([p['19'], (w+u*k, y1-u*k), p['21']])
    fi = bow(p['8'], p['15'], -1)+[p['13']]; bi = bow(p['21'], p['25'], -2)+[p['24']]
    c = {'front_side_0_1_12': dist(p['0'], p['1'])+dist(p['1'], p['12']), 'back_side_18_22': dist(p['18'], p['22']),
         'front_inseam': plen(fi), 'back_inseam': plen(bi), 'front_waist_0_6': w-1, 'back_waist_17_18': dist(p['17'], p['18']),
         'half_waist_total': w-1+dist(p['17'], p['18']), 'front_fork': fork, 'back_fork': p['20'][0]-w,
         'hem_front': 2*hw, 'hem_back': 2*hw+2, 'front_rise_curve': dist(p['6'], p['7'])+plen(ff), 'back_rise_curve': dist(p['17'], p['19'])+plen(bf)}
    c['side_seam_diff_back_minus_front'] = c['back_side_18_22']-c['front_side_0_1_12']; c['inseam_diff_back_minus_front'] = c['back_inseam']-c['front_inseam']
    return {'points': p, 'front_fork_curve': ff, 'back_fork_curve': bf, 'front_inseam': fi, 'back_inseam': bi, 'checks': c}

def skirt(waist=65, hip=92, waist_hip=22, length=57.6, waistband_ease=2):
    p = {}; W = hip/2+1.5; p['0'] = (0, 0); p['1'] = (0, waist_hip); p['2'] = (0, length); p['3'] = (W, waist_hip); p['4'] = (W, 0); p['5'] = (W, length)
    s = W/2+1; p['6'] = (s, waist_hip); p['7'] = (s, -1); p['8'] = (s, length); p['9'] = (s-2, -1); p['10'] = (s+2, -1); p['11'] = (s, waist_hip-6.5)
    x12 = (s-2)/2+1; p['12'] = (x12, -.2); x13 = (x12+s-2)/2; p['13'] = (x13, -.4)
    x14 = s/2+1; p['14'] = (x14, -.2+13); x15 = (x14+s)/2; p['15'] = (x15, -.4+12)
    x16 = (s+2+W)/2-2; p['16'] = (x16, -.4); p['17'] = ((s+W)/2-2, -.4+12)
    run = plen([p['0'], p['12'], p['13'], p['9']])+plen([p['10'], p['16'], p['4']])
    sup = run-waist/2-waistband_ease; dart = sup/3
    for n in ('12', '13', '16'):
        x, y = p[n]; p[n+'a'] = (x-dart/2, y); p[n+'b'] = (x+dart/2, y)
    legs = {n: (dist(p[n+'a'], p[a]), dist(p[n+'b'], p[a])) for n, a in (('12', '14'), ('13', '15'), ('16', '17'))}
    return {'points': p, 'checks': {'waist_run': run, 'total_suppression': run-waist/2, 'dart_width_each': dart, 'finished_half_waist': run-sup,
            'dart_leg_lengths_left_right': legs, 'side_seam_back': plen([p['9'], p['11'], p['8']]), 'side_seam_front': plen([p['10'], p['11'], p['8']])}}

def rnd(o):
    if isinstance(o, dict): return {k: rnd(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [rnd(v) for v in o]
    return round(o, 3) if isinstance(o, float) else o

if __name__ == '__main__':
    R = {'tee_close_M': tee(), 'tee_easy_M': tee(easy=True), 'trousers_basic_M': trousers(), 'trousers_easy_M': trousers(easy=True), 'skirt_size12': skirt()}
    keep = {n: {k: v for k, v in d.items() if k in ('body', 'sleeve', 'points', 'checks')} for n, d in R.items()}
    pathlib.Path(__file__).with_name('reference_points.json').write_text(json.dumps(rnd(keep), indent=1))
    for n, d in R.items(): print(n, json.dumps(rnd(d['checks']), indent=1))
