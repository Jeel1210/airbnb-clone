/** node scratchpad/rle.mjs <N> <rle> — render an alpha-RLE bitmap as ASCII. */
const N=+process.argv[2], r=process.argv[3].split(',').map(Number);
const px=new Uint8Array(N*N); let p=0,v=0;
for(const len of r){ if(v) px.fill(1,p,p+len); p+=len; v^=1; }
let hdr='    '; for(let x=0;x<N;x++) hdr+= x%10===0?String(x/10%10):(x%5===0?'+':'.');
console.log(hdr);
for(let y=0;y<N;y++){let s='';for(let x=0;x<N;x++)s+=px[y*N+x]?'#':'.';console.log(String(y).padStart(3)+' '+s);}
