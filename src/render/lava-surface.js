// Original lava shading, using the same terrain pass and fog as other blocks.
export const lavaSurfaceShader=`
  float wgLavaHash(vec2 p){
    vec3 q=fract(vec3(mod(p,64.).xyx)*vec3(.1031,.0973,.1099));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  float wgLavaNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(wgLavaHash(i),wgLavaHash(i+vec2(1,0)),f.x),
      mix(wgLavaHash(i+vec2(0,1)),wgLavaHash(i+vec2(1,1)),f.x),f.y);
  }
  float wgLavaBit(float mask,float bit){return mod(floor(mask/bit),2.);}
  vec3 wgMoltenFiltered(vec3 world,float face,float time,float distance,float banks,float footprint){
    float horizontal=step(3.5,face);
    float underside=step(4.5,face);
    float top=horizontal*(1.-underside);
    float fall=(1.-top)*step(15.5,banks)*step(face,3.5);
    // Both horizontal faces use XZ; sampling their constant Y collapses the noise to stripes.
    vec2 coords=horizontal>.5?world.xz:vec2(world.x+world.z,world.y);
    // The drift field must be world-wide, not a different phase per voxel.
    vec2 drift=horizontal>.5?vec2(.031,.014):mix(vec2(.008,-.185),vec2(0.,-.4375),fall);
    // Sample texel centers on one continuous world grid before advection.
    // Faraway pixels gradually soften to limit shimmering, not restart at block edges.
    vec2 worldTile=mod(coords,64.);
    vec2 pixel=(floor(worldTile*16.)+.5)/16.;
    float subpixel=smoothstep(.028,.12,footprint);
    float soften=max(smoothstep(15.,40.,distance),subpixel);
    vec2 p=mix(pixel,worldTile,soften)-mod(time*drift,64.);
    float relief=wgLavaNoise(p+vec2(17.1,9.2));
    float broad=wgLavaNoise(p*2.+vec2(relief,.5-relief)*.72);
    float folds=.55*relief+.45*broad;
    vec2 stretch=mix(vec2(2.,1.),vec2(1.),horizontal);
    vec2 f=p*stretch+vec2(broad,-relief)*.095;
    float detail=(1.-smoothstep(17.,65.,distance))*(1.-.82*subpixel);
    float grain=wgLavaNoise(f*13.);
    float flecks=wgLavaNoise(f*23.+vec2(5.3,-3.9));
    float facets=smoothstep(.38,.83,.48*grain+.52*flecks);
    float fire=smoothstep(.48,.88,.61*grain+.39*flecks);
    float veins=1.-smoothstep(.012,.105,abs(broad-.51));
    float flowLuminance=smoothstep(.26,.78,folds);
    vec3 color=mix(vec3(.51,.157,.024),vec3(.97,.432,.066),flowLuminance*.89);
    color=mix(color,vec3(1.,.64,.176),(.14*veins+.49*facets)*detail);
    color=mix(color,vec3(1.,.875,.438),fire*detail*(.56+.22*(1.-top)));
    color*=mix(1.13,mix(1.,.78,underside),horizontal);
    if(fall>.5){
      // Thin vertical tracks, with warmer knots stretched into downward
      // streaks. Offset the moving material in world Y rather than tiling each block.
      float threads=wgLavaNoise(p*vec2(11.,1.)+vec2(broad*.14,3.1));
      float knots=wgLavaNoise(p*vec2(17.,4.)+vec2(8.3,.66));
      float strands=smoothstep(.52,.86,threads*.77+knots*.23);
      float embers=smoothstep(.46,.83,knots)*strands;
      vec3 sheet=mix(vec3(.62,.169,.024),vec3(1.,.60,.136),.30*flowLuminance+.66*strands);
      sheet=mix(sheet,vec3(1.,.83,.366),embers*.48);
      color=mix(color,sheet,.68*(1.-.45*subpixel));
    }
    vec2 edge=top>.5?fract(mix(pixel,worldTile,smoothstep(15.,40.,distance))):fract(world.xz);
    float rim=max(max(wgLavaBit(banks,1.)*(1.-smoothstep(.0,.14,edge.x)),
                      wgLavaBit(banks,2.)*smoothstep(.86,1.,edge.x)),
                  max(wgLavaBit(banks,4.)*(1.-smoothstep(.0,.14,edge.y)),
                      wgLavaBit(banks,8.)*smoothstep(.86,1.,edge.y)));
    float capX=smoothstep(.005,.23,min(edge.x,1.-edge.x));
    float capZ=smoothstep(.005,.23,min(edge.y,1.-edge.y));
    float halo=top*rim*max(capX,capZ)*(.48+.22*grain)*smoothstep(.08,.95,detail);
    return mix(color,vec3(1.,.81,.35),halo);
  }
  vec3 wgMolten(vec3 world,float face,float time,float distance,float banks){return wgMoltenFiltered(world,face,time,distance,banks,0.);}
`;
