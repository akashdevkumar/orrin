import{M as e,f as t}from"./three.module-FHcumalD.js";import{d,f as r,u as i,v}from"./index-DZ4UGoxk.js";import{a,i as s,n,r as l,t as u}from"./pictureStage-dZnE__NC.js";var c=4,f=1/60,p=.004,m=class{columns;rows;aspect;pixels;lean;speed;moving=!1;constructor(e,t,d){this.columns=e,this.rows=t,this.aspect=d,this.pixels=new Uint8Array(e*t*4).fill(128),this.lean=new Float32Array(e*t*2),this.speed=new Float32Array(e*t*2)}brush(e,t,d){let r=(t.x-e.x)*this.aspect,i=t.y-e.y,v=Math.hypot(r,i);if(v===0)return;let a=r/v,s=i/v,n=Math.min(1,v/(d*.5));for(let t=0;t<this.rows;t+=1){let r=(t+.5)/this.rows;for(let i=0;i<this.columns;i+=1){let l=((i+.5)/this.columns-e.x)*this.aspect,u=r-e.y,c=Math.min(v,Math.max(0,l*a+u*s)),f=Math.hypot(l-c*a,u-c*s)/d;if(f>2.2)continue;let p=n*Math.exp(-f*f*1.6);this.press((t*this.columns+i)*2,a,s,p)}}this.moving=!0}step(e){if(!this.moving)return!1;let t=Math.max(1,Math.ceil(e/f)),d=e/t,r=0;for(let e=0;e<this.lean.length;e+=1){let i=this.lean[e]??0,v=this.speed[e]??0;if(i!==0||v!==0){for(let e=0;e<t;e+=1)v+=(-34*i-c*v)*d,i+=v*d;this.lean[e]=i,this.speed[e]=v,r=Math.max(r,Math.abs(i),Math.abs(v)/8)}}return r<p&&(this.lean.fill(0),this.speed.fill(0),this.moving=!1),this.paint(),this.moving}leanAt({x:e,y:t}){let d=Math.min(this.columns-1,Math.max(0,Math.floor(e*this.columns))),r=(Math.min(this.rows-1,Math.max(0,Math.floor(t*this.rows)))*this.columns+d)*2;return{right:this.lean[r]??0,down:this.lean[r+1]??0}}press(e,t,d,r){this.lean[e]=(this.lean[e]??0)*(1-r)+t*r,this.lean[e+1]=(this.lean[e+1]??0)*(1-r)+d*r,this.speed[e]=(this.speed[e]??0)*(1-r),this.speed[e+1]=(this.speed[e+1]??0)*(1-r)}paint(){for(let e=0;e<this.lean.length/2;e+=1)this.pixels[e*4]=128+Math.round((this.lean[e*2]??0)*127),this.pixels[e*4+1]=128+Math.round((this.lean[e*2+1]??0)*127)}};function h(e){return{x:.02+.94*e,y:.8-.1*Math.sin(e*Math.PI*1.5)+.06*e}}var g=`
  ${n(i,d)}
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
`,_=4,o=1.5,y=150,b=e=>.055+.085*v(.5,.95,e);async function x(d,n){let{wish:c,restFrame:f,still:p}=n,x=await s(n.woolUrl),S=a(x);S.needsUpdate=!0;let C=new m(96,54,i),w=new t(C.pixels,C.columns,C.rows);w.colorSpace=``,w.minFilter=e,w.magFilter=e,w.needsUpdate=!0;let T={lean:{value:w},wool:{value:S},brushShown:{value:0}},E=new l(n.moves,n.motion),D=new u({canvas:d,fragmentShader:g,frames:E,uniforms:T,frameAspect:i,safeArea:r}),O=0,k=c.strokes,A=null,j=0,M=null,N=e=>{if(T.brushShown.value===0)return;let t=d.getBoundingClientRect(),{crop:r}=D,i={x:r.x+(e.clientX-t.left)/t.width*r.width,y:r.y+(e.clientY-t.top)/t.height*r.height,at:e.timeStamp};M&&i.at-M.at<y&&C.brush(M,i,b(i.y)),M=i};p||window.addEventListener(`pointermove`,N,{passive:!0});let P=e=>{if(c.strokes!==k&&(k=c.strokes,A=e,j=0),A===null)return!1;let t=Math.min(1,(e-A)/o);return C.brush(h(j),h(t),.17),j=t,t===1&&(A=null),!0};return{resize(e,t,d){D.resize(e,t,d)},draw(e){E.show(e);let t=Math.min(e.seconds-O,.1);O=e.seconds;let d=(e.index+e.between)*n.frameStep;T.brushShown.value=p?0:1-v(0,_,Math.abs(d-f));let r=!p&&P(e.seconds),i=C.step(t)||r;return(i||T.brushShown.value>0)&&(w.needsUpdate=!0),D.render(),i},dispose(){window.removeEventListener(`pointermove`,N),w.dispose(),S.dispose(),x.close(),D.dispose()}}}export{x as createHillsScene};