const $ = id => document.getElementById(id);
function showError(message){const n=$("notice");n.textContent=message;n.classList.remove("hidden");setTimeout(()=>n.classList.add("hidden"),6500)}
function unwrap(data){if(data==null)return [];if(Array.isArray(data))return data;for(const k of ["services","accounts","data","results","items"])if(Array.isArray(data[k]))return data[k];return [data]}
function renderTable(target, data, preferred){
  const rows=unwrap(data);
  if(!rows.length){$(target).textContent="No records returned.";return}
  const keys=preferred.filter(k=>rows.some(x=>x && Object.prototype.hasOwnProperty.call(x,k)));
  const cols=keys.length?keys:Object.keys(rows[0]||{}).slice(0,6);
  if(!cols.length){$(target).textContent=JSON.stringify(data,null,2);return}
  const table=document.createElement("table");table.className="data-table";
  const thead=document.createElement("thead"),tr=document.createElement("tr");
  cols.forEach(k=>{const th=document.createElement("th");th.textContent=k;tr.appendChild(th)});thead.appendChild(tr);table.appendChild(thead);
  const tbody=document.createElement("tbody");
  rows.slice(0,100).forEach(row=>{const r=document.createElement("tr");cols.forEach(k=>{const td=document.createElement("td");const v=row?.[k];td.textContent=typeof v==="object"?JSON.stringify(v):String(v??"—");r.appendChild(td)});tbody.appendChild(r)});
  table.appendChild(tbody);$(target).replaceChildren(table);
}
async function get(path){const r=await fetch(path);const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");return d}
async function load(){
  $("apiStatus").textContent="Checking…";$("apiHint").textContent="Connecting to PR.SOCIAL";
  const tasks=await Promise.allSettled([get("/api/health"),get("/api/services"),get("/api/accounts"),get("/api/account-limits")]);
  const [health,services,accounts,limits]=tasks;
  if(health.status==="fulfilled"){$("apiStatus").textContent="Online";$("apiStatus").style.color="var(--green)";$("apiHint").textContent="Health check passed"}
  else{$("apiStatus").textContent="Unavailable";$("apiStatus").style.color="#ff8c8c";$("apiHint").textContent=health.reason.message;showError(health.reason.message)}
  if(services.status==="fulfilled"){const rows=unwrap(services.value);$("serviceCount").textContent=rows.length;renderTable("servicesView",services.value,["service_id","id","name","title","available","description"])}
  else{$("serviceCount").textContent="—";$("servicesView").textContent=services.reason.message}
  if(accounts.status==="fulfilled"){const rows=unwrap(accounts.value);$("accountCount").textContent=rows.length;renderTable("accountsView",accounts.value,["username","account","status","active","id"])}
  else{$("accountCount").textContent="—";$("accountsView").textContent=accounts.reason.message}
  if(limits.status==="fulfilled"){const d=limits.value;const text=JSON.stringify(d);const m=text.match(/(?:accounts|limit)[^0-9]{0,20}(\\d+)/i);$("accountLimit").textContent=m?m[1]:"Available";}else $("accountLimit").textContent="—";
}
$("refresh").addEventListener("click",load);
$("linkForm").addEventListener("submit",async e=>{e.preventDefault();const out=$("linkResult");try{const payload=JSON.parse($("payload").value||"{}");const r=await fetch("/api/accounts/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const text=await r.text(); const d=JSON.parse(text);if(!r.ok)throw new Error(d.error||"Request failed");out.textContent=JSON.stringify(d,null,2);out.classList.remove("hidden");load()}catch(err){showError(err.message)}});
load();
