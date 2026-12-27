import{vt as e,yt as o}from"./three.module-FHcumalD.js";import{_,d,l,u}from"./index-DXA3uiie.js";import{a,i,n,r,t}from"./pictureStage-rJKFkSd6.js";var s=`
  ${n(l,u)}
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
`,f=2.4,p=.018,m=`Orrin`,h=`700 800px 'Antonio Variable'`;async function g(){await document.fonts.load(h,m);let e=document.createElement(`canvas`),o=e.getContext(`2d`);if(!o)throw Error(`This browser cannot draw text on a canvas`);o.font=h;let _=o.measureText(m),d=Math.ceil(_.actualBoundingBoxAscent);return e.width=Math.ceil(_.actualBoundingBoxLeft+_.actualBoundingBoxRight),e.height=d,o.font=h,o.fillText(m,_.actualBoundingBoxLeft,d),{canvas:e,aspect:e.width/e.height}}async function c(u,n){let m=await g(),h=await Promise.all(Array.from({length:n.still?1:n.matteCount},(e,o)=>i(n.matteUrl(o)))),c=a(h[0]??null);c.needsUpdate=!0;let v=a(m.canvas);v.needsUpdate=!0;let y=Array.from({length:6},()=>new e(0,0,-4.8)),b={matte:{value:c},word:{value:v},wordBox:{value:new o(0,0,1,1)},horizon:{value:n.horizon},wordShown:{value:1},rippleShown:{value:0},seconds:{value:0},drops:{value:y}},x=new r(n.moves,n.motion),S=new t({canvas:u,fragmentShader:s,frames:x,uniforms:b,frameAspect:l,safeArea:d}),C=0,w=0,T={x:-1,y:-1,at:-2.4},E=e=>{if(n.still||b.rippleShown.value===0)return;let o=u.getBoundingClientRect(),{crop:_}=S,d=_.x+(e.clientX-o.left)/o.width*_.width,l=_.y+(e.clientY-o.top)/o.height*_.height;if(l<n.horizon||Math.hypot(d-T.x,l-T.y)<p)return;let a=performance.now()/1e3;y[w]?.set(d,l,a),w=(w+1)%6,T={x:d,y:l,at:a}};return window.addEventListener(`pointermove`,E,{passive:!0}),{resize(e,o,_){S.resize(e,o,_)},draw(e){x.show(e);let{index:o,between:d,seconds:u}=e,a=(o+d)*n.frameStep,i=h.length-1,r=Math.min(o*n.frameStep,i);r!==C&&(c.image=h[r]??null,c.needsUpdate=!0,C=r);let t=n.matteCount-1;b.wordShown.value=1-_(t*.3,t-1,a),b.rippleShown.value=n.still?0:1-_(0,t*.6,a);let s=.532*(1+a/t*.06),p=s*m.aspect/l;return b.wordBox.value.set(.5-p/2,n.horizon-s,p,s),b.seconds.value=u,S.render(),b.rippleShown.value>0&&u-T.at<f},dispose(){window.removeEventListener(`pointermove`,E),c.dispose(),v.dispose();for(let e of h)e.close();S.dispose()}}}export{c as createSaltScene};