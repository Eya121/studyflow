
const CLE_STOCKAGE = "studyflow_examens";

const SEUIL_URGENT = 2;      
const SEUIL_ATTENTION = 5;   



function lireExamens() {
  const texte = localStorage.getItem(CLE_STOCKAGE);   // le localStorage ne stocke que du texte
  if (texte === null) {
    return [];
  }
  return JSON.parse(texte);                           // on transforme le texte en tableau
}

function sauvegarderExamens(examens) {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(examens));   // tableau -> texte
}



function dateVersTexte(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, "0");   // 5 -> "05"
  const jour = String(date.getDate()).padStart(2, "0");
  return annee + "-" + mois + "-" + jour;
}

function dateAujourdhui() {
  return dateVersTexte(new Date());
}

function versDate(texte) {
  const morceaux = texte.split("-");                  // "2026-12-20" -> ["2026", "12", "20"]
  return new Date(morceaux[0], morceaux[1] - 1, morceaux[2]);   // les mois commencent à 0
}

// (0 = aujourd'hui, 1 = demain, négatif = examen passé)
function joursRestants(dateExamen) {
  const unJour = 1000 * 60 * 60 * 24;                 // un jour en millisecondes
  const difference = versDate(dateExamen) - versDate(dateAujourdhui());
  return Math.round(difference / unJour);
}

function ajouterJours(texte, nombre) {
  const date = versDate(texte);
  date.setDate(date.getDate() + nombre);     // JavaScript gère tout seul le changement de mois
  return dateVersTexte(date);
}

function formaterDate(texte) {
  const morceaux = texte.split("-");
  return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}

function classeBadge(jours) {
  if (jours <= SEUIL_URGENT) {
    return "badge-urgent";
  }
  if (jours <= SEUIL_ATTENTION) {
    return "badge-attention";
  }
  return "badge-ok";
}


/* ---------- 3. PROGRESSION ---------- */

// Pourcentage de chapitres révisés pour UN examen (0 à 100)
function calculerProgression(examen) {
  const total = examen.chapitres.length;
  if (total === 0) {
    return 0;
  }
  const faits = examen.chapitres.filter(function (chapitre) {
    return chapitre.fait === true;
  }).length;
  return Math.round((faits / total) * 100);
}


/* ---------- 4. AFFICHAGE ---------- */

// Texte du badge : "Aujourd'hui", "Demain", "J-5" ou "Terminé"
function texteBadge(jours) {
  if (jours < 0) {
    return "Terminé";
  }
  if (jours === 0) {
    return "Aujourd'hui";
  }
  if (jours === 1) {
    return "Demain";
  }
  return "J-" + jours;
}

// Protège la page : si l'utilisateur écrit du HTML dans un champ, il s'affiche comme du texte
function echapper(texte) {
  const element = document.createElement("div");
  element.textContent = texte;
  return element.innerHTML;
}