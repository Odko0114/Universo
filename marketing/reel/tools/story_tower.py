import cairocffi as cairo, json, random, colorsys
U=json.load(open('src/unis.json'))
random.seed(7)
COLS,ROWS,CW,CH,G=6,121,150,44,6
W=COLS*(CW+G)+G; H=ROWS*(CH+G)+G
def col(cc):
    h=(sum(map(ord,cc or 'XX'))*37%360)/360
    r,g,b=colorsys.hls_to_rgb(h,0.55,0.65); return r,g,b
def rr(c,x,y,w,h,r):
    c.new_sub_path(); c.arc(x+w-r,y+r,r,-1.5708,0); c.arc(x+w-r,y+h-r,r,0,1.5708); c.arc(x+r,y+h-r,r,1.5708,3.1416); c.arc(x+r,y+r,r,3.1416,4.7124); c.close_path()
for face in range(4):
    s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); c=cairo.Context(s)
    c.set_source_rgb(0.86,0.88,0.92) if face%2==0 else c.set_source_rgb(0.70,0.73,0.80); c.paint()
    items=U[face*726:(face+1)*726]
    c.select_font_face("DejaVu Sans",0,1)
    for i in range(COLS*ROWS):
        r,k=divmod(i,COLS); x=G+k*(CW+G); y=G+r*(CH+G)
        if i>=len(items):
            continue
        nm,cc=items[i]
        rr(c,x,y,CW,CH,6); c.set_source_rgb(1,1,1) if face%2==0 else c.set_source_rgb(0.92,0.93,0.96); c.fill()
        rr(c,x,y,6,CH,3); c.set_source_rgb(*col(cc)); c.fill()
        c.set_source_rgb(0.12,0.14,0.2); c.set_font_size(10.5)
        words=nm.split(); line='';lines=[]
        for w in words:
            t=(line+' '+w).strip()
            if c.text_extents(t)[4]>CW-18: lines.append(line); line=w
            else: line=t
        lines.append(line); 
        for j,l in enumerate(lines[:3]):
            c.move_to(x+11,y+14+j*12); c.show_text(l)
    s.write_to_png(f'public/story/face{face}.png')
print(W,H)
