/* pcqr（どのサイトにも置ける版）2026-12-08
   パソコンで LINE のボタン（https://line.me/R/oaMessage/… 文を入れて開くリンク）を押したとき、
   LINE のトップに飛ばされる代わりに、同じ行き先の QR をその場で出す。スマホ・タブレットでは何もしない。
   QR はこのファイルの中で作る（外の部品・通信なし）。あとから作られるボタン・文が変わるボタンにも効く。
   正本：HP刷新×法人保険/tools/pcqr_any/pcqr.js（置くのは pcqr_any.py。配った先のファイルは手で直さない） */
(function(){
var ua=navigator.userAgent;
if(/iPhone|iPad|iPod|Android/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return;
var RE=/^https:\/\/(www\.)?line\.me\/R\/oaMessage\//i;

/* ---------- QR（バイトモード・誤り訂正 M／長い文は L・型番1〜20） ---------- */
var TM=[0,[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27],[18,4,31],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44],[30,1,50,4,51],[22,6,36,2,37],[22,8,37,1,38],[24,4,40,5,41],[24,5,41,5,42],[28,7,45,3,46],[28,10,46,1,47],[26,9,43,4,44],[26,3,44,11,45],[26,3,41,13,42]];
var TL=[0,[7,1,19],[10,1,34],[15,1,55],[20,1,80],[26,1,108],[18,2,68],[20,2,78],[24,2,97],[30,2,116],[18,2,68,2,69],[20,4,81],[24,2,92,2,93],[26,4,107],[30,3,115,1,116],[22,5,87,1,88],[24,5,98,1,99],[28,1,107,5,108],[30,5,120,1,121],[28,3,113,4,114],[28,3,107,5,108]];
var AL=[0,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90]];
var EXP=[],LOG=[];(function(){var x=1,i;for(i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(i=255;i<512;i++)EXP[i]=EXP[i-255]})();
function mul(a,b){return a&&b?EXP[LOG[a]+LOG[b]]:0}
function rs(d,n){var g=[1],i,j;for(i=0;i<n;i++){var ng=[];for(j=0;j<=g.length;j++)ng[j]=(j<g.length?mul(g[j],EXP[i]):0)^(j>0?g[j-1]:0);g=ng}
 /* g は低い次数が先。割り算の余りを出す */
 var r=[];for(i=0;i<n;i++)r[i]=0;
 for(i=0;i<d.length;i++){var f=d[i]^r[0];r.shift();r.push(0);for(j=0;j<n;j++)r[j]^=mul(g[n-1-j],f)}
 return r}
function cap(t,v){var e=t[v],c=e[1]*e[2]+(e[3]?e[3]*e[4]:0);return c-(v<10?2:3)}
function make(str){
 var u=unescape(encodeURIComponent(str)),d=[],i,j,v,t=null,ec=0;
 for(i=0;i<u.length;i++)d.push(u.charCodeAt(i));
 for(v=1;v<=10&&!t;v++)if(d.length<=cap(TM,v)){t=TM;ec=0;break}
 if(!t)for(v=1;v<=20;v++)if(d.length<=cap(TL,v)){t=TL;ec=1;break}
 if(!t)return null;
 var e=t[v],tot=e[1]*e[2]+(e[3]?e[3]*e[4]:0),bits=[];
 function put(x,n){for(var k=n-1;k>=0;k--)bits.push((x>>k)&1)}
 put(4,4);put(d.length,v<10?8:16);for(i=0;i<d.length;i++)put(d[i],8);
 for(i=0;i<4&&bits.length<tot*8;i++)bits.push(0);
 while(bits.length%8)bits.push(0);
 var cw=[];for(i=0;i<bits.length;i+=8){var b=0;for(j=0;j<8;j++)b=(b<<1)|bits[i+j];cw.push(b)}
 for(i=0;cw.length<tot;i++)cw.push(i%2?0x11:0xec);
 var bl=[],eb=[],p=0,g;
 for(g=0;g<2;g++){var cnt=e[1+g*2],len=e[2+g*2];if(!cnt)continue;for(i=0;i<cnt;i++){var blk=cw.slice(p,p+len);p+=len;bl.push(blk);eb.push(rs(blk,e[0]))}}
 var out=[],mx=0;for(i=0;i<bl.length;i++)mx=Math.max(mx,bl[i].length);
 for(i=0;i<mx;i++)for(j=0;j<bl.length;j++)if(i<bl[j].length)out.push(bl[j][i]);
 for(i=0;i<e[0];i++)for(j=0;j<eb.length;j++)out.push(eb[j][i]);
 var n=17+4*v,m=[],f=[],r,c;
 for(r=0;r<n;r++){m[r]=[];f[r]=[];for(c=0;c<n;c++){m[r][c]=0;f[r][c]=0}}
 function sf(r,c,val){if(r<0||c<0||r>=n||c>=n)return;m[r][c]=val?1:0;f[r][c]=1}
 function finder(r0,c0){for(var dr=-1;dr<=7;dr++)for(var dc=-1;dc<=7;dc++){var a=Math.max(Math.abs(dr-3),Math.abs(dc-3));sf(r0+dr,c0+dc,a!==2&&a<4)}}
 finder(0,0);finder(0,n-7);finder(n-7,0);
 for(i=8;i<n-8;i++){sf(6,i,i%2===0);sf(i,6,i%2===0)}
 var A=AL[v];for(i=0;i<A.length;i++)for(j=0;j<A.length;j++){
  if((i===0&&j===0)||(i===0&&j===A.length-1)||(i===A.length-1&&j===0))continue;
  for(r=-2;r<=2;r++)for(c=-2;c<=2;c++)sf(A[i]+r,A[j]+c,Math.max(Math.abs(r),Math.abs(c))!==1)}
 /* 形式情報・型番情報の場所を先に取っておく */
 for(i=0;i<9;i++){if(!f[8][i])sf(8,i,0);if(!f[i][8])sf(i,8,0)}
 for(i=0;i<8;i++){sf(8,n-1-i,0);sf(n-1-i,8,0)}
 sf(n-8,8,1);
 if(v>=7){var rem=v;for(i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1f25);var vb=(v<<12)|rem;
  for(i=0;i<18;i++){var bt=(vb>>>i)&1,a=n-11+i%3,b2=Math.floor(i/3);sf(b2,a,bt);sf(a,b2,bt)}}
 /* データを置く */
 var k=0,up=true;
 for(c=n-1;c>0;c-=2){if(c===6)c--;
  for(i=0;i<n;i++){r=up?n-1-i:i;for(j=0;j<2;j++){var cc=c-j;if(f[r][cc])continue;
   m[r][cc]=k<out.length*8?(out[k>>3]>>(7-(k&7)))&1:0;k++}}
  up=!up}
 function mk(q,r,c){switch(q){case 0:return (r+c)%2===0;case 1:return r%2===0;case 2:return c%3===0;case 3:return (r+c)%3===0;
  case 4:return (Math.floor(r/2)+Math.floor(c/3))%2===0;case 5:return (r*c)%2+(r*c)%3===0;case 6:return ((r*c)%2+(r*c)%3)%2===0;default:return ((r+c)%2+(r*c)%3)%2===0}}
 function fmt(g,q){var dt=((ec?1:0)<<3)|q,rm=dt;for(var i=0;i<10;i++)rm=(rm<<1)^((rm>>>9)*0x537);var bb=((dt<<10)|rm)^0x5412;
  function B(i){return (bb>>>i)&1}
  for(i=0;i<=5;i++)g[i][8]=B(i);g[7][8]=B(6);g[8][8]=B(7);g[8][7]=B(8);
  for(i=9;i<15;i++)g[8][14-i]=B(i);
  for(i=0;i<8;i++)g[8][n-1-i]=B(i);
  for(i=8;i<15;i++)g[n-15+i][8]=B(i);
  g[n-8][8]=1}
 function pen(g){var s=0,r,c,run,col,dark=0,x;
  for(r=0;r<n;r++){run=1;for(c=1;c<n;c++){if(g[r][c]===g[r][c-1])run++;else{if(run>=5)s+=run-2;run=1}}if(run>=5)s+=run-2}
  for(c=0;c<n;c++){run=1;for(r=1;r<n;r++){if(g[r][c]===g[r-1][c])run++;else{if(run>=5)s+=run-2;run=1}}if(run>=5)s+=run-2}
  for(r=0;r<n-1;r++)for(c=0;c<n-1;c++){x=g[r][c];if(x===g[r][c+1]&&x===g[r+1][c]&&x===g[r+1][c+1])s+=3}
  var P1=[1,0,1,1,1,0,1,0,0,0,0],P2=[0,0,0,0,1,0,1,1,1,0,1];
  for(r=0;r<n;r++)for(c=0;c<=n-11;c++){var a1=1,a2=1,b1=1,b2=1;for(x=0;x<11;x++){if(g[r][c+x]!==P1[x])a1=0;if(g[r][c+x]!==P2[x])a2=0;if(g[c+x][r]!==P1[x])b1=0;if(g[c+x][r]!==P2[x])b2=0}s+=40*(a1+a2+b1+b2)}
  for(r=0;r<n;r++)for(c=0;c<n;c++)dark+=g[r][c];
  s+=Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;return s}
 var best=null,bs=1e9,q;
 for(q=0;q<8;q++){var g2=[];for(r=0;r<n;r++){g2[r]=[];for(c=0;c<n;c++)g2[r][c]=f[r][c]?m[r][c]:(m[r][c]^(mk(q,r,c)?1:0))}
  fmt(g2,q);var sc=pen(g2);if(sc<bs){bs=sc;best=g2;best.mask=q}}
 best.ver=v;best.ecl=ec?"L":"M";return best}
function svg(str){var g=make(str);if(!g)return null;var n=g.length,q=2,d="",r,c,s;
 for(r=0;r<n;r++){s=-1;for(c=0;c<=n;c++){var on=c<n&&g[r][c];if(on&&s<0)s=c;if(!on&&s>=0){d+="M"+(s+q)+" "+(r+q)+"h"+(c-s)+"v1h-"+(c-s)+"z";s=-1}}}
 var w=n+q*2;
 return {n:n,ver:g.ver,ecl:g.ecl,mask:g.mask,grid:g,src:"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+" "+w+'" shape-rendering="crispEdges"><rect width="'+w+'" height="'+w+'" fill="#fff"/><path d="'+d+'" fill="#0b3b40"/></svg>')}}

/* ---------- 窓 ---------- */
var pq,img,txt,note;
function build(){
var st=document.createElement("style");
st.textContent=".pcqr{position:fixed;inset:0;z-index:2147483000;background:rgba(11,59,64,.55);display:none;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}.pcqr.on{display:flex}.pcqr .bx{background:#fff;border-radius:22px;max-width:500px;width:100%;max-height:96vh;overflow:auto;padding:30px 30px 24px;box-sizing:border-box;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.25);font-family:'M PLUS Rounded 1c','Hiragino Maru Gothic ProN','Hiragino Sans','Yu Gothic',sans-serif;color:#17363a}.pcqr h2{margin:0 0 10px;padding:0;border:0;background:none;font-size:26px;font-weight:900;color:#0E7C86;line-height:1.4;letter-spacing:0;text-align:center}.pcqr h2:before,.pcqr h2:after{content:none}.pcqr p{margin:0 0 14px;padding:0;font-size:18px;font-weight:700;line-height:1.8;color:#17363a;text-align:center}.pcqr img{display:block;margin:0 auto 14px;padding:8px;border:3px solid #06C755;border-radius:16px;width:250px;height:250px;max-width:none;background:#fff;box-sizing:content-box}.pcqr img.big{width:330px;height:330px}.pcqr .nt{font-size:16px;line-height:1.7;color:#4b6a6d;margin:0 0 18px;word-break:break-all}.pcqr button{appearance:none;border:2px solid #0E7C86;background:#fff;color:#0E7C86;font:inherit;font-size:17px;font-weight:900;border-radius:999px;padding:10px 34px;cursor:pointer;width:auto;min-width:0;box-shadow:none}";
document.head.appendChild(st);
pq=document.createElement("div");pq.className="pcqr";pq.setAttribute("role","dialog");pq.setAttribute("aria-modal","true");pq.setAttribute("aria-label","スマホのカメラで読み取ってください");
pq.innerHTML='<div class="bx"><h2>スマホのカメラで<br>読み取ってください</h2><p class="tx"></p><img alt="LINEを開くQR" width="250" height="250"><p class="nt"></p><button type="button">閉じる</button></div>';
document.body.appendChild(pq);
img=pq.querySelector("img");txt=pq.querySelector(".tx");note=pq.querySelector(".nt");
pq.querySelector("button").addEventListener("click",close);
pq.addEventListener("click",function(e){if(e.target===pq)close()});
addEventListener("keydown",function(e){if(e.key==="Escape")close()});
}
function close(){pq&&pq.classList.remove("on")}
function open(href){
var m="";try{m=decodeURIComponent((href.split("/?")[1]||"").replace(/\+/g," "))}catch(e){}
var q=svg(href),full=!!q,to=href;
if(!q){to=href.split("?")[0];q=svg(to)}   /* 文が長すぎて QR に入らないときは、文なしで開いて案内する */
if(!q)return false;
if(!pq)build();
img.src=q.src;img.className=q.n>57?"big":"";img.setAttribute("data-href",to);
txt.innerHTML=full?"LINEが開きます。<br>そのまま送信を押してください。":"LINEが開きます。";
note.textContent=!m?"LINEは、スマホで開きます。":(full?"送られる文：「"+m+"」":"開いたあと、「"+m+"」と送ってください。");
pq.classList.add("on");
try{window.clarity&&clarity("event","LineQrPc")}catch(e){}
return true;
}
document.addEventListener("click",function(e){
var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;
if(!a)return;var h=a.href||"";if(!RE.test(h))return;
if(open(h)){e.preventDefault();e.stopPropagation()}
},true);
window.__pcqr={make:make,svg:svg,open:open};
})();
