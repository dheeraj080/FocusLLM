import struct, zlib, os, math

def png_write(path, size, pixels):
    # pixels: list of rows, each row list of (r,g,b,a)
    def chunk(t, data):
        c = struct.pack('>I', len(data)) + t + data + struct.pack('>I', zlib.crc32(t + data) & 0xffffffff)
        return c
    raw = b''
    for row in pixels:
        raw += b'\x00'  # filter none
        for r,g,b,a in row:
            raw += bytes([r,g,b,a])
    data = zlib.compress(raw, 9)
    out = b'\x89PNG\r\n\x1a\n'
    out += chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    out += chunk(b'IDAT', data)
    out += chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(out)

def lerp(a,b,t): return a + (b-a)*t

def blend(dst, src):
    sr,sg,sb,sa = src
    if sa == 0: return dst
    if sa == 255: return src
    dr,dg,db,da = dst
    a = sa + da*(255-sa)/255
    if a == 0: return (0,0,0,0)
    r = (sr*sa + dr*da*(255-sa)/255) / a
    g = (sg*sa + dg*da*(255-sa)/255) / a
    b = (sb*sa + db*da*(255-sa)/255) / a
    return (int(round(r)), int(round(g)), int(round(b)), int(round(a)))

def make_icon(size):
    # transparent canvas
    px = [[(0,0,0,0) for _ in range(size)] for __ in range(size)]

    def setp(x,y,c):
        if 0<=x<size and 0<=y<size:
            px[y][x] = blend(px[y][x], c)

    def fill_rect(x0,y0,x1,y1,c):
        x0i=max(0,int(math.floor(x0))); y0i=max(0,int(math.floor(y0)))
        x1i=min(size,int(math.ceil(x1))); y1i=min(size,int(math.ceil(y1)))
        for y in range(y0i,y1i):
            for x in range(x0i,x1i):
                # simple coverage for crisp edges
                cov_x = min(x+1, x1) - max(x, x0)
                cov_y = min(y+1, y1) - max(y, y0)
                cov = max(0,min(1,cov_x)) * max(0,min(1,cov_y))
                if cov <= 0: continue
                if cov >= 0.999:
                    setp(x,y,c)
                else:
                    setp(x,y,(c[0],c[1],c[2],int(round(c[3]*cov))))

    def fill_round_rect(x0,y0,x1,y1,r,c):
        for y in range(int(math.floor(y0)), int(math.ceil(y1))):
            for x in range(int(math.floor(x0)), int(math.ceil(x1))):
                if x<0 or x>=size or y<0 or y>=size: continue
                # pixel coverage via supersampling 4x4
                inside = 0
                N=4
                for sy in range(N):
                    for sx in range(N):
                        pxs = x + (sx+0.5)/N
                        pys = y + (sy+0.5)/N
                        if pxs < x0 or pxs >= x1 or pys < y0 or pys >= y1: 
                            continue
                        # corner check
                        cx = pxs
                        cy = pys
                        ok = True
                        if pxs < x0+r and pys < y0+r:
                            dx,dy = (x0+r)-pxs, (y0+r)-pys
                            if dx*dx+dy*dy > r*r: ok=False
                        elif pxs > x1-r and pys < y0+r:
                            dx,dy = pxs-(x1-r), (y0+r)-pys
                            if dx*dx+dy*dy > r*r: ok=False
                        elif pxs < x0+r and pys > y1-r:
                            dx,dy = (x0+r)-pxs, pys-(y1-r)
                            if dx*dx+dy*dy > r*r: ok=False
                        elif pxs > x1-r and pys > y1-r:
                            dx,dy = pxs-(x1-r), pys-(y1-r)
                            if dx*dx+dy*dy > r*r: ok=False
                        if ok: inside += 1
                cov = inside/(N*N)
                if cov <= 0: continue
                if cov >= 0.999: setp(x,y,c)
                else: setp(x,y,(c[0],c[1],c[2],int(round(c[3]*cov))))

    def fill_circle(cx,cy,r,c):
        x0=int(math.floor(cx-r-1)); x1=int(math.ceil(cx+r+1))
        y0=int(math.floor(cy-r-1)); y1=int(math.ceil(cy+r+1))
        N=4
        for y in range(y0,y1):
            for x in range(x0,x1):
                if x<0 or x>=size or y<0 or y>=size: continue
                inside=0
                for sy in range(N):
                    for sx in range(N):
                        pxs=x+(sx+0.5)/N; pys=y+(sy+0.5)/N
                        dx=pxs-cx; dy=pys-cy
                        if dx*dx+dy*dy <= r*r: inside+=1
                cov=inside/(N*N)
                if cov<=0: continue
                if cov>=0.999: setp(x,y,c)
                else: setp(x,y,(c[0],c[1],c[2],int(round(c[3]*cov))))

    # Colors
    bg = (37, 99, 235, 255)      # #2563eb
    bg_dark = (29, 78, 186, 255) # subtle depth
    white = (255,255,255,255)
    white_soft = (235, 242, 255, 255)
    accent = (191, 219, 254, 255) # light blue

    pad = max(0, round(size*0.06))
    r = max(2, round(size*0.24))
    # background
    fill_round_rect(pad, pad, size-pad, size-pad, r, bg)
    # subtle bottom-right depth overlay
    fill_round_rect(pad, pad + size*0.45, size-pad, size-pad, r, (20, 70, 180, 40))

    # Draw a focus mark: outer ring + inner dot + "F" cutout-style? 
    # Better: a clean "F" for "FocusLLM"
    # Layout
    if size <= 16:
        # pixel-tuned 16x16
        # F
        # vertical bar
        for y in range(4,12): setp(5,y,white); setp(6,y,white)
        # top bar
        for x in range(5,12): setp(x,4,white); setp(x,5,white)
        # middle bar
        for x in range(5,10): setp(x,7,white); setp(x,8,white)
        # small "hide" slash dot accent bottom-right
        for x,y in [(11,10),(10,11)]:
            setp(x,y,accent); setp(x+1,y,accent); setp(x,y+1,accent); setp(x+1,y+1,accent)
    elif size <= 32:
        # vertical bar
        fill_rect(10,8,14,24,white)
        # top bar
        fill_rect(10,8,23,12,white)
        # middle bar
        fill_rect(10,14,20,18,white)
        # accent dot
        fill_circle(23.5, 22.5, 2.2, accent)
    elif size <= 48:
        fill_rect(15,12,20,36,white)
        fill_rect(15,12,34,17,white)
        fill_rect(15,21,30,26,white)
        fill_circle(35, 33.5, 3.2, accent)
    else:
        # 128
        fill_rect(40,32,54,96,white)
        fill_rect(40,32,92,45,white)
        fill_rect(40,56,80,69,white)
        fill_circle(93, 89, 8.5, accent)

    return px

sizes = [16,32,48,128]
outdir = os.path.join('icons')
os.makedirs(outdir, exist_ok=True)
for s in sizes:
    path = os.path.join(outdir, f'icon-{s}.png')
    px = make_icon(s)
    png_write(path, s, px)
    print(path, os.path.getsize(path))
