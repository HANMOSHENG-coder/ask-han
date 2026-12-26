// One simulated cohort. Each index links a cleaned row, a FAMD vector and a city.
// Lloyd replay uses the same k-means++ initialisation as the Django task (seed 42).
// Its last assignment, centroids and silhouette were checked against result #1.
(() => {
'use strict';
const run = {"points":[[0.178739,1.980095,-0.40167],[-0.777383,-1.561101,1.248773],[-1.148376,1.468999,-0.509355],[1.822199,-0.566285,2.497267],[-1.550339,0.187519,-0.755259],[-0.227202,1.82376,-0.434609],[-1.788241,-1.168534,-0.280708],[-1.595814,-1.521789,0.831749],[-2.00312,0.013145,-0.791998],[0.130538,0.923756,0.854676],[-1.795079,-0.334098,0.321726],[1.27734,0.81137,-1.227451],[-1.097559,0.361893,-0.718519],[0.456054,-1.086082,1.348857],[-0.679999,-0.259165,0.762821],[-0.539465,1.703502,-0.459947],[-1.70647,0.12739,-0.767927],[-1.264233,-0.129659,0.3648],[-0.08434,2.105434,0.343386],[-1.023471,1.517102,-0.49922],[2.072009,-0.470078,2.517537],[1.94954,-0.683446,0.453939],[-0.181724,0.803498,0.829338],[2.526373,-0.616149,0.108069],[2.121284,-0.617304,0.467875],[1.620812,-0.964896,0.03459],[-2.169794,-0.478407,0.291321],[-0.215294,0.563914,0.060211],[0.659024,-1.007914,1.365326],[1.590363,1.479631,2.010687],[2.120432,-0.772484,0.07513],[0.103017,2.177589,0.358588],[-0.889518,0.01465,0.395205],[-0.371425,0.503785,0.047543],[2.089206,-0.78451,0.072597],[-0.643413,-1.155002,0.909029],[2.26095,-0.718368,0.086532],[-1.128785,0.349867,-0.721053],[1.887087,-0.707497,0.448871],[-1.810692,-0.340111,0.320459],[-1.831375,0.079287,-0.778062],[1.111805,-0.83354,1.402066],[-0.30615,-1.3525,-0.472382],[-0.217542,-0.891013,-1.562036],[-1.987507,0.019158,-0.790731],[-0.681268,-1.690288,-0.797089],[-1.519113,0.199544,-0.752725],[0.103017,2.177589,0.358588],[-1.222464,0.313789,-0.728654],[-1.311072,-0.147698,0.360999],[-1.560882,-0.243904,0.340729],[-2.126659,-1.726227,0.788675],[-1.878215,0.061248,-0.781863],[2.497582,-0.793439,-1.947928],[1.759747,-0.590336,2.4922],[-0.937328,-0.847162,0.825895],[-1.148103,-0.922005,-0.228766],[-1.569657,-1.084353,-0.262972],[1.310985,-1.250419,-2.044211],[-1.757015,-1.156508,-0.278174],[-0.726549,-0.759657,-0.19456],[-1.70647,0.12739,-0.767927],[-0.055458,1.889901,-0.420673],[0.682442,-1.005226,2.404785],[-1.595814,-1.521789,0.831749],[-2.048594,-1.696163,0.79501],[-0.463865,-1.092185,1.961157],[1.623172,1.171212,-0.432986],[1.006218,0.390228,0.899644],[-1.611427,-1.527802,0.830482],[-0.099954,2.099421,0.342119],[-1.357912,-0.165737,0.357199],[1.021831,0.396241,0.900911],[2.622487,-0.745335,-1.937793],[-0.352123,-0.132894,0.789425],[2.544421,-0.7754,-1.944127],[0.56905,0.221867,0.864171],[-0.894588,0.44006,-0.70205],[-1.023198,-0.873902,-0.218631],[1.697294,-0.614388,2.487132],[-1.644018,0.151441,-0.76286],[-1.5035,0.205557,-0.751458],[-1.815762,0.085299,-0.776796],[1.279683,1.038929,-0.460858],[0.477732,2.321898,0.388993],[2.13848,-0.931735,-1.977066],[2.339015,-0.688303,0.092867],[-1.560882,-0.243904,0.340729],[-1.534726,0.193532,-0.753992],[2.169707,-0.919709,-1.974532],[-1.647723,-1.114418,-0.269306],[0.731641,1.148922,1.941009],[0.272418,2.016172,-0.394069],[1.716926,-1.094083,-2.011272],[-1.991211,-1.246701,-0.297178],[1.917461,-0.850651,0.058661],[1.869039,-0.548246,2.501068],[-0.168455,0.581952,0.064012],[-1.123715,-0.075543,0.376202],[-1.487887,0.21157,-0.750191],[-1.519113,0.199544,-0.752725],[0.665165,0.09268,-1.181691],[-0.492625,1.72154,-0.456146],[0.631503,0.245919,0.869239],[0.103017,2.177589,0.358588],[2.01114,-0.814574,0.066262],[-0.894588,0.44006,-0.70205],[-1.45159,-0.201814,0.349598],[-1.408456,-1.449634,0.846952],[-0.705866,-1.179054,0.903961],[-1.63211,-1.108405,-0.268039],[-1.5035,0.205557,-0.751458],[-1.675244,0.139415,-0.765394],[2.825458,-0.667168,-1.921323],[0.752703,-0.971837,1.372927],[-1.763853,-0.322072,0.32426],[0.243611,-0.069668,-1.215897],[-1.862602,0.067261,-0.780596],[2.38829,-0.835529,-1.956796],[0.491001,2.100353,-0.376333],[-0.387038,0.497772,0.046276],[2.200933,-0.907684,-1.971999],[0.006995,1.913953,-0.415606],[-0.006275,2.135499,0.34972],[-1.741402,-1.150495,-0.276907],[-1.397913,-1.018211,-0.249036],[2.076028,-0.955787,-1.982134],[-0.660392,0.530254,-0.683046],[0.021246,0.881666,0.845808],[0.290374,2.249744,0.373791],[-1.795079,-0.334098,0.321726],[1.670011,1.189251,-0.429186],[0.305987,2.255757,0.375058],[-1.600884,-1.096379,-0.265506],[-1.722084,0.121377,-0.769194],[2.325838,-0.85958,-1.961864],[-2.657505,-1.930666,0.745602],[0.009338,2.141512,0.350987],[0.103017,2.177589,0.358588],[-1.25369,0.301764,-0.731188],[0.815155,-0.947785,1.377995],[-0.847749,0.458099,-0.698249],[-0.894588,0.44006,-0.70205],[0.883673,2.478234,0.421932],[2.417933,-0.503059,0.491945],[-1.597179,0.16948,-0.759059],[-0.08434,2.105434,0.343386],[-1.362982,0.259673,-0.740056],[-1.455295,-1.467673,0.843151],[0.181083,2.207653,0.364923],[-0.99881,-0.02744,0.386337],[0.848817,-1.101024,-0.672935],[2.076028,-0.955787,-1.982134],[2.22814,-0.409949,2.530206],[2.700553,-0.715271,-1.931459],[0.021246,0.881666,0.845808],[0.698071,0.909337,1.171882],[-1.201781,-0.105608,0.369868],[-0.320881,1.787682,-0.44221],[-1.986141,-1.672111,0.800077],[1.762182,-0.7556,0.438736],[0.149856,2.195628,0.362389],[1.084283,0.420293,0.905978],[0.787634,0.306048,0.881908],[-1.456661,0.223596,-0.747657],[1.822199,-0.566285,2.497267],[1.792556,-0.898755,0.048526],[-0.636848,0.401565,0.026006],[-1.236712,-1.383492,0.860888],[2.46392,-0.6402,0.103002],[2.466356,-0.805464,-1.950462],[-1.342299,-0.159724,0.358466],[-0.988267,0.403983,-0.709651],[2.466356,-0.805464,-1.950462],[-0.920745,0.002624,0.392671],[2.310225,-0.865593,-1.96313],[2.043218,-0.647368,0.46154],[-1.763853,-0.322072,0.32426],[2.357064,-0.847555,-1.95933],[1.478711,-0.698568,2.469396],[-0.280607,0.249153,0.444613],[-1.892463,-1.636034,0.807679],[-0.233155,-0.897026,-1.563303],[-0.555094,-0.211061,0.772956],[0.997064,1.251141,1.962546],[0.540184,2.34595,0.394061],[2.136897,-0.611291,0.469141],[-0.383333,1.763631,-0.447278],[1.823783,-0.886729,0.05106],[-0.072432,0.845588,0.838206],[1.590363,1.479631,2.010687],[-0.375256,-0.630697,0.871503],[-0.523851,1.709515,-0.45868],[-1.519113,0.199544,-0.752725],[2.040783,-0.482104,2.515004],[1.133558,0.273067,-1.143685],[0.250852,-0.710626,-1.524029],[2.293028,-0.551162,0.48181],[-1.25369,0.301764,-0.731188],[-1.663336,-1.12043,-0.270573],[0.680702,2.400066,0.405463],[-1.300529,0.283725,-0.734989],[0.49342,0.026538,-1.195627],[-1.569657,-1.084353,-0.262972],[-1.486522,-1.479699,0.840617],[2.481969,-0.799451,-1.949195],[-0.352107,1.775656,-0.444744],[1.556776,-0.668504,2.47573],[1.917461,-0.850651,0.058661],[-0.245281,-1.008004,1.978893],[2.38829,-0.835529,-1.956796],[2.057979,-0.796535,0.070063],[-0.618816,-1.666236,-0.792021],[-1.435977,-0.195801,0.350864],[1.320916,0.345222,-1.128482],[-0.639708,0.110857,0.415475],[0.087404,2.171576,0.357321],[1.414594,0.381299,-1.120881],[-2.709415,-1.523294,-0.355454],[-0.099954,2.099421,0.342119],[-0.217542,-0.891013,-1.562036],[-1.425434,0.235622,-0.745124],[0.33487,2.040224,-0.389002],[-1.519113,0.199544,-0.752725],[1.698894,0.973718,-1.193245],[0.712004,0.110719,-1.17789],[-1.456661,0.223596,-0.747657],[-0.258428,1.811734,-0.437143],[1.917461,-0.850651,0.058661],[0.36844,2.279808,0.380125],[-0.527556,0.443656,0.034874],[-1.810692,-0.340111,0.320459],[1.900265,-0.53622,2.503602],[-1.351074,-1.000173,-0.245236],[0.691506,-0.647231,2.054906],[-0.320881,1.787682,-0.44221],[-2.095433,-1.714202,0.791209],[-0.327446,0.231114,0.440813],[2.339868,-0.533123,0.485611],[-1.565952,0.181506,-0.756525]],"cities":[4,0,1,1,2,3,2,5,0,1,0,0,3,4,1,3,3,0,3,2,1,0,0,4,1,4,1,5,1,5,4,0,0,0,3,0,4,2,4,2,3,5,2,0,1,1,3,3,2,3,2,2,0,5,5,0,3,0,4,2,0,0,3,2,2,3,2,3,5,2,3,0,0,0,0,4,0,1,2,5,2,2,2,4,3,1,4,0,1,4,1,1,3,0,2,2,5,3,0,2,2,3,3,0,3,4,3,1,2,1,1,3,0,1,5,4,1,1,5,0,5,1,0,5,2,0,5,3,3,2,3,2,2,1,2,5,0,4,1,3,5,2,1,0,2,1,5,4,0,4,3,5,5,1,4,0,4,1,0,2,1,3,0,3,0,1,5,5,4,1,4,0,3,4,5,5,1,1,4,4,1,0,3,2,1,3,5,0,0,0,1,1,1,0,4,1,4,2,0,3,3,3,3,1,2,5,3,5,4,3,0,4,1,0,4,1,5,3,3,0,0,5,3,0,0,3,1,0,0,0,3,2,3,0,1,2,2,5,5,1],"steps":[{"c":[[2.169707,-0.919709,-1.974532],[-0.527556,0.443656,0.034874],[2.089206,-0.78451,0.072597]],"l":"111211111110121111112212221122211121212112111111111110211101111211121111101011121111102110111012211111111211111110211101101111011112111011112111211111120201111121211221120110102102111111212121112002111111101221021101101111110111211121211121"},{"c":[[2.04462,-0.588151,-1.792761],[-0.807141,0.239801,-0.004658],[1.736861,-0.5267,1.008291]],"l":"111211111110121111112212221122211121212112111111111110211101111211122111201021121112102110121012211110121211111110211101101111011112111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"},{"c":[[1.862651,-0.538767,-1.694664],[-0.935978,0.226729,-0.053455],[1.57609,-0.334879,1.054856]],"l":"111211111110121111112212221122211121212112111111111110211101111211222111201021121112102110121012211110121211111110211101101111011112111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"},{"c":[[1.862651,-0.538767,-1.694664],[-0.939064,0.235349,-0.066622],[1.540301,-0.348165,1.070756]],"l":"111211111110121111112212221122211121212112111111111110211101111211202111201021121112102110121012211110121211111110211101101111011110111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"},{"c":[[1.849147,-0.43133,-1.615691],[-0.939064,0.235349,-0.066622],[1.536436,-0.403743,1.125369]],"l":"111211111110121111112212221122211121212112111111111110211101111211202111201021121110102110121012211110121211111110211101101111011110111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"},{"c":[[1.831891,-0.386777,-1.580696],[-0.939064,0.235349,-0.066622],[1.541191,-0.43046,1.154743]],"l":"111211111110121111112212221122211121212112111111111110211101111211202111201021121110102110121012211110121211111110210101101111011110111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"},{"c":[[1.785177,-0.37745,-1.569966],[-0.946844,0.237356,-0.059061],[1.541191,-0.43046,1.154743]],"l":"111211111110121111112212221122211121212112111111111110211101111211202111201021121110102110121012211110121211111110210101101111011110111011112111211111100201211121221221120110102102111121212121112002111101101222021101101111110011211121211121"}],"score":0.406,"input":[[2,0,7000],[4,1,16700],[4,0,6100],[4,3,7300],[0,0,14300]]};
const final = run.steps.at(-1);
const palette = ['#8cbfff','#9cdbbe','#f4c887'];
const ivory = '#f5f2eb', quiet = '#a7b0ba', gold = '#edca91';
// This particular record moves from cluster 1 to cluster 2 on reassignment.
// The city is only looked up after fitting, never passed to K-Means.
const focusId=72;
const duration=15;
const clip = n => Math.min(1,Math.max(0,n));
const smooth = n => { const v=clip(n); return v*v*(3-2*v) };
const mix = (a,b,f) => a+(b-a)*f;
const total = run.points.length;
const ids = run.points.map((_,i)=>i);
const rows = [...new Set(run.cities)].map(city=>{
  const members=ids.filter(i=>run.cities[i]===city).sort((a,b)=>final.l[a]-final.l[b]);
  return {city,members};
}).sort((a,b)=>b.members.length-a.members.length||a.city-b.city);
const bins=[];
rows.forEach(({members},row)=>members.forEach((id,n)=>{bins[id]=[row,n]}));
const counts=run.steps.map(({l})=>palette.map((_,g)=>[...l].filter(n=>Number(n)===g).length));

function draw(ctx,w,h,t,en){
  // Draw in logical units; the same renderer drives both the page and the film.
  ctx.clearRect(0,0,w,h);
  ctx.save();
  const f=Math.min(w/440,h/320);
  ctx.scale(f,f);
  const W=w/f,H=h/f, mid=H/2, L=4, R=W-4;
  const compact=W<530;
  const F=compact?16:Math.min(20,W/35+1);
  const s=compact?15:Math.min(18,W/37+1);
  const fade=(a,b)=>smooth((t-a)/(b-a));
  const show=fade(0,.28)*(1-fade(14.55,15));
  const gridIn=show*(1-fade(2.0,2.8));
  const spinIn=fade(2.18,3.64);
  const tint=fade(4.8,5.56);
  const regroup=fade(9.94,11.42);
  const scatter=spinIn*(1-regroup);
  const round=Math.max(0,Math.min(run.steps.length-1,t<6.85?(t-5.75)/1.1:1+(t-6.85)/.46));
  const n=Math.floor(round), step=run.steps[n], next=run.steps[n+1]||step;
  const font='"PingFang SC","Microsoft YaHei","Hiragino Sans GB",Arial,sans-serif';
  const mono='Menlo,Consolas,monospace';
  function text(str,x,y,color=ivory,size=F,align='left',opacity=1,family=font){
    if(opacity<=0)return;
    ctx.globalAlpha=clip(opacity);
    ctx.fillStyle=color;ctx.font=size+'px '+family;
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);
  }
  function dot(x,y,r,color,a){
    if(a<=0)return;
    ctx.globalAlpha=clip(a);ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function line(x,y,u,v,color,alpha,width=1){
    if(alpha<=0)return;
    ctx.globalAlpha=clip(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  const title=en?['Input · Employment records','FAMD · Project into 3D','K-Means · Update centers','Destinations by group']:
    ['导入就业记录','FAMD · 计算每条记录的坐标','K-Means · 分组并更新中心','按就业城市汇总各组人数'];
  const city=en?['Shanghai','Beijing','Shenzhen','Hangzhou','Nanjing','Chengdu']:['上海','北京','深圳','杭州','南京','成都'];
  const stops=[0,2.35,4.85,10.25,15];
  const conclusion=fade(11.72,12.15);
  for(let i=0;i<4;i++){
    const a=fade(stops[i],stops[i]+.32)*(1-fade(stops[i+1]-.28,stops[i+1]));
    text('0'+(i+1),L,14,gold,s,'left',a,mono);
    text(title[i],L+33,14,ivory,F,'left',a*(1-conclusion));
    if(i===3&&conclusion>0){
      const top=rows[0];
      const group=top.members.filter(i=>final.l[i]==='1').length;
      const line=en?'Shanghai · '+group+' of '+top.members.length+' in C1':
        '上海 '+top.members.length+' 人，簇 1 占 '+group+' 人';
      text(line,L+33,14,ivory,F,'left',a*conclusion);
    }
  }
  text(en?'240 simulated records':'240 条模拟数据',R,14,quiet,s,'right');
  const leftWidth=W*.53;
  const gap=Math.min(W*.0203,(H-115)/11);
  const focus=fade(.22,1.42)*(1-fade(13.85,14.5));
  const label=(en?'Design · ':'工程设计 · ')+run.input[2][2].toLocaleString('en-US');

  if(gridIn>0){
    const headers=en?['Role','Employer','CNY/mo']:['岗位','单位','月薪 / 元'];
    const jobs=en?['Dev','Data','Product','Sales','Design','IT support']:['软件开发','数据分析','产品运营','市场营销','工程设计','技术支持'];
    const types=en?['Private','Foreign','State','Public']:['民企','外企','国企','事业单位'];
    const x=[L,W*.208,leftWidth], y=mid-88;
    headers.forEach((label,i)=>text(label,x[i],y,quiet,s,i===2?'right':'left',gridIn));
    const scan=fade(.12,.55);
    for(let i=0;i<5;i++){
      const [role,kind,salary]=run.input[i], yy=y+33*(i+1);
      line(L,yy-17,leftWidth,yy-17,quiet,gridIn*.18);
      const light=i===2?scan:0;
      [jobs[role],types[kind],salary.toLocaleString('en-US')].forEach((value,j)=>{
        text(value,x[j],yy,light>.5?gold:ivory,s,j===2?'right':'left',gridIn*(.74+.26*light),j===2?mono:font);
      });
    }
    text(en?'One dot per graduate · Follow the ring':'每个点代表一名毕业生，跟随圆环看一条记录',W/2,H-17,quiet,s,'center',gridIn);
  }
  // Orthographic camera. Only the camera and the centers move during clustering.
  const angle=-.82+1.43*fade(2.1,9.98), tilt=.26+.15*Math.sin(t*.66);
  const cos=Math.cos(angle),sin=Math.sin(angle),st=Math.sin(tilt),ct=Math.cos(tilt);
  const scale=Math.min((H-92)/6.55,W/11.3);
  const project=([x,y,z])=>{
    const depth=sin*x+cos*y;
    return [W*.332+scale*(x*cos-y*sin),mid+3-scale*((z-.16)*ct+depth*st),depth*ct-z*st];
  };
  if(scatter>0){
    for(let j=-3;j<=3;j++){
      line(...project([j,-3,-2.28]).slice(0,2),...project([j,3,-2.28]).slice(0,2),quiet,.16*scatter);
      line(...project([-3,j,-2.28]).slice(0,2),...project([3,j,-2.28]).slice(0,2),quiet,.16*scatter);
    }
    for(const x of [-3,3])for(const y of [-3,3]){
      const a=project([x,y,-2.28]),b=project([x,y,2.58]);
      line(a[0],a[1],b[0],b[1],quiet,.12*scatter);
    }
    text(en?'Position reflects similarity across the three inputs':'岗位、单位类型和薪资共同决定点的位置',W/2,H-17,quiet,s,'center',scatter*(1-fade(4.8,5.25)));
  }
  // Lloyd assigns first, then moves each center to the mean of its assigned points.
  const prog=smooth((round-n-.3)/.7);
  const centers=step.c.map((p,i)=>project(p.map((v,j)=>mix(v,next.c[i][j],prog))));
  const focusVector=run.points[focusId];
  const distances=step.c.map((center,g)=>Math.hypot(...center.map((v,j)=>
    mix(v,next.c[g][j],prog)-focusVector[j])));
  const focusGroup=Number(step.l[focusId]);
  const detail=fade(2.9,3.48)*(1-fade(9.76,10.22));
  if(detail>0){
    const x=W*.673, offset=mid-70;
    text(label,x,offset,gold,s,'left',detail);
    const titleA=en?'Coordinates':'三维坐标';
    const titleB=en?'Center distance':'到各簇中心的距离';
    text(titleA,x,offset+27,quiet,s,'left',detail*(1-fade(4.78,5.14)));
    text(titleB,x,offset+27,quiet,s,'left',detail*fade(5.14,5.48));
    palette.forEach((c,i)=>{
      const yy=offset+62+i*31, active=i===focusGroup;
      const rgb=active?c:quiet;
      const xx=x+(compact?40:51);
      text('F'+(i+1),x,yy,quiet,s,'left',detail*(1-fade(4.78,5.14)),mono);
      text(focusVector[i].toFixed(3),R,yy,ivory,s,'right',detail*(1-fade(4.78,5.14)),mono);
      text((en?'C':'簇 ')+i,x,yy,rgb,s,'left',detail*fade(5.14,5.48));
      line(xx,yy,R-56,yy,quiet,.2*detail*fade(5.14,5.48),2);
      line(xx,yy,mix(xx,R-56,distances[i]/3.6),yy,c,detail*fade(5.14,5.48)*(active?1:.55),3);
      text(distances[i].toFixed(2),R,yy,rgb,s,'right',detail*fade(5.14,5.48),mono);
    });
  }
  const legend=fade(5.25,5.56)*show;
  if(legend>0){
    const interval=W*.217;
    palette.forEach((color,i)=>{
      const x=L+5+i*interval;
      dot(x,H-17,3.7,color,legend);
      text((en?'C':'簇')+i+' · '+counts[n][i],x+11,H-17,color,s,'left',legend);
    });
    const label=round>=run.steps.length-1?
      (en?'Silhouette ':'轮廓系数 ')+run.score.toFixed(3):
      (en?'Iteration '+(n+1):'第 '+(n+1)+' 轮');
    text(label,R,H-17,quiet,s,'right',legend);
  }
  const chartL=en?101:58, chartR=R-44;
  const dist=(chartR-chartL)/(rows[0].members.length-1);
  const yRow=row=>mid+(row-2.5)*(H-112)/5;
  if(regroup>0) rows.forEach(({city:id,members},j)=>{
    const yy=yRow(j),a=regroup*show;
    line(chartL-7,yy,chartR+6,yy,quiet,.16*a);
    text(city[id],L,yy,ivory,s,'left',a);
    text(String(members.length),R,yy,ivory,F,'right',a,mono);
  });
  const colorIn=tint*(1-fade(14.45,15));
  const points=run.points.map((p,i)=>{
    const [x,y,z]=project(p);
    const u=W*.79+(i%20-9.5)*gap, v=mid+(Math.floor(i/20)-5.5)*gap;
    const enter=smooth((t-2.02-(i%20)/36)/1.27);
    const toRow=smooth((t-9.92-bins[i][0]*.085)/1.12);
    const g=Number(step.l[i]),color=palette[g];
    const a=mix(mix(u,x,enter),chartL+dist*bins[i][1],toRow);
    const b=mix(mix(v,y,enter),yRow(bins[i][0]),toRow);
    const m=1+.075*z;
    const r=mix(mix(Math.min(2.45,gap*.26),3.1*m,enter),Math.min(dist*.39,3.25),toRow);
    const intensity=mix(.32+.66*smooth((t*1.24-i/total)*3),.85,enter);
    return {a,b,z,r,g,color,intensity,changed:n>0&&step.l[i]!==run.steps[n-1].l[i]};
  });
  const links=tint*(1-fade(9.47,10.12));
  if(links>0){
    for(const pt of points){
      const c=centers[pt.g];
      line(pt.a,pt.b,c[0],c[1],pt.color,links*(pt.changed ? .75 : .126),pt.changed?1.4:.85);
    }
  }
  for(const {a,b,r,color,intensity,changed} of points){
    if(tint>0&&regroup<1)dot(a,b,r*(changed?3.5:2.35),color,(changed ? .23 : .054)*links);
    if(colorIn<1)dot(a,b,r,'#c2d7ed',intensity*(1-colorIn)*show);
    if(colorIn>0)dot(a,b,r,color,intensity*colorIn*show);
  }
  if(links>0)centers.forEach(([x,y],i)=>{
    const c=palette[i];
    dot(x,y,13,c,.16*links);dot(x,y,7.5,c,links);dot(x,y,5.8,'#101112',links);
    line(x-3.3,y,x+3.3,y,ivory,links,1.6);line(x,y-3.3,x,y+3.3,ivory,links,1.6);
  });
  const marked=points[focusId];
  // The ring follows the same row from the source matrix to its final city.
  if(focus>0){
    const radius=8.5+Math.sin(t*3.5)*.8;
    const {a,b}=marked;
    if(gridIn>0){
      line(leftWidth+8,mid+11,leftWidth+18,mid+11,gold,focus*gridIn);
      line(leftWidth+18,mid+11,leftWidth+32,b,gold,focus*gridIn);
      line(leftWidth+32,b,a-radius,b,gold,focus*gridIn);
    }
    if(links>0){
      const c=centers[focusGroup];
      line(a,b,c[0],c[1],ivory,links*.9,1.55);
    }
    ctx.globalAlpha=focus;
    ctx.beginPath();ctx.arc(a,b,radius,0,2*Math.PI);
    ctx.strokeStyle=ivory;ctx.lineWidth=1.3;ctx.stroke();
    dot(a,b,3.4,tint>0?palette[marked.g]:gold,focus);
  }
  ctx.restore();
}

if(typeof module==='object' && module.exports) {
  module.exports={draw,duration}; return;
}
const figure=document.querySelector('.flow');
if(!figure) return;
const canvas=figure.querySelector('canvas'), ctx=canvas.getContext('2d');
const play=figure.querySelector('button'), seek=figure.querySelector('input');
const en=document.documentElement.lang==='en';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frozen=reduced.matches, t=frozen?12.5:.32, frame, previous, visible=false, dragging=false;
function redraw(){
  draw(ctx,canvas.width,canvas.height,t,en);
  seek.value=t;
  seek.style.setProperty('--elapsed',(t*100/duration)+'%');
}
function resize(){
  const dpr=Math.min(3,devicePixelRatio||1);
  canvas.width=Math.round(canvas.clientWidth*dpr);
  canvas.height=Math.round(canvas.clientHeight*dpr);
  if(canvas.width&&canvas.height) redraw();
}
function tick(now){
  if(previous!==undefined)t=(t+Math.min(80,now-previous)/1000)%duration;
  previous=now;
  redraw();
  frame=requestAnimationFrame(tick);
}
function sync(){
  previous=undefined;
  cancelAnimationFrame(frame);
  const label=frozen?(en?'Play animation':'播放动画'):(en?'Pause animation':'暂停动画');
  play.setAttribute('aria-label',label);
  play.title=label;
  play.classList.toggle('stopped',frozen);
  if(visible && !document.hidden && !frozen && !dragging && !document.querySelector('dialog[open]')){
    frame=requestAnimationFrame(tick);
  }
}
play.onclick=()=>{
  if(frozen && reduced.matches && t===12.5)t=0;
  frozen=!frozen;sync();
};
seek.addEventListener('input',()=>{t=Math.max(.32,Math.min(duration-.5,Number(seek.value)));redraw()});
seek.addEventListener('pointerdown',()=>{dragging=true;sync()});
for(const type of ['pointerup','pointercancel','lostpointercapture','blur']){
  seek.addEventListener(type,()=>{dragging=false;sync()});
}
seek.addEventListener('keydown',e=>{
  if(e.key.startsWith('Arrow') || ['Home','End'].includes(e.key)){frozen=true;sync()}
});
reduced.addEventListener('change',()=>{
  frozen=reduced.matches;t=frozen?12.5:0;redraw();sync();
});
document.addEventListener('visibilitychange',sync);
document.querySelectorAll('dialog').forEach(el=>new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['open']}));
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting && entry.intersectionRatio>.32;
  figure.classList.toggle('inView',visible);
  sync();
},{threshold:[0,.33]}).observe(canvas);
resize();sync();
})();
