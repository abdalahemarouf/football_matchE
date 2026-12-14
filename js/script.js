/*
  Démo sans base de données.
  Les données sont conservées dans le navigateur (localStorage) uniquement.
  Pour une vraie application publique avec données partagées et admin sécurisé,
  il faudra un serveur/backend.
*/
const STORAGE_KEY = "footballMatchDemo_v1";
const ADMIN_CODE = "admin2026"; // Change ce code pour tes essais (pas sécurisé sur un site public).
let isAdmin = false;

const defaultData = { matches: [], players: [], posts: [] };
function loadData() {
  try { return {...defaultData, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")}; }
  catch { return {...defaultData}; }
}
let data = loadData();
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); }
function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function dateLabel(value) {
  if (!value) return "Date non précisée";
  const d = new Date(value + "T00:00:00");
  return d.toLocaleDateString("fr-FR", {day:"2-digit",month:"long",year:"numeric"});
}
function empty(text) { return `<div class="empty">${text}</div>`; }
function deleteButton(type, id) {
  return isAdmin ? `<button class="delete-btn" data-delete="${type}" data-id="${id}">Supprimer</button>` : "";
}
function render() {
  document.getElementById("matchCount").textContent = `${data.matches.length} match${data.matches.length>1?"s":""}`;
  document.getElementById("playerCount").textContent = `${data.players.length} joueur${data.players.length>1?"s":""}`;
  document.getElementById("postCount").textContent = `${data.posts.length} publication${data.posts.length>1?"s":""}`;

  const matches = [...data.matches].sort((a,b) => a.date.localeCompare(b.date));
  document.getElementById("matchesList").innerHTML = matches.length ? matches.map(m => `
    <article class="match-card">
      <div class="match-top"><span class="tag">${esc(m.type)}</span>${deleteButton("matches",m.id)}</div>
      <div class="versus"><div class="team">${esc(m.team1)}</div><div class="vs">VS</div><div class="team">${esc(m.team2)}</div></div>
      <div class="meta"><span>📅 ${dateLabel(m.date)}</span><span>📍 ${esc(m.place)}</span></div>
    </article>`).join("") : empty("Aucun match pour le moment. Propose le premier match !");

  document.getElementById("playersList").innerHTML = data.players.length ? data.players.map(p => `
    <div class="player"><div class="avatar">${esc(p.name.trim().charAt(0).toUpperCase())}</div>
      <div><strong>${esc(p.name)}</strong><small>${esc(p.team || "Joueur")}</small></div>${deleteButton("players",p.id)}
    </div>`).join("") : empty("Aucun joueur inscrit pour le moment.");

  const posts = [...data.posts].reverse();
  document.getElementById("postsList").innerHTML = posts.length ? posts.map(p => `
    <article class="post-card">
      <div class="post-head"><div class="avatar">${esc(p.author.trim().charAt(0).toUpperCase())}</div>
        <div><strong>${esc(p.author)}</strong><small>${new Date(p.created).toLocaleString("fr-FR")}</small></div>
        ${deleteButton("posts",p.id)}
      </div><p>${esc(p.content)}</p>
    </article>`).join("") : empty("Aucune publication. Sois le premier à partager une nouvelle !");
  document.getElementById("adminBtn").textContent = isAdmin ? "Mode Admin activé" : "Espace Admin";
  document.getElementById("adminBtn").classList.toggle("admin-on",isAdmin);
}
function notify(message) {
  const n=document.getElementById("notice"); n.textContent=message; n.classList.add("show");
  setTimeout(()=>n.classList.remove("show"),2200);
}
document.getElementById("matchForm").addEventListener("submit", e => {
  e.preventDefault(); const f=new FormData(e.currentTarget);
  data.matches.push({id:crypto.randomUUID(),team1:f.get("team1").trim(),team2:f.get("team2").trim(),date:f.get("date"),place:f.get("place").trim(),type:f.get("type")});
  e.currentTarget.reset(); save(); notify("Match ajouté !");
});
document.getElementById("playerForm").addEventListener("submit", e => {
  e.preventDefault(); const f=new FormData(e.currentTarget), name=f.get("name").trim();
  if(data.players.some(p=>p.name.toLowerCase()===name.toLowerCase())) return notify("Ce joueur existe déjà.");
  data.players.push({id:crypto.randomUUID(),name,team:f.get("team").trim()});
  e.currentTarget.reset(); save(); notify("Bienvenue dans l'équipe !");
});
document.getElementById("postForm").addEventListener("submit", e => {
  e.preventDefault(); const f=new FormData(e.currentTarget);
  data.posts.push({id:crypto.randomUUID(),author:f.get("author").trim(),content:f.get("content").trim(),created:new Date().toISOString()});
  e.currentTarget.reset(); save(); notify("Publication ajoutée !");
});
document.getElementById("adminBtn").addEventListener("click", () => {
  if(isAdmin) { isAdmin=false; render(); notify("Mode Admin désactivé."); return; }
  const code=prompt("Entre le code Admin :");
  if(code===ADMIN_CODE) { isAdmin=true; render(); notify("Mode Admin activé."); }
  else if(code!==null) notify("Code incorrect.");
});
document.addEventListener("click", e => {
  const btn=e.target.closest("[data-delete]"); if(!btn) return;
  if(!isAdmin) return;
  const type=btn.dataset.delete, id=btn.dataset.id;
  if(!confirm("Confirmer la suppression ?")) return;
  data[type]=data[type].filter(item=>item.id!==id); save(); notify("Élément supprimé.");
});
render();
