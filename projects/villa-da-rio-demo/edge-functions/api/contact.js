const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"}[c]));
export async function onRequestPost({request,env}){
  try{
    const data=await request.json();
    if(data.website)return json({ok:true});
    if(!data.firstName||!data.lastName||!data.email||!data.message||data.privacy!=='accepted')return json({message:'Compila tutti i campi obbligatori.'},400);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return json({message:'Indirizzo email non valido.'},400);
    if(!env.RESEND_API_KEY||!env.RESEND_FROM_EMAIL)return json({message:'Servizio email non configurato.'},503);
    const recipient=env.CONTACT_TO_EMAIL||'anastasianariuzzi@hotmail.it';
    const html=`<h1>Nuova richiesta dal sito Villa Da Rio</h1><p><strong>Nome:</strong> ${esc(data.firstName)} ${esc(data.lastName)}</p><p><strong>Email:</strong> ${esc(data.email)}</p><p><strong>Telefono:</strong> ${esc(data.phone)}</p><p><strong>Tipologia:</strong> ${esc(data.eventType)}</p><p><strong>Data:</strong> ${esc(data.date)}</p><p><strong>Ospiti:</strong> ${esc(data.guests)}</p><p><strong>Messaggio:</strong><br>${esc(data.message).replace(/\n/g,'<br>')}</p>`;
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'authorization':`Bearer ${env.RESEND_API_KEY}`,'content-type':'application/json'},body:JSON.stringify({from:env.RESEND_FROM_EMAIL,to:[recipient],reply_to:data.email,subject:`Richiesta Villa Da Rio — ${data.eventType||'Informazioni'}`,html})});
    if(!response.ok)return json({message:'Invio non riuscito. Riprova o usa il contatto email.'},502);
    return json({ok:true});
  }catch{return json({message:'Richiesta non valida.'},400)}
}
export function onRequestGet(){return json({message:'Metodo non consentito.'},405)}
