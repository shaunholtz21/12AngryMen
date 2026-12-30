import openpyxl,statistics as st,collections,random,math,json,sys
random.seed(15)
wb=openpyxl.load_workbook(sys.argv[1],data_only=True)
norm=lambda s:s.strip().lower()
S={}
for r in wb['Stats'].iter_rows(min_row=3,max_row=14,values_only=True):
    S[norm(r[0])]=(r[0].strip(),[x for x in r[1:15] if x])
EAST=['the prison wallets','dirty beers','the max','huphers','team spreitzer','ftp']
WEST=['team hankson','team corbett','team greenwell','hooligans','shoulda played the other guy','team baune']
div={t:'East' for t in EAST}|{t:'West' for t in WEST}
W=collections.Counter();L=collections.Counter();PF=collections.Counter();PA=collections.Counter();DW=collections.Counter();DL=collections.Counter()
wk=None
for r in wb['Matchups'].iter_rows(values_only=True):
    if r[0] and str(r[0]).startswith('Week'): wk=int(r[0].split()[1])
    if r[2] and r[4] and wk and wk<=14:
        a,b,sa,sb=norm(r[2]),norm(r[4]),r[1],r[5]
        PF[a]+=sa;PF[b]+=sb;PA[a]+=sb;PA[b]+=sa
        w,l=(a,b) if sa>sb else (b,a); W[w]+=1;L[l]+=1
        if div[a]==div[b]: DW[w]+=1;DL[l]+=1
key=lambda t:(-W[t],-DW[t],-PF[t])
e=sorted(EAST,key=key);w=sorted(WEST,key=key)
d1=sorted([e[0],w[0]],key=key);d2=sorted([e[1],w[1]],key=key)
rest=sorted([t for t in S if t not in d1+d2],key=key)
seeds=d1+d2+rest
RN={'FTP':'AllYourBaseAreBelongToUs','Shoulda Played The Other Guy':'Shoulda Drafted The Other Guy'}
nm=lambda t:RN.get(S[t][0],S[t][0])
for i,t in enumerate(seeds): print(i+1,f"{nm(t):30s}{div[t]:5s} {W[t]}-{L[t]} div {DW[t]}-{DL[t]} PF {PF[t]:.2f} PA {PA[t]:.2f}")
mu={t:st.mean(S[t][1]) for t in S}; sd={t:st.stdev(S[t][1]) for t in S}
def pw(x,y): return 0.5*(1+math.erf((mu[x]-mu[y])/math.sqrt(2*(sd[x]**2+sd[y]**2))))
def play(x,y): return x if random.gauss(mu[x],sd[x])>random.gauss(mu[y],sd[y]) else y
s=seeds[:6];N=200000
semi=collections.Counter();fin=collections.Counter();ch=collections.Counter();pair=collections.Counter()
for _ in range(N):
    a=play(s[3],s[4]);b=play(s[2],s[5]);semi[a]+=1;semi[b]+=1;semi[s[0]]+=1;semi[s[1]]+=1
    f1=play(s[0],a);f2=play(s[1],b);fin[f1]+=1;fin[f2]+=1;pair[tuple(sorted([f1,f2],key=s.index))]+=1
    ch[play(f1,f2)]+=1
print()
for t in s: print(f"{nm(t):30s} avg {mu[t]:.1f} sd {sd[t]:.1f} semis {semi[t]/N:.0%} final {fin[t]/N:.0%} champ {ch[t]/N:.1%}")
print('R1', nm(s[3]),nm(s[4]),round(pw(s[3],s[4]),3), '|', nm(s[2]),nm(s[5]),round(pw(s[2],s[5]),3))
for p,c in pair.most_common(4): print('final',[nm(x) for x in p],f"{c/N:.1%}")
json.dump({"seeds":[nm(t) for t in seeds],"div":{nm(t):div[t] for t in S},"rec":{nm(t):[W[t],L[t],DW[t],DL[t],round(PF[t],2),round(PA[t],2),round(mu[t],1),round(sd[t],1),round(min(S[t][1]),2),round(max(S[t][1]),2)] for t in S},
 "odds":{nm(t):[semi[t]/N,fin[t]/N,ch[t]/N] for t in s},
 "pw":{f"{nm(x)}|{nm(y)}":pw(x,y) for x in s for y in s if x!=y},
 "finals":[[[nm(x) for x in p],c/N] for p,c in pair.most_common(6)]},open(sys.argv[2] if len(sys.argv)>2 else 'po15.json','w'),indent=1)
