#include <vector>
#include <queue>
#include <cmath>
#include <algorithm>
#include <array>
using namespace std;typedef double D;
struct Q{D a[10];Q(){for(D&x:a)x=0;}void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}D e(const D*v)const{D x=v[0],y=v[1],z=v[2];return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
struct E{D c;int u,v,su,sv;D p[3];bool operator<(const E&o)const{return c>o.c;}};
extern "C" int simplify(float*V,int nv,int*F,int nf,int target){
 vector<array<D,3>>P(nv);for(int i=0;i<nv;i++)for(int k=0;k<3;k++)P[i][k]=V[i*3+k];vector<Q>q(nv);vector<vector<int>>vf(nv);vector<char>dead(nf,0),dv(nv,0);vector<int>st(nv,0);
 auto nrm=[&](const D*a,const D*b,const D*c,D*n){D u[3],w[3];for(int k=0;k<3;k++){u[k]=b[k]-a[k];w[k]=c[k]-a[k];}n[0]=u[1]*w[2]-u[2]*w[1];n[1]=u[2]*w[0]-u[0]*w[2];n[2]=u[0]*w[1]-u[1]*w[0];D l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l>0)for(int k=0;k<3;k++)n[k]/=l;return l;};
 for(int f=0;f<nf;f++){int*t=F+f*3;D n[3];D l=nrm(&P[t[0]][0],&P[t[1]][0],&P[t[2]][0],n);D d=-(n[0]*P[t[0]][0]+n[1]*P[t[0]][1]+n[2]*P[t[0]][2]);Q z;D m[4]={n[0],n[1],n[2],d};int i=0;for(int a=0;a<4;a++)for(int b=a;b<4;b++)z.a[i++]=m[a]*m[b]*l;for(int k=0;k<3;k++){q[t[k]].add(z);vf[t[k]].push_back(f);}}
 priority_queue<E>H;auto push=[&](int u,int v){E e;e.u=u;e.v=v;e.su=st[u];e.sv=st[v];Q s=q[u];s.add(q[v]);D best=1e30;
  D A[3][3]={{s.a[0],s.a[1],s.a[2]},{s.a[1],s.a[4],s.a[5]},{s.a[2],s.a[5],s.a[7]}},b[3]={-s.a[3],-s.a[6],-s.a[8]};D det=A[0][0]*(A[1][1]*A[2][2]-A[1][2]*A[2][1])-A[0][1]*(A[1][0]*A[2][2]-A[1][2]*A[2][0])+A[0][2]*(A[1][0]*A[2][1]-A[1][1]*A[2][0]);
  D L2=0;for(int k=0;k<3;k++)L2+=(P[u][k]-P[v][k])*(P[u][k]-P[v][k]);
  D tr=A[0][0]+A[1][1]+A[2][2];if(fabs(det)>1e-4*tr*tr*tr){D x[3];for(int c=0;c<3;c++){D M[3][3];for(int i=0;i<3;i++)for(int j=0;j<3;j++)M[i][j]=j==c?b[i]:A[i][j];x[c]=(M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]))/det;}D dd=0;for(int k=0;k<3;k++){D m=(P[u][k]+P[v][k])/2;dd+=(x[k]-m)*(x[k]-m);}if(dd<L2){best=s.e(x);for(int k=0;k<3;k++)e.p[k]=x[k];}}
  if(best>1e29)for(int o=0;o<3;o++){D x[3];for(int k=0;k<3;k++)x[k]=o==0?P[u][k]:o==1?P[v][k]:(P[u][k]+P[v][k])/2;D c=s.e(x);if(c<best){best=c;for(int k=0;k<3;k++)e.p[k]=x[k];}}
  e.c=fabs(best)+L2*L2*2e-3;H.push(e);};
 for(int f=0;f<nf;f++)for(int k=0;k<3;k++){int a=F[f*3+k],b=F[f*3+(k+1)%3];if(a<b)push(a,b);}
 int alive=nf;while(alive>target&&!H.empty()){E e=H.top();H.pop();int u=e.u,v=e.v;if(dv[u]||dv[v]||st[u]!=e.su||st[v]!=e.sv)continue;
  bool bad=false;for(int w=0;w<2&&!bad;w++){int a=w?v:u,o=w?u:v;for(int f:vf[a]){if(dead[f])continue;int*t=F+f*3;if(t[0]==o||t[1]==o||t[2]==o)continue;D n0[3],n1[3];nrm(&P[t[0]][0],&P[t[1]][0],&P[t[2]][0],n0);const D*p[3];for(int k=0;k<3;k++)p[k]=t[k]==a?e.p:&P[t[k]][0];D l=nrm(p[0],p[1],p[2],n1);if(l<1e-10||n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.25){bad=true;break;}}}
  if(bad)continue;
  {vector<int>nu,nw;for(int f:vf[u])if(!dead[f])for(int k=0;k<3;k++)nu.push_back(F[f*3+k]);for(int f:vf[v])if(!dead[f])for(int k=0;k<3;k++)nw.push_back(F[f*3+k]);sort(nu.begin(),nu.end());nu.erase(unique(nu.begin(),nu.end()),nu.end());sort(nw.begin(),nw.end());nw.erase(unique(nw.begin(),nw.end()),nw.end());int c=0;for(int x:nu)if(x!=u&&x!=v&&binary_search(nw.begin(),nw.end(),x))c++;if(c>2)continue;}
  for(int k=0;k<3;k++)P[u][k]=e.p[k];q[u].add(q[v]);dv[v]=1;for(int f:vf[v]){if(dead[f])continue;int*t=F+f*3;if(t[0]==u||t[1]==u||t[2]==u){dead[f]=1;alive--;}else{for(int k=0;k<3;k++)if(t[k]==v)t[k]=u;vf[u].push_back(f);}}
  vector<int>z;for(int f:vf[u])if(!dead[f])z.push_back(f);vf[u]=z;st[u]++;vector<int>nb;for(int f:z)for(int k=0;k<3;k++)if(F[f*3+k]!=u)nb.push_back(F[f*3+k]);sort(nb.begin(),nb.end());nb.erase(unique(nb.begin(),nb.end()),nb.end());for(int x:nb)push(u,x);}
 int o=0;for(int f=0;f<nf;f++)if(!dead[f]){for(int k=0;k<3;k++)F[o*3+k]=F[f*3+k];o++;}for(int i=0;i<nv;i++)for(int k=0;k<3;k++)V[i*3+k]=P[i][k];return o;}
