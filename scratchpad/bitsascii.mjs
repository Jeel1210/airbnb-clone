const hex = process.argv[2], N = 48;
const on = (x,y) => { const p=y*N+x; return (parseInt(hex[p>>2],16) >> (3-(p&3))) & 1; };
for (let y=0;y<N;y++){ let s=''; for(let x=0;x<N;x++) s += on(x,y)?'#':'.'; console.log(String(y).padStart(2)+' '+s); }
console.log('   '+Array.from({length:N},(_,i)=>i%10).join(''));
