const $=s=>document.querySelector(s)
const dlg=$('dialog'), panel=$('#panel')
const apps={
 connect:['Connect','https://connect.kflo.ai/','Report available beds or check the network directory. Both require approved access.'],
 recovery:['Recovery','https://recovery.kflo.ai/','Open the existing house workspace for your team. New House and Plus subscriptions are still in preview.'],
 behavior:['Behavior','https://behavior.kflo.ai/','Preview clinical coordination, consent and referral review. Use fictional information only.'],
 command:['Command','https://command.kflo.ai/','For authorized oversight teams reviewing aggregate activity across programs.'],
 grants:['Grants','https://grants.kflo.ai/','Find funding that fits your organization and prepare the review. Grants is in pilot with recovery residence associations. Separate from the Recovery Plus plan.']
}
const btn=(id,text,second=false)=>'<button class="btn '+(second?'ghost':'')+'" data-act="'+id+'">'+text+'</button>'
const link=(url,text,second=false)=>'<a class="btn '+(second?'ghost':'')+'" href="'+url+'">'+text+' ↗</a>'
const para=t=>'<p>'+t+'</p>'
const note=t=>'<small class="muted">'+t+'</small>'
const rows=list=>'<div class="stack">'+list.map(([k,v])=>'<div class="line"><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>'
function open(tag,title,html){
 panel.innerHTML='<div class="tag">'+tag+'</div><h2 id="heading" tabindex="-1">'+title+'</h2>'+html
 if(!dlg.open)dlg.showModal()
 if(!panel.querySelector('[data-act="tours"]') && !panel.querySelector('.demo') && !panel.querySelector('.email') && !panel.querySelector('.choice')){
  panel.insertAdjacentHTML('beforeend','<button class="text demoLink" data-act="tours">All demos</button>')
 }
 $('#heading').focus({preventScroll:true})
 dlg.scrollTop=0
}
const addresses={
 support:['support','K-FLO support','I would like help with K-FLO.'],
 billing:['billing','Billing question','I have a question about my organization’s bill.']
}
// These buttons open the request form with the matching topic selected.
const requests={
 houseContact:'Recovery House walkthrough',
 plusContact:'Recovery Plus reporting',
 connectContact:'Free bed reporting with Connect',
 grantsContact:'Grants demo',
 commandContact:'Command demo',
 behaviorContact:'Behavior demo',
 independent:'Independent home or outside Georgia',
 contact:'Something else'
}
const lead=$('#lead')
function request(topic){
 if(dlg.open)dlg.close()
 lead.elements.topic.value=topic
 $('#walkthrough').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 lead.elements.name.focus({preventScroll:true})
}
// Requests land in the K-FLO access-request queue. This endpoint accepts posts from kflo.ai.
const INTAKE='https://nkwnhdbpktnjvoazjdcf.supabase.co/functions/v1/rph-access-intake'
const status=(text,kind='')=>{const el=$('#leadStatus');el.textContent=text;el.className='status '+kind}
lead.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=lead.elements
 let first=null
 for(const el of [f.name,f.company,f.email,f.state,f.beds]){
  const bad=!el.checkValidity()||(el.required&&!el.value.trim())
  el.setAttribute('aria-invalid',String(bad))
  if(bad&&!first)first=el
 }
 if(first){status(first===f.email?'Enter a working email address so we can reply.':first===f.beds?'Enter beds as a whole number.':'Fill in your name, home, email and state.','bad');first.focus();return}
 if(f.website.value)return status('Request received.','good')
 const send=lead.querySelector('[type=submit]')
 send.disabled=true;status('Sending your request…')
 try{
  const r=await fetch(INTAKE,{method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({
   action:'submit',name:f.name.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),company:f.company.value.trim(),
   niche:f.topic.value,team_size:f.beds.value?f.beds.value+' beds':'',
   message:['Topic: '+f.topic.value,'State: '+f.state.value,f.beds.value&&'Beds: '+f.beds.value,f.message.value.trim()].filter(Boolean).join('\n'),
   source:'kflo.ai:walkthrough',submission_channel:'kflo_site',landing_url:location.origin+location.pathname,referrer:document.referrer.split('?')[0]
  })})
  const out=await r.json().catch(()=>({}))
  if(!r.ok||!out.stored)throw 0
  if(out.replayed)status('We already have a request from this email. To add details, write to ryan@kflo.ai.','good')
  else{lead.reset();status('Your request is saved. Ryan will follow up by email or phone.','good')}
 }catch{status('We could not confirm your request. Please email ryan@kflo.ai and we will take it from there.','bad')}
 finally{send.disabled=false}
})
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
// Every example is local to this dialog. No form, login, or service calls.
const guides={
  directory:{
    name:'Connect',label:'Try a sample search',
    steps:[
      ['Which home should you call?', 'In this example, a coordinator can see three homes. Pick the first one you would call about an opening.', [['Maple House','1 open'],['Oak House','0 open'],['Pine House','Unknown']],
        [['Maple House',1],['Oak House',2],['Pine House',3]]],
      ['Confirm before traveling','Maple House reported one opening. Call to confirm that it is still open, ask about costs and admission requirements, and agree on the next step.',[['Opening','Reported'],['Reservation','None'],['Admission','Unconfirmed']], [['Simulate a confirmed arrival',4],['What if the bed fills?',5]]],
      ['Oak House is full','The home confirmed zero openings. Keep looking for a current opening.',[['Oak House','0 open']],[['Compare homes again',0]]],
      ['Pine House needs an update','An unknown count means there is no current confirmation. You can ask the home for an update, but cannot assume it has an opening.',[['Pine House','Unknown']],[['Compare homes again',0]]],
      ['One arrival confirmed','In this example, the home confirmed the person arrived. The reporter should update the bed count after checking the other beds.',[['Searches','1'],['Placement needs','1'],['Arrivals','1']],[['Practice reporting zero','zero']]],
      ['The search stays open','The home filled its last bed before arrival. Another search for the same need should count as a new search, with the original need still open.',[['Searches','2'],['Placement needs','1'],['Arrivals','0']],[['Try the search again',0]]]
    ]
  },
  behavior:{
    name:'Behavior',label:'Walk through consent',
    steps:[
      ['Check who can decide','A fictional adult already in care wants to share an intake summary. Two staff members have checked the identity match. Choose a scenario.',[['Identity','Verified in example'],['Sign-in','Simulated']],[['Patient can decide',1],['Authority is disputed',2]]],
      ['Review the release','The patient reviews exactly what may be shared, with whom and for how long. An independent clinical review is also required in this example.',[['Recipient','Maple House'],['Purpose','Intake review'],['Record','Intake summary'],['Expires','Friday at noon']],[['Simulate consent and review',3],['Decline',2]]],
      ['Sharing stays paused','Staff must resolve any uncertainty about authority and obtain valid consent before sharing.',[['Disclosure','Blocked'],['Records sent','None']],[['Start again',0]]],
      ['Withdraw permission','Both reviews have passed in this scenario. The patient can withdraw permission without waiting for a staff member.',[['Release','Active in example'],['Recipient','Maple House']],[['Simulate withdrawal',4]]],
      ['Further sharing stops','The earlier release stays in the history. Resuming would require fresh authentication, consent and review. Nothing was sent.',[['Release','Withdrawn'],['Further sharing','Blocked']],[['Restart consent example',0]]]
    ]
  },
  command:{
    name:'Command',label:'Explore placement totals',
    steps:[
      ['Count needs once','A fictional network recorded 39 searches in May. Three were repeat searches for needs that were already open.',[['Searches','39'],['Repeat searches','3'],['Distinct needs','36']],[['See the outcomes',1]]],
      ['What happened to those 36?', 'Twenty-one arrivals and 12 cases resolved elsewhere close 33 distinct needs. Three remain open.',[['Arrivals','21'],['Resolved elsewhere','12'],['Still open','3']],[['Check a smaller group',2],['Simulate a withdrawn report',3]]],
      ['Small group hidden','In this example a filtered group is too small to show. The viewer sees a withheld result, never a misleading zero.',[['Result','Withheld'],['Individual records','Hidden']],[['Return to outcomes',1]]],
      ['Approval withdrawn','The old totals are no longer available. An authorized source would need to approve a new report before it could appear again.',[['Report','Unavailable'],['Prior approval','Withdrawn']],[['Restart sample month',0]]]
    ]
  },
  grants:{
    name:'Grants',label:'Try a grant review',
    steps:[
      ['Check the opportunity','Maple House is exploring funds for a training program. This fictional grant accepts Georgia nonprofits and covers staff training.',[['Opportunity','Sample training fund'],['Request limit','$5,000'],['Applicant','Georgia nonprofit']],[['Review the sample budget',1]]],
      ['What can be included?', 'The sample fund excludes rent. Pick the request that follows its rules.',[['Staff training','$3,200'],['Materials','$800'],['Rent','$900']],[['Request $4,000 without rent',2],['Include rent for $4,900',3]]],
      ['Prepare the review','The sample budget balances. A person still needs to verify the actual funder rules and supporting documents before submitting.',[['Eligible example costs','$4,000'],['Submission','None'],['Award','None']],[['Restart grant example',0]]],
      ['Remove the rent expense','The total is below the limit, but one item falls outside this sample fund’s rules. Remove the $900 rent line before continuing.',[['Over budget','No'],['Excluded expense','$900']],[['Revise the budget',1]]]
    ]
  }
}
function guide(key,i=0){
 const {name,steps}=guides[key]
 const [title,copy,list,options]=steps[i]
 const actions=options.map(([label,target],j)=>btn(typeof target==='number'?'guide-'+key+'-'+target:target,label,j!==0)).join('')
 open(name+' · Fictional walkthrough',title,para(copy)+rows(list)+actions+btn('tours','All demos',true)+note('Practice only. No personal data, real decisions or submissions.'))
}
function demoList(){
 const items=[['tour','Recovery House','Work a shift'],['report','Connect','Report beds'],['guide-directory-0','Connect','Find a bed'],['plus','Recovery Plus','Read a report'],...['behavior','command','grants'].map(k=>['guide-'+k+'-0',guides[k].name,({behavior:'Review consent',command:'Count outcomes',grants:'Check a budget'})[k]])]
 open('Self-guided tours','Choose a demo',para('Try a task with fictional examples. No account needed.')+items.map(([id,name,task])=>'<button data-act="'+id+'" class="choice demo"><span>'+task+'<small>'+name+'</small></span><svg><use href="#arrow"/></svg></button>').join('')+note('These examples illustrate workflows. Some features are still in development.'))
}

const menus={
 tours:demoList,
 zero(){count=0;counter()},
 houseReport(){count=1;counter()},
 login(){open('Existing accounts','Choose your workspace',para('Use your organization’s approved account.')+Object.entries(apps).map(([k,[name,url]])=>'<a class="choice" href="'+url+'">'+name+(['grants','behavior'].includes(k)?' <small>Preview</small>':'')+' <svg><use href="#arrow"/></svg></a>').join('')+btn('support','Need help signing in?',true))},
 join(){open('Connect · Free for approved homes','Which route fits your home?',para('The current Connect request is for homes applying through Georgia’s GARR network. Use the option below that fits your organization.')+link(apps.connect[1],'Continue to GARR access')+btn('independent','Independent or outside Georgia',true)+btn('report','Try reporting with sample data',true)+note('After approval, follow your invitation to set up sign-in. No payment or resident details are required.'))},
 find(){open('Finding a bed','Who can check openings?',para('Approved coordinators can sign in to Connect and check the homes their organization may view.')+para('Looking for yourself or a loved one? There is no public bed list here. Contact a local recovery home or your referral coordinator to confirm availability, cost and admission requirements.')+btn('guide-directory-0','Try a sample search')+link(apps.connect[1],'Open Connect',true)+btn('support','Ask about directory access',true)+note('Availability does not guarantee admission. Please do not send personal or clinical details.'))},
 report(){count=reported??1;counter()},
 edit:counter,
 review(){open('Connect demo · Review','Confirm this count?',para('Only the current number of openings belongs in this report.')+rows([['Sample location','Maple House'],['Open beds',count]])+btn('confirm','Confirm sample report')+btn('edit','Change count',true))},
 confirm(){reported=count;open('Connect demo · Sample result',count===0?'Zero confirmed':count+' open '+(count===1?'bed':'beds')+' confirmed',para('Your sample count is confirmed. '+(count===0?'Zero tells coordinators the home is full. ':'')+'You can correct the count or withdraw it. Nothing was published.')+btn('edit','Correct the count')+btn('withdraw','Withdraw sample report',true)+btn('join','How to get free access',true))},
 withdraw(){reported=null;open('Connect demo · Report withdrawn','Availability is unknown',para('Maple House no longer has a current count in this example. A withdrawn report is different from a confirmed zero.')+btn('report','Try another count')+btn('tours','All demos',true)+btn('join','How to get free access',true))},
 plus(){open('Recovery Plus · Fictional report','Maple House in June',para('Here’s how a monthly report could summarize a home with eight beds in service for all 30 days.')+rows([['Admissions','3'],['Discharges','2'],['Bed-days in service','240'],['Occupied bed-days','204'],['Occupancy','85%']])+para('204 occupied bed-days divided by 240 bed-days in service gives 85% occupancy. This example has no out-of-service days.')+btn('adjust','What if one bed closes?')+btn('plusContact','Ask about reporting',true)+btn('tours','All demos',true)+note('Illustrative only. No grant submission or award is included.'))},
 adjust(){open('Recovery Plus · Fictional report','Five days out of service',para('Suppose one empty bed was closed for repairs for five days. This example subtracts those days from the available capacity. The residents’ stays did not change.')+rows([['Bed-days in service','240 − 5 = 235'],['Occupied bed-days','204'],['Occupancy','86.8%']])+para('The percentage rose because the home had fewer usable beds. No additional residents moved in.')+btn('plus','Compare the original month')+btn('tours','All demos',true)+note('Sample calculation only. Reporting definitions can vary by program.'))},
 close(){dlg.close()}
}
function act(k){
 if(Object.hasOwn(requests,k))return request(requests[k])
 if(k.startsWith('guide-')){
 const [,key,index]=k.split('-')
 return guide(key,Number(index))
 }
 if(Object.hasOwn(menus,k))return menus[k]()
 if(k.startsWith('tour')){
 const i=Number(k.slice(4)||0),[title,copy,lines,next]=tour[i]
 return open('Sample shift · '+(i+1)+' of 5',title,para(copy)+rows(lines)+btn(i===4?'houseReport':'tour'+(i+1),next)+(i===4?btn('plus','See a sample monthly report',true)+btn('houseContact','Ask about Recovery House',true):'')+(i?btn('tour'+(i-1),'Back',true):'')+note('Fictional example. No information is saved.'))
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
 open('K-FLO products',name,para(desc)+(key==='connect'?btn('report','Try bed reporting')+btn('guide-directory-0','Try a sample search',true)+btn('join','Explore free reporting',true):key==='recovery'?btn('tour','Tour a sample house')+btn('houseContact','Request a walkthrough',true):btn('guide-'+key+'-0',guides[key].label)+btn(key+'Contact','Request a '+name+' demo',true))+(key==='grants'?note('Already in the Grants pilot? <a class="text" href="'+url+'">Sign in here</a>.'):link(url,'Open '+name,true)))
 }
})
