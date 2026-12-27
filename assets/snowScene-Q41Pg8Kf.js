import{_t as e}from"./three.module-FHcumalD.js";import{_,d,h,l,u}from"./index-DXA3uiie.js";import{n,r,t}from"./pictureStage-rJKFkSd6.js";var i=`
  ${n(l,u)}
  uniform float snow;      // how much snow is falling, 0 to 1
  uniform vec2 tremble;    // how far the picture has shaken from its place
  uniform float seconds;
  uniform float horizon;

  float chance(vec2 cell) {
    vec3 p = fract(vec3(cell.xyx) * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  // One sheet of falling flakes. Sheets with fewer, larger flakes are closer to the lens.
  // The tilt leans each sheet its own way, so the flakes never line up in rows.
  float sheet(vec2 at, float across, float speed, float size, float tilt, float shift) {
    vec2 place = at * vec2(ASPECT, 1.0);
    place = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * place;
    place = place * across + vec2(shift + sin(seconds * 0.3 + shift) * 0.6, -seconds * speed);
    place.x += sin(place.y * 0.9 + shift) * 0.4;
    vec2 cell = floor(place);
    float pick = chance(cell + shift);
    vec2 middle = 0.5 + (vec2(chance(cell + shift + 7.1), chance(cell + shift + 13.7)) - 0.5) * 0.66;
    float each = chance(cell + shift + 21.3);
    float width = size * (0.45 + 0.75 * each);
    // Falling stretches a flake a little, and no flake is a perfect dot.
    vec2 away = (fract(place) - middle) * vec2(1.0 + 0.25 * pick, 0.68);
    float ragged = 1.0 + 0.22 * sin(atan(away.y, away.x) * 3.0 + each * 40.0);
    float flake = exp(-dot(away, away) * ragged / (width * width));
    float shown = smoothstep(pick, pick + 0.1, snow * 0.62);
    return flake * shown * (0.35 + 0.65 * chance(cell + shift + 33.9));
  }

  void main() {
    vec2 at = crop.xy + vScreen * crop.zw;
    float free = loose(at);
    vec3 colour = sceneAt(at + tremble * free);

    if (snow > 0.0) {
      // Falling snow hides what is far away first: the land by the horizon, then the rest.
      float far = exp(-pow((at.y - horizon) / 0.17, 2.0));
      colour = mix(colour, vec3(0.93, 0.92, 0.965), snow * (0.07 + 0.3 * far));

      float flakes = 0.0;
      flakes += 0.55 * sheet(at, 64.0, 2.2, 0.1, 0.1, 3.0);
      flakes += 0.7 * sheet(at, 44.0, 2.3, 0.1, -0.16, 11.0);
      flakes += 0.85 * sheet(at, 29.0, 2.2, 0.095, 0.22, 19.0);
      flakes += 0.9 * sheet(at, 18.0, 1.9, 0.085, -0.08, 27.0);
      flakes += 0.75 * sheet(at, 10.0, 1.5, 0.08, 0.17, 31.0);
      flakes += 0.3 * sheet(at, 4.2, 1.0, 0.13, -0.2, 43.0);
      colour = mix(colour, vec3(1.0), clamp(flakes, 0.0, 0.92) * free);
    }

    gl_FragColor = vec4(colour, 1.0);
  }
`,a=5,o=.0022,f=3600,p=(e,_)=>Math.sin(e*47+_)*.5+Math.sin(e*71.3+_*2.1)*.3+Math.sin(e*29.7+_*3.7)*.4;function m(u,n){let{mood:m,restFrame:s,lastFrame:g,still:c}=n,v={snow:{value:0},tremble:{value:new e},seconds:{value:0},horizon:{value:n.horizon}},y=new r(n.moves,n.motion),b=new t({canvas:u,fragmentShader:i,frames:y,uniforms:v,frameAspect:l,safeArea:d}),x=0,S=0,C=0;return{resize(e,_,d){b.resize(e,_,d)},draw(e){y.show(e);let d=Math.min(e.seconds-C,.1);C=e.seconds,x=c?m.snow:h(x,m.snow,d,a),S=c?0:h(S,m.shake,d,a);let l=c?s:(e.index+e.between)*n.frameStep,u=g-s,r=_(s*.45,s*.8,l)*(1-_(s+u*.5,s+u*.7,l));v.snow.value=x*r;let t=e.seconds%f;return v.seconds.value=c?0:t,v.tremble.value.set(p(t,.4),p(t,2.6)*1.5).multiplyScalar(o*S),b.render(),!c&&(v.snow.value>0||x!==m.snow||S>0||S!==m.shake)},dispose(){b.dispose()}}}export{m as createSnowScene};