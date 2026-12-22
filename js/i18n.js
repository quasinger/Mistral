(function () {
  const storageKey = 'lernreise.language.v1';
  let stored = {};

  try {
    stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
  } catch (_) {
    stored = {};
  }

  const exact = {
    'Startseite': 'Accueil',
    'Aufgabe': 'Exercice',
    'Übung': 'Exercice',
    'Satz': 'Phrase',
    'Blöcke': 'Blocs',
    'Block': 'Bloc',
    'Kategorien': 'Catégories',
    'Wähle eine Kategorie': 'Choisis une catégorie',
    'Wähle einen Block': 'Choisis un bloc',
    '← Blöcke': '← Blocs',
    '← Alle Kategorien': '← Toutes les catégories',
    '← Zurück': '← Retour',
    'Weiter →': 'Suivant →',
    'Prüfen ✓': 'Vérifier ✓',
    '✓ Prüfen': '✓ Vérifier',
    'Zurücksetzen': 'Réinitialiser',
    'Block zurücksetzen': 'Réinitialiser le bloc',
    'Noch einmal üben': 'Réviser encore',
    'Kategorie noch einmal üben': 'Réviser encore la catégorie',
    'Neu mischen': 'Nouveau mélange',
    'Deine Antwort': 'Ta réponse',
    'Wie viel ist das?': 'Combien est-ce ?',
    'Tippe die Ziffern im Zahlenfeld ein.': 'Tape les chiffres sur le clavier.',
    'Überspringen →': 'Passer →',
    'Tipp: Du darfst mit den Fingern zählen oder auf Papier rechnen.': 'Astuce : tu peux compter sur tes doigts ou sur papier.',
    'Reise geschafft!': 'Parcours terminé !',
    'Super gemacht!': 'Super travail !',
    'Du hast einen Stern gesammelt.': 'Tu as gagné une étoile.',
    'Super gelesen!': 'Super lecture !',
    'Die Antwort ist richtig.': 'La réponse est correcte.',
    'Zeit um!': 'Temps écoulé !',
    'Gleich kommt die nächste Aufgabe.': 'La prochaine tâche arrive.',
    'Alle Sätze geschafft! 🎉': 'Toutes les phrases sont terminées ! 🎉',
    'Alle Aufgaben geschafft! 🎉': 'Tous les exercices sont terminés ! 🎉',
    'Block geschafft! 🎉': 'Bloc terminé ! 🎉',
    '▶ Vorlesen': '▶ Écouter',
    '■ Stopp': '■ Stop',
    '▶ Anhören': '▶ Écouter',
    '▶ Wort anhören': '▶ Écouter le mot',
    'Bedeutung anzeigen': 'Afficher la traduction',
    'Bedeutung ausblenden': 'Masquer la traduction',
    'Verständnisfrage – wähle die passende Antwort': 'Question de compréhension – choisis la bonne réponse',
    'Lies den französischen Satz': 'Lis la phrase française',
    'Lies oder höre kleine französische Sätze und beantworte danach die Verständnisfrage.': 'Lis ou écoute de petites phrases françaises, puis réponds à la question.',
    'Die Aussprache verwendet eine französische Browser-Stimme, sofern dein Gerät eine anbietet.': 'La prononciation utilise une voix française du navigateur, si ton appareil en propose une.',
    'Wähle die passende Antwort.': 'Choisis la bonne réponse.',
    'Wähle die Antwort, die logisch am besten passt.': 'Choisis la réponse qui semble la plus logique.',
    'Merke dir die Reihe. Klicke danach auf „Gemerkt – Antworten zeigen“.': 'Mémorise la série. Clique ensuite sur « Mémorisé – afficher les réponses ».',
    'Gemerkt – Antworten zeigen': 'Mémorisé – afficher les réponses',
    'Das Vorlesen hat nicht funktioniert. Du kannst die Erklärung auch lesen.': 'La lecture audio a échoué. Tu peux aussi lire l’explication.',
    'Ton ist aus. Schalte oben den Ton ein, um die Aufgabe zu hören.': 'Le son est coupé. Active le son en haut pour écouter la tâche.',
    'Vorlesen wird von diesem Browser nicht unterstützt.': 'La lecture audio n’est pas prise en charge par ce navigateur.',
    'Fertig vorgelesen.': 'Lecture terminée.',
    'Vorlesen gestoppt.': 'Lecture arrêtée.',
    'Die Aufgabe wird vorgelesen.': 'La tâche est lue.',
    'Keine französische Stimme gefunden. Die Aussprache kann abweichen.': 'Aucune voix française trouvée. La prononciation peut différer.',
    'Die Aufgabe kann gerade nicht vorgelesen werden.': 'La tâche ne peut pas être lue pour le moment.',
    'Das Wort wird auf Französisch vorgelesen.': 'Le mot est lu en français.',
    'Klicke auf „Wort anhören“ und bearbeite danach die Aufgabe.': 'Clique sur « Écouter le mot », puis fais la tâche.',
    'Klicke auf „Anhören“, um die Aufgabe zu hören.': 'Clique sur « Écouter » pour entendre la tâche.',
    'Wähle eine Zahl und lege sie auf dem Fragezeichen ab.': 'Choisis un nombre et dépose-le sur le point d’interrogation.',
    'Wähle zuerst eine Zahl aus.': 'Choisis d’abord un nombre.',
    'Ziehe die passende Zahl auf das Fragezeichen.': 'Glisse le nombre approprié sur le point d’interrogation.',
    'Oder tippe erst eine Zahl und dann das Zielfeld an.': 'Ou touche d’abord un nombre, puis le champ cible.',
    'Ziehe die passende Zahl auf das Fragezeichen. Oder tippe erst eine Zahl und dann das Zielfeld an.': 'Glisse le nombre approprié sur le point d’interrogation. Ou touche d’abord un nombre, puis le champ cible.',
    'Welche Zahl kommt als Nächstes?': 'Quel nombre vient ensuite ?',
    'Was haben beide gemeinsam?': 'Que ont-ils en commun ?',
    'Merke dir die Reihe.': 'Mémorise la série.',
    'Wähle die Reihe rückwärts.': 'Choisis la série à l’envers.',
    'Wähle die Reihe: erst Zahlen, dann Buchstaben.': 'Choisis la série : d’abord les nombres, puis les lettres.',
    'Du schaffst das!': 'Tu vas y arriver !',
    'Schreibe eine ganze Zahl von 0 bis 100.': 'Écris un nombre entier de 0 à 100.',
    'Noch nicht ganz! Schau genau hin und versuch es noch einmal.': 'Pas encore ! Regarde bien et essaie encore.',
    'Richtig! Ein Stern für dich. Weiter geht’s!': 'Bravo ! Une étoile pour toi. On continue !',
    'Zeit um! Gleich kommt die nächste Aufgabe.': 'Temps écoulé ! La prochaine tâche arrive.',
    'Neue Aufgabe – du hast wieder 30 Sekunden.': 'Nouvelle tâche – tu as encore 30 secondes.',
    'Weiter geht’s mit einer neuen Aufgabe.': 'On continue avec une nouvelle tâche.',
    'Alle 3 Sprünge genutzt': 'Les 3 passages sont utilisés',
    '★ Logisch gelöst!': '★ Bravo, logique trouvée !',
    '★ Zahl richtig platziert!': '★ Nombre bien placé !',
    '★ Gut gerechnet!': '★ Bravo pour le calcul !',
    '★ Gut!': '★ Bravo !',
    '★ Richtig!': '★ Bravo !',
    '★ Super gehört!': '★ Super écoute !',
    '★ Super gebaut!': '★ Super construction !',
    'Neue Rechenreise →': 'Nouvelle aventure de calcul →',
    'Ziel erreicht!': 'Objectif atteint !',
    'Zahlenfeld': 'Clavier numérique',
    'Eingabe löschen': 'Effacer la saisie',
    'Letzte Ziffer löschen': 'Effacer le dernier chiffre',
    'Antwortmöglichkeiten': 'Choix de réponses',
    'Aufgaben in diesem Block': 'Exercices dans ce bloc',
    'Aufgaben in dieser Lernblitz-Runde': 'Exercices dans cette série Lernblitz',
    'Zahlenstrahl mit zehn Positionen': 'Droite numérique avec dix positions',
    'Zahlkärtchen': 'Cartes de nombres',
    'Logik-Kategorien': 'Catégories de logique',
    'Aufgabenblöcke': 'Blocs d’exercices',
    'Zahlenstrahl-Blöcke': 'Blocs de droite numérique',
    'Lernübung': 'Exercice',
    'Logikaufgabe': 'Exercice de logique',
    'Zahlenstrahl-Aufgabe': 'Exercice de droite numérique',
    'Rechenspiel': 'Jeu de calcul',
    'Französische Leseübungen': 'Exercices de lecture française',
    'Lernblitz Quicklearn': 'Lernblitz Quicklearn',
    '30 zufällige Aufgaben aus Logik und Mathematik für ein kurzes Konzentrationstraining.': '30 exercices aléatoires de logique et de mathématiques pour un court entraînement à la concentration.',
    '🔊 Anhören': '🔊 Écouter',
    '▶ Satz anhören': '▶ Écouter la phrase',
    'Klicke auf „Satz anhören“ und bearbeite danach die Aufgabe.': 'Clique sur « Écouter la phrase », puis fais la tâche.',
    'Der Satz wird auf Französisch vorgelesen.': 'La phrase est lue en français.',
    'Die Antwort wird auf Französisch vorgelesen.': 'La réponse est lue en français.',
    'Höre zu und bearbeite die Aufgabe.': 'Écoute et fais la tâche.',
    'Baue den Satz oder wähle die passende Form.': 'Construis la phrase ou choisis la bonne forme.',
    'Lies die Aufgabe und wähle die passende Antwort.': 'Lis la tâche et choisis la bonne réponse.',
    'Alle Lautübungen geschafft! 🎉': 'Tous les exercices de sons sont terminés ! 🎉',
    'Alle Grammatikübungen geschafft! 🎉': 'Tous les exercices de grammaire sont terminés ! 🎉',
    'Alle Zahlenaufgaben geschafft! 🎉': 'Tous les exercices de nombres sont terminés ! 🎉',
    'Lernblitz geschafft! 🎉': 'Lernblitz terminé ! 🎉',
    'Ton ist aus. Schalte oben den Ton ein, um Sätze und Antworten zu hören.': 'Le son est coupé. Active le son en haut pour écouter les phrases et les réponses.',
    'Klicke auf „Vorlesen“ oder höre dir eine Antwort an.': 'Clique sur « Écouter » ou écoute une réponse.',
    'Lies oder höre den Satz und wähle eine Antwort.': 'Lis ou écoute la phrase et choisis une réponse.',
    'Die Antwort wurde vorgelesen.': 'La réponse a été lue.',
    'Die Antwort konnte nicht vorgelesen werden.': 'La réponse n’a pas pu être lue.',
    'Die Antwort kann gerade nicht vorgelesen werden.': 'La réponse ne peut pas être lue pour le moment.',
    'Fertig vorgelesen. Du kannst den Satz noch einmal anhören.': 'Lecture terminée. Tu peux réécouter la phrase.',
    'Das Vorlesen hat nicht funktioniert. Bitte versuche es erneut.': 'La lecture audio a échoué. Essaie encore.',
    'Das Vorlesen hat nicht funktioniert.': 'La lecture audio a échoué.',
    'Der Satz kann gerade nicht vorgelesen werden.': 'La phrase ne peut pas être lue pour le moment.',
    'Der Satz wird auf Französisch vorgelesen.': 'La phrase est lue en français.',
    '5 Kategorien · 20 Blöcke je Kategorie': '5 catégories · 20 blocs par catégorie',
    'Jeder Block hat 20 Aufgaben. Häkchen und Datum zeigen deine gelösten Aufgaben.': 'Chaque bloc contient 20 exercices. Les coches et les dates indiquent tes exercices résolus.',
    '20 Blöcke mit je 20 Aufgaben. Abgeschlossene Blöcke sind mit Häkchen und Datum markiert.': '20 blocs de 20 exercices. Les blocs terminés sont marqués d’une coche et d’une date.',
    '20 Blöcke mit je 20 Aufgaben: 1er-, 10er- und 100er-Schritte. Gelöste Blöcke sind mit Häkchen und Datum markiert.': '20 blocs de 20 exercices : pas de 1, de 10 et de 100. Les blocs résolus sont marqués d’une coche et d’une date.',
    'Ziehe die passende Zahl auf das Fragezeichen. Auf dem Tablet tippst du erst die Zahl und dann das Zielfeld an.': 'Glisse le nombre approprié sur le point d’interrogation. Sur tablette, touche d’abord le nombre, puis le champ cible.',
    'Möchtest du diesen Block zurücksetzen? Alle Häkchen und Datumswerte in diesem Block werden gelöscht.': 'Veux-tu réinitialiser ce bloc ? Toutes les coches et les dates de ce bloc seront effacées.',
    'Die Aufgaben sind gerade nicht verfügbar.': 'Les exercices ne sont pas disponibles pour le moment.'
  };

  function translatePattern(language, text) {
    if (language !== 'fr' || typeof text !== 'string' || !text) return null;
    let match;
    if ((match = text.match(/^Aufgabe (\d+) von (\d+)$/))) return `Exercice ${match[1]} sur ${match[2]}`;
    if ((match = text.match(/^Übung (\d+) von (\d+)$/))) return `Exercice ${match[1]} sur ${match[2]}`;
    if ((match = text.match(/^Satz (\d+) von (\d+)$/))) return `Phrase ${match[1]} sur ${match[2]}`;
    if ((match = text.match(/^Noch (\d+) Sekunde$/))) return `Encore ${match[1]} seconde`;
    if ((match = text.match(/^Noch (\d+) Sekunden$/))) return `Encore ${match[1]} secondes`;
    if ((match = text.match(/^Noch (\d+) Mal möglich$/))) return match[1] === '1' ? 'Encore un essai' : `Encore ${match[1]} essais`;
    if ((match = text.match(/^★ (\d+) Stern$/))) return `★ ${match[1]} étoile`;
    if ((match = text.match(/^★ (\d+) Sterne$/))) return `★ ${match[1]} étoiles`;
    if ((match = text.match(/^Gelöst am (\d{2}\.\d{2}\.\d{4})$/))) return `Résolu le ${match[1]}`;
    if ((match = text.match(/^Aufgabe (\d+), gelöst am (\d{2}\.\d{2}\.\d{4})$/))) return `Exercice ${match[1]}, résolu le ${match[2]}`;
    if ((match = text.match(/^Aufgabe (\d+), gelöst$/))) return `Exercice ${match[1]}, résolu`;
    if ((match = text.match(/^Aufgabe (\d+), noch offen$/))) return `Exercice ${match[1]}, pas encore résolu`;
    if ((match = text.match(/^(\d+) von (\d+) Aufgaben gelöst$/))) return `${match[1]} sur ${match[2]} exercices résolus`;
    if ((match = text.match(/^(\d+) von (\d+) Aufgaben geschafft$/))) return `${match[1]} sur ${match[2]} exercices terminés`;
    if ((match = text.match(/^Aufgabe (\d+) von (\d+); (\d+) gelöst$/))) return `Exercice ${match[1]} sur ${match[2]} ; ${match[3]} résolus`;
    if ((match = text.match(/^Block (\d+)( · .*)?$/))) return `Bloc ${match[1]}${match[2] || ''}`;
    if ((match = text.match(/^(\d+)\/20 Blöcke · (\d+)\/(\d+)$/))) return `${match[1]}/20 blocs · ${match[2]}/${match[3]}`;
    if ((match = text.match(/^(\d+)\/20 gelöst$/))) return `${match[1]}/20 résolus`;
    if ((match = text.match(/^Du hast (\d+) von (\d+) Aufgaben beim ersten Versuch richtig gelöst\.$/))) return `Tu as réussi ${match[1]} exercices sur ${match[2]} du premier coup.`;
    if ((match = text.match(/^Alle (\d+) Aufgaben sind gelöst\. Der Block ist mit Datum markiert\.$/))) return `Les ${match[1]} exercices sont résolus. Le bloc est marqué avec la date.`;
    if ((match = text.match(/^Richtig! (.+)$/))) return `Bravo ! ${match[1]}`;
    if ((match = text.match(/^Welches Zeichen steht an Position (\d+)\?$/))) return `Quel caractère se trouve à la position ${match[2]} ?`;
    if ((match = text.match(/^(\d+) von (\d+) Fragen gelöst$/))) return `${match[1]} sur ${match[2]} questions résolues`;
    if ((match = text.match(/^Satz (\d+) von (\d+); (\d+) Fragen gelöst$/))) return `Phrase ${match[1]} sur ${match[2]} ; ${match[3]} questions résolues`;
    if ((match = text.match(/^Du hast (\d+) von (\d+) Fragen beim ersten Versuch richtig beantwortet\.$/))) return `Tu as répondu correctement du premier coup à ${match[1]} questions sur ${match[2]}.`;
    if ((match = text.match(/^Antwort (\d+) vorlesen: (.*)$/))) return `Écouter la réponse ${match[1]} : ${match[2]}`;
    if ((match = text.match(/^Vorlesen der Antwort (\d+) stoppen$/))) return `Arrêter la lecture de la réponse ${match[1]}`;
    if ((match = text.match(/^Position (\d+): (leer|\d+)$/))) return `Position ${match[1]} : ${match[2] === 'leer' ? 'vide' : match[2]}`;
    if ((match = text.match(/^Zielfeld Position (\d+), Zahl hier ablegen$/))) return `Champ cible position ${match[1]}, déposer le nombre ici`;
    if ((match = text.match(/^Zielfeld Position (\d+), gelöst mit (.*)$/))) return `Champ cible position ${match[1]}, résolu avec ${match[2]}`;
    if ((match = text.match(/^(.*): (\d+) von 20 Blöcken abgeschlossen, (\d+) von (\d+) Aufgaben gelöst$/))) return `${match[1]} : ${match[2]} blocs sur 20 terminés, ${match[3]} exercices sur ${match[4]} résolus`;
    if ((match = text.match(/^(Block \d+): (\d+) von (\d+) Aufgaben gelöst(?:, abgeschlossen am (\d{2}\.\d{2}\.\d{4}))?$/))) return `Bloc ${match[1].slice(6)} : ${match[2]} exercices sur ${match[3]} résolus${match[4] ? `, terminé le ${match[4]}` : ''}`;
    if ((match = text.match(/^Du hast (\d+) von (\d+) Aufgaben richtig gelöst und (\d+) (?:Aufgabe|Aufgaben) übersprungen\. Bei (\d+) (?:Aufgabe|Aufgaben) lief die Zeit ab\. Toll, dass du geübt hast!$/))) return `Tu as résolu ${match[1]} exercices sur ${match[2]} et en as passé ${match[3]}. Le temps est écoulé pour ${match[4]} exercices. Bravo pour ton entraînement !`;
    if ((match = text.match(/^Du hast (\d+) von (\d+) Aufgaben richtig gelöst und (\d+) von 10 Sternen gesammelt\. (.*)$/))) {
      return `Tu as résolu ${match[1]} exercices sur ${match[2]} et gagné ${match[3]} étoiles sur 10. ${match[4]}`;
    }
    if (text.startsWith('🤔 ')) {
      const innerText = text.slice('🤔 '.length);
      const inner = translatePattern(language, innerText) || exact[innerText];
      return inner ? `🤔 ${inner}` : null;
    }
    return null;
  }

  function translate(language, text) {
    if (language !== 'fr' || typeof text !== 'string' || !text) return null;
    return exact[text] || translatePattern(language, text);
  }

  function get(profileId, moduleId, taskId) {
    const value = stored[profileId] && stored[profileId][moduleId] && stored[profileId][moduleId][taskId];
    return value === 'fr' ? 'fr' : 'de';
  }

  function set(profileId, moduleId, taskId, language) {
    if (!stored[profileId]) stored[profileId] = {};
    if (!stored[profileId][moduleId]) stored[profileId][moduleId] = {};
    stored[profileId][moduleId][taskId] = language === 'fr' ? 'fr' : 'de';
    try {
      localStorage.setItem(storageKey, JSON.stringify(stored));
    } catch (_) {}
  }

  function localizeTree(root, language) {
    if (!root) return;
    const read = (element, attribute) => typeof element.getAttribute === 'function' ? element.getAttribute(attribute) : null;
    const write = (element, attribute, value) => {
      if (typeof element.setAttribute === 'function') element.setAttribute(attribute, value);
    };
    const remove = (element, attribute) => {
      if (typeof element.removeAttribute === 'function') element.removeAttribute(attribute);
    };
    const localizeValue = (element, language, property, attribute) => {
      const originalKey = `data-i18n-${property}-original`;
      const translatedKey = `data-i18n-${property}-translated`;
      const current = property === 'text' ? element.textContent : read(element, attribute);
      const original = read(element, originalKey);
      const lastTranslated = read(element, translatedKey);
      if (language === 'de') {
        if (original !== null && current === lastTranslated) {
          if (property === 'text') element.textContent = original;
          else write(element, attribute, original);
        }
        remove(element, originalKey);
        remove(element, translatedKey);
        return;
      }
      if (language !== 'fr' || typeof current !== 'string' || !current) return;
      const source = original !== null && current === lastTranslated ? original : current;
      const translated = translate(language, source);
      if (!translated) {
        if (original !== null && current === lastTranslated) {
          if (property === 'text') element.textContent = original;
          else write(element, attribute, original);
          remove(element, originalKey);
          remove(element, translatedKey);
        }
        return;
      }
      write(element, originalKey, source);
      write(element, translatedKey, translated);
      if (property === 'text') element.textContent = translated;
      else write(element, attribute, translated);
    };
    const visit = element => {
      if (!element) return;
      const role = read(element, 'data-role');
      const classes = typeof element.className === 'string' ? element.className.split(/\s+/) : [];
      const contentClasses = ['answer-option', 'build-tile', 'category-option-title', 'category-option-description', 'french-sentence', 'question-text', 'translation', 'equation'];
      if (['prompt', 'text', 'translation'].includes(role) || contentClasses.some(name => classes.includes(name))) return;
      const children = element.children ? Array.from(element.children) : [];
      if (children.length === 0) localizeValue(element, language, 'text', null);
      else children.forEach(visit);
      ['aria-label', 'title', 'placeholder'].forEach(attribute => localizeValue(element, language, attribute, attribute));
    };
    visit(root);
  }

  function createSwitch(container, options) {
    if (!container) return function () {};
    const group = document.createElement('div');
    group.className = 'language-switch';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Sprache / Langue');
    const buttons = {};

    ['de', 'fr'].forEach(language => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'language-button';
      button.textContent = language.toUpperCase();
      button.setAttribute('data-language', language);
      button.setAttribute('aria-label', language === 'de' ? 'Deutsch' : 'Français');
      button.addEventListener('click', () => {
        const taskId = options.getTaskId();
        set(options.profileId, options.moduleId, taskId, language);
        update();
        if (options.onChange) options.onChange(language);
      });
      buttons[language] = button;
      group.append(button);
    });

    function update() {
      const language = get(options.profileId, options.moduleId, options.getTaskId());
      Object.keys(buttons).forEach(key => {
        const active = key === language;
        buttons[key].setAttribute('aria-pressed', String(active));
        if (active) buttons[key].classList.add('active');
        else buttons[key].classList.remove('active');
      });
      container.setAttribute('data-language', language);
    }

    container.replaceChildren(group);
    update();
    return update;
  }

  function setup(options) {
    const container = options.root.querySelector('[data-role="language"]');
    function localize() {
      const language = get(options.profileId, options.moduleId, options.getTaskId());
      localizeTree(options.root, language);
      update();
    }
    const update = createSwitch(container, Object.assign({}, options, {
      onChange: language => {
        localize();
        if (options.onChange) options.onChange(language);
      }
    }));
    return localize;
  }

  window.LernweltI18n = {
    storageKey,
    get,
    set,
    translate,
    localizeTree,
    createSwitch,
    setup
  };
})();
