# Builds playoffs/2026.json from the league spreadsheet + optional live Week 13 scores.
import openpyxl,random,statistics as st,collections,sys,json,math
random.seed(12)
xlsx,out=sys.argv[1],sys.argv[2]
MODE=sys.argv[3] if len(sys.argv)>3 else 'recent'
FIX=dict(a.split('=') for a in sys.argv[4:])  # e.g. huphers:13=107.8
wb=openpyxl.load_workbook(xlsx,data_only=True)
norm=lambda s:s.strip().lower()
S={}
for r in wb['Stats'].iter_rows(min_row=3,max_row=14,values_only=True):
    S[norm(r[0])]=(r[0].strip(),list(r[1:15]))
for k,v in FIX.items():
    t,w=k.split(':'); S[t][1][int(w)-1]=float(v)
for t in S: S[t]=(S[t][0],[x for x in S[t][1] if x])
games=[];future=[];wk=None
for r in wb['Matchups'].iter_rows(values_only=True):
    if r[0] and str(r[0]).startswith('Week'): wk=int(r[0].split()[1])
    if r[2] and r[4]:
        a,b=norm(r[2]),norm(r[4])
        sa=S[a][1][wk-1] if wk<=len(S[a][1]) else 0; sb=S[b][1][wk-1] if wk<=len(S[b][1]) else 0
        g=(wk,a,sa,b,sb)
        (games if (sa and sb) else future).append(g)
EAST=['the prison wallets','dirty beers','the max','huphers','team spreitzer','ftp']
WEST=['team hankson','team corbett','team greenwell','hooligans','shoulda played the other guy','team baune']
div={t:'East' for t in EAST}|{t:'West' for t in WEST}
W=collections.Counter();L=collections.Counter();PF=collections.Counter();DW=collections.Counter();DL=collections.Counter()
for wk,a,sa,b,sb in games:
    PF[a]+=sa;PF[b]+=sb
    w,l=(a,b) if sa>sb else (b,a)
    W[w]+=1;L[l]+=1
    if div[a]==div[b]: DW[w]+=1;DL[l]+=1
def trim(x,k): return sorted(x)[k:]
if MODE=='recent':
    mu={t:0.6*st.mean(S[t][1][-3:])+0.4*st.mean(S[t][1]) for t in S}; sd={t:st.stdev(S[t][1]) for t in S}
else:
    k=int(MODE[-1]) if MODE[-1].isdigit() else 0
    mu={t:st.mean(trim(S[t][1],k)) for t in S}; sd={t:st.stdev(trim(S[t][1],k)) for t in S}
LIVE={'the prison wallets':(70.66,75.4,1),'the max':(92.18,118.2,2),'dirty beers':(123.8,144.2,2),'team spreitzer':(107.62,107.6,0),
'huphers':(107.8,107.8,0),'ftp':(45.5,97.1,3),'team hankson':(93.96,102.4,1),'team greenwell':(96.16,111.0,1),
'team corbett':(122.82,122.8,0),'shoulda played the other guy':(75.2,101.2,2),'hooligans':(115.22,130.2,1),'team baune':(105.34,105.3,0)}
def score(t,wk):
    return random.gauss(mu[t],sd[t])
def seed(Wc,PFc,DWc):
    key=lambda t:(-Wc[t],-DWc[t],-PFc[t])
    e=sorted(EAST,key=key);w=sorted(WEST,key=key)
    d1=sorted([e[0],w[0]],key=key);d2=sorted([e[1],w[1]],key=key)
    rest=sorted([t for t in S if t not in d1+d2],key=key)
    return d1+d2+rest[:2]
def pwin(x,y): return 0.5*(1+math.erf((mu[x]-mu[y])/math.sqrt(2*(sd[x]**2+sd[y]**2))))
def play(x,y): return x if random.gauss(mu[x],sd[x])>random.gauss(mu[y],sd[y]) else y
N=100000
seedc=collections.Counter();make=collections.Counter();bracket=collections.Counter();champ=collections.Counter()
final=collections.Counter();w13=collections.Counter();semis=collections.Counter()
for _ in range(N):
    Wc=W.copy();PFc=PF.copy();DWc=DW.copy()
    for wk,a,_,b,_ in future:
        sa=score(a,wk);sb=score(b,wk);PFc[a]+=sa;PFc[b]+=sb
        x=a if sa>sb else b;Wc[x]+=1
        if wk==13: w13[x]+=1
        if div[a]==div[b]: DWc[x]+=1
    s=seed(Wc,PFc,DWc)
    for i,t in enumerate(s): seedc[(t,i+1)]+=1;make[t]+=1
    bracket[tuple(s)]+=1
    w45=play(s[3],s[4]);w36=play(s[2],s[5]);f1=play(s[0],w45);f2=play(s[1],w36)
    semis[f1]+=1;semis[f2]+=1
    final[f1]+=1;final[f2]+=1
    champ[play(f1,f2)]+=1
RENAME={'FTP':'AllYourBaseAreBelongToUs','Shoulda Played The Other Guy':'Shoulda Drafted The Other Guy'}  # team renamed Dec 2026; spreadsheet still says FTP
nm=lambda t:RENAME.get(S[t][0],S[t][0])
top=bracket.most_common(1)[0]
s=list(top[0])
def g(a,b):
    p=pwin(a,b);w=a if p>=.5 else b
    return {"home":nm(a),"away":nm(b),"winner":nm(w),"winProb":round(max(p,1-p),2)}
r1a=g(s[3],s[4]);r1b=g(s[2],s[5])
w45=norm(r1a["winner"]);w36=norm(r1b["winner"])
sfa=g(s[0],w45);sfb=g(s[1],w36)
fin=g(norm(sfa["winner"]),norm(sfb["winner"]))
wk13=[]
for wk,a,_,b,_ in future:
    if wk!=13: continue
    wk13.append({"teams":[{"name":nm(t),"score":LIVE[t][0],"proj":LIVE[t][1],"left":LIVE[t][2],"winProb":round(w13[t]/N,2)} for t in (a,b)]})
wk14=[{"teams":[nm(a),nm(b)]} for wk,a,_,b,_ in future if wk==14]
standings=[]
for t in sorted(S,key=lambda t:(-W[t],-DW[t],-PF[t])):
    standings.append({"team":nm(t),"division":div[t],"record":f"{W[t]}-{L[t]}","divRecord":f"{DW[t]}-{DL[t]}",
      "pf":round(PF[t],2),"last3":round(st.mean(S[t][1][-3:]),1),
      "playoffOdds":round(make[t]/N,3),"titleOdds":round(champ[t]/N,3),
      "seedOdds":{str(i):round(seedc[(t,i)]/N,3) for i in range(1,7)}})
data={"season":2026,"asOf":"Week 13 (in progress, Monday Dec 7)","simulations":N,
 "projectedSeeds":[{"seed":i+1,"team":nm(t),"how":["West champ" if div[t]=='West' else "East champ"][0] if i<2 else (f"{div[t]} runner-up" if i<4 else "Wildcard"),"odds":round(seedc[(t,i+1)]/N,3)} for i,t in enumerate(s)],
 "bracketOdds":round(top[1]/N,3),
 "bracket":{"round1":[r1a,r1b],"semis":[sfa,sfb],"final":fin},
 "week13":wk13,"week14":wk14,"standings":standings}
json.dump(data,open(out,'w'),indent=2)
print(json.dumps(data["projectedSeeds"],indent=0)); print(data["bracket"]); print(data["bracketOdds"])
