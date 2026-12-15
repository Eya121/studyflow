

const JOURS_PROCHE = 7;        

const examens = lireExamens();

const examensAVenir = examens.filter(function (examen) {
  return joursRestants(examen.date) >= 0;
});



document.getElementById("stat-total").textContent = examens.length;

const nbProches = examensAVenir.filter(function (examen) {
  return joursRestants(examen.date) < JOURS_PROCHE;
}).length;
document.getElementById("stat-urgent").textContent = nbProches;

let totalChapitres = 0;
let chapitresFaits = 0;
examensAVenir.forEach(function (examen) {
  totalChapitres += examen.chapitres.length;
  chapitresFaits += examen.chapitres.filter(function (c) { return c.fait; }).length;
});
const progressionGlobale = (totalChapitres === 0) ? 0 : Math.round((chapitresFaits / totalChapitres) * 100);
document.getElementById("stat-progress").textContent = progressionGlobale + " %";



if (examensAVenir.length > 0) {
  // On trie par date et on prend le premier
  examensAVenir.sort(function (a, b) { return a.date.localeCompare(b.date); });
  const prochain = examensAVenir[0];

  const jours = joursRestants(prochain.date);
  const progression = calculerProgression(prochain);

  document.getElementById("prochain-examen").innerHTML =
    '<div class="card">' +
      '<div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start mb-2">' +
          '<h3 class="h5 mb-0">' + echapper(prochain.matiere) + '</h3>' +
          '<span class="badge ' + classeBadge(jours) + '">' + texteBadge(jours) + '</span>' +
        '</div>' +
        '<p class="text-muted small mb-3">' +
          formaterDate(prochain.date) + ' - Difficulté : ' + prochain.difficulte +
        '</p>' +
        '<p class="small mb-1">Progression : ' + progression + ' %</p>' +
        '<div class="progress mb-3">' +
          '<div class="progress-bar" role="progressbar" style="width: ' + progression + '%"></div>' +
        '</div>' +
        '<a href="planning.html" class="btn btn-studyflow btn-sm">Voir le planning</a>' +
      '</div>' +
    '</div>';
} else if (examens.length > 0) {
  document.getElementById("prochain-examen").innerHTML =
    '<p class="text-muted">Aucun examen à venir.</p>';
}