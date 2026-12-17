/* Chemistry Engine: parser, balancer, oxidation states, state analysis, mole calc.
   Pure functions. No dependency on UI. Data: window.CHEM={elements, compounds, reactions} */
(function(){
"use strict";
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t;}return a||1;}
function frac(n,d){ if(d<0){n=-n;d=-d;} var g=gcd(n,d)||1; return [n/g,d/g]; }
function fadd(a,b){return frac(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);}
function fsub(a,b){return frac(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);}
function fmul(a,b){return frac(a[0]*b[0],a[1]*b[1]);}
function fdiv(a,b){return frac(a[0]*b[1],a[1]*b[0]);}
function fneg(a){return [-a[0],a[1]];}
function isZero(a){return a[0]===0;}

/* ---------- formula parser ---------- */
function parseFormula(raw){
  if(!raw) throw new Error("Empty formula");
  var f=String(raw).trim();
  var state=null;
  var sm=f.match(/^(.*?)\((s|l|g|aq)\)$/);
  if(sm){ f=sm[1]; state=sm[2]; }
  var charge=0, chStr=null;
  var m=f.match(/^(.*?)(\d*[+-])$/);
  if(m && /[+-]/.test(m[2])){
    try{ parseFormula(m[1]); }
    catch(e){ m=null; }
  }
  if(m){
    chStr=m[2];
    if(chStr==="+"||chStr==="-") charge=(chStr==="+")?1:-1;
    else { var n=parseInt(chStr.slice(0,-1),10); if(!n) n=1; charge=(chStr.slice(-1)==="+")?n:-n; }
    f=m[1];
  }
  // hydrate dot support: CuSO4.5H2O
  var parts=f.split(".");
  var total={};
  for(var pi=0;pi<parts.length;pi++){
    var part=parts[pi], mult=1;
    if(pi>0){
      var dm=part.match(/^(\d+)(.*)$/);
      if(dm){ mult=parseInt(dm[1],10); part=dm[2]; }
    }
    var comp=parsePlain(part);
    Object.keys(comp).forEach(function(k){ total[k]=(total[k]||0)+comp[k]*mult; });
  }
  return {formula:f, state:state, charge:charge, chargeStr:chStr, comp:total, raw:String(raw).trim()};
}
function parsePlain(f){
  var stack=[{}], i=0;
  function add(d,mult){ Object.keys(mult).forEach(function(k){ d[k]=(d[k]||0)+mult[k]; }); }
  while(i<f.length){
    var c=f[i];
    if(c==="("){ stack.push({}); i++; }
    else if(c===")"){
      if(stack.length<2) throw new Error("Unbalanced parentheses in "+f);
      var top=stack.pop(); i++; var num="";
      while(i<f.length && /\d/.test(f[i])){ num+=f[i]; i++; }
      var mult=1, o={};
      Object.keys(top).forEach(function(k){ o[k]=top[k]*(num?parseInt(num,10):1); });
      add(stack[stack.length-1],o);
    } else if(/[A-Z]/.test(c)){
      var sym=c; i++;
      if(i<f.length && /[a-z]/.test(f[i])){ sym+=f[i]; i++; }
      var num2="";
      while(i<f.length && /\d/.test(f[i])){ num2+=f[i]; i++; }
      if(!window.CHEM || !window.CHEM.elemBySym[sym]) throw new Error("Unknown element symbol: "+sym);
      stack[stack.length-1][sym]=(stack[stack.length-1][sym]||0)+(num2?parseInt(num2,10):1);
    } else if(c==="·"||c==="•"){
      i++;
    } else throw new Error("Invalid character '"+c+"' in formula "+f);
  }
  if(stack.length!==1) throw new Error("Unbalanced parentheses in "+f);
  if(!Object.keys(stack[0]).length) throw new Error("Empty formula");
  return stack[0];
}
function molarMass(formula){
  var p=typeof formula==="string"?parseFormula(formula):formula;
  var s=0;
  Object.keys(p.comp).forEach(function(k){ s+=window.CHEM.elemBySym[k].mass*p.comp[k]; });
  return s;
}
function fmtFormula(formula){
  var f=String(formula).trim().replace(/\((s|l|g|aq)\)$/,"");
  return f.replace(/(\d+)/g,"<sub>$1</sub>");
}
function fmtCharge(ch){
  if(!ch) return "";
  var n=Math.abs(ch), s=ch>0?"+":"−";
  return "<sup>"+(n===1?"":n)+s+"</sup>";
}

/* ---------- equation input parser ---------- */
function parseSide(side){
  return side.split("+").map(function(s){
    s=s.trim(); if(!s) throw new Error("Empty species");
    var coeff=1;
    var m=s.match(/^(\d+)\s*(.+)$/);
    var rest=s;
    if(m){
      // leading number is coeff only if remainder starts uppercase or (
      if(/^[A-Z(]/.test(m[2])){ coeff=parseInt(m[1],10); rest=m[2].trim(); }
    }
    var parsed=parseFormula(rest);
    return {coeff:coeff, formula:parsed.formula, state:parsed.state, charge:parsed.charge, comp:parsed.comp, raw:s, display:rest};
  }).filter(Boolean);
}
function parseEquation(text){
  var t=String(text).trim().replace(/\s+/g," ");
  t=t.replace(/→/g,"->").replace(/➔/g,"->").replace(/=>/g,"->").replace(/⟶/g,"->");
  var parts=t.split("->");
  if(parts.length>2) throw new Error("Equation must have one arrow (->).");
  var lhsText=parts[0], rhsText=parts[1]||"";
  var lhs=parseSide(lhsText);
  var rhs=rhsText?parseSide(rhsText):null;
  return {lhs:lhs, rhs:rhs, hasRhs:!!rhsText};
}

/* ---------- balancer (exact rational nullspace) ---------- */
function balanceSpecies(lhs,rhs){
  var species=lhs.concat(rhs);
  var els={};
  species.forEach(function(s){ Object.keys(s.comp).forEach(function(e){ els[e]=1; }); });
  var elList=Object.keys(els).sort();
  var rows=elList.map(function(el){
    return species.map(function(s,idx){ return [ (s.comp[el]||0)*(idx<lhs.length?1:-1), 1 ]; });
  });
  var hasCharge=species.some(function(s){return s.charge!==0;});
  if(hasCharge){
    rows.push(species.map(function(s,idx){ return [ s.charge*(idx<lhs.length?1:-1), 1 ]; }));
  }
  var n=species.length;
  var A=rows.map(function(r){ return r.slice(); });
  var piv=[], r=0;
  for(var c=0;c<n && r<A.length;c++){
    var pr=-1;
    for(var i=r;i<A.length;i++){ if(!isZero(A[i][c])){ pr=i; break; } }
    if(pr<0) continue;
    var tmp=A[r]; A[r]=A[pr]; A[pr]=tmp;
    var pv=A[r][c];
    A[r]=A[r].map(function(v){ return fdiv(v,pv); });
    for(var i2=0;i2<A.length;i2++){
      if(i2!==r && !isZero(A[i2][c])){
        var fct=A[i2][c];
        A[i2]=A[i2].map(function(v,j){ return fsub(v, fmul(fct,A[r][j])); });
      }
    }
    piv.push(c); r++;
  }
  var free=[];
  for(var c2=0;c2<n;c2++) if(piv.indexOf(c2)<0) free.push(c2);
  if(free.length===0) throw new Error("No positive solution: atoms cannot be conserved with these species.");
  if(free.length>1) throw new Error("More than one independent balance exists ("+free.length+" free variables). Add or remove a species so the balance is unique.");
  var x=[]; for(var k=0;k<n;k++) x.push([0,1]);
  x[free[0]]=[1,1];
  piv.forEach(function(p,idx){ x[p]=fneg(A[idx][free[0]]); });
  if(x.some(function(v){return isZero(v);})) throw new Error("A species needs coefficient 0 — it cannot take part in a balanced equation with the others.");
  if(x[0][0]<0) x=x.map(fneg);
  if(x.some(function(v){return v[0]<=0;})) throw new Error("No positive balance exists for these species.");
  var den=1;
  x.forEach(function(v){ den=den*v[1]/gcd(den,v[1]); });
  var ints=x.map(function(v){ return v[0]*(den/v[1]); });
  var g=0; ints.forEach(function(v){ g=gcd(g,v); });
  ints=ints.map(function(v){ return v/g; });
  return ints;
}
function verifyBalance(lhs,rhs,coeffs){
  var species=lhs.concat(rhs);
  var sums={};
  species.forEach(function(s,idx){
    var sign=idx<lhs.length?1:-1;
    Object.keys(s.comp).forEach(function(el){ sums[el]=(sums[el]||0)+sign*coeffs[idx]*s.comp[el]; });
  });
  var charge=0;
  species.forEach(function(s,idx){ charge+= (idx<lhs.length?1:-1)*coeffs[idx]*s.charge; });
  var ok=Object.keys(sums).every(function(k){return sums[k]===0;}) && charge===0;
  return {ok:ok, atoms:sums, charge:charge};
}

/* ---------- oxidation numbers ---------- */
var FIXED_OX={F:-1, Li:1, Na:1, K:1, Rb:1, Cs:1, Mg:2, Ca:2, Sr:2, Ba:2, Al:3};
function oxidationInSpecies(formula, comp, charge){
  // returns {el: ox} or null if ambiguous; average oxidation per element with standard rules
  var els=Object.keys(comp);
  if(els.length===1){
    var el=els[0];
    if(!window.CHEM.elemBySym[el]._isElement) {}
    // single-element species: ox = charge/count if neutral element species (O2 ->0)
    // For an ion like Fe3+ formula parsed comp {Fe:1} charge 3 -> 3
    // For O2- (oxide ion) -> -2/2=-1? peroxide O2^2- -> -1 correct.
    var total=charge, cnt=comp[el];
    if(total % cnt===0 || true){ return {[el]: total/cnt}; }
  }
  var PEROXIDES={"H2O2":1,"Na2O2":1,"BaO2":1,"CaO2":1,"K2O2":1,"MgO2":1,"ZnO2":1};
  var _norm=Object.keys(comp).sort().map(function(k){return k+comp[k];}).join(",");
  // fixed rules first
  var ox={}, remaining=charge, unknown=[];
  els.forEach(function(el){
    var _isPerox = (comp.O===2) && (Object.keys(comp).length<=2) && (comp.H===2 || comp.Na===2 || comp.K===2 || comp.Ba===1 || comp.Ca===1 || comp.Mg===1 || comp.Zn===1);
    if(el==="O" && _isPerox){ ox.O=-1; remaining-=(-1)*comp.O; }
    else if(el==="O"){
      if(comp.O===2 && els.length===2 && els.indexOf("Na")>=0 && comp.Na===2) { ox.O=-1; remaining-=(-1)*2; }
      else if(comp.O===2 && Object.keys(comp).length===1) { ox.O=0; }
      else { ox.O=-2; remaining-=(-2)*comp.O; }
    } else if(el==="H"){
      // hydride with metals of groups 1-2 / Al? simple: if partner is metal (cat metal) -> -1 else +1
      var partnerMetal=els.some(function(e2){ return e2!==el && window.CHEM.elemBySym[e2].cat==="metal"; }) && els.length===2 && FIXED_OX[els.find(function(e2){return e2!==el;})]!==undefined;
      ox.H=partnerMetal?-1:1; remaining-=ox.H*comp.H;
    } else if(FIXED_OX[el]!==undefined){
      ox[el]=FIXED_OX[el]; remaining-=ox[el]*comp[el];
    } else if(el==="Cl"||el==="Br"||el==="I"){
      // halide -1 unless with O (chlorate etc) or free element
      var hasO=els.indexOf("O")>=0;
      if(hasO && els.length>2) unknown.push(el);
      else { ox[el]=-1; remaining-=(-1)*comp[el]; }
    } else unknown.push(el);
  });
  if(unknown.length===1){
    var u=unknown[0];
    var v=remaining/comp[u];
    if(!Number.isInteger(v)) return null;
    ox[u]=v; return ox;
  }
  if(unknown.length===0) return ox;
  // multiple unknowns: try common ox states from element list
  // brute force small search using listed common oxidation states
  var cand=unknown.map(function(el){
    var list=(window.CHEM.elemBySym[el].ox||[]).filter(function(x){return x!==0;});
    return list.length?list:[0];
  });
  var found=null;
  function rec(i, rem, cur){
    if(found) return;
    if(i===unknown.length){
      if(rem===0){ found=Object.assign({},ox,cur); }
      return;
    }
    for(var j=0;j<cand[i].length;j++){
      cur[unknown[i]]=cand[i][j];
      rec(i+1, rem-cand[i][j]*comp[unknown[i]], cur);
      if(found) return;
    }
  }
  rec(0,remaining,{});
  return found;
}
function analyzeRedox(lhs,rhs,coeffs){
  var species=lhs.concat(rhs);
  var results=[], ok=true, notes=[];
  species.forEach(function(s,idx){
    var side=idx<lhs.length?"reactant":"product";
    var base=s.display.replace(/\((s|l|g|aq)\)$/,"");
    var ox=oxidationInSpecies(base, s.comp, s.charge);
    if(!ox){ ok=false; notes.push("Cannot determine oxidation numbers for "+base+" with certainty."); }
    results.push({formula:base, side:side, coeff:coeffs[idx], ox:ox, state:s.state});
  });
  var changes={};
  if(ok){
    var elSet={};
    results.forEach(function(r){ if(r.ox) Object.keys(r.ox).forEach(function(e){ elSet[e]=1; }); });
    Object.keys(elSet).forEach(function(el){
      var before=null, after=null;
      results.forEach(function(r){
        if(!r.ox || !(el in r.ox)) return;
        // skip if element appears only as same species both sides with equal ox (spectator)
        if(r.side==="reactant" && before===null) before=r.ox[el];
        if(r.side==="product" && after===null) after=r.ox[el];
        // if multiple species contain el, keep first distinct handling below
      });
      // more careful: track per element across all species
      var bVals=[], aVals=[];
      results.forEach(function(r){ if(r.ox && el in r.ox){ (r.side==="reactant"?bVals:aVals).push(r.ox[el]); } });
      var bUniq=[...new Set(bVals)], aUniq=[...new Set(aVals)];
      if(bUniq.length===1 && aUniq.length===1){
        changes[el]={before:bUniq[0], after:aUniq[0], delta:aUniq[0]-bUniq[0]};
      } else if(bUniq.length+aUniq.length>0){
        // element in multiple oxidation environments (e.g. Fe3O4, disproportionation)
        changes[el]={before:bUniq, after:aUniq, delta:null, complex:true};
      }
    });
  }
  var isRedox=Object.keys(changes).some(function(el){ var c=changes[el]; return c.delta!==null && c.delta!==0; }) ||
              Object.keys(changes).some(function(el){ return changes[el].complex; });
  // electron balance check (only when simple deltas)
  var eLost=0, eGained=0, halves=[];
  Object.keys(changes).forEach(function(el){
    var c=changes[el]; if(typeof c.delta!=="number"||c.delta===0) return;
    // total atoms of el on reactant side weighted by coeff
    var atoms=0;
    results.forEach(function(r){ if(r.side==="reactant" && r.ox && el in r.ox){ atoms+=r.coeff* (parseFormula(r.formula).comp[el]||0); } });
    var e=Math.abs(c.delta)*atoms;
    if(c.delta>0){ eLost+=e; halves.push({el:el, kind:"oxidation", e:e, text:el+" -> "+el+"("+fmtOx(c.after)+") + "+e+"e- (total, weighted)"}); }
    else { eGained+=e; halves.push({el:el, kind:"reduction", e:e, text:el+"("+fmtOx(c.before)+") + "+e+"e- -> "+el+"("+fmtOx(c.after)+") (total, weighted)"}); }
  });
  var electronBalanced=(eLost===eGained);
  return {ok:ok, isRedox:isRedox, perSpecies:results, changes:changes, eLost:eLost, eGained:eGained, electronBalanced:electronBalanced, halves:halves, notes:notes};
}
function fmtOx(v){
  if(v===0) return "0";
  var s=v>0?"+":"−";
  return s+Math.abs(v);
}

/* ---------- state inference ---------- */
var INSOLUBLE=new Set(["AgCl","BaSO4","CaCO3","Ca3(PO4)2","PbCl2","Cu(OH)2","Fe(OH)2","Fe(OH)3","Al(OH)3","Zn(OH)2","Mg(OH)2","FeS","CuS","ZnS","PbS","Ag2S","SiO2","BaCO3","PbSO4","AgBr","AgI","PbI2","CaF2","MgCO3","FeCO3","ZnCO3","CuCO3"]);
var GASES=new Set(["H2","O2","N2","Cl2","CO2","CO","SO2","SO3","NO","NO2","NH3","HCl","H2S","CH4","C2H4","C2H2"]);
var LIQUIDS=new Set(["H2O","H2SO4","HNO3","CH3COOH","C2H5OH","Br2","Hg"]);
var SOLUBLE_SALTS=new Set(["NaCl","KCl","NaNO3","KNO3","AgNO3","BaCl2","Na2SO4","K2SO4","CuSO4","ZnSO4","FeSO4","FeCl2","FeCl3","CuCl2","NH4Cl","MgCl2","Ca(NO3)2","Pb(NO3)2","KMnO4","K2Cr2O7","Na2CO3","NaOH","KOH"]);
function inferState(formula, side, declared){
  if(declared) return declared;
  var base=formula.replace(/\((s|l|g|aq)\)$/,"");
  if(base==="HCl" && side==="reactant") return "aq"; // axit clohiđric trong dung dịch
  if(GASES.has(base)) return "g";
  if(LIQUIDS.has(base) && side==="product" && base==="H2O") {
    // water product of combustion is vapour; in aqueous reactions liquid. Keep l, note ambiguity in UI.
    return "l";
  }
  if(LIQUIDS.has(base)) return "l";
  if(INSOLUBLE.has(base)) return "s";
  var compInfo=window.CHEM.compByFormula[base];
  if(compInfo){
    if(compInfo.phase==="g") return "g";
    if(compInfo.phase==="l") return "l";
    if(compInfo.phase==="aq") return "aq";
    if(compInfo.phase==="s" && (compInfo.type==="salt") && /tan tốt/.test(compInfo.solubility||"")) return null; // quyết định ở analyzeStates theo ngữ cảnh dung dịch
    // salt/base/acid in aqueous context: if other reactants/products mention aq, decide in caller
  }
  // elements: use element phase
  try{
    var p=parseFormula(base);
    var keys=Object.keys(p.comp);
    if(keys.length===1 && p.comp[keys[0]]===1 && p.charge===0){
      var ph=window.CHEM.elemBySym[keys[0]].phase;
      if(ph==="g") return "g"; if(ph==="l") return "l"; if(ph==="s") return "s";
    }
  }catch(e){}
  return null;
}
function analyzeStates(lhs,rhs){
  var species=lhs.concat(rhs);
  var anyAq=species.some(function(s){return s.state==="aq";}) || species.some(function(s){return s.display.replace(/\((s|l|g|aq)\)$/,"")==="HCl";});
  return species.map(function(s,idx){
    var side=idx<lhs.length?"reactant":"product";
    var base=s.display.replace(/\((s|l|g|aq)\)$/,"");
    var st=inferState(base, side, s.state);
    var status="known";
    if(!st){
      // soluble salt/base/acid: if reaction context is aqueous (any aq or known soluble electrolyte with H+ / OH- involved) mark aq
      var cp=window.CHEM.compByFormula[base];
      if(cp && (cp.type==="salt"||cp.type==="base"||cp.type==="acid") && anyAq){ st="aq"; status="inferred-aq"; }
      else if(cp && cp.type==="salt" && /tan tốt|tan vừa/.test(cp.solubility||"") && side==="product" && species.some(function(x){return x.state==="aq" || x.display.indexOf("HCl")===0;})){ st="aq"; status="inferred (muối tan tạo thành trong dung dịch)"; }
      else if(cp && cp.type==="salt" && /tan tốt|tan vừa/.test(cp.solubility||"") && side==="reactant"){
         // reactant salts that are soluble: cannot know if solid salt or solution was used; mark unknown but note soluble
         st="s"; status="assumed-solid (soluble salt: (aq) if dissolved)";
      }
      else { st="s"; status="assumed-solid (no data)"; }
    }
    var hasDeclaredAq=species.some(function(x){return x.state==="aq";});
    var isPrecipitate=(side==="product" && st==="s" && isInsolubleProduct(base) && hasDeclaredAq);
    var isGas=(side==="product" && st==="g");
    return {formula:base, display:s.display, side:side, state:st, status:status, precipitate:isPrecipitate, gas:isGas};
  });
}
function isInsolubleProduct(base){
  if(INSOLUBLE.has(base)) return true;
  var cp=window.CHEM.compByFormula[base];
  if(cp && cp.type==="base" && /không tan|ít tan/.test(cp.solubility||"")) return true;
  if(cp && /không tan/.test(cp.solubility||"") && cp.phase==="s") return true;
  // hydroxides of metals (except Na/K/Ca/Ba partially) precipitate
  if(/\(OH\)\d*$/.test(base)) return true;
  return false;
}

/* ---------- reaction type classification ---------- */
function classify(lhs,rhs,redox){
  var L=lhs.map(function(s){return s.display.replace(/\((s|l|g|aq)\)$/,"");});
  var R=rhs.map(function(s){return s.display.replace(/\((s|l|g|aq)\)$/,"");});
  if(L.length===1 && R.length>1) return "Phản ứng phân huỷ";
  if(L.length>1 && R.length===1) return redox.isRedox?"Phản ứng hoá hợp (oxi hoá - khử)":"Phản ứng hoá hợp";
  // displacement: element + compound -> element + compound
  var isEl=function(f){ try{var p=parseFormula(f); var k=Object.keys(p.comp); return k.length===1 && p.comp[k[0]]===1;}catch(e){return false;} };
  if(L.some(isEl) && R.some(isEl)) return "Phản ứng thế";
  if(redox.isRedox) return "Phản ứng oxi hoá - khử";
  return "Phản ứng trao đổi";
}

/* ---------- mole calculator ---------- */
function moleCalc(coeffs, nLhs, inputs){
  // coeffs: full array; inputs: {index: value}
  var n=coeffs.length;
  var given=Object.keys(inputs).map(Number);
  var result={perIndex:Array(n).fill(null), limiting:null, xi:null, reacted:Array(n).fill(null), excess:{}, mode:"none", explanation:""};
  if(!given.length){ result.mode="none"; return result; }
  // validate positives finite
  for(var g=0;g<given.length;g++){
    var v=inputs[given[g]];
    if(!(v>0) || !isFinite(v)) throw new Error("Mole values must be positive numbers.");
  }
  var reactantIdx=given.filter(function(i){return i<nLhs;});
  var productIdx=given.filter(function(i){return i>=nLhs;});
  // If any product given, or only one reactant given: proportional mode from that datum
  if(productIdx.length || reactantIdx.length<=1){
    var src=given[0];
    var xi=inputs[src]/coeffs[src];
    for(var i=0;i<n;i++) result.perIndex[i]=coeffs[i]*xi;
    result.xi=xi; result.mode="proportional";
    result.explanation="ξ = n / hệ số = "+fmtNum(inputs[src])+" / "+coeffs[src]+" = "+fmtNum(xi)+". Mọi chất nhân với hệ số của nó.";
    return result;
  }
  // limiting reagent mode: >=2 reactants given
  var ratios=reactantIdx.map(function(i){ return {i:i, ratio: inputs[i]/coeffs[i]}; });
  ratios.sort(function(a,b){return a.ratio-b.ratio;});
  var xi2=ratios[0].ratio;
  result.mode="limiting"; result.xi=xi2; result.limiting=ratios[0].i;
  for(var j=0;j<nLhs;j++){
    result.reacted[j]=coeffs[j]*xi2;
    if(j===ratios[0].i) result.perIndex[j]=inputs[j];
    else if(inputs[j]!==undefined) result.perIndex[j]=inputs[j];
    else result.perIndex[j]=null;
  }
  for(var k=nLhs;k<n;k++) result.perIndex[k]=coeffs[k]*xi2;
  reactantIdx.forEach(function(i){
    var ex=inputs[i]-coeffs[i]*xi2;
    result.excess[i]=ex;
  });
  result.explanation="ξ = min(n/hệ số) = "+fmtNum(xi2)+" (chất giới hạn: chỉ số "+ratios[0].i+"). Sản phẩm = hệ số × ξ. Chất dư = n ban đầu − hệ số × ξ.";
  return result;
}
function fmtNum(x){
  if(x===null||x===undefined) return "—";
  if(!isFinite(x)) return "—";
  var ax=Math.abs(x);
  if(ax!==0 && (ax<1e-4 || ax>=1e7)) return x.toExponential(3);
  var s=String(Math.round(x*1e6)/1e6);
  return s;
}
function molarFromMass(mass, molar){ return mass/molar; }
function massFromMoles(n, molar){ return n*molar; }
function gasVolume(n, T_K, P_atm){
  // ideal gas L, V=nRT/P, R=0.082057 L·atm/(mol·K)
  return n*0.082057*T_K/P_atm;
}

window.ChemEngine={
  parseFormula:parseFormula, parseEquation:parseEquation, parseSide:parseSide,
  balanceSpecies:balanceSpecies, verifyBalance:verifyBalance,
  oxidationInSpecies:oxidationInSpecies, analyzeRedox:analyzeRedox, fmtOx:fmtOx,
  analyzeStates:analyzeStates, classify:classify,
  moleCalc:moleCalc, fmtNum:fmtNum, fmtFormula:fmtFormula, fmtCharge:fmtCharge,
  molarMass:molarMass, molarFromMass:molarFromMass, massFromMoles:massFromMoles, gasVolume:gasVolume
};
})();
