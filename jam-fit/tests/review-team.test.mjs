import test from 'node:test';
import assert from 'node:assert/strict';
import {discuss,modelClient} from '../scripts/review-team.mjs';
test('six review roles exchange previous messages and actual evidence in sequence',async()=>{
 const evidence={passed:false,tests:[{command:'test',passed:false}]};
 const history=await discuss({evidence,source:{'public/calm.css':'sample'},complete:async({role,previous,evidence:actual})=>{
  assert.deepEqual(actual,evidence);assert.equal(previous.length,['UX designer','Exercise reviewer','Engineer','QA reviewer','UX revision','Release lead'].indexOf(role));
  if(previous.length)assert.ok(previous.at(-1).reply.includes('sample finding'));
  return role+': sample finding';
 }});assert.equal(history.length,6);assert.equal(history.at(-1).role,'Release lead');
});
test('local model adapter refuses external endpoints and missing models',()=>{
 assert.throws(()=>modelClient({url:'https://example.com',model:'x'}),/local HTTP/);
 assert.throws(()=>modelClient(),/REVIEW_MODEL/);
});
test('model adapter sends earlier replies without executing model output',async()=>{
 const complete=modelClient({model:'test',request:async(url,options)=>{
  const body=JSON.parse(options.body);assert.equal(body.model,'test');assert.match(body.messages[1].content,/peer finding/);
  return {ok:true,json:async()=>({choices:[{message:{content:'proposal only'}}]})};
 }});
 assert.equal(await complete({role:'QA',task:'Review',evidence:{passed:false},source:{},previous:[{role:'UX',reply:'peer finding'}]}),'proposal only');
});
