/* A bounded PowerTools condition interpreter. Model text is data, never script. */
(() => {
  const unavailable=null;
  function compile(text){
    if(typeof text!=='string'||text.length>8192)throw Error('Condition too large');
    const suppress=new Set();
    const expr=text.replace(/^[\t ]*(?:&&?[\t ]*)?@suppress[\t ]+([^\r\n]+)[\t ]*$/gmi,(_,targets)=>{
      for(const raw of targets.split(',')){const key=raw.trim();if(key&&suppress.size<16)suppress.add(/^pose:/i.test(key)?'pose:'+key.slice(5).trim().toLowerCase():key.toUpperCase());}
      return '';
    }).trim();
    const tokens=[], re=/\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|>=|<=|!=|==|&&|\|\||[&|()<>=]|[A-Za-z0-9_.:/#-]+)/gy;
    let i=0,m;while(i<expr.length){re.lastIndex=i;m=re.exec(expr);if(!m)throw Error('Invalid condition token');tokens.push(m[1]);i=re.lastIndex;}
    let pos=0,clauses=0;const inputs=new Set(),thresholds=[];
    const id=/^[a-z][a-z0-9_.:/-]*$/i, ops=new Set(['=','==','!=','>','<','>=','<=']);
    function value(t){
      if(t==null)throw Error('Missing condition value');
      if(t==='true'||t==='false')return t==='true';
      if(/^-?(?:\d+\.?\d*|\.\d+)$/.test(t)&&Number.isFinite(Number(t)))return Number(t);
      if(t[0]==='"'||t[0]==="'")return t.slice(1,-1).replace(/\\(["'\\])/g,'$1');
      if(!id.test(t))throw Error('Invalid condition value');
      return t;
    }
    function compare(a,b,k,field){
      if(field.startsWith('item:')&&typeof a==='string'&&typeof b==='string'){a=a.replace(/^minecraft:/,'');b=b.replace(/^minecraft:/,'');}
      if(a==null||typeof a!==typeof b)return unavailable;
      if(k==='='||k==='==')return a===b;
      if(k==='!=')return a!==b;
      if(typeof a!=='number')return unavailable;
      return k==='>'?a>b:k==='<'?a<b:k==='>='?a>=b:a<=b;
    }
    function atom(depth){
      if(depth>32)throw Error('Condition nested too deeply');
      const key=tokens[pos++];
      if(key==='('){const read=or(depth+1);if(tokens[pos++]!==')')throw Error('Missing closing parenthesis');return read;}
      if(!id.test(key??'')||++clauses>16)throw Error('Invalid condition field');
      inputs.add(key);
      if(ops.has(tokens[pos])){
        const op=tokens[pos++],rhs=value(tokens[pos++]),slot=clauses-1;
        if(typeof rhs==='number')thresholds.push({slot,field:key,op,original:rhs});
        return (values,tuned)=>{const override=tuned?.get(slot);return compare(values[key],typeof rhs==='number'&&Number.isFinite(override)?override:rhs,op,key);};
      }
      return values=>typeof values[key]==='boolean'?values[key]:unavailable;
    }
    function and(depth){
      let read=atom(depth);
      while(tokens[pos]==='&'||tokens[pos]==='&&'){pos++;const a=read,b=atom(depth);read=(v,t)=>{const x=a(v,t);if(x===false)return false;const y=b(v,t);return y===false?false:x===true&&y===true?true:unavailable;};}
      return read;
    }
    function or(depth){
      let read=and(depth);
      while(tokens[pos]==='|'||tokens[pos]==='||'){pos++;const a=read,b=and(depth);read=(v,t)=>{const x=a(v,t);if(x===true)return true;const y=b(v,t);return y===true?true:x===false&&y===false?false:unavailable;};}
      return read;
    }
    const test=or(0);
    if(pos!==tokens.length)throw Error('Unexpected condition token');
    return {test,suppress,thresholds,pulse:[...inputs].some(k=>/^movement\.(?:just_(?:landed|jumped|falling)|landing_vertical_speed)$/.test(k))};
  }
  function read(bytes){
    const rules=[],unsupported=[];
    if(!bytes||bytes.byteLength>262144)return {rules,unsupported};
    try{
      const doc=JSON.parse(new TextDecoder().decode(bytes));
      if(!Number.isInteger(doc.version)||doc.version<1||!Array.isArray(doc.rules))return {rules,unsupported};
      for(const row of doc.rules.slice(0,128)){
        if(typeof row?.main!=='string'||row.main.length>250)continue;
        if(row.combo){unsupported.push(row.main);continue;}
        try{rules.push({...compile(row.condition),main:row.main,startup:row.startup,end:row.end,identity:JSON.stringify([row.main,row.condition])});}
        catch{unsupported.push(row.main);}
      }
    }catch{}
    return {rules,unsupported};
  }
  globalThis.cpmConditionReader=Object.freeze({compile,read});
})();
