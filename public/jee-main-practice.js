'use strict';
const $=id=>document.getElementById(id),root=$('root'),pool=new Map(),trusted=["342ed02c65611c6087c26e5b1494446028e1b89358ff352e928ca0764b8775f6", "b81e37bb4aff287d671fea5a5b4478cbe5a0e761bd50d6dc2b3ea3cc008bf65e", "62a2eb50fdaaa2d138608af77ee0f67a8a4c6e0e31e5d9b420369424b1a2d8aa", "600da8c31ceae653667309b1ea5525b62c0c49e82b021fe2c978d415931e8193", "fce8668ed9b98ff9901db200a618c6b320df40bae8a123438506bb0c5e16e730", "6df275b9e3964d456212c083f7334e42cf26f86bd5b35a05917b0b4c5d25fe7e", "9f988150a5de9e86ac1eac6c60f2c19a66b7671558ce537c0ff93d7b9acdbc84", "a4417c58d171041d245f3a868b4dde6f295b5697e21af594e417f6aa5f832b11", "4865e8276fb6e44953b30725ec244d84a2d6cbd163580a866345ba7e6fb4b801", "c19a8c35fcf56127ceda42261dde457955e2f7c32bd6c563ec1a90392fa960f6", "ba1ed2a7a90445270bb563dd84425d75ccc21ac3d94387518b7736abed0d989e", "5dafc503f55fd967f5ddb095eba50c13a8db66399b09697d9f5091ce8b098cca", "409ee0dc971042dfacaa12dc040c54c9d88682d9a0d5264ff973a2f29cc9ab50", "755eae8fd7817e6f59956a3fefc66d01bf3ac15cf5ef5d2cc4d6d7168fa961e5", "057b03a21ace2ccaf0d9ecda4e9819dbb1fb3d15cda0c21ba8d0d8dc2d671846", "7559dcaf21c7ae8a70b6d3350f0594b3a9ebd1c12c2a09af44e35327787f7abd", "649acf6b576deb287f372b36b1d7f763510a6db7923ed506362b44d1d70913b0", "2fdea420327d7176e7a430beab08182362b19acb6614a066bf5e8f6f081445e3", "cd0720e66cd83718ea4736f1239b8d04e1d419320f7bd34943fcfc5112f8e84f", "5f8237ac540c2a263d71ace84d1c696cec9bdaad2e477b339344dc10c2630b20", "ab270f33893b3c2cf385242122e66c9965f1bacd6909dd6e361aa660187b7f0a", "6f7670786b889c1fee96d8aebb8ba3bfb6108cf0843b19fa518f094e001e8375", "535ab1fe188daba2cf2655cfe0b95cf834a117b8be0771a02cd187245059157d", "79c04d5571f90ae0f4875d686af599470f412f0595dbf19c090cf69e0f1bf198", "7f6a4459c5c6ecf09e45203bf1365bd0455ab2897a1359c4c5a39b0a23da087e", "9cbde510e0443d03aeff2114289a42fcf9ac5e7f4e7b777a57dc179b5075a85c", "896c5bc4aaedb86fcc20cae7a5d879831023dbb515028866143edd8b7f99227b", "d44a3571ddd2291fd197bc6b188a970fc7f70f7bc91fcbbc77d7deadc9bcf104", "c2638c96fe8f77b6f3ca448408ab7e0e9fd046c32977212564003c0f3acfd49e", "fda972f0b7b4147b69791567fc6681080b39c8329467b7661e3f89fa41ad06e3", "80b085ce1ab27ea92a23b94252cfa4b2852ffc3cef3390a09b02bb01faa8126a", "3b2c8aad748a72297a8d8b9a00bcfceb09d8f287d744e5975daa9f6d799766d7", "2cf9808c3fc1990a44eed573e21478e9775da1a53360380bdfa5e333ba8a0821", "8b534257f1fc2588f7aa0bca7303cdb9bdfce5f50207fff9c0d7033d19e36189", "56f5694fd9653b4d37aa180e807ccb9fb5d55f77ee5299463b3899f7cc630c0f", "1e9c2c284fd290840c4d8b1643ea41b774777b619235008cc63b91fc394ab7ac", "1ee84f12a6e7c32ce938f50da7ed1a72ef750451dca0b97d05a70509b8993055", "09f0318791fa004038d3763fb3b199bd54b98100f61fe8eb355250425d377c85", "9b9714c34629a6252f99ad31c1023033bc412701718a9432a63e3c039f247a2b", "73e4ac91baa56e5c9c2cd4599d01ab4c55095e82e5f9c27cae784fd9a5a39889", "d0a381bc558b4edfc9e9c89f1ac6da4213201da92f40e4e26a285ec323d54b08", "587a147be6705d55fe35ec1f7a86df70fc14a463dbd817414a7fd7884f78e0ca", "5cae5dfa7e63ee7ba5f0aae9d314229446265b5e7c9a9a50ded7807c21ba9091", "49041a54d2393638d775a449b99fe4c06d15e743cb0adbe991e09be1de56ddcd", "67337ce0f3d023889c2fa3e879f53bb7c927a110a862b27ba428cda0490783c9", "004882c630be618c54fef699f5c8ec9eb53a1a1ba7e9b9ef87c3dd499dc337d7", "c0712601d271625209d2e7462e13dc8527e0fd9c944f5c1931472a671dd7837b", "cf5feb447d4eb3b857c918456ba6c529acda48b4079a2d228068f0a0f322b42f", "9cc321a6f49d0e0cf127c2bde57b00aeb44383dd9d475d787aacfc141f250f42", "d981718f6262c16f1296fc916dc2083da1de300b4186b5bda5f890942c94071d", "4d5b270377bff2cc8011e566d6c9f3ce1dab3b3a3d47118f4e899681974a0f3b", "4b7febb8d0257c384d10c0914c43fe7d1f1c8f806655ee48a5e27e17845dbe57", "e897ff90ad072e27c6799b4529409db3341e28c782c5b9545cbad7bd89221e42", "614dbb3dac470195b028c16bfeb11b7513fa565cf195df843f1033c3f6d614f6", "b8e1fbc43ee3afd75b042aafbc4c2ddcacd5872b1890329519abb56164834793", "06eec03560c23c6398848e26b2c68850973ac04b77498ecd4281c40b100d5313", "09f99cb9c1ca917f3b8dfb8e7ec0f1bc3b3d0f79684ade4804a901032e136269", "187bbadbb072058e367d8873817f217a05bfd6c0f908f4deaa9cbcf994059d23", "c610f1c63138e50d847628962cbbecbf7f96f3aeb696ee6ef25d83fc8eec4118", "fdfc598fa58639810bc0ebc9e74826f74aca5356e5cc1628ca5c591d9a77abdb", "d859bc79c00d584bc4dfd9e84c729895be81e2e67a5cf221acfa5a6a0596302c", "58aac2ef67631753c178327cc6528d19baf294e4a74469e484f869b980247732", "6a3272a1a58cf362f39ed7048b3ac07cdcd4744129719f4bc034109a4d3194f8", "d75351ba2fa9d8e360a30a1bb116ea82d2138a3404815a9b074f10096270ef64", "cdbc6c62e0ab43c7911ddc8272fdc80040ac8c56424ec361130bef7e0f35620e", "4f480accd4c601df77119da140e0a98803dc8d69373ec0a66711dbe8a1ac4d6a", "78040cd32d4ddc1ec1927c0a157d0fe38d7bbbb026075221f66a61eaa9294c2c", "e9f28f4d8fbcae624057dcfa1b870d463c9a905cae2c7549a444f3093130dc78", "51a6f8b6f55afeb2fc996abb5645e202fc527ae10fc9cf2d7b3efdbeeaa1e4a9", "252c0f0b0793c9fdad655e51eaac811af027fefda3af7dfbb8c23ca0e28359e8", "f5b346c55d32bef8972a0a9b0fdb5ab89faf50a7c39865c51b0356a84d900019", "971b3aea75c00e6149f4b8b3821cee6661ad672a3016f946eecb96b2ae9df985", "ce8867abe11287378a4fec7dfcce540b25d71186fcfd1c8e9481c435f4bd8647", "d5c4357885a913a0be7971155ad07d5be1c9e65a8c434c5bf7c9e75eb8f9ff95", "43658c90697eafd3a94ec42f443413304e085c3217db0760c8f0ab1e102fc5b5", "8f477c730bfdc28d617c5173037412a661c9eec0fcd6567b2a43e1ab1ac97689", "f89154321ae274b992c0c38831e197081a8dbe7636cd92b0956bdb3d5e616445", "1d61fffef62422eef28b00ffa0360f7ecdb34c60d2784b908460d6ba4ff249d0", "b255939bbff555a6726c658a8f29880012f935bd7d6208c7f0d6d878ccba7348", "979ba00d678c6bd1e617520cbaa5f24a690def16efc90be4a5dd0c8d8cadebd4", "ebd329ffb8fea76fd41f75c5741ffe877733eb95a1c8593c44984b9222ad4086", "29e6837a4322aec3f1c6ed01f5586ddf526377bdd584c2e0471ac4ffba4ee61a", "d28e90f22480c16cd10185d5219f4e0a210c3e4b3f4f52cffb1085caba2a5831", "a9dde62b1fcc79321edf530c64de1f1d8e8192b7ca1953980f4b71843638dede", "03ec9c253d1ab4fff6c0948e42316cef605b27546c1de11eec16f7929b3ff81a", "14e4ec65b26b790ab6fb71e89e958cbd4576bef1063b543eb5180a3a6a269260", "42256e9c52ac69dc7ea70c03a3aec8a6dc80f356c80d8453692d15f0472a54b5", "c27d3d6fb166bad78b29cee278ba7d61e80d9a9807626d99ff1aa1cefe48c89b", "3fed94f792a084e15132ebe784d2f180bb1145a1bd8e6653ab72b726fb9a0804", "ab007c07f0feaefa208e7233d7c77533de2d7f85aad52638fa63a0a1504720d9", "0ea6bf3fe192287ed8d84c00c9c81d26a10d5688d9c8fd286191b78b8bf9c0c5", "7668b4aa59c01a81580607f1774f3ceef188cda12ae7a043a409253255ffce0e", "a7778d94138a6935ad4cc8b5eb4c14c177ca557b4a6128aeddab5cc7e8fbfbb6", "c3451c597b60820f13cf9e3e5678815ffe673b852f44c58c96a6d6c95adc68c8", "2ca379c776581956445f6203d3831b439b01b82af180034fe1e5f3385c67e37a", "617655ba68237e85937c6cc2496c0a0666b439915cbfa6143720ca4566976989", "0e8bc6e5598c2d7245bf02dae3ed9f2a1c3c954a493eab6deaf1a3fecf46ed1f", "04768f764a3471f453f39d7c0602b7bacf60c9087d3808c1d3a351462658cf53", "f3a1b10e60e1448baeeabcdaf4e0fe8b687cf8b16f805f267ba6577565ec2bee", "3fe8c798a70baf54318c81ad76d809749f9515fddfd61d30b0f300b9a618ada8", "a36faae3d2d78f2ec8ffdff804b9f807c01d254b874b009aa6a7f5425c99c070", "f9b77ba492ec073b1a9b22ad05e8dafeeef47be6a3e5c3ded4eed5f73a3e62a0", "a29f2a56f47ce4f6bbf8996426992ad7a83adb0d8bfe4d553626e5006c1c4707", "a95176ee953f476b89b8d44416ba2cc717a96ad2ae4ff61ae7c5b2af65a2d128", "2815c8d7935791a9f8398e34b987c2a0bc0ad422e7447ff6cd92cca6a3d1d263", "dc6dc2db3e7b7ccadace90315b651181ec48cbed0817635c1359ce064eac3835", "702d030ec208ae0a02b89a7e0ad4a1c25334f3e74a1134358384a776cc4a1f1d", "c9eb606f0df6e547d5951acd710dc3c8a4713104b17e2d2781e9e0e84153c8d1", "b90e6bd180b4f96d5bc46363b8f44e333c02ae431be3d9e78ec954987b36a38a", "f799261aa85a1798b8935ab0229b33519a2dbacc84cf47e91057ff28756a3aa1", "89ba19e194c7d554285c95bbe1aab8ea25530614511276d02367e87c3de5567b", "b47e1bc5d31f8e640776855d37b2cdc0d79e51f1652e652acddf71ba1baebe66", "cab0e68ac33e615b131e82be97240a32500a0164dccb52eafbfde74db6b62b06", "4d9a4250b3948603a23a368752c21cff981c2e71cda50e2b51d03461800fa9f6", "4dc01b9a65f4ac5211adc8a0531a60da788fc75722027b4f8cc1560c1702ad6e", "2d3aed0d44d8f28e2c26f2d0277e08e94e8d27e3cf349d97ad6c8e4f09280822", "0ebfc8542395bd6c4d39d4e8241a666dec55f70a65dc6ae1368ae4ae12d1499a", "51cad49bdea531b30e5fc09fe149e19abeaa55b45b4a4f45ce5d20fb0973e601", "47be01bcccbca90c4363baf696d9c4e7a1c462455e3156b5569717823f309b2d", "12a416f4bf4c4d3ce7789fc5cb1b24225003a663384a8d32307d1fd49901c03f", "0376eddd39f3ab72cdae968e85ee97bd415c266bdc8345a34382dea8a3a1ed4f", "fe0bcfdc1c6ed4bb220e61c2543fc1d9bf9ccf94c6c8158b14bee05feebc73fc", "5f481bfa2a8c148f96be2ed016d0c96f91c44eabc54011212cd077787e930265", "cdb76faaf052dfa4d0de627815f07cb9de680d8da3212f3848a3f4f5d0bd5ff0", "bda03e3472452dca537303712c6c693c3f381b2d7d1119640dd3895e80dbd675", "e3832097ff86a5757a6934f18033d82519d2b5e52419e9f526d845ead4481517", "6c15ee8a6008b2eb15899569590ee92f5af3c8bba68253d566a17314215f88f3", "fe79c0012938e6751787a010a1af222396642892bb2ce61e90fd5f58e90c5424", "5cc6d6d6c631c01f4119f1a97192bf2535ae8ddc4804e455a98c807a35f16bd6", "bf014068b32916c3287da211a562e8972b9a800afb0ef0c08daa3a36458821b6", "592e74a5bceeba45759ed1bdd7f23c34498f6ec9113fea909b76f21174947b65", "8a9ffe8391641cd2cdefb912a9f324c425882ad82f79a4b073e79f8b7b308e62", "3d11abbb33a61448775c3e1808fd7cdf6216d933a7f7f1498ff55d82f2c57e97", "2282c81f5434471c679c58db448110f6394e9e07f756d65b4bfa38587346a438", "9503c848719c031abb016045fa918ea260c50fd6d14c15edce543fbe4077b03e", "484e0bfeadd648d2abef31146d6763610b122f5fb73b75ce740cabf5bdbfaa18", "21a2e7c7e525797f56aff3a5dcd54ab00e19d6ccc41ad0084939d8a1a91bbc74", "8211e8bd839e8baf06aef67763207d69b31087ba02db8960a9f93de8afb01a3e", "4b8ead2b6884046716aaf828a850f82b84a32eef0467db2965544f2530d57efd", "f805a76afbdb5135509c34d1536c4bf1e0d215b4f7383302f802456730ee2ab6", "07b6659b1c2ceaa87e5f1aa9343f27226a6ddbc6157bc36f2dd8633fa39af8ad", "9199f977e7dc17e38e68958e4145371bd63cec35d7fbf3917624571760fe257c"],embedded=JSON.parse($('pack').textContent);
let paper,run,review=false,interval,filter='',year='',zoom=false,storageOK=true,historyRows=[],attempt,round=0;
const subjects=['Physics','Chemistry','Mathematics'],title=p=>p.date+' · '+p.slot,fmt=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n)%60].map(x=>String(x).padStart(2,'0')).join(':'),say=m=>{$('err').textContent=m},key=p=>'jeenie.main.practice.v1.'+p.id+'.'+p.sha.slice(0,12);
const isNum=(p,i)=>p.year>=2020&&i%p.size>=20;
const mk=(id,label,cls='')=>'<button id="'+id+'" class="'+cls+'">'+label+'</button>';
const btn=(id,fn)=>{$(id).onclick=fn};
const numberOK=(v,p,i)=>/^-?(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number.isFinite(+v)&&(p.year===2020||p.k[i]?.includes(".")||Number.isInteger(+v));
function policy(p){return p.year<2020?'90 single-correct questions · +4 / −1':(p.optional?'20 MCQs and any 5 of 10 numericals per subject':'20 MCQs and 5 numericals per subject')+' · MCQ +4 / −1 · numerical +4 / '+(p.year<=2021?'0':'−1')}
function ask(t,desc,fn){$('prompt').textContent=t;$('detail').textContent=desc;$('confirm').showModal();btn('cancel',()=>$('confirm').close());btn('yes',()=>{$('confirm').close();fn()})}
function read(p){try{return JSON.parse(localStorage.getItem(key(p)))||{}}catch{return {}}}
function write(){if(!run||review)return;try{localStorage.setItem(key(paper),JSON.stringify({run,historyRows}))}catch{storageOK=false;say('Storage unavailable. Keep this page open and export your score before leaving.')}}
function capture(){if(run&&!review&&!run.done){const now=Date.now();run.time[run.i]+=Math.max(0,Math.min(run.end,now)-run.last);run.last=now;write()}}
function subject(p,i){return p.order[Math.floor(i/p.size)]}
function evaluate(p,r){
 const scores=p.order.map(name=>({name,points:0,max:0,correct:0,wrong:0,skip:0,excluded:0,ms:0})),rows=[];
 scores.forEach((s,g)=>{
  const start=g*p.size,nums=Array.from({length:10},(_,i)=>start+20+i);
  const chosen=nums.filter(i=>r.a[i]!==''&&p.k[i]!==null);
  if(p.optional&&nums.filter(i=>r.a[i]!=='').length>5)throw Error('Too many numerical answers');
  if(p.optional)for(const i of nums)if(chosen.length<5&&p.k[i]!==null&&!chosen.includes(i))chosen.push(i);
  for(let i=start;i<start+p.size;i++){
   let v=r.a[i],k=p.k[i],status,points=0;
   if(k===null){status='Unscored';s.excluded++}
   else if(p.optional&&isNum(p,i)&&!chosen.includes(i)){status='Optional'}
   else {
    s.max+=4;
    if(v===''){status='Skipped';s.skip++}
    else if(k.split('|').some(x=>isNum(p,i)?numberOK(v,p,i)&&Number(x)===Number(v):x===v)){status='Correct';s.correct++;points=4}
    else {status='Incorrect';points=isNum(p,i)&&p.year<=2021?0:-1;s.wrong++}
   }
   s.points+=points;s.ms+=r.time[i];rows.push({points,status})
  }
 });
 const sum=k=>scores.reduce((t,s)=>t+s[k],0);
 return {scores,rows,points:sum('points'),max:sum('max'),correct:sum('correct'),wrong:sum('wrong'),skip:sum('skip'),excluded:sum('excluded')};
}
async function openPaper(p,which){
 if(!p.frames){
  try{
   const v=await parseFile(p.sourceFile,p.compressed);
   p=v
  }catch{say('File unavailable. Reopen the same pack.');return}
 }
 $('home').hidden=false;clearInterval(interval);paper=p;review=false;zoom=false;let data=read(p);historyRows=data.historyRows||[];run=data.run;
 if(which==='new'||!run){const t=Date.now(),list=v=>Array(p.k.length).fill(v);run={i:0,start:t,end:t+10800000,last:t,a:list(''),flag:list(false),seen:list(false),time:list(0),done:0};write()}
 if(typeof which==='number'){run=historyRows[which];review=true}
 else if(run.done)review=true;
 if(!review&&Date.now()>=run.end){finish();return}
 if(!review){run.last=Date.now();interval=setInterval(tick,500)}
 draw();tick()
}
function tick(){if(!run||review)return;const left=Math.ceil((run.end-Date.now())/1000);$('clock').textContent=fmt(Math.max(0,left));if(left<=0)finish()}
function finish(){if(review||!run||run.done)return;capture();clearInterval(interval);if($('confirm').open)$('confirm').close();run.done=Math.min(Date.now(),run.end);run.i=0;historyRows=[structuredClone(run),...historyRows].slice(0,10);write();review=true;draw()}
function go(i){if(!review&&Date.now()>=run.end){finish();return}if(i<0||i>=paper.k.length)return;capture();run.i=i;zoom=false;draw()}
function answer(v){
 if(review)return;if(Date.now()>=run.end){finish();return}
 let i=run.i;
 if(v!==''&&isNum(paper,i)&&!numberOK(v,paper,i)){say(paper.year===2020?'Enter a valid number.':'Enter a whole number.');return}
 if(v!==''&&paper.optional&&isNum(paper,i)&&!run.a[i]&&count(i)>=5){say('Clear a numerical answer in this subject before choosing a sixth.');return}
 run.a[i]=v;write();say('');paint()
}
function count(i){let start=Math.floor(i/paper.size)*paper.size+20;return run.a.slice(start,start+paper.size-20).filter(Boolean).length}
function paint(){
 const i=run.i,g=Math.floor(i/paper.size),p=paper;
 $('counter').textContent=run.a.filter(Boolean).length+' / '+(p.optional?75:p.k.length)+' answered';
 if(!review&&isNum(p,i)&&p.optional)$('limit').textContent=count(i)+' of 5 selected';
 if(!review&&!isNum(p,i))for(let v=1;v<=4;v++){const b=$('opt'+v);b.className=run.a[i]===String(v)?'sel':'';b.setAttribute('aria-pressed',String(!!b.className))}
 for(let j=g*p.size;j<(g+1)*p.size;j++){
  const b=$('q'+j),s=review?attempt.rows[j].status:'';
  b.className=(review?s==='Correct'?'answered':s==='Incorrect'?'wrong':s==='Unscored'?'seen':'':run.a[j]?'answered':run.seen[j]?'seen':'')+(run.flag[j]?' flag':'')+(i===j?' active':'');
  b.textContent=(j+1)+(review?s==='Correct'?' ✓':s==='Incorrect'?' ×':s==='Unscored'?' ?':'':run.flag[j]?' •':'');
  b.setAttribute('aria-label','Question '+(j+1)+' '+(s|| (run.a[j]?'answered':'blank'))+(run.flag[j]?' marked':''))
 }
}
function summary(p,r){
 const a=attempt=evaluate(p,r),tr=a.correct+a.wrong;
 return '<section style="margin-bottom:12px"><div class="between"><h2>Practice result</h2>'+mk('export','Export review')+'</div><div class="stats">'+[['Score',a.points+' / '+a.max],['Accuracy',tr?Math.round(100*a.correct/tr)+'%':'—'],['Correct',a.correct],['Incorrect',a.wrong],['Skipped',a.skip],['Time',fmt((r.done-r.start)/1000)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><div class="scroll"><table><tr><th>Subject</th><th>Marks</th><th>Right</th><th>Wrong</th><th>Time</th></tr>'+a.scores.map(s=>'<tr><td>'+s.name+'</td><td>'+s.points+'/'+s.max+'</td><td>'+s.correct+'</td><td>'+s.wrong+'</td><td>'+fmt(s.ms/1000)+'</td></tr>').join('')+'</table></div><p class="hint">'+(a.excluded?a.excluded+' items withheld from scoring. ':'')+'Practice key from '+p.source+'. This is an estimate, not an NTA result.</p><div class="flex">'+mk('miss','Next incorrect')+mk('blank','Next skipped')+mk('marked','Next marked')+'</div></section>'
}
function exportRun(){
 const table=[['Paper','Question','Subject','Answer','Practice key','Result','Points','Seconds','Marked'],...attempt.rows.map((x,i)=>[paper.id,i+1,subject(paper,i),run.a[i],paper.k[i]??'Review',x.status,x.points,Math.round(run.time[i]/1000),run.flag[i]])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([table.map(row=>row.map(x=>JSON.stringify(String(x))).join(',')).join('\r\n')],{type:'text/csv'}));a.download='JEEnie-'+paper.id+'-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function draw(){
 const p=paper,r=run,i=r.i,g=Math.floor(i/p.size),num=isNum(p,i);
 if(!review){r.seen[i]=true;write()}else $('clock').textContent='Review';
 if(storageOK)say('');
 root.innerHTML=(review?summary(p,r):'')+'<div class="between"><div><b>'+title(p)+'</b><br><small>'+p.source+' · practice key</small></div><div id="tabs" class="flex">'+p.order.map((s,j)=>mk('sub'+j,s,g===j?'sel':'')).join('')+'</div></div><div class="layout"><section><div class="between"><b>Q'+(i+1)+' · '+(num?'Numerical':'Single correct')+'</b>'+mk('zoom','Zoom')+'</div><div id="view"></div><div class="flex" id="options"></div><div class="actions">'+mk('prev','Previous')+(review?'':mk('flag',r.flag[i]?'Unmark':'Mark for review',r.flag[i]?'soft':'')+mk('clear','Clear'))+mk('next',i===p.k.length-1?'First question':review?'Next':'Save & next','primary')+'</div><hr><small>'+policy(p)+'</small></section><aside><div class="between"><b>'+p.order[g]+'</b><small id="counter"></small></div><hr><div class="palette">'+Array.from({length:p.size},(_,t)=>mk('q'+(g*p.size+t),g*p.size+t+1)).join('')+'</div><p class="hint" style="margin-top:14px">'+(review?'✓ Correct · × Incorrect · ? Unscored':'Navy · answered &nbsp; Gray · visited<br>White · unseen &nbsp; Dotted · marked')+'</p>'+(!review?mk('submit','Submit test','primary'):'')+'<p class="hint" style="margin-top:14px">'+p.note+'</p></aside></div>';
 if(review){btn('export',exportRun);for(const [id,check] of [['miss',j=>attempt.rows[j].status==='Incorrect'],['blank',j=>attempt.rows[j].status==='Skipped'],['marked',j=>r.flag[j]]]){
  const j=r.a.map((_,k)=>(k+1+i)%r.a.length).find(check);$(id).disabled=j===undefined;btn(id,()=>go(j))}}
 p.frames[i].forEach((u,j)=>{const im=new Image();im.alt='Question '+(i+1)+(j?' continued':'');im.src=u;im.onerror=()=>say('Image error. Reopen the original pack before continuing.');$('view').append(im)});
 btn('zoom',()=>{$('view').classList.toggle('zoom');$('zoom').textContent=$('view').classList.contains('zoom')?'Fit':'Zoom'});
 p.order.forEach((s,j)=>btn('sub'+j,()=>go(j*p.size)));
 for(let j=g*p.size;j<(g+1)*p.size;j++)btn('q'+j,()=>go(j));
 $('prev').disabled=i===0;btn('prev',()=>go(i-1));btn('next',()=>go((i+1)%p.k.length));
 if(review){const s=attempt.rows[i];$('options').classList.add('note');$('options').textContent=s.status+' · Your answer '+(r.a[i]||'—')+' · Key '+(p.k[i]??'Withheld')+' · '+s.points+' marks · '+fmt(r.time[i]/1000)}
 else{
 if(!num){for(let v=1;v<=4;v++){const b=document.createElement('button');b.id='opt'+v;b.textContent=v+' ('+'ABCD'[v-1]+')';b.onclick=()=>answer(String(v));$('options').append(b)}}
 else{$('options').innerHTML='<label for="num">Numerical answer &nbsp; <small id="limit"></small></label><input id="num" type="text" inputmode="decimal" autocomplete="off" placeholder="Type your answer">';
 if(p.year!==2020&&p.k[i]?.includes("."))$('limit').before("Use the publisher’s two-decimal approximation. ");
 const el=$('num');el.value=r.a[i];el.oninput=()=>{if(el.value===''||numberOK(el.value,p,i))answer(el.value);else{answer('');say('Incomplete number. Your answer has not been saved.')}if(run&&!review&&el.value!==''&&numberOK(el.value,p,i)&&!run.a[i])el.value=''};el.onkeydown=e=>{if(e.key==='Enter')$('next').click()}}
 btn('clear',()=>{answer('');if($('num'))$('num').value=''});btn('flag',()=>{r.flag[i]=!r.flag[i];write();draw()});
 btn('submit',()=>ask('Submit this attempt?',r.a.filter(Boolean).length+' answered · '+r.flag.filter(Boolean).length+' marked for review. All saved answers count.',finish))
 }
 paint();window.scrollTo(0,0)
}
function listing(){
 const list=$('list');list.replaceChildren();
 for(const p of [...pool.values()].sort((a,b)=>b.id.localeCompare(a.id))){
  if(year&&String(p.year)!==year||!title(p).toLowerCase().includes(filter.toLowerCase()))continue;
  const el=document.createElement('article'),saved=read(p),live=saved.run&&!saved.run.done;
  el.innerHTML='<div class="between"><b>'+title(p)+'</b><span class="pill">'+p.k.length+' Q</span></div><small>'+p.source+' · '+(p.year<2020?360:300)+' marks · 180 min</small><small>'+policy(p)+'</small><small>'+p.note+'</small><div class="flex"><button class="primary">'+(live?'Resume':saved.run?'Review':'Start')+'</button>'+(saved.run?'<button class="retry">New attempt</button>':'')+'</div>';
  el.querySelector('button').onclick=()=>openPaper(p);
  if(saved.run)el.querySelector('.retry').onclick=()=>ask('Start a fresh attempt?',live?'This replaces the unfinished attempt.':'Your last ten results stay on this device.',()=>openPaper(p,'new'));
  if(saved.historyRows?.length){const d=document.createElement('details');d.innerHTML='<summary>History · '+saved.historyRows.length+'</summary>';saved.historyRows.forEach((r,i)=>{const b=document.createElement('button'),s=evaluate(p,r);b.textContent=new Date(r.done).toLocaleString()+' · '+s.points+'/'+s.max;b.onclick=()=>openPaper(p,i);d.append(b)});el.append(d)}
  list.append(el)
 }
 $('total').textContent=list.children.length+' papers';
}
function home(){
 capture();run=null;review=false;clearInterval(interval);$('clock').textContent='';$('home').hidden=true;
 root.innerHTML='<section class="hero"><h1>JEE Main · Practice papers</h1><p>Timed practice with the questions, diagrams and answer order of each source edition. Provisional scores stay on this device. The timer continues if you leave.</p><details id="load"><summary>Open a JEEnie CBT ZIP or individual paper</summary><p class="hint">Choose the CBT packs or extracted test HTML files. Source PDF archives are separate. Files are read in this browser. Reopen the same pack to resume.</p><input id="picker" type="file" multiple accept=".zip,.html"></details></section><div class="flex"><select id="year" aria-label="Year"><option value="">All years</option></select><input style="min-width:120px;flex:1" id="filter" placeholder="Search date or shift" aria-label="Find paper"><b id="total"></b></div><div id="list" class="grid"></div>';
 $('load').open=!pool.size;$('picker').onchange=()=>importFiles([...$('picker').files]);
 for(const y of [...new Set([...pool.values()].map(p=>p.year))].sort((a,b)=>b-a))$('year').add(new Option(y,y));
 $('year').value=year;$('filter').value=filter;$('filter').oninput=e=>{filter=e.target.value;listing()};$('year').onchange=e=>{year=e.target.value;listing()};listing()
}
btn('home',home);window.addEventListener('pagehide',capture);document.addEventListener('visibilitychange',()=>{if(run&&!review){capture();tick()}});
const decoder=new TextDecoder();
async function parseFile(blob,compressed){
 if(blob.size>12000000)throw Error('Large file');
 let stream=blob.stream();if(compressed)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
 const rd=stream.getReader(),chunks=[];let bytes=0;
 for(;;){const r=await rd.read();if(r.done)break;bytes+=r.value.length;if(bytes>12000000){await rd.cancel();throw Error('Large paper')}chunks.push(r.value)}
 const raw=await new Blob(chunks).text(),start='<script id="pack" type="application/json">',i=raw.indexOf(start),j=raw.indexOf('</'+'script>',i);
 if(i<0||j<0)throw Error('Wrong paper format');
 const payload=raw.slice(i+start.length,j);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload))),v=>v.toString(16).padStart(2,'0')).join('');
 if(!trusted.includes(hash))throw Error('Unknown paper');
 const p=JSON.parse(payload);
 pool.set(p.id,{...p,frames:null,sourceFile:blob,compressed});return p
}
async function importFiles(files){
 let ok=0,bad=0;const input=$('picker');input.disabled=true;
 for(const file of files){
  try{
   if(file.name.toLowerCase().endsWith('.html')){await parseFile(file,false);ok++;continue}
   let offset=0,found=0;
   for(let i=0;i<200&&offset+30<=file.size;i++){
    const view=new DataView(await file.slice(offset,offset+30).arrayBuffer());
    if(view.getUint32(0,true)!==0x04034b50)break;
    const len=view.getUint32(18,true),nm=view.getUint16(26,true),start=offset+30+nm+view.getUint16(28,true),method=view.getUint16(8,true);
    if(start+len>file.size||view.getUint16(6,true)&9)throw Error('Unsupported ZIP');
    const name=await file.slice(offset+30,offset+30+nm).text();
    if(/^Papers\/\d{4}-[A-Za-z]+\d\d-\d\.html$/.test(name)){
     try{await parseFile(file.slice(start,start+len),method===8);ok++;found++;say('Verified '+ok+' papers…')}catch{bad++}
    }
    offset=start+len
   }
   if(!found)throw Error('No matching papers')
  }catch{bad++}
 }
 if(run)return;year='';filter='';home();say(ok+' verified files loaded.'+(bad?' '+bad+' files could not be read. Use unmodified JEEnie CBT packs in a recent browser.':''))
}
if(embedded)pool.set(embedded.id,embedded);home();
