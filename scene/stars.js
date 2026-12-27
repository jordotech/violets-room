import * as T from 'three'

// One angular pattern shared by every surface. Project onto the six faces
// of an imaginary cube around the lens, so orbiting never moves the dots.
const projection = `
uniform vec3 starOrigin;
uniform float starPower;
vec3 scatter(vec3 p) {
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
vec3 starlight(vec3 light,vec3 pos,vec3 normal) {
  vec3 ray=pos-starOrigin;
  vec3 a=abs(ray);
  float span=max(a.x,max(a.y,a.z));
  vec3 face=a.x==span ? ray.yzx : (a.y==span ? ray.xzy : ray.xyz);
  float seed=a.x==span ? 17. : (a.y==span ? 37. : 59.);
  vec2 grid=face.xy*(8./max(span,.01));
  vec3 noise=scatter(vec3(floor(grid),seed*sign(face.z)));
  vec2 delta=fract(grid)-(.16+.68*noise.xy);
  // Intersect the center ray with the surface tangent plane. This keeps
  // glancing projections on the floor from stretching into long streaks.
  vec3 offset=vec3(delta*(span/8.),0.);
  vec3 beam=ray-(a.x==span ? offset.zxy : (a.y==span ? offset.xzy : offset.xyz));
  float incidence=dot(beam,normal);
  if(incidence>=-.01) return light;
  vec3 hit=beam*(dot(ray,normal)/incidence);
  float radius=(.46+.54*noise.z)*smoothstep(4.,35.,span);
  float d=length(ray-hit)/max(radius,.01);
  float core=1.-smoothstep(.32,1.08,d);
  float halo=exp(-.49*d*d);
  float facing=dot(normal,normalize(-ray));
  float strength=starPower*smoothstep(.02,.29,facing)*smoothstep(11.,34.,span);
  // No projected light on the outside of the cutaway or its plinth.
  if(pos.x<-.25 || pos.x>157.25 || pos.z< -137.25 || pos.z>.25 || pos.y<-.05) return light;
  vec3 blue=mix(vec3(.008,.115,1.5),vec3(.25,.79,2.2),noise.z*noise.z);
  return mix(light,blue,strength*core)+vec3(.012,.078,.52)*halo*strength;
}
`

export function installStars(room,dome) {
  const power={value:0}, origin={value:dome.localToWorld(new T.Vector3(0,2.24,0))}
  const materials=new Set()
  room.traverse(o=>{
    if(o.isMesh && o.material.isMeshStandardMaterial)materials.add(o.material)
  })
  for(const m of materials){
    m.onBeforeCompile=shader=>{
      shader.uniforms.starPower=power
      shader.uniforms.starOrigin=origin
      shader.fragmentShader=projection+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(starPower>0.){
          vec3 pos=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
          outgoingLight=starlight(outgoingLight,pos,transformNormalByInverseViewMatrix(normal,viewMatrix));
        }
        #include <opaque_fragment>`)
    }
  }
  return {power,origin:origin.value}
}
