import{M as e,f as t}from"./three.module-FHcumalD.js";import{_,d as r,l,u}from"./index-DXA3uiie.js";import{a,i,n,r as s,t as o}from"./pictureStage-rJKFkSd6.js";var d=4,f=1/60,p=.004,m=class{columns;rows;aspect;pixels;lean;speed;moving=!1;constructor(e,t,_){this.columns=e,this.rows=t,this.aspect=_,this.pixels=new Uint8Array(e*t*4).fill(128),this.lean=new Float32Array(e*t*2),this.speed=new Float32Array(e*t*2)}brush(e,t,_){let r=(t.x-e.x)*this.aspect,l=t.y-e.y,u=Math.hypot(r,l);if(u===0)return;let a=r/u,i=l/u,n=Math.min(1,u/(_*.5));for(let t=0;t<this.rows;t+=1){let r=(t+.5)/this.rows;for(let l=0;l<this.columns;l+=1){let s=((l+.5)/this.columns-e.x)*this.aspect,o=r-e.y,d=Math.min(u,Math.max(0,s*a+o*i)),f=Math.hypot(s-d*a,o-d*i)/_;if(f>2.2)continue;let p=n*Math.exp(-f*f*1.6);this.press((t*this.columns+l)*2,a,i,p)}}this.moving=!0}step(e){if(!this.moving)return!1;let t=Math.max(1,Math.ceil(e/f)),_=e/t,r=0;for(let e=0;e<this.lean.length;e+=1){let l=this.lean[e]??0,u=this.speed[e]??0;if(l!==0||u!==0){for(let e=0;e<t;e+=1)u+=(-34*l-d*u)*_,l+=u*_;this.lean[e]=l,this.speed[e]=u,r=Math.max(r,Math.abs(l),Math.abs(u)/8)}}return r<p&&(this.lean.fill(0),this.speed.fill(0),this.moving=!1),this.paint(),this.moving}leanAt({x:e,y:t}){let _=Math.min(this.columns-1,Math.max(0,Math.floor(e*this.columns))),r=(Math.min(this.rows-1,Math.max(0,Math.floor(t*this.rows)))*this.columns+_)*2;return{right:this.lean[r]??0,down:this.lean[r+1]??0}}press(e,t,_,r){this.lean[e]=(this.lean[e]??0)*(1-r)+t*r,this.lean[e+1]=(this.lean[e+1]??0)*(1-r)+_*r,this.speed[e]=(this.speed[e]??0)*(1-r),this.speed[e+1]=(this.speed[e+1]??0)*(1-r)}paint(){for(let e=0;e<this.lean.length/2;e+=1)this.pixels[e*4]=128+Math.round((this.lean[e*2]??0)*127),this.pixels[e*4+1]=128+Math.round((this.lean[e*2+1]??0)*127)}};function h(e){return{x:.02+.94*e,y:.8-.1*Math.sin(e*Math.PI*1.5)+.06*e}}var g=`
  ${n(l,u)}
  uniform sampler2D lean;   // how far the wool leans, right and down, with 128 for upright
  uniform sampler2D wool;   // white on the wool, black on everything else
  uniform float brushShown; // 0 while the camera is on the move

  // How far a stitch can lean, as a share of the picture's height. The ones by the lens are the largest.
  float reach(float down) {
    return mix(0.012, 0.042, smoothstep(0.5, 0.95, down));
  }

  void main() {
    vec2 at = crop.xy + vScreen * crop.zw;
    vec3 colour = sceneAt(at);
    float soft = brushShown > 0.0 ? texture2D(wool, at).r * brushShown * loose(at) : 0.0;

    if (soft > 0.0) {
      vec2 tilt = (texture2D(lean, at).rg * 255.0 - 128.0) / 127.0 * soft;
      // The top of a stitch leans further than its root, and the top is where the light falls.
      float top = smoothstep(0.1, 0.5, dot(colour, vec3(0.3, 0.59, 0.11)));
      vec2 shift = tilt * reach(at.y) * mix(0.45, 1.0, top) / vec2(ASPECT, 1.0);
      colour = sceneAt(at - shift);
      // The sun is low on the left. Wool brushed away from it shows its bright side, like the nap on velvet.
      float sheen = dot(tilt, vec2(0.85, 0.35));
      colour *= 1.0 + sheen * mix(0.3, 0.55, top);
    }

    gl_FragColor = vec4(colour, 1.0);
  }
`,c=4,v=1.5,y=150,b=e=>.055+.085*_(.5,.95,e);async function x(u,n){let{wish:d,restFrame:f,still:p}=n,x=await i(n.woolUrl),S=a(x);S.needsUpdate=!0;let C=new m(96,54,l),w=new t(C.pixels,C.columns,C.rows);w.colorSpace=``,w.minFilter=e,w.magFilter=e,w.needsUpdate=!0;let T={lean:{value:w},wool:{value:S},brushShown:{value:0}},E=new s(n.moves,n.motion),D=new o({canvas:u,fragmentShader:g,frames:E,uniforms:T,frameAspect:l,safeArea:r}),O=0,k=d.strokes,A=null,j=0,M=null,N=e=>{if(T.brushShown.value===0)return;let t=u.getBoundingClientRect(),{crop:_}=D,r={x:_.x+(e.clientX-t.left)/t.width*_.width,y:_.y+(e.clientY-t.top)/t.height*_.height,at:e.timeStamp};M&&r.at-M.at<y&&C.brush(M,r,b(r.y)),M=r};p||window.addEventListener(`pointermove`,N,{passive:!0});let P=e=>{if(d.strokes!==k&&(k=d.strokes,A=e,j=0),A===null)return!1;let t=Math.min(1,(e-A)/v);return C.brush(h(j),h(t),.17),j=t,t===1&&(A=null),!0};return{resize(e,t,_){D.resize(e,t,_)},draw(e){E.show(e);let t=Math.min(e.seconds-O,.1);O=e.seconds;let r=(e.index+e.between)*n.frameStep;T.brushShown.value=p?0:1-_(0,c,Math.abs(r-f));let l=!p&&P(e.seconds),u=C.step(t)||l;return(u||T.brushShown.value>0)&&(w.needsUpdate=!0),D.render(),u},dispose(){window.removeEventListener(`pointermove`,N),w.dispose(),S.dispose(),x.close(),D.dispose()}}}export{x as createHillsScene};