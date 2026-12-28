const $=s=>document.querySelector(s)
const dlg=$('dialog'), panel=$('#panel')
const apps={
 connect:['Connect','https://connect.kflo.ai/','Report available beds or check the network directory. Both require approved access.'],
 recovery:['Recovery','https://recovery.kflo.ai/','Open the existing house workspace for your team. New House and Plus subscriptions are still in preview.'],
 behave:['BeHave','https://behavior.kflo.ai/','Preview clinical coordination, consent and referral review. Use fictional information only.'],
 command:['Command','https://command.kflo.ai/','For authorized oversight teams reviewing aggregate activity across programs.'],
 grants:['Grants','https://grants.kflo.ai/','Explore the early grant workspace for funding opportunities and reporting. Separate from the Recovery Plus plan.']
}
const btn=(id,text,second=false)=>'<button class="btn '+(second?'ghost':'')+'" data-act="'+id+'">'+text+'</button>'
const link=(url,text,second=false)=>'<a class="btn '+(second?'ghost':'')+'" href="'+url+'">'+text+' ↗</a>'
const para=t=>'<p>'+t+'</p>'
const note=t=>'<small class="muted">'+t+'</small>'
const rows=list=>'<div class="stack">'+list.map(([k,v])=>'<div class="line"><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>'
function open(tag,title,html){
 panel.innerHTML='<div class="tag">'+tag+'</div><h2 id="heading" tabindex="-1">'+title+'</h2>'+html
 if(!dlg.open)dlg.showModal()
 $('#heading').focus({preventScroll:true})
 dlg.scrollTop=0
}
const addresses={
 houseContact:['hello','Recovery House walkthrough','Could we schedule a walkthrough for one recovery home?'],
 contact:['ryan','K-FLO conversation','I would like to learn more about K-FLO.'],
 independent:['welcome','Independent home verification','What verification steps would apply to my recovery home?'],
 support:['support','K-FLO support','I would like help with K-FLO.'],
 billing:['billing','Billing question','I have a question about my organization’s bill.'],
 plusContact:['hello','Recovery Plus reporting','Could you walk me through the planned reporting package?']
}
let count=1, reported=null
function counter(){
 open('Connect demo · Fictional home','How many beds are open?',para('Maple House has eight beds. Practice reporting one opening, or choose zero if the home is full.')+
 '<div class="counter"><button class="icon" id="minus" aria-label="One fewer bed">−</button><output aria-live="polite"></output><button class="icon" id="add" aria-label="One more bed">+</button></div>'+
 btn('review','Review count')+note('Practice only. No real bed count is sent.'))
 function adjust(diff){
 count=Math.min(8,Math.max(0,count+diff))
 $('output').textContent=count+(count===1?' open bed':' open beds')
 $('#minus').disabled=count===0
 $('#add').disabled=count===8
 }
 $('#minus').onclick=()=>adjust(-1)
 $('#add').onclick=()=>adjust(1)
 adjust(0)
}
const tour=[
 ['A bed is ready','Six residents are in the house. Bed 7 is still being cleaned. The team can assign bed 8 to the next arrival.',[['Occupied','6 of 8'],['Bed 7','Cleaning hold'],['Bed 8','Open']],'Check in a sample resident'],
 ['Move-in recorded','The new resident is assigned to bed 8. Bed 7 stays on hold. Even with seven residents in an eight-bed house, there are no open beds.',[['Occupied','7 of 8'],['On hold','1'],['Open','0']],'Review the first week'],
 ['Record a weekly payment','The weekly charge is $300. Staff received $200 elsewhere. This sample ledger shows the balance after recording it.',[['Weekly charge','$300'],['Received','$200'],['Balance','$100']],'Review the shift handoff'],
 ['One task before reopening','The next shift needs to check bed 7. A staff member must confirm the cleaning is complete and the bed is safe to use.',[['Bed 7','Awaiting clearance'],['Current openings','0']],'Confirm cleaning and clearance'],
 ['One bed can reopen','Bed 7 is clear. An authorized reporter can now update Connect separately. Completing this tour changes no real listings.',[['Occupied','7'],['On hold','0'],['Open','1']],'Try free reporting']
]
const menus={
 login(){open('Existing accounts','Choose your workspace',para('Use your organization’s approved account.')+Object.entries(apps).map(([k,[name,url]])=>'<a class="choice" href="'+url+'">'+name+(['grants','behave'].includes(k)?' <small>Preview</small>':'')+' <svg><use href="#arrow"/></svg></a>').join('')+btn('support','Need help signing in?',true))},
 join(){open('Connect · Free for approved homes','Which route fits your home?',para('The current Connect request is for homes applying through Georgia’s GARR network. Use the option below that fits your organization.')+link(apps.connect[1],'Continue to GARR access')+btn('independent','Independent or outside Georgia',true)+btn('report','Try reporting with sample data',true)+note('After approval, follow your invitation to set up sign-in. No payment or resident details are required.'))},
 find(){open('Finding a bed','Who can check openings?',para('Approved coordinators can sign in to Connect and check the homes their organization may view.')+para('Looking for yourself or a loved one? There is no public bed list here. Contact a local recovery home or your referral coordinator to confirm availability, cost and admission requirements.')+link(apps.connect[1],'Open Connect')+btn('support','Ask about directory access',true)+note('Availability does not guarantee admission. Please do not send personal or clinical details.'))},
 report(){count=reported??1;counter()},
 edit:counter,
 review(){open('Connect demo · Review','Confirm this count?',para('Only the current number of openings belongs in this report.')+rows([['Sample location','Maple House'],['Open beds',count]])+btn('confirm','Confirm sample report')+btn('edit','Change count',true))},
 confirm(){reported=count;open('Connect demo · Sample result',count===0?'Zero confirmed':count+' open '+(count===1?'bed':'beds')+' confirmed',para('Your sample count is confirmed. '+(count===0?'Zero tells coordinators the home is full. ':'')+'You can correct the count or withdraw it. Nothing was published.')+btn('edit','Correct the count')+btn('withdraw','Withdraw sample report',true)+btn('join','How to get free access',true))},
 withdraw(){reported=null;open('Connect demo · Report withdrawn','Availability is unknown',para('Maple House no longer has a current count in this example. A withdrawn report is different from a confirmed zero.')+btn('report','Try another count')+btn('join','How to get free access',true))},
 plus(){open('Recovery Plus · Fictional report','Maple House in June',para('Here’s how a monthly report could summarize a home with eight beds in service for all 30 days.')+rows([['Admissions','3'],['Discharges','2'],['Bed-days in service','240'],['Occupied bed-days','204'],['Occupancy','85%']])+para('204 occupied bed-days divided by 240 bed-days in service gives 85% occupancy. This example has no out-of-service days.')+btn('plusContact','Ask about reporting')+note('Illustrative only. No grant submission or award is included.'))},
 close(){dlg.close()}
}
function act(k){
 if(Object.hasOwn(menus,k))return menus[k]()
 if(k.startsWith('tour')){
 const i=Number(k.slice(4)||0),[title,copy,lines,next]=tour[i]
 return open('Sample shift · '+(i+1)+' of 5',title,para(copy)+rows(lines)+btn(i===4?'report':'tour'+(i+1),next)+(i===4?btn('houseContact','Ask about Recovery House',true):'')+(i?btn('tour'+(i-1),'Back',true):'')+note('Fictional example. No information is saved.'))
 }
 const [mail,subject,body]=addresses[k],to=mail+'@kflo.ai'
 open('Contact K-FLO',subject,para('Use your email app or copy the address. Please leave out resident names, health information and sign-in codes.')+'<div class="email">'+to+'</div>'+link('mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body),'Open email app')+'<button class="btn ghost" id="copy">Copy email address</button>'+note('You choose when to send. This site does not send a message automatically.'))
 const copy=$('#copy')
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(to);copy.textContent='Address copied'}catch{const r=document.createRange();r.selectNodeContents($('.email'));getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Select Copy on your device'}}
}
function menu(on){$('#nav').classList.toggle('open',on);$('#mobile').setAttribute('aria-expanded',String(on))}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b)return
 if(b.id==='mobile')return menu(!$('#nav').classList.contains('open'))
 menu(false)
 if(b.id==='theme'){
 let dark=document.documentElement.classList.toggle('dark')
 b.querySelector('use').setAttribute('href',dark?'#sun':'#moon')
 b.title='Switch to '+(dark?'light':'dark')+' mode'
 b.setAttribute('aria-label',b.title)
 }else if(b.dataset.act)act(b.dataset.act)
 else if(b.dataset.app){
 const key=b.dataset.app,[name,url,desc]=apps[key]
 open('K-FLO products',name,para(desc)+(key==='connect'?btn('join','Explore free reporting'):key==='recovery'?btn('tour','Tour a sample house'):btn('contact','Ask for a demonstration'))+link(url,'Open '+name,true))
 }
})
