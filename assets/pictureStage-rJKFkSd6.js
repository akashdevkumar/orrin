import{c as e}from"./index-DXA3uiie.js";import{F as t,H as c,M as r,Q as i,et as a,ht as o,lt as s,n,ut as l,vt as u,yt as d}from"./three.module-FHcumalD.js";function f(e,{columns:t,rows:c}){return[e%t/t,Math.floor(e/t)/c,1/t,1/c]}async function p(e){let t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status}`);return createImageBitmap(await t.blob(),{colorSpaceConversion:`none`,premultiplyAlpha:`none`})}function m(e){let t=new o(e);return t.colorSpace=``,t.minFilter=r,t.magFilter=r,t.generateMipmaps=!1,t.flipY=!1,t}var h=class{moves;motion;slots=[{texture:m(null),index:-1},{texture:m(null),index:-1}];uniforms={frame:{value:this.slots[0].texture},nextFrame:{value:this.slots[1].texture},between:{value:0},nextShown:{value:0},move:{value:new u},motion:{value:m(null)},motionCell:{value:new d(0,0,1,1)},motionReach:{value:0}};motionPicture=null;isGone=!1;constructor(e,t){this.moves=e,this.motion=t,t&&this.loadMotion(t.url)}show({picture:e,index:t,next:c,between:r}){this.uniforms.frame.value=this.place(e,t,t+1),this.uniforms.nextShown.value=+!!c,c&&(this.uniforms.nextFrame.value=this.place(c,t+1,t));let[i=0,a=0,o=0]=this.moves[t]??[];this.uniforms.move.value.set(i,a,o),this.uniforms.between.value=r,this.motion&&this.motionPicture&&(this.uniforms.motionReach.value=this.motion.reach[t]??0,this.uniforms.motionCell.value.set(...f(t,this.motion)))}dispose(){this.isGone=!0;for(let e of this.slots)e.texture.dispose();this.uniforms.motion.value.dispose(),this.motionPicture?.close()}async loadMotion(e){try{let t=await p(e);if(this.isGone){t.close();return}this.motionPicture=t,this.uniforms.motion.value.image=t,this.uniforms.motion.value.needsUpdate=!0}catch(e){this.isGone||console.error(`The movement map could not load, so fast parts will look less sharp`,e)}}place(e,t,c){let r=this.slots.find(e=>e.index===t);if(r)return r.texture;let i=this.slots.find(e=>e.index!==c)??this.slots[0];return i.texture.image=e,i.texture.needsUpdate=!0,i.index=t,i.texture}},g=[64,36],_=`
  varying vec2 vScreen;
  void main() {
    vScreen = vec2(uv.x, 1.0 - uv.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,v=(e,t)=>`
  precision highp float;
  varying vec2 vScreen;

  uniform sampler2D frame;
  uniform sampler2D nextFrame;
  uniform float between;    // how far the camera is towards the next frame
  uniform float nextShown;  // 0 until the next frame has arrived
  uniform vec3 move;        // how the camera moves between the two: zoom, right, down
  uniform sampler2D motion; // how each part of the picture moves on top of that, for every pair of frames
  uniform vec4 motionCell;  // where this pair is on that sheet: left, top, width, height
  uniform float motionReach; // the furthest that any part moves on top of the camera
  uniform vec4 crop;        // x, y, width, height of the visible part of the frame

  const float ASPECT = float(${e});
  const vec2 MARK = vec2(${t.join(`, `)});
  const float STAR_SIZE = 0.0333; // from its middle to a point, as a share of the frame's height
  const vec2 MOTION_EDGE = 0.5 / vec2(${g.join(`.0, `)}.0); // stay clear of the neighbouring pairs

  // 0 around the small star, 1 everywhere else. For effects that must leave the star alone.
  float loose(vec2 at) {
    return smoothstep(0.045, 0.085, length((at - MARK) * vec2(ASPECT, 1.0)));
  }

  // 1 on the star itself, 0 beside it. Its four points curve inwards.
  float onStar(vec2 at) {
    vec2 reach = pow(abs(at - MARK) * vec2(ASPECT, 1.0) / STAR_SIZE, vec2(0.6));
    return 1.0 - smoothstep(1.15, 1.4, reach.x + reach.y);
  }

  // How far the scene travels here between this frame and the next.
  vec2 travel(vec2 at) {
    vec2 spot = clamp(at, MOTION_EDGE, 1.0 - MOTION_EDGE);
    vec2 own = (texture2D(motion, motionCell.xy + spot * motionCell.zw).rg * 255.0 - 128.0) / 127.0 * motionReach;
    return move.x * at + move.yz + own;
  }

  // Close to 0 where a moved picture is about to run out, 1 in the rest of it.
  float filled(vec2 at) {
    vec2 near = smoothstep(vec2(0.0), vec2(0.03), at) * smoothstep(vec2(0.0), vec2(0.03), 1.0 - at);
    return 0.001 + near.x * near.y;
  }

  // The moment between two frames: both moved to where the camera is now, then blended.
  // Near the edges the blend leans smoothly towards whichever frame still has picture there.
  // The star stands still, so beside it the blend takes the frame that does not have the star in that spot.
  vec3 sceneAt(vec2 at) {
    vec2 drift = travel(at);
    vec2 behind = at - between * drift;
    vec2 ahead = at + (1.0 - between) * drift;
    float before = (1.0 - between) * filled(behind) * (1.001 - onStar(behind));
    float after = between * nextShown * filled(ahead) * (1.001 - onStar(ahead));
    vec3 here = texture2D(frame, behind).rgb;
    if (after <= 0.0) return mix(here, texture2D(frame, at).rgb, onStar(at));
    vec3 moved = mix(here, texture2D(nextFrame, ahead).rgb, after / (before + after));
    vec3 still = mix(texture2D(frame, at).rgb, texture2D(nextFrame, at).rgb, between);
    return mix(moved, still, onStar(at));
  }
`,y=class{options;crop={x:0,y:0,width:1,height:1};renderer;material;plane=new a(2,2);scene=new s;camera=new i(-1,1,1,-1,0,1);cropUniform={value:new d(0,0,1,1)};constructor(e){this.options=e;let{canvas:r,fragmentShader:i,frames:a,uniforms:o}=e;this.renderer=new n({canvas:r,antialias:!1,powerPreference:`high-performance`}),this.renderer.outputColorSpace=t,this.material=new l({uniforms:{...function(e){return Object.fromEntries(Object.entries(e.uniforms).map(([e,{value:t}])=>[e,{value:t}]))}(a),crop:this.cropUniform,...o},vertexShader:_,fragmentShader:i,depthTest:!1,depthWrite:!1}),this.scene.add(new c(this.plane,this.material))}resize(t,c,r){this.renderer.setPixelRatio(r),this.renderer.setSize(t,c,!1),this.crop=e(t/c,this.options.frameAspect,this.options.safeArea),this.cropUniform.value.set(this.crop.x,this.crop.y,this.crop.width,this.crop.height)}render(e=this.options.frames){for(let[t,{value:c}]of Object.entries(e.uniforms)){let e=this.material.uniforms[t];e&&(e.value=c)}this.renderer.render(this.scene,this.camera)}dispose(){this.options.frames.dispose(),this.plane.dispose(),this.material.dispose(),this.renderer.dispose()}};export{m as a,p as i,v as n,h as r,y as t};