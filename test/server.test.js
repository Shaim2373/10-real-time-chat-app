const test=require('node:test');const assert=require('node:assert/strict');const {app,validate}=require('../server');
const resource="messages",sample={"channel":"test-channel","author":"test-author","text":"test-text"};let server,base,socket;
test.before(async()=>{server=app.listen(0);await new Promise(resolve=>server.once('listening',resolve));base='http://127.0.0.1:'+server.address().port});
test.after(async()=>{if(socket&&socket.readyState!==socket.CLOSED)socket.terminate();if(server){server.closeAllConnections?.();server.closeIdleConnections?.();await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}});
test('health endpoint responds',async()=>{const r=await fetch(base+'/api/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});
test('valid records pass validation',()=>assert.equal(validate(sample),null));
test('invalid records are rejected',()=>{assert.match(validate({}),/Missing field/);assert.match(validate({unexpected:true}),/Unknown field/)});
test('REST API creates, reads and deletes a record',async()=>{const created=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});assert.equal(created.status,201);const body=await created.json();assert.ok(body.data.id);const read=await fetch(base+'/api/'+resource+'/'+body.data.id);assert.equal(read.status,200);assert.equal((await read.json()).data.id,body.data.id);const removed=await fetch(base+'/api/'+resource+'/'+body.data.id,{method:'DELETE'});assert.equal(removed.status,200)});

test('WebSocket delivers live chat messages',{timeout:10000},async()=>{const WebSocket=require('ws');socket=new WebSocket('ws://127.0.0.1:'+server.address().port+'/ws');const queued=[],waiters=[];socket.on('message',raw=>{const packet=JSON.parse(raw.toString()),waiter=waiters.shift();if(waiter)waiter(packet);else queued.push(packet)});const nextMessage=()=>queued.length?Promise.resolve(queued.shift()):new Promise(resolve=>waiters.push(resolve));const ready=nextMessage();await new Promise((resolve,reject)=>{socket.once('open',resolve);socket.once('error',reject)});const first=await ready;assert.equal(first.type,'ready');const received=nextMessage();socket.send(JSON.stringify({type:'message',channel:'general',author:'CI Test',text:'websocket integration check'}));const packet=await received;assert.equal(packet.type,'message');assert.equal(packet.data.text,'websocket integration check');socket.close()});

test('REST API supports update, search, invalid JSON and missing records',async()=>{
 const created=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});
 assert.equal(created.status,201);const item=(await created.json()).data;
 const field=Object.keys(sample)[0],updatedValue='updated-'+Date.now();
 const changed=await fetch(base+'/api/'+resource+'/'+item.id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({[field]:updatedValue})});
 assert.equal(changed.status,200);assert.equal((await changed.json()).data[field],updatedValue);
 const searched=await fetch(base+'/api/'+resource+'?q='+encodeURIComponent(updatedValue));
 assert.equal(searched.status,200);assert.ok((await searched.json()).count>=1);
 const invalid=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:'{'});
 assert.equal(invalid.status,400);
 const missing=await fetch(base+'/api/'+resource+'/missing-record-id');
 assert.equal(missing.status,404);
 await fetch(base+'/api/'+resource+'/'+item.id,{method:'DELETE'});
});
test('authentication rejects malformed tokens and invalid email registration',async()=>{
 const me=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer malformed.token'}});
 assert.equal(me.status,401);
 const registration=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'not-an-email',password:'long-enough-password'})});
 assert.equal(registration.status,400);
});

test('registration, login and current-user authentication work',async()=>{
 const email='ci-'+Date.now()+'-'+Math.random().toString(16).slice(2)+'@example.test';
 const password='CI-test-password-2026';
 const registered=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(registered.status,201);const registration=await registered.json();assert.ok(registration.token);
 const duplicate=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(duplicate.status,409);
 const login=await fetch(base+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
 assert.equal(login.status,200);const session=await login.json();assert.ok(session.token);
 const me=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer '+session.token}});
 assert.equal(me.status,200);assert.equal((await me.json()).user.email,email);
 const tampered=await fetch(base+'/api/auth/me',{headers:{authorization:'Bearer '+session.token+'.tampered'}});
 assert.equal(tampered.status,401);
});

test('protected deployment fails closed without SESSION_SECRET',()=>{
 const {spawnSync}=require('node:child_process');
 const result=spawnSync(process.execPath,['-e',"process.env.AUTH_REQUIRED='true';delete process.env.SESSION_SECRET;require('./server')"],{cwd:process.cwd(),encoding:'utf8'});
 assert.equal(result.status,1);
 assert.match(result.stderr,/SESSION_SECRET must be set/);
});

test('AUTH_REQUIRED protects CRUD routes and accepts a valid bearer token',()=>{
 const {spawnSync}=require('node:child_process');
 const script=`
  process.env.AUTH_REQUIRED='true';
  process.env.SESSION_SECRET='ci-only-session-secret-which-is-long-enough-123456';
  const {app}=require('./server');
  const server=app.listen(0,async()=>{
   const base='http://127.0.0.1:'+server.address().port;
   try{
    const denied=await fetch(base+'/api/messages');
    if(denied.status!==401)throw new Error('Unauthenticated CRUD should return 401; got '+denied.status);
    const malformed=await fetch(base+'/api/messages',{headers:{authorization:'Bearer a.b'}});
    if(malformed.status!==401)throw new Error('Malformed bearer token should return 401; got '+malformed.status);
    const registration=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'auth-check-'+Date.now()+'@example.test',password:'CI-test-password-2026'})});
    if(registration.status!==201)throw new Error('Registration failed: '+registration.status);
    const session=await registration.json();
    const allowed=await fetch(base+'/api/messages',{headers:{authorization:'Bearer '+session.token}});
    if(allowed.status!==200)throw new Error('Valid bearer token should allow CRUD; got '+allowed.status);
    server.close(()=>process.exit(0));
   }catch(error){console.error(error);server.close(()=>process.exit(1))}
  });
 `;
 const result=spawnSync(process.execPath,['-e',script],{cwd:process.cwd(),encoding:'utf8',timeout:15000});
 assert.equal(result.status,0,result.stderr||result.stdout||'Protected API subprocess failed');
});

test('homepage serves the connected application UI',async()=>{
 const response=await fetch(base+'/');
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type')||'',/text\/html/);
 const html=await response.text();
 assert.match(html,/API_BASE/);
 assert.match(html,/\/api\//);
 assert.match(html,/messages/);
});

test('WebSocket requires a valid token when AUTH_REQUIRED is enabled',()=>{
 const {spawnSync}=require('node:child_process');
 const script=`
  process.env.AUTH_REQUIRED='true';
  process.env.SESSION_SECRET='ci-only-session-secret-which-is-long-enough-123456';
  const {app}=require('./server');
  const WebSocket=require('ws');
  const server=app.listen(0,async()=>{
   const base='http://127.0.0.1:'+server.address().port;
   try{
    const email='ws-auth-'+Date.now()+'@example.test';
    const registration=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password:'CI-test-password-2026'})});
    if(registration.status!==201)throw new Error('Could not register WS test user');
    const token=(await registration.json()).token;
    const invalid=new WebSocket('ws://127.0.0.1:'+server.address().port+'/ws');
    const invalidClosed=new Promise((resolve,reject)=>{invalid.on('open',()=>invalid.send(JSON.stringify({type:'auth',token:'bad'})));invalid.on('close',code=>code===1008?resolve():reject(new Error('Invalid token close code '+code)));invalid.on('error',reject)});
    await invalidClosed;
    const valid=new WebSocket('ws://127.0.0.1:'+server.address().port+'/ws');
    const ready=new Promise((resolve,reject)=>{valid.on('open',()=>valid.send(JSON.stringify({type:'auth',token})));valid.on('message',raw=>{const packet=JSON.parse(raw.toString());if(packet.type==='ready')resolve();else if(packet.type==='error')reject(new Error(packet.error))});valid.on('error',reject)});
    await ready;
    valid.close();server.close(()=>process.exit(0));
   }catch(error){console.error(error);server.close(()=>process.exit(1))}
  });
 `;
 const result=spawnSync(process.execPath,['-e',script],{cwd:process.cwd(),encoding:'utf8',timeout:15000});
 assert.equal(result.status,0,result.stderr||result.stdout||'WebSocket auth subprocess failed');
});
