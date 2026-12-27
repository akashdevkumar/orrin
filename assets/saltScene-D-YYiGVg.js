import{vt as e,yt as l}from"./three.module-FHcumalD.js";import{d,f,o,u,v}from"./index-DZ4UGoxk.js";import{a,i,n,r,t}from"./pictureStage-dZnE__NC.js";var s=`
  ${n(u,d)}
  uniform sampler2D matte;
  uniform sampler2D word;
  uniform vec4 wordBox;     // left, top, width, height of the wordmark on the frame
  uniform float horizon;
  uniform float wordShown;
  uniform float rippleShown;
  uniform float seconds;
  uniform vec3 drops[6]; // x, y on the frame, and when it landed

  float wordAt(vec2 at) {
    vec2 inside = (at - wordBox.xy) / wordBox.zw;
    if (any(lessThan(inside, vec2(0.0))) || any(greaterThan(inside, vec2(1.0)))) return 0.0;
    return texture2D(word, inside).a;
  }

  // Open water only: below the far shore, above the salt crust in front.
  float water(vec2 at) {
    return smoothstep(horizon + 0.035, horizon + 0.07, at.y) * (1.0 - smoothstep(0.79, 0.86, at.y));
  }

  vec2 ripple(vec2 at) {
    vec2 push = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      float age = seconds - drops[i].z;
      if (age < 0.0 || age > 2.4) continue;
      vec2 away = (at - drops[i].xy) * vec2(ASPECT, 3.4); // rings look flat because the water is
      float distance = length(away);
      float ring = distance - age * 0.17;
      float strength = exp(-ring * ring * 420.0) * exp(-age * 1.5) * smoothstep(0.0, 0.08, age);
      push += normalize(away + 0.0001) * cos(ring * 105.0) * strength;
    }
    return push;
  }

  void main() {
    vec2 at = crop.xy + vScreen * crop.zw;
    vec2 seen = at;
    float glint = 0.0;
    if (rippleShown > 0.0) {
      vec2 slope = ripple(at) * water(at) * rippleShown;
      seen += slope * vec2(0.007, 0.012);
      glint = dot(slope, vec2(-0.5, -0.85)); // the sun is low on the left
    }

    vec3 colour = sceneAt(seen);
    colour += glint * vec3(0.17, 0.14, 0.11);

    if (wordShown > 0.0) {
      // The letters stand far away, so they take the light of the sky: warm by the sun, hazy at the base.
      float rise = clamp((horizon - at.y) / wordBox.w, 0.0, 1.0);
      vec3 paint = mix(vec3(0.965, 0.905, 0.835), vec3(0.95, 0.965, 0.94), smoothstep(0.0, 0.6, rise));
      paint = mix(paint, vec3(1.0, 0.9, 0.77), 0.3 * (1.0 - smoothstep(0.12, 0.5, at.x)));
      paint = mix(paint, vec3(0.6, 0.72, 0.73), 0.34 * smoothstep(0.45, 0.85, at.x));
      float haze = mix(0.62, 0.97, smoothstep(0.0, 0.35, rise));

      // Tightened a little, so no rim of sky shows between the headphones and the letters.
      float front = smoothstep(0.5, 0.98, texture2D(matte, at - between * travel(at)).r);
      float standing = wordAt(at) * step(at.y, horizon) * (1.0 - front);
      colour = mix(colour, paint, standing * haze * wordShown);

      // Mirrored in the water on either side of the headphones.
      float depth = at.y - horizon;
      vec2 mirrored = vec2(seen.x, horizon - (seen.y - horizon - 0.018));
      float beside = max(1.0 - smoothstep(0.255, 0.3, at.x), smoothstep(0.745, 0.8, at.x));
      float shine = wordAt(mirrored) * step(0.022, depth) * exp(-depth * 11.0) * beside;
      colour = mix(colour, paint, shine * 0.42 * wordShown);
    }

    gl_FragColor = vec4(colour, 1.0);
  }
`,p=2.4,m=.018,h=`700 800px 'Antonio Variable'`;async function g(){await document.fonts.load(h,o);let e=document.createElement(`canvas`),l=e.getContext(`2d`);if(!l)throw Error(`This browser cannot draw text on a canvas`);l.font=h;let d=l.measureText(o),f=Math.ceil(d.actualBoundingBoxAscent);return e.width=Math.ceil(d.actualBoundingBoxLeft+d.actualBoundingBoxRight),e.height=f,l.font=h,l.fillText(o,d.actualBoundingBoxLeft,f),{canvas:e,aspect:e.width/e.height}}async function _(d,o){let n=await g(),h=await Promise.all(Array.from({length:o.still?1:o.matteCount},(e,l)=>i(o.matteUrl(l)))),_=a(h[0]??null);_.needsUpdate=!0;let c=a(n.canvas);c.needsUpdate=!0;let y=Array.from({length:6},()=>new e(0,0,-4.8)),b={matte:{value:_},word:{value:c},wordBox:{value:new l(0,0,1,1)},horizon:{value:o.horizon},wordShown:{value:1},rippleShown:{value:0},seconds:{value:0},drops:{value:y}},x=new r(o.moves,o.motion),S=new t({canvas:d,fragmentShader:s,frames:x,uniforms:b,frameAspect:u,safeArea:f}),C=0,w=0,T={x:-1,y:-1,at:-2.4},E=e=>{if(o.still||b.rippleShown.value===0)return;let l=d.getBoundingClientRect(),{crop:f}=S,u=f.x+(e.clientX-l.left)/l.width*f.width,v=f.y+(e.clientY-l.top)/l.height*f.height;if(v<o.horizon||Math.hypot(u-T.x,v-T.y)<m)return;let a=performance.now()/1e3;y[w]?.set(u,v,a),w=(w+1)%6,T={x:u,y:v,at:a}};return window.addEventListener(`pointermove`,E,{passive:!0}),{resize(e,l,d){S.resize(e,l,d)},draw(e){x.show(e);let{index:l,between:d,seconds:f}=e,a=(l+d)*o.frameStep,i=h.length-1,r=Math.min(l*o.frameStep,i);r!==C&&(_.image=h[r]??null,_.needsUpdate=!0,C=r);let t=o.matteCount-1;b.wordShown.value=1-v(t*.3,t-1,a),b.rippleShown.value=o.still?0:1-v(0,t*.6,a);let s=.532*(1+a/t*.06),m=s*n.aspect/u;return b.wordBox.value.set(.5-m/2,o.horizon-s,m,s),b.seconds.value=f,S.render(),b.rippleShown.value>0&&f-T.at<p},dispose(){window.removeEventListener(`pointermove`,E),_.dispose(),c.dispose();for(let e of h)e.close();S.dispose()}}}export{_ as createSaltScene};