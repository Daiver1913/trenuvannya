# usage: python3 -I retime.py rep3_100.mp4 rep_d.npy L out.mp4 reps
import sys,subprocess,cv2,numpy as np
src,dpath,L,dst,R=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],int(sys.argv[5]);O=int(sys.argv[6]) if len(sys.argv)>6 else 0
d=np.load(dpath);eps=0.6
v=np.array([np.mean([d[(i+k)%L] for k in range(-3,4)]) for i in range(L)])
dt=(d+eps)/(v+eps);dt*=L/dt.sum()            # in 25fps-frame units, total = L
Tc=np.concatenate([[0],np.cumsum(dt)])         # time of frame i (i=0..L)
cap=cv2.VideoCapture(src);G=[]
while True:
    ok,f=cap.read()
    if not ok:break
    G.append(f)
H,W=G[0].shape[:2];n=int(round(L*2*R))      # 50fps output, rep lasts L/25 s
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','50','-i','-','-an','-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p','-x264-params','keyint=600','-movflags','+faststart',dst],stdin=subprocess.PIPE)
for j in range(n):
    t=((j+O)/2)%L                                   # time in 25fps units within rep
    x=np.interp(t,Tc,np.arange(L+1))            # fractional source frame
    gi=int(round(4*(L+x)))                      # middle copy of the 100fps stream
    p.stdin.write(G[min(gi,len(G)-1)].tobytes())
p.stdin.close();p.wait();print('out frames',n,'sec',n/50,'G',len(G))
