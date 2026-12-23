import {getStore} from '@edgeone/pages-blob';

const STORE='dear-you-gifts';
const ID_PATTERN=/^[a-z0-9]{8}$/;
const MAX_BODY=200000;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=UTF-8','cache-control':'no-store'}});
const key=id=>'gifts/'+id+'.json';

function newId(){
  const bytes=new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes,b=>b.toString(36).padStart(2,'0')).join('').slice(0,8);
}

export async function onRequest({request}){
  const store=getStore({name:STORE,consistency:'strong'});
  if(request.method==='GET'){
    const id=(new URL(request.url).searchParams.get('id')||'').toLowerCase();
    if(!ID_PATTERN.test(id))return json({error:'bad-id'},400);
    const data=await store.get(key(id),{type:'json'});
    return data?json(data):json({error:'not-found'},404);
  }
  if(request.method==='POST'){
    const body=await request.text();
    if(body.length>MAX_BODY)return json({error:'too-large'},413);
    let data;
    try{data=JSON.parse(body);}catch{return json({error:'bad-json'},400);}
    if(!data||typeof data!=='object'||Array.isArray(data))return json({error:'bad-state'},400);
    let id;
    do{id=newId();}while(await store.get(key(id))!==null);
    await store.setJSON(key(id),data);
    return json({id},201);
  }
  return json({error:'method-not-allowed'},405);
}
