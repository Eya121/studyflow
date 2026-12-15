/* StudyFlow - planning.js : planning jour par jour (utilise storage.js) */

const zoneFiltres = document.getElementById("filtres");
const zoneJours = document.getElementById("liste-jours");
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
let filtre = "toutes";   // "toutes" ou l'identifiant d'un examen

// Révisions d'un examen : chapitres répartis jusqu'à la veille, puis révision finale (index -1)
function revisions(examen) {
  const jours = joursRestants(examen.date);
  const liste = examen.chapitres.map(function (chapitre, i) {
    const decalage = (jours > 1) ? Math.floor(i * (jours - 1) / examen.chapitres.length) : 0;
    return { date: ajouterJours(dateAujourdhui(), decalage), examen: examen, index: i };
  });
  if (jours >= 2) {
    liste.push({ date: ajouterJours(dateAujourdhui(), jours - 1), examen: examen, index: -1 });
  }
  return liste;
}

// HTML d'une ligne du planning
function creerLigne(r, couleur) {
  const ex = r.examen;
  const matiere = "<strong>" + echapper(ex.matiere) + "</strong>";
  const point = '<span class="point ' + couleur + '"></span>';
  const veille = (r.index === -1 || joursRestants(ex.date) === 1) ? ' <span class="etiquette-veille">Veille de l\'examen</span>' : "";

  if (r.index === -1) {
    return '<div class="chapitre"><span class="case-vide"></span>' + point + matiere + " : Révision finale" + veille + "</div>";
  }
  const c = ex.chapitres[r.index];
  return '<label class="chapitre"><input type="checkbox" class="form-check-input mt-0 case-planning" ' + (c.fait ? "checked" : "") +
         ' data-id="' + ex.id + '" data-index="' + r.index + '">' + point +
         '<span class="' + (c.fait ? "fait" : "") + '">' + matiere + " : " + echapper(c.nom) + "</span>" + veille + "</label>";
}

function afficherPlanning() {
  const tous = lireExamens();
  const aVenir = tous.filter(function (e) { return joursRestants(e.date) >= 1; })
                     .sort(function (a, b) { return a.date.localeCompare(b.date); });

  let choisis = aVenir.filter(function (e) { return filtre === "toutes" || String(e.id) === filtre; });
  if (choisis.length === 0) {              // le filtre ne correspond plus à rien
    filtre = "toutes";
    choisis = aVenir;
  }

  // Boutons de filtre
  let boutons = '<button type="button" class="btn btn-outline-secondary btn-sm btn-filtre' + (filtre === "toutes" ? " actif" : "") + '" data-matiere="toutes">Toutes les matières</button>';
  aVenir.forEach(function (e) {
    boutons += '<button type="button" class="btn btn-outline-secondary btn-sm btn-filtre' + (String(e.id) === filtre ? " actif" : "") +
               '" data-matiere="' + e.id + '">' + echapper(e.matiere) + "</button>";
  });
  zoneFiltres.innerHTML = boutons;

  // Statistiques
  let total = 0, faits = 0;
  choisis.forEach(function (e) {
    total += e.chapitres.length;
    faits += e.chapitres.filter(function (c) { return c.fait; }).length;
  });
  const pct = total === 0 ? 0 : Math.round(faits / total * 100);
  const premier = choisis.length > 0 ? joursRestants(choisis[0].date) : null;
  document.getElementById("stat-jours").textContent = premier === null ? "-" : premier + (premier === 1 ? " jour" : " jours");
  document.getElementById("stat-chapitres").textContent = faits + " / " + total;
  document.getElementById("stat-pourcentage").textContent = pct + " %";
  document.getElementById("barre-progression").style.width = pct + "%";

  // Regroupement par jour : { "2026-12-10": [...], ... }
  const parJour = {};
  choisis.forEach(function (e) {
    revisions(e).forEach(function (r) {
      parJour[r.date] = (parJour[r.date] || []).concat(r);
    });
  });

  // Une carte par jour
  let html = "";
  Object.keys(parJour).sort().forEach(function (date) {
    const morceaux = date.split("-");
    let lignes = "";
    parJour[date].forEach(function (r) {
      lignes += creerLigne(r, "matiere-" + (tous.indexOf(r.examen) % 4));
    });
    html += '<div class="jour-carte' + (date === dateAujourdhui() ? " jour-aujourdhui" : "") + '">' +
              '<div class="jour-date"><strong>' + Number(morceaux[2]) + "</strong><span>" + MOIS[morceaux[1] - 1] + "</span></div>" +
              '<div class="jour-contenu">' + lignes + "</div></div>";
  });
  zoneJours.innerHTML = html || '<p class="text-muted">Aucun planning. Ajoutez d\'abord un examen.</p>';
}

// Clic sur un filtre
zoneFiltres.addEventListener("click", function (evenement) {
  if (evenement.target.classList.contains("btn-filtre")) {
    filtre = evenement.target.dataset.matiere;
    afficherPlanning();
  }
});

// Clic sur une case à cocher : on enregistre et on réaffiche
zoneJours.addEventListener("change", function (evenement) {
  if (evenement.target.classList.contains("case-planning")) {
    const examens = lireExamens();
    const examen = examens.find(function (e) { return e.id === Number(evenement.target.dataset.id); });
    examen.chapitres[Number(evenement.target.dataset.index)].fait = evenement.target.checked;
    sauvegarderExamens(examens);
    afficherPlanning();
  }
});

afficherPlanning();