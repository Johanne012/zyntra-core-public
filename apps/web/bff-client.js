(() => {
"use strict";
async function request(url,options={}){const r=await fetch(url,{credentials:"same-origin",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});let d={};try{d=await r.json()}catch{}if(!r.ok){const detail=typeof d.error==="string"?d.error:d.error?.message||d.message||"Request failed";return {data:null,error:{message:detail,code:d.error?.code||null,status:r.status}};}return {data:d,error:null}}
class Query{
 constructor(table){this.table=table;this.method="GET";this.payload=undefined;this.params=new URLSearchParams()}
 select(value="*"){this.params.set("select",value);return this}
 order(value,opts={}){this.params.set("order",value+"."+(opts.ascending===false?"desc":"asc"));return this}
 in(field,values){this.params.set("in","("+values.join(",")+")");return this}
 eq(field,value){this.params.set(field,String(value));return this}
 update(payload){this.method="PATCH";this.payload=payload;return this}
 insert(payload){this.method="POST";this.payload=payload;return this}
 then(resolve,reject){const q=new URLSearchParams(this.params);q.set("table",this.table);return request("/api/neon-data?"+q.toString(),{method:this.method,body:this.payload===undefined?undefined:JSON.stringify(this.payload)}).then(x=>{const normalized=x.error?x:{data:x.data?.data??x.data,error:x.data?.error??null};return resolve?resolve(normalized):normalized},reject)}
}
window.createZyntraBffClient=()=>({
 from(table){return new Query(table)},
 rpc(name,args){return request("/api/neon-data?rpc="+encodeURIComponent(name),{method:"POST",body:JSON.stringify(args||{})}).then(x=>x.error?x:{data:x.data?.data??x.data,error:x.data?.error??null})},
 auth:{
  async getSession(){const r=await request("/api/neon-auth?action=session");return {data:{session:r.data?.user?{user:r.data.user}:null},error:r.error}},
  async signUp({email,password,name}){const r=await request("/api/neon-auth?action=signup",{method:"POST",body:JSON.stringify({email,password,name})});return {data:{user:r.data?.user||null,session:r.data?.authenticated?{user:r.data.user}:null},error:r.error}},
  async signInWithPassword({email,password}){const r=await request("/api/neon-auth?action=login",{method:"POST",body:JSON.stringify({email,password})});return {data:{user:r.data?.user||null},error:r.error}},
  async verifyEmail({email,otp}){const r=await request("/api/neon-auth?action=verify-email",{method:"POST",body:JSON.stringify({email,otp})});return {data:{user:r.data?.user||null,session:r.data?.authenticated?{user:r.data.user}:null},error:r.error}},
  async resendVerificationOtp({email}){return request("/api/neon-auth?action=resend-verification",{method:"POST",body:JSON.stringify({email})})},
  async signOut(){return request("/api/neon-auth?action=logout",{method:"POST",body:"{}"})},
  onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}
 }
});
})();