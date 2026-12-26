const p=new URLSearchParams(location.search),i=document.getElementById('i'),b=document.body.style;b.background=p.get('bg');b.color=p.get('ink');b.setProperty('--h',p.get('hot'));i.placeholder=p.get('ph');i.focus();
i.onkeydown=e=>{if(e.key==='Enter')q.send(i.value);if(e.key==='Escape')q.send('')};
