# fonha.py masuk.(woff|ttf) keluar.(woff|ttf): huruf ha tunggal (U+0647) memakai bentuk bulat U+06D5 daripada fon yang sama
import sys,struct,zlib
b=open(sys.argv[1],'rb').read(); T={}
if b[:4]==b'wOFF':
    n=struct.unpack('>H',b[12:14])[0]; fl=b[4:8]
    for i in range(n):
        t,o,c,l,k=struct.unpack('>4sIIII',b[44+20*i:64+20*i]); d=b[o:o+c]; T[t]=zlib.decompress(d) if c<l else d
else:
    n=struct.unpack('>H',b[4:6])[0]; fl=b[:4]
    for i in range(n): t,k,o,l=struct.unpack('>4sIII',b[12+16*i:28+16*i]); T[t]=b[o:o+l]
def cari(u):
    c=T[b'cmap']
    for i in range(struct.unpack('>H',c[2:4])[0]):
        o=struct.unpack('>I',c[8+8*i:12+8*i])[0]; f=struct.unpack('>H',c[o:o+2])[0]
        if f==4:
            s=struct.unpack('>H',c[o+6:o+8])[0]//2; g=lambda k:struct.unpack('>%dH'%s,c[o+14+k:o+14+k+2*s]); E,S,D,R=g(0),g(2*s+2),g(4*s+2),g(6*s+2)
            for q in range(s):
                if S[q]<=u<=E[q]:
                    if not R[q]: return (u+D[q])&65535
                    p=o+14+6*s+2+2*q+R[q]+2*(u-S[q]); v=struct.unpack('>H',c[p:p+2])[0]; return (v+D[q])&65535
        if f==12:
            for q in range(struct.unpack('>I',c[o+12:o+16])[0]):
                a,z,g0=struct.unpack('>III',c[o+16+12*q:o+28+12*q])
                if a<=u<=z: return g0+u-a
H,B=cari(0x647),cari(0x6d5); N=struct.unpack('>H',T[b'maxp'][4:6])[0]; pj=struct.unpack('>h',T[b'head'][50:52])[0]
L=struct.unpack('>%d%s'%(N+1,'I' if pj else 'H'),T[b'loca'][:(N+1)*(4 if pj else 2)]); L=[x if pj else 2*x for x in L]; G=[T[b'glyf'][L[i]:L[i+1]] for i in range(N)]
def komp(d):
    if len(d)<10 or struct.unpack('>h',d[:2])[0]>=0: return []
    p,o=10,[]
    while 1:
        f,g=struct.unpack('>HH',d[p:p+4]); o.append(g); p+=4+(4 if f&1 else 2)+(2 if f&8 else 4 if f&64 else 8 if f&128 else 0)
        if not f&32: return o
print('gid 0647',H,'gid 06D5',B,'glif lain yang memakai 0647:',[i for i in range(N) if H in komp(G[i])],'isi 06D5 komposit:',komp(G[B]))
assert H not in komp(G[B]); G[H]=G[B]
h=struct.unpack('>H',T[b'hhea'][34:36])[0]; m=bytearray(T[b'hmtx']); assert max(H,B)<h; m[4*H:4*H+4]=m[4*B:4*B+4]; T[b'hmtx']=bytes(m)
of,gl=[0],b''
for d in G: d+=b'\0'*(-len(d)%4); gl+=d; of.append(len(gl))
hd=bytearray(T[b'head']); hd[50:52]=b'\0\1'; hd[8:12]=b'\0'*4; T[b'glyf']=gl; T[b'loca']=struct.pack('>%dI'%(N+1),*of)
def cs(d): d+=b'\0'*(-len(d)%4); return sum(struct.unpack('>%dI'%(len(d)//4),d))&0xffffffff
T.pop(b'DSIG',None); T[b'head']=bytes(hd); K=sorted(T); n=len(K); e=0
while 2**(e+1)<=n: e+=1
def sfnt():
    o=12+16*n; r=fl+struct.pack('>HHHH',n,16*2**e,e,16*(n-2**e)); d=b''
    for k in K: x=T[k]; r+=struct.pack('>4sIII',k,cs(x),o+len(d),len(x)); d+=x+b'\0'*(-len(x)%4)
    return r+d
a=(0xB1B0AFBA-cs(sfnt()))&0xffffffff; hd[8:12]=struct.pack('>I',a); asal=cs(T[b'head']); T[b'head']=bytes(hd); s=sfnt()
if sys.argv[2].endswith('.ttf'): o=s
else:
    r=b'';d=b'';p=44+20*n
    for k in K:
        x=T[k];z=zlib.compress(x,9); z=z if len(z)<len(x) else x; r+=struct.pack('>4sIIII',k,p+len(d),len(z),len(x),asal if k==b'head' else cs(x)); d+=z+b'\0'*(-len(z)%4)
    o=b'wOFF'+fl+struct.pack('>IHHIHHIIIII',44+len(r)+len(d),n,0,len(s),1,0,0,0,0,0,0)+r+d
open(sys.argv[2],'wb').write(o); print(sys.argv[2],len(b),'->',len(o))
