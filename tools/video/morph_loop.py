# usage: python3 -I morph_loop.py dec25.mp4 out_rep25.mp4 s e N   (0-based, rep=F[s:e], last N frames morphed toward F[s])
import sys,subprocess,cv2,numpy as np
src,dst,s,e,N=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6])
cap=cv2.VideoCapture(src);F=[]
while True:
    ok,f=cap.read()
    if not ok:break
    F.append(f)
H,W=F[0].shape[:2];T=F[s];rep=[f.copy() for f in F[s:e]]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
Tg=cv2.cvtColor(T,cv2.COLOR_BGR2GRAY)
L=len(rep)
for k in range(N):
    i=L-N+k;G=rep[i];a=(k+1)/(N+1);a=a*a*(3-2*a)
    f=dis.calc(Tg,cv2.cvtColor(G,cv2.COLOR_BGR2GRAY),None)  # T(p) ~ G(p+f(p))
    A=cv2.remap(G,gx+a*f[...,0],gy+a*f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    B=cv2.remap(T,gx-(1-a)*f[...,0],gy-(1-a)*f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    rep[i]=cv2.addWeighted(A,1-a,B,a,0)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','25','-i','-','-c:v','libx264','-qp','0','-preset','ultrafast','-pix_fmt','yuv444p',dst],stdin=subprocess.PIPE)
for _ in range(3):
    for f in rep:p.stdin.write(f.tobytes())
p.stdin.close();p.wait()
g=lambda x:cv2.cvtColor(cv2.resize(x,(320,180)),cv2.COLOR_BGR2GRAY).astype(np.float32)
d=[float(np.mean(np.abs(g(rep[(j+1)%L])-g(rep[j])))) for j in range(L)]
np.save(dst+'.d.npy',np.array(d));print('rep',L,'wrap step',round(d[-1],2),'max',round(max(d),2))
