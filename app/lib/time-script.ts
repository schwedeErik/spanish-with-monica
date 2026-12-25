// Runs in <head> before the first paint, so visitors never see the wrong time of day.
// Evening starts when it gets dark in Oaxaca, unless the visitor picked a time themselves.
export const TIME_SCRIPT = `(function(){var r=document.documentElement,t=null;try{t=sessionStorage.getItem("time")}catch(e){}
try{if(t!=="day"&&t!=="dusk"){var h=+new Intl.DateTimeFormat("en-US",{timeZone:"America/Mexico_City",hour:"numeric",hourCycle:"h23"}).format(new Date());t=h>=18||h<6?"dusk":"day"}
r.dataset.time=t;if(t==="day"&&!document.hidden&&!/oaxaca/.test(location.pathname)&&!matchMedia("(prefers-reduced-motion: reduce)").matches)r.classList.add("sketch")}catch(e){}})()`;
