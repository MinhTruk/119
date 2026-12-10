/* Particle visualizer driven by balanced equation species, coefficients and states.
   Model only: particle counts are capped for display. Reduced-motion safe. */
(function(){
"use strict";
function Visualizer(canvas, opts){
  this.canvas=canvas; this.ctx=canvas.getContext("2d");
  this.playing=false; this.speed=1; this.t=0; this.particles=[]; this.bubbles=[]; this.precip=[];
  this.state=null; this.reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  this.raf=null; this.last=0; this.stepMode=false;
  this.dpr=Math.min(2, window.devicePixelRatio||1);
}
Visualizer.prototype.resize=function(){
  var r=this.canvas.parentElement.getBoundingClientRect();
  this.w=Math.max(280, r.width-2); this.h=240;
  this.canvas.width=this.w*this.dpr; this.canvas.height=this.h*this.dpr;
  this.canvas.style.height=this.h+"px";
  this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
};
Visualizer.prototype.setReaction=function(data){
  // data: {lhs:[{formula,state}], rhs:[...], coeffs, states:[per species], precipFormulas, gasFormulas}
  this.data=data; this.t=0; this.particles=[]; this.bubbles=[]; this.precip=[];
  this.resize();
  var self=this;
  // display counts: coeff capped at 4 per species for legibility; excess shown as label in DOM
  data.coeffs.forEach(function(c,idx){
    var disp=Math.min(c,4);
    for(var i=0;i<disp;i++){
      self.particles.push({
        species:idx, formula:data.species[idx].formula, state:data.states[idx].state,
        x: 40+Math.random()*(self.w-80), y: self.h*0.62+ (Math.random()*40-20),
        vx:(Math.random()-0.5)*0.5, vy:(Math.random()-0.5)*0.3,
        r: 12+Math.random()*6, phase:Math.random()*Math.PI*2, born:0
      });
    }
  });
  this.drawStatic();
};
Visualizer.prototype.spawnProducts=function(){
  var self=this, data=this.data;
  var nL=data.nLhs;
  data.coeffs.forEach(function(c,idx){
    if(idx<nL) return;
    var disp=Math.min(c,4);
    for(var i=0;i<disp;i++){
      var p={
        species:idx, formula:data.species[idx].formula, state:data.states[idx].state,
        x:40+Math.random()*(self.w-80), y:self.h*0.45,
        vx:(Math.random()-0.5)*0.4, vy:-0.2-Math.random()*0.4,
        r:12+Math.random()*6, phase:Math.random()*Math.PI*2, born:self.t
      };
      self.particles.push(p);
      if(data.states[idx].gas){
        self.bubbles.push({x:p.x,y:p.y,r:3+Math.random()*5,vy:-0.6-Math.random()*0.8});
      }
      if(data.states[idx].precipitate){
        self.precip.push({x:p.x, y:self.h*0.8, r:2+Math.random()*4});
      }
    }
  });
};
Visualizer.prototype.drawStatic=function(){ this.draw(); };
Visualizer.prototype.draw=function(){
  var ctx=this.ctx, w=this.w, h=this.h; if(!w) return;
  ctx.clearRect(0,0,w,h);
  // beaker
  ctx.strokeStyle="rgba(25,23,20,.45)"; ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(18,30); ctx.lineTo(18,h-14); ctx.lineTo(w-18,h-14); ctx.lineTo(w-18,30);
  ctx.stroke();
  // solution level
  ctx.fillStyle="rgba(47,107,79,.10)";
  ctx.fillRect(20,h*0.38,w-40,h*0.60-6);
  ctx.strokeStyle="rgba(25,23,20,.18)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(20,h*0.38); ctx.lineTo(w-20,h*0.38); ctx.stroke();
  var data=this.data; if(!data) return;
  var nL=data.nLhs;
  // particles
  this.particles.forEach(function(p){
    var isProduct=p.species>=nL;
    var age=selfAge(p);
    function selfAge(pp){ return pp.born===0?999:pp.born; }
    ctx.save();
    ctx.globalAlpha=0.92;
    ctx.fillStyle=particleColor(p.formula, isProduct);
    ctx.strokeStyle="rgba(25,23,20,.35)"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle="rgba(25,23,20,.85)";
    ctx.font="600 9px ui-monospace,monospace"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(shortLabel(p.formula), p.x, p.y);
    ctx.restore();
  });
  // bubbles
  ctx.fillStyle="rgba(120,170,200,.55)"; ctx.strokeStyle="rgba(25,23,20,.25)";
  this.bubbles.forEach(function(b){
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill(); ctx.stroke();
  });
  // precipitate sediment
  ctx.fillStyle="rgba(107,99,88,.75)";
  this.precip.forEach(function(b){
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
  });
  if(this.precip.length){
    ctx.fillStyle="rgba(25,23,20,.7)"; ctx.font="600 10px ui-monospace,monospace"; ctx.textAlign="center";
    ctx.fillText("precipitate ↓", w/2, h-20);
  }
};
function shortLabel(f){
  return f.replace(/\((s|l|g|aq)\)$/,"");
}
var PALETTE={"Fe":"#b07d4f","O2":"#c94f4f","H2":"#7fb3d5","H2O":"#5d9db8","AgCl":"#e8e2d4","CO2":"#9bb8a4","Zn":"#8fa3b3","HCl":"#d9c27a","Cl2":"#a8c686"};
function particleColor(f,isProd){
  var base=f.replace(/\((s|l|g|aq)\)$/,"");
  if(PALETTE[base]) return PALETTE[base];
  return isProd?"#c9b896":"#b9c4c9";
}
Visualizer.prototype.step=function(ts){
  if(!this.playing) return;
  var dt=Math.min(50, ts-this.last||16); this.last=ts;
  this.t+=dt*this.speed;
  var progress=this.t/3200;
  if(progress>0.25 && !this._spawned){ this._spawned=true; this.spawnProducts(); }
  if(progress>=1){ this.playing=false; this.draw(); if(this.onEnd) this.onEnd(); return; }
  var drift=this.reduced?0:1;
  this.particles.forEach(function(p){
    p.phase+=0.015*drift;
    p.x+=p.vx*drift + Math.sin(p.phase)*0.15*drift;
    p.y+=p.vy*drift + Math.cos(p.phase*1.3)*0.1*drift;
    if(p.x<30) p.x=30; if(p.x>this.w-30) p.x=this.w-30;
    if(p.y<this.h*0.42) p.y=this.h*0.42; if(p.y>this.h-30) p.y=this.h-30;
  }.bind(this));
  this.bubbles.forEach(function(b){ b.y+=b.vy; if(b.y<this.h*0.36){ b.y=this.h*0.36; b.vy=0; } }.bind(this));
  this.draw();
  this.raf=requestAnimationFrame(this.step.bind(this));
};
Visualizer.prototype.play=function(){
  if(this.playing) return;
  this.t=0; this._spawned=false;
  // reset particles to reactants only
  var data=this.data; if(!data) return;
  this.particles=this.particles.filter(function(p){return p.species<data.nLhs;});
  this.bubbles=[]; this.precip=[];
  this.playing=true; this.last=performance.now();
  this.raf=requestAnimationFrame(this.step.bind(this));
};
Visualizer.prototype.pause=function(){ this.playing=false; if(this.raf) cancelAnimationFrame(this.raf); };
Visualizer.prototype.replay=function(){ this.pause(); this.play(); };
Visualizer.prototype.setSpeed=function(s){ this.speed=s; };
window.ChemVisualizer=Visualizer;
})();
