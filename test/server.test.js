const test=require('node:test');const assert=require('node:assert/strict');const {app,validate}=require('../server');
const resource="messages",sample={"channel":"test-channel","author":"test-author","text":"test-text"};let server,base;
test.before(async()=>{server=app.listen(0);await new Promise(resolve=>server.once('listening',resolve));base='http://127.0.0.1:'+server.address().port});
test.after(async()=>{if(server)await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))});
test('health endpoint responds',async()=>{const r=await fetch(base+'/api/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});
test('valid records pass validation',()=>assert.equal(validate(sample),null));
test('invalid records are rejected',()=>{assert.match(validate({}),/Missing field/);assert.match(validate({unexpected:true}),/Unknown field/)});
test('REST API creates, reads and deletes a record',async()=>{const created=await fetch(base+'/api/'+resource,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});assert.equal(created.status,201);const body=await created.json();assert.ok(body.data.id);const read=await fetch(base+'/api/'+resource+'/'+body.data.id);assert.equal(read.status,200);assert.equal((await read.json()).data.id,body.data.id);const removed=await fetch(base+'/api/'+resource+'/'+body.data.id,{method:'DELETE'});assert.equal(removed.status,200)});
