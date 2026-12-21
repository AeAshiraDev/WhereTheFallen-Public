export const fractureSurfaceShader=`
      vec3 brokenTexture=vec3(0.);
      float glitch=0.;
      float kind=floor(vTorchFace/8.0+.001);
      if(kind>0.5){
        vec3 blockCell=floor(vLocalWorld-normal*.012);
        vec2 uv=abs(normal.x)>.5?fract(vLocalWorld.zy):abs(normal.z)>.5?fract(vLocalWorld.xy):fract(vLocalWorld.xz);
        vec2 q=uv-.5;
        glitch=1.;
        if(kind<1.5){
          float check=mod(floor(uv.x*2.)+floor(uv.y*2.),2.);
          brokenTexture=mix(vec3(.010,.006,.018),vec3(.78,.023,.63),check);
        }else if(kind<2.5){
          // Split RGB channels across shifted texture samples.
          vec3 left=texture2D(uAtlas,vUv+vec2(-.0012,0.)).rgb;
          vec3 right=texture2D(uAtlas,vUv+vec2(.0012,0.)).rgb;
          brokenTexture=mix(texel.rgb,vec3(left.r,texel.g,right.b)*vec3(1.12,.52,1.24),.83)*.74;
        }else if(kind<3.5){
          // Visible triangulation and an unlit wireframe.
          float line=min(abs(uv.x-uv.y),min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
          vec3 polygon=mix(vec3(.032,.046,.081),vec3(.108,.075,.17),step(uv.x,uv.y));
          brokenTexture=mix(polygon,vec3(.38,.70,.58),1.-smoothstep(.011,.025,line));
        }else if(kind<4.5){
          // UV stretch / corrupted scanlines are fixed in block space.
          float row=floor(uv.y*19.);
          vec3 smudge=texture2D(uAtlas,vUv+vec2((mod(row,5.)-2.)*.00076,0.)).rgb;
          float split=1.-step(.26,fract(uv.y*19.));
          brokenTexture=mix(vec3(smudge.r*.60,smudge.g*.58,smudge.b*.91),vec3(.63,.27,.40),split*.78);
        }else if(kind<5.5){
          // Triangle dropout and z-buffer-like interference, without actually
          // revealing world geometry or affecting collisions.
          float h=mod(floor(uv.x*48.)+floor(uv.y*48.),2.);
          float diag=step(uv.x*.83+.082,uv.y);
          brokenTexture=mix(vec3(.018,.016,.034)+h*.032,texel.rgb*(.30+.29*h),diag);
        }else{
          float opening=1.-smoothstep(.37,.40,max(abs(q.x)+.20*abs(q.y),abs(q.y)+.23*abs(q.x)));
          float peel=step(.31,max(abs(q.x),abs(q.y)))*step(abs(q.y),.43);
          vec3 behind=mix(vec3(.015,.012,.029),vec3(.05,.036,.073),1.-smoothstep(.08,.43,length(q)));
          brokenTexture=mix(texel.rgb*.43+vec3(.045,.032,.064)*peel,behind,opening);
        }
      }
`;
