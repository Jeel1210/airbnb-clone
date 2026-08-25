window.__L={"Romantic Jacuzzi 1BHK Candolim | Mirashya UG10": [0, 121, 596, 30, 26, 500, 30], "Share": [993.8, 129, 38.5, 18, 14, 500, 18], "Save": [1078.3, 129, 31.7, 18, 14, 500, 18], "Show all 50 amenities": [0, 2185.6, 209.5, 48, 16, 500, 20], "Show more": [600, 3517.5, 78.1, 21, 15, 500, 21], "Reserve": [1026.5, -54, 93.5, 40, 14, 500, 20], "Message host": [388, 5342.3, 146.8, 48, 15, 500, 20], "Meet your host": [0, 4978.9, 1120, 26, 22, 500, 26], "Things to know": [0, 5541.3, 1120, 26, 22, 500, 26], "What this place offers": [0, 1887.6, 652, 26, 22, 500, 26], "Where you'll sleep": [0, 1503.2, 652, 26, 22, 500, 26], "5 nights in Candolim": [0, 2298.6, 652, 31.5, 22, 500, 31.5], "Response rate: 100%": [388, 5276.3, 732, 24, 15, 400, 24], "Responds within an hour": [388, 5300.3, 732, 24, 15, 400, 24], "Co-Hosts": [388, 5028.9, 732, 25.7, 18, 500, 25.7], "Host details": [388, 5234.6, 732, 25.7, 18, 500, 25.7], "Candolim, Goa, India": [0, 4177.7, 1120, 22.9, 16, 400, 22.9], "Guest favourite": [0, 2935.2, 1120, 31.5, 22, 500, 31.5], "Cleanliness": [236.2, 3097.2, 101.9, 20, 14, 500, 20], "Accuracy": [387.1, 3097.2, 101.9, 20, 14, 500, 20], "Check-in": [538, 3097.2, 101.9, 20, 14, 500, 20], "Communication": [688.8, 3097.2, 105.4, 20, 14, 500, 20], "Location": [226.5, -66, 73.4, 64, 14, 500, 20], "Value": [994.1, 3097.2, 101.9, 20, 14, 500, 20], "Overall rating": [24, 3097.2, 163.2, 20, 14, 500, 20], "Years hosting": [237.9, 5232, 78, 17.2, 12, 400, 17.2], "Reviews": [152.7, -66, 69.8, 64, 14, 500, 20], "Rating": [237.9, 5165.2, 78, 17.2, 12, 400, 17.2], "Host": [25, 5243.3, 190.9, 18.6, 13, 400, 18.6], "Show all 19 reviews": [0, 3982.7, 189.6, 48, 16, 500, 20]};
const base=document.getElementById('photos').getBoundingClientRect().x;
const out={};
for(const el of document.querySelectorAll('body *')){if(el.children.length)continue;
 const t=(el.textContent||'').trim().replace(/\s+/g,' ');if(!t||t.length>60)continue;
 const r=el.getBoundingClientRect();if(!r.width&&!r.height)continue;if(out[t])continue;
 const c=window.__gcs(el);
 out[t]=[Math.round((r.x-base)*10)/10,Math.round((r.y+scrollY)*10)/10,Math.round(r.width*10)/10,Math.round(r.height*10)/10,parseFloat(c.fontSize),parseInt(c.fontWeight),Math.round(parseFloat(c.lineHeight)*10)/10||0];}
const d=[];
for(const k of Object.keys(window.__L)){const a=window.__L[k],b=out[k];
 if(!b){d.push(k.slice(0,18)+':MISS');continue;}
 const p=[];
 if(Math.abs(a[0]-b[0])>1.5)p.push('x'+a[0]+'>'+b[0]);
 if(Math.abs(a[3]-b[3])>1.5)p.push('h'+a[3]+'>'+b[3]);
 if(a[4]!==b[4])p.push('fs'+a[4]+'>'+b[4]);
 if(a[5]!==b[5])p.push('fw'+a[5]+'>'+b[5]);
 if(Math.abs(a[6]-b[6])>0.6)p.push('lh'+a[6]+'>'+b[6]);
 if(p.length)d.push(k.slice(0,18)+':'+p.join(','));}
d.join(' | ').slice(0,900)