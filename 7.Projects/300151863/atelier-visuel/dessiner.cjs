// Illustrations vectorielles originales de TravelMate.
const {Resvg}=require('@resvg/resvg-js');
const fs=require('fs');
const dir='b300151863/App_Resources/Android/src/main/res/drawable-nodpi/';
fs.mkdirSync(dir,{recursive:true});
function png(name,w,h,body) {
 const src='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
 fs.writeFileSync(dir+name+'.png',new Resvg(src).render().asPng());
}
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const colors=['#163759','#008680','#ffffff'];
const icons={
 home:'M3 10L12 3 21 10V20H15V14H9V20H3Z',
 compass:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M16 8L13.5 13.5 8 16 10.5 10.5Z',
 heart:'M12 21L4 13C-2 6 7 0 12 7C17 0 26 6 20 13Z',
 bag:'M5 7H19Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18V9Q3 7 5 7 M9 7V4H15V7 M8 10V17 M16 10V17',
 user:'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8 M4 21C4 12 20 12 20 21',
 plane:'M2 11L22 2 14 22 10 14Z M10 14L22 2'
};
for(const [n,d] of Object.entries(icons))for(let i=0;i<2;i++)
 png('tm_'+n+i,72,72,'<path transform="scale(3)" d="'+d+'" stroke="'+colors[i]+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/>');
png('tm_logo',144,144,rect(0,0,144,144,'#017e79',38)+'<path transform="translate(20 20) scale(4.3)" d="'+icons.plane+'" stroke="white" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"/>');
const sky=(a,b)=>'<defs><linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+rect(0,0,720,360,'url(#sky)');
const shade='<defs><linearGradient id="sea" x2="0%" y2="100%"><stop offset=".32" stop-color="#091f39" stop-opacity="0"/><stop offset="1" stop-color="#071f37" stop-opacity=".94"/></linearGradient></defs>'+rect(0,0,720,360,'url(#sea)');
const clouds=(c)=>repeat(12,i=>rect((i*197)%680,27+(i*31)%120,38+(i%5)*22,3+(i%2)*4,c,6));
const water=(c)=>rect(0,230,720,130,c)+repeat(82,i=>rect((i*83)%706,237+i*19%120,8+i*17%60,1+i%3,'#ffffff55',2));
const trees=(x,y,size)=>'<g transform="translate('+x+' '+y+') scale('+size+')">'+path('M0 0L-16 34H-9L-22 53H-12L-26 76H26L12 53H22L9 34H16Z','#103247')+'</g>';
let tower=rect(539,34,4,225,'#372c48')+dot(541,29,4,'#54384b');
for(let j=0;j<4;j++){
 const w=40+7*j,y=77+j*41;
 tower+=rect(541-w,y,2*w,51,'#a53532')+repeat(7,k=>rect(544-w+k*(w*2-10)/7,y+10,6,21,'#ffba6f'))+path('M'+(541-w-30)+' '+(y+10)+' q20 9 '+(w+30)+' -28 q'+w+' 32 '+(w+30)+' 28 l-15 12 h-'+(w*2+30)+'Z','#2a2d47');
}
png('tm_jp',720,360,sky('#ff9b82','#ffefbd')+dot(345,98,59,'#fff1cd')+clouds('#fff5dd8a')+
 path('M0 221L110 168 218 68 245 68 367 191 485 225Z','#586292')+
 path('M166 116L218 68H245L298 123 251 101 248 115 220 97 197 117 205 99Z','#fff6ee')+
 path('M0 205Q80 150 179 203T363 198T576 190T720 174V260H0Z','#43547b')+
 water('#697aa3')+tower+repeat(13,i=>trees(403+i*27,185-(i*13)%85,1.05+(i%4)*.35))+
 path('M0 0L75 21 112 62 184 79 96 70 40 35 0 31Z','#48354e')+
 repeat(58,i=>dot(i*47%195,Math.sin(i)*21+(i*47%195)*.37,i%13+5,['#f67385','#ffb4ad','#ffe0ca'][i%3]))+shade);
let town='';
for(let i=0;i<9;i++){
 let x=330+i*50,y=110+(i*37)%84;
 town+=rect(x,y,64,153,i%2?'#fff9e7':'#e8f4ed')+rect(x+48,y,16,153,'#a5c8cd')+rect(x+9,y+18,15,30,'#175994',7);
}
png('tm_tn',720,360,sky('#4ab5d5','#fcf4c8')+dot(195,105,55,'#fff2c8')+clouds('#ffffffe0')+water('#00aeb1')+
 path('M0 209Q84 181 137 195T322 194L407 219H0Z','#457a99')+rect(0,219,369,18,'#28bfc2')+town+
 dot(499,123,44,'#006baf')+rect(441,123,113,145,'#fffdf2')+rect(476,158,42,103,'#115c91',21)+
 path('M655 0H720V360H627L641 87Z','#124155')+repeat(47,i=>dot(610+i*37%115,i*23%153,i%13+7,['#ef5178','#b22e61','#ff8e94'][i%3]))+shade);
png('tm_ca',720,360,sky('#67bdca','#ffdda5')+dot(480,91,55,'#fff1cf')+clouds('#fffae2b0')+
 path('M0 205L134 85 208 142 343 18 522 175 615 71 720 155V244H0Z','#47678a')+
 path('M226 125L343 18 447 109 368 71 388 105 332 73 306 98 307 74Z M554 139L615 71 672 117 617 99Z','#fff9ed')+
 path('M0 155L197 223 398 138 493 191 720 125V253H0Z','#156271')+water('#27b7b0')+
 repeat(17,i=>trees(i*19,137+i*7,1.8-i*.085))+repeat(12,i=>trees(720-i*19,96+i*13,2.4-i*.15))+shade);

