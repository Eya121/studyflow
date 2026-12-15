
const formulaire = document.getElementById("form-examen");
const champMatiere = document.getElementById("matiere");
const champDate = document.getElementById("date");
const champDifficulte = document.getElementById("difficulte");
const champChapitres = document.getElementById("chapitres");
const messageSucces = document.getElementById("message-succes");
const listeExamens = document.getElementById("liste-examens");

const JOURS_MAX = 365;

champDate.min = dateAujourdhui();
champDate.max = ajouterJours(dateAujourdhui(), JOURS_MAX);


function afficherErreur(champ, idErreur, message) {
  champ.classList.add("is-invalid");
  document.getElementById(idErreur).textContent = message;
}

function effacerErreurs() {
  const champs = [champMatiere, champDate, champDifficulte, champChapitres];
  champs.forEach(function (champ) {
    champ.classList.remove("is-invalid");
  });
}

function lireChapitres() {
  return champChapitres.value
    .split("\n")                                   // une ligne = un chapitre
    .map(function (ligne) { return ligne.trim(); })  // on enlève les espaces autour
    .filter(function (ligne) { return ligne !== ""; });   // on enlève les lignes vides
}

function validerFormulaire() {
  let valide = true;
  effacerErreurs();

  if (champMatiere.value.trim().length < 2) {
    afficherErreur(champMatiere, "erreur-matiere", "La matière est obligatoire (2 caractères minimum).");
    valide = false;
  }

  if (champDate.value === "") {
    afficherErreur(champDate, "erreur-date", "La date de l'examen est obligatoire.");
    valide = false;
  } else if (joursRestants(champDate.value) < 0) {
    afficherErreur(champDate, "erreur-date", "La date ne peut pas être dans le passé.");
    valide = false;
  } else if (joursRestants(champDate.value) > JOURS_MAX) {
    afficherErreur(champDate, "erreur-date", "La date est trop lointaine (maximum un an). Vérifiez l'année.");
    valide = false;
  }

  if (champDifficulte.value === "") {
    afficherErreur(champDifficulte, "erreur-difficulte", "Choisissez un niveau de difficulté.");
    valide = false;
  }

  if (lireChapitres().length === 0) {
    afficherErreur(champChapitres, "erreur-chapitres", "Ajoutez au moins un chapitre (un par ligne).");
    valide = false;
  }

  return valide;
}




formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();          

  if (!validerFormulaire()) {
    return;                            
  }

  // Chaque chapitre devient un objet { nom, fait }
  const chapitres = lireChapitres().map(function (nom) {
    return { nom: nom, fait: false };
  });

  // L'examen complet
  const examen = {
    id: Date.now(),                    // identifiant unique (l'heure en millisecondes)
    matiere: champMatiere.value.trim(),
    date: champDate.value,
    difficulte: champDifficulte.value,
    chapitres: chapitres
  };

  const examens = lireExamens();
  examens.push(examen);
  sauvegarderExamens(examens);

  formulaire.reset();                  
  afficherMessageSucces();
  afficherExamens();
});

function afficherMessageSucces() {
  messageSucces.classList.remove("d-none");
  setTimeout(function () {
    messageSucces.classList.add("d-none");
  }, 3000);
}



function creerCarte(examen) {
  const jours = joursRestants(examen.date);
  const progression = calculerProgression(examen);

  const classe = jours < 0 ? "bg-secondary" : classeBadge(jours);

  let htmlChapitres = "";
  examen.chapitres.forEach(function (chapitre, index) {
    const cochee = chapitre.fait ? "checked" : "";
    const styleFait = chapitre.fait ? "fait" : "";
    htmlChapitres +=
      '<div class="form-check">' +
        '<input class="form-check-input case-chapitre" type="checkbox" ' + cochee +
        ' id="ch-' + examen.id + '-' + index + '"' +
        ' data-id="' + examen.id + '" data-index="' + index + '">' +
        '<label class="form-check-label ' + styleFait + '" for="ch-' + examen.id + '-' + index + '">' +
          echapper(chapitre.nom) +
        '</label>' +
      '</div>';
  });

  return (
    '<div class="col-12 col-md-6">' +
      '<div class="card h-100">' +
        '<div class="card-body">' +
          '<div class="d-flex justify-content-between align-items-start mb-2">' +
            '<h3 class="h5 mb-0">' + echapper(examen.matiere) + '</h3>' +
            '<span class="badge ' + classe + '">' + texteBadge(jours) + '</span>' +
          '</div>' +
          '<p class="text-muted small mb-3">' +
            formaterDate(examen.date) + ' - Difficulté : ' + examen.difficulte +
          '</p>' +
          '<p class="small mb-1">Progression : ' + progression + ' %</p>' +
          '<div class="progress mb-3">' +
            '<div class="progress-bar" role="progressbar" style="width: ' + progression + '%"></div>' +
          '</div>' +
          htmlChapitres +
          '<button type="button" class="btn btn-outline-danger btn-sm mt-3 bouton-supprimer" ' +
            'data-id="' + examen.id + '">Supprimer</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

function afficherExamens() {
  const examens = lireExamens();

  if (examens.length === 0) {
    listeExamens.innerHTML = '<p class="text-muted">Aucun examen enregistré.</p>';
    return;
  }

  examens.sort(function (a, b) {
    return a.date.localeCompare(b.date);
  });

  let html = "";
  examens.forEach(function (examen) {
    html += creerCarte(examen);
  });
  listeExamens.innerHTML = html;
}


listeExamens.addEventListener("change", function (evenement) {
  if (!evenement.target.classList.contains("case-chapitre")) {
    return;
  }

  const id = Number(evenement.target.dataset.id);
  const index = Number(evenement.target.dataset.index);

  const examens = lireExamens();
  const examen = examens.find(function (e) { return e.id === id; });
  examen.chapitres[index].fait = evenement.target.checked;

  sauvegarderExamens(examens);
  afficherExamens();                   
});

// Clic sur "Supprimer"
listeExamens.addEventListener("click", function (evenement) {
  if (!evenement.target.classList.contains("bouton-supprimer")) {
    return;
  }

  if (!confirm("Supprimer cet examen ?")) {
    return;
  }

  const id = Number(evenement.target.dataset.id);
  const examens = lireExamens().filter(function (e) { return e.id !== id; });

  sauvegarderExamens(examens);
  afficherExamens();
});


afficherExamens();