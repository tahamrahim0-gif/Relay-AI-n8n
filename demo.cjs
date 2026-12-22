// Run the two trusted workflow Code nodes locally. No network calls or tokens.
const flow = require('./relay.json')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const code = name => new Function('$input', '$', flow.nodes.find(n=>n.name===name).parameters.jsCode)
const prepare = code('Prepare text')
const reply = code('Prepare reply')
const item = json => ({first:()=>({json})})
const input = (text,id=1,thread=0,bot=false) => prepare(item({message:{
  text,from:{id,is_bot:bot},chat:{id:101},message_thread_id:thread
}}))[0]?.json
const output = (msg,text) => reply(item({output:text}),()=>item(msg)).map(i=>i.json)
const question = input('  Explain a stack with a simple example.  ')
const answer = output(question,'Imagine a stack of plates. You add a plate on top and take the top plate off first. The last item in is the first one out.')
const tests=[]
function check(name,condition){assert(condition,name);tests.push(name)}
check('Trim incoming text',question.text==='Explain a stack with a simple example.')
check('Skip media and blank messages',!input()&&!input('   '))
check('Ignore bot senders',!input('hello',1,0,true))
check('Separate group members',question.session!==input('hello',2).session)
check('Separate topics',question.session!==input('hello',1,3).session)
check('Route to the original chat',answer[0].chatId==='101')
check('Escape HTML',output(question,'3 < 5 & 6 > 2')[0].text==='3 &lt; 5 &amp; 6 &gt; 2')
const long='a'.repeat(3899)+'🌍'.repeat(3100)
const parts=output(question,long)
check('Split long Unicode replies',parts.every(p=>p.text.length<=3900&&!/[\uD800-\uDBFF]$/.test(p.text))&&parts.map(p=>p.text).join('')===long)
check('Handle empty output',output(question,'')[0].text.includes('try again'))
console.log(tests.length+' checks passed')
const page=`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relay AI · Local demo</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b1221;color:#edf5ff;font:16px/1.55 Arial,sans-serif}
main{max-width:800px;margin:auto;padding:32px 5%}header,section,li{display:flex;align-items:center;justify-content:space-between}
header{font-size:23px;font-weight:bold;letter-spacing:-1px;border-bottom:1px solid #27354d;padding-bottom:22px}
small,b{font:600 12px monospace;letter-spacing:1.1px;color:#71e3c4}
h1{font-size:32px;letter-spacing:-1.4px;margin:30px 0 6px}p{color:#afbed4;margin:0 0 22px}
article{background:#131f33;padding:22px;border-radius:20px;border:1px solid #2a3b54}
section{margin-bottom:22px}strong{color:#9db4d0;font-size:14px}
aside{background:#295dc7;color:white;border-radius:18px 18px 4px 18px;margin:12px 0 24px auto}
aside,div{width:fit-content;max-width:88%;padding:15px 18px}
div{background:#253752;border-radius:18px 18px 18px 4px;margin-top:10px}
li{padding:9px 0;border-bottom:1px solid #293954;font-size:15px}li:last-child{border:0}
footer{margin-top:20px;color:#9db4d0;font-size:13px}
</style><main><header>Relay AI <small>LOCAL DEMO</small></header>
<h1>Message preview</h1><p>Sample conversation with a fixed model response.</p>
<article><section><strong>Telegram assistant</strong><b>SIMULATED</b></section>
<aside>${question.text}</aside><small>RELAY</small><div>${answer[0].text}</div></article>
<footer>Prepared locally · No messages sent</footer>
<h1>Workflow checks</h1><p>Results from the two JavaScript nodes in relay.json</p>
<article>${tests.map(t=>'<li>'+t+'<b>PASS</b></li>').join('')}</article></main></html>`
fs.writeFileSync('demo.html',page)
