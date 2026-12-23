
export function materializePalette(packet){
 if(packet.vertices)return packet.vertices;
 const pal=packet.palette,uv=packet.uv===3,normal=packet.stride===(uv?12:10),result=new Float32Array(pal.vertices*packet.stride);let at=0,nx0,ny0,nz0,factor=1;
 for(const c of pal.commands){const {p,o,p2,o2,rgba}=c,l=c.spec.local;
  for(let k=0;k<l.length;){
   const nx=l[k++],ny=l[k++],nz=l[k++];let i=o[0]*nx+o[1]*ny+o[2]*nz,j=o[3]*nx+o[4]*ny+o[5]*nz,n=o[6]*nx+o[7]*ny+o[8]*nz;
   if(o2){const ni=o2[0]*i+o2[1]*j+o2[2]*n,nj=o2[3]*i+o2[4]*j+o2[5]*n,nk=o2[6]*i+o2[7]*j+o2[8]*n;i=ni;j=nj;n=nk;}
   if(pal.shade&&(i!==nx0||j!==ny0||n!==nz0)){nx0=i;ny0=j;nz0=n;const y=-j,z=n*0.05000000074505806,mag=Math.sqrt(i*i+y*y+z*z);factor=1;if(mag>9.999999747378752E-6){const q=i/mag,r=y/mag,t=z/mag;factor=Math.min(1,0.6000000238418579+0.4000000059604645*(Math.max(0,q*0.16168999671936035+r*0.8084499835968018-t*0.5659199953079224)+Math.max(0,-q*0.16168999671936035+r*0.8084499835968018+t*0.5659199953079224)));}}
   for(let v=0;v<4;v++){let x=l[k++],y=l[k++],z=l[k++];const u=l[k++],vv=l[k++];let xx=p[0]*x+p[1]*y+p[2]*z+p[3],yy=p[4]*x+p[5]*y+p[6]*z+p[7],zz=p[8]*x+p[9]*y+p[10]*z+p[11];
    if(p2){x=p2[0]*xx+p2[1]*yy+p2[2]*zz+p2[3]*1;y=p2[4]*xx+p2[5]*yy+p2[6]*zz+p2[7]*1;z=p2[8]*xx+p2[9]*yy+p2[10]*zz+p2[11]*1;xx=x;yy=y;zz=z;}
    result[at++]=xx;result[at++]=yy;result[at++]=zz;if(uv){result[at++]=u;result[at++]=vv;}result[at++]=rgba[0]*factor;result[at++]=rgba[1]*factor;result[at++]=rgba[2]*factor;result[at++]=rgba[3];if(normal){result[at++]=i;result[at++]=j;result[at++]=n;}
   }
  }
 }return result;
}
