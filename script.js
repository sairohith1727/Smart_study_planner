const KEY="studyflow_professional_tasks";
const $=id=>document.getElementById(id);
let tasks=loadTasks();
function loadTasks(){try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
function save(){localStorage.setItem(KEY,JSON.stringify(tasks))}
function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function isLate(t){return !t.completed&&t.dueDate<today()}
function safe(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dateLabel(v){return new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric"}).format(new Date(v+"T00:00:00"))}
function showPlanner(){ $("welcomeView").classList.add("d-none");$("plannerView").classList.remove("d-none");render();window.scrollTo({top:0,behavior:"smooth"})}
function showHome(){ $("plannerView").classList.add("d-none");$("welcomeView").classList.remove("d-none");window.scrollTo({top:0,behavior:"smooth"})}
$("startButton").addEventListener("click",showPlanner);$("navStart").addEventListener("click",showPlanner);$("backHome").addEventListener("click",showHome);$("brandHome").addEventListener("click",e=>{e.preventDefault();showHome()});
$("todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
$("dueDate").min=today();
function stats(){const total=tasks.length,done=tasks.filter(t=>t.completed).length,late=tasks.filter(isLate).length,pct=total?Math.round(done/total*100):0;$("totalCount").textContent=total;$("completedCount").textContent=done;$("pendingCount").textContent=total-done;$("overdueCount").textContent=late;$("progressText").textContent=pct+"%";$("progressBar").style.width=pct+"%"}
function filtered(){const q=$("searchInput").value.trim().toLowerCase(),f=$("filterSelect").value;return tasks.filter(t=>(t.title+" "+t.subject).toLowerCase().includes(q)&&(f==="All"||(f==="Pending"&&!t.completed)||(f==="Completed"&&t.completed)||(f==="Overdue"&&isLate(t)))).sort((a,b)=>Number(a.completed)-Number(b.completed)||a.dueDate.localeCompare(b.dueDate))}
function render(){const list=$("taskList"),items=filtered();list.innerHTML="";$("emptyState").classList.toggle("d-none",items.length>0);if(items.length===0){$("emptyState").querySelector("h3").textContent=tasks.length?"No matching tasks":"Your planner is ready";$("emptyState").querySelector("p").textContent=tasks.length?"Try another search or filter.":"Add your first task to get started."}
items.forEach(t=>{const el=document.createElement("article");el.className="task-item"+(t.completed?" is-complete":"");el.innerHTML=`<input class="task-check" type="checkbox" aria-label="Mark task complete" data-action="toggle" data-id="${t.id}" ${t.completed?"checked":""}><div class="task-main"><p class="task-title">${safe(t.title)}</p><div class="task-meta"><span>${safe(t.subject)}</span><span class="${isLate(t)?"overdue-label":""}">${isLate(t)?"Overdue · ":"Due · "}${dateLabel(t.dueDate)}</span></div></div><span class="priority ${t.priority}">${t.priority}</span><button class="delete-btn" type="button" title="Delete task" data-action="delete" data-id="${t.id}">✕</button>`;list.appendChild(el)});stats()}
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const title=$("taskTitle").value.trim(),subject=$("subject").value.trim(),dueDate=$("dueDate").value;if(!title||!subject||!dueDate)return;if(dueDate<today()){alert("Please choose today or a future date.");return}tasks.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title,subject,dueDate,priority:$("priority").value,completed:false});save();$("taskForm").reset();$("dueDate").min=today();render();$("taskTitle").focus()});
$("taskList").addEventListener("change",e=>{const c=e.target.closest('[data-action="toggle"]');if(!c)return;const t=tasks.find(x=>x.id===c.dataset.id);if(t){t.completed=c.checked;save();render()}});
$("taskList").addEventListener("click",e=>{const b=e.target.closest('[data-action="delete"]');if(!b)return;tasks=tasks.filter(t=>t.id!==b.dataset.id);save();render()});
$("searchInput").addEventListener("input",render);$("filterSelect").addEventListener("change",render);render();
