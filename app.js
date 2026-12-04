// Añade los objetivos y enlaces de cada contrato conforme estén disponibles. Conserva los ID al editar
// títulos o reglas para que los seguidores mantengan el progreso guardado.
// Conserva también el orden de los objetivos publicados.
const series = [
  {
    id: 'el-mercenario',
    title: 'El Mercenario',
    weapons: [{ id: 'dlq33', name: 'DLQ33' }],
    description: 'Completa cada contrato en Call of Duty: Mobile para desbloquear el siguiente.',
    intro: 'Hace tres noches, la estación de Arista emitió una señal de socorro y desapareció del mapa. Vega, tu enlace, interceptó la llamada. En la grabación, alguien pide que recuperen un registro antes del amanecer. Tu primer contrato es averiguar quién hizo esa llamada.',
    episodes: [
      {
        id: '001',
        title: 'El novato',
        briefing: 'Antes de que salgas hacia Arista, Vega te entrega un DLQ33 de serie y un cuchillo. Le pides que te ponga la grabación. Justo después de la petición de socorro, reconoces la voz de Vega. Ella detiene la reproducción antes de que puedas preguntarle.',
        video: '',
        details: [
          { title: 'Equipamiento', items: [
            'Arma principal: DLQ33 sin accesorios ni camuflajes',
            'Arma secundaria: cuchillo de combate',
            'Aptitud de operador: ninguna',
            'Rachas de puntos: ninguna'
          ] },
          { title: 'Ventajas disponibles', items: ['Peso ligero', 'Dureza', 'Silencio Mortal'] },
          { title: 'Objetivos clave', objectives: true, reward: 1000, items: [
            'Conseguir 50 bajas en una partida',
            'Conseguir 10 Sanguinarios',
            'Ganar un 1 contra 5 en Buscar y Destruir'
          ] },
          { title: 'Cláusulas adicionales', clauses: true, reward: 100, items: [
            'Conseguir 10 bajas sin morir',
            'Conseguir una baja tras un giro de 360°',
            'Conseguir una baja sin apuntar (noscope)',
            'Conseguir una baja colateral',
            'Acumular 90 segundos en Punto caliente',
            'Conseguir una baja en el aire',
            'Conseguir una baja disparando a través de una pared (wallbang)',
            'Conseguir 8 bajas en Buscar y Destruir'
          ] }
        ]
      },
      { id: '002', title: 'El recluta', briefing: 'Desde la ladera ves el edificio de comunicaciones de Arista, detrás de la torre partida. Vega admite que estuvo allí la noche del apagón. Antes de seguir la pista del puerto, baja a la base y busca cualquier rastro del técnico que pidió ayuda.', rules: '', video: '' },
      { id: '003', title: 'El soldado', briefing: 'En la oficina hay un manifiesto de carga. El último envío de Arista figura como material de rescate, pero el documento lleva la firma de alguien que consta entre los desaparecidos.', rules: '', video: '' },
      { id: '004', title: 'El veterano', briefing: 'La ruta del manifiesto termina en un repetidor abandonado. Allí recibes una grabación del técnico. Dice que el registro guarda los nombres de quienes seguían dentro cuando se cerró la estación.', rules: '', video: '' },
      { id: '005', title: 'El especialista', briefing: 'Por primera vez, alguien responde en directo. Una operadora de Arista te pide que avises a su equipo de rescate. Cuando se corta la llamada, Vega reconoce el indicativo. Era el suyo antes de salir de la estación.', rules: '', video: '' },
      { id: '006', title: 'El cazador', briefing: 'Vega te cuenta que la orden de evacuar llegó con su firma, aunque ella nunca la dio. Si consigue el registro original, podrá demostrar quién cambió la orden y por qué nadie volvió a buscar al equipo.', rules: '', video: '' },
      { id: '007', title: 'El fantasma', briefing: 'La copia del puerto señala una segunda salida bajo la estación. Desde allí llega una transmisión breve. Quedan supervivientes y la batería de su radio se está agotando.', rules: '', video: '' },
      { id: '008', title: 'El mercenario', briefing: 'Los supervivientes salen de Arista con el registro original. Cuando Vega intenta contactar con el equipo de rescate, alguien impugna su indicativo. Solo queda un repetidor independiente para enviar el registro.', rules: '', video: '' },
      { id: '009', title: 'El ejecutor', briefing: 'El repetidor confirma que puede emitir el registro al amanecer. Vega prepara la transmisión y te pide que te quedes. El canal oficial sigue repitiendo que Arista está vacía.', rules: '', video: '' },
      { id: '010', title: 'La leyenda', briefing: 'Amanece y el repetidor entra en emisión. Vega lee los nombres del equipo de Arista uno a uno. Al terminar, la voz del primer técnico responde desde el convoy de rescate. Por primera vez desde el apagón, alguien contesta al otro lado.', rules: '', video: '' }
    ]
  }
];

const storageKey = 'serial-codm-objectives-v1';
const recruitUnlockKey = 'serial-codm-recruit-unlocked-v1';
const purchaseKey = 'serial-codm-slots-v1';
const slotPrice = 100;
const slotLimit = 5;
const catalog = [
  { id: 'operator-nonlethal', name: 'Aptitud de operador no letal', price: 300 },
  { id: 'operator-lethal', name: 'Aptitud de operador letal', price: 500 },
  { id: 'streak-nonlethal', name: 'Racha de bajas no letal', price: 500 },
  { id: 'streak-lethal', name: 'Racha de bajas letal', price: 800 },
  { id: 'camouflage', name: 'Camuflaje de arma', price: 50 },
  { id: 'weapon', name: 'Arma nueva', price: 2500 }
];
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const seriesSelect = document.querySelector('#series');
const warning = document.querySelector('#storage-warning');
let completed = new Set();
let purchases = {};
let recruitUnlocked = false;

function showStorageWarning() {
  warning.hidden = false;
  warning.textContent = 'El navegador no pudo guardar o recuperar el progreso. Puedes marcar objetivos mientras esta ventana siga abierta.';
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) completed = new Set(saved);
  recruitUnlocked = localStorage.getItem(recruitUnlockKey) === 'true';
} catch {
  showStorageWarning();
}

try {
  const saved = JSON.parse(localStorage.getItem(purchaseKey) ?? '{}');
  if (saved && typeof saved === 'object') purchases = saved;
} catch {
  showStorageWarning();
}

function objectiveKey(currentSeries, episode, index) {
  return JSON.stringify([currentSeries.id, episode.id, index]);
}

function checklistKey(currentSeries, episode, group, index) {
  return group.objectives
    ? objectiveKey(currentSeries, episode, index)
    : JSON.stringify([currentSeries.id, episode.id, 'clause', index]);
}

function contractComplete(currentSeries, episode) {
  const objectives = episode.details?.find(group => group.objectives)?.items;
  return objectives?.length === 3 && objectives.every((_, index) =>
    completed.has(objectiveKey(currentSeries, episode, index))
  );
}

function updateProgress(currentSeries, count) {
  const total = currentSeries.episodes.length;
  document.querySelector('#progress-label').textContent =
    total > 0 && count === total ? 'Serie completada (' + count + '/' + total + ')' : count + ' de ' + total + ' contratos completados';
  const progress = document.querySelector('#progress');
  progress.max = total || 1;
  progress.value = count;
}

function purchasedSlots(currentSeries, weapon) {
  const count = purchases[JSON.stringify([currentSeries.id, weapon.id])];
  return Number.isInteger(count) && count >= 0 && count <= slotLimit ? count : 0;
}

function catalogKey(currentSeries, product) {
  return JSON.stringify([currentSeries.id, 'catalog', product.id]);
}

function ownedWeapons(currentSeries) {
  const names = purchases[catalogKey(currentSeries, catalog.find(product => product.id === 'weapon'))];
  return [
    ...(currentSeries.weapons ?? []),
    ...(Array.isArray(names) ? names.map(name => ({ id: 'purchased:' + name.toLowerCase(), name })) : [])
  ];
}

function walletBalance(currentSeries) {
  let balance = -ownedWeapons(currentSeries).reduce(
    (total, weapon) => total + purchasedSlots(currentSeries, weapon) * slotPrice, 0
  );
  for (const product of catalog) {
    const purchased = purchases[catalogKey(currentSeries, product)];
    balance -= (Array.isArray(purchased) ? purchased.length : purchased ?? 0) * product.price;
  }
  for (const episode of currentSeries.episodes) {
    for (const group of episode.details ?? []) {
      if (!group.reward) continue;
      group.items.forEach((_, index) => {
        if (completed.has(checklistKey(currentSeries, episode, group, index))) balance += group.reward;
      });
    }
  }
  return balance;
}

const weaponSelect = document.querySelector('#weapon');
const shopFeedback = document.querySelector('#shop-feedback');
const catalogForms = [...document.querySelectorAll('.catalog-form')].map(form => ({
  form,
  select: form.querySelector('select'),
  nameInput: form.querySelector('input'),
  button: form.querySelector('button'),
  feedback: form.querySelector('[role="status"]')
}));

function updateWeaponOptions(currentSeries) {
  const selected = weaponSelect.value;
  weaponSelect.replaceChildren(new Option('Elige un arma', ''));
  const weapons = ownedWeapons(currentSeries);
  for (const weapon of weapons) weaponSelect.add(new Option(weapon.name, weapon.id));
  weaponSelect.value = weapons.some(weapon => weapon.id === selected) ? selected : '';
}

function selectedProduct(entry) {
  return catalog.find(item => item.id === (entry.select?.value ?? entry.form.dataset.product));
}

function duplicateWeapon(currentSeries, name) {
  return ownedWeapons(currentSeries).some(weapon => weapon.name.toLowerCase() === name.toLowerCase());
}

function updateCatalog(currentSeries, balance) {
  for (const entry of catalogForms) {
    const product = selectedProduct(entry);
    const name = entry.nameInput?.value.trim();
    const duplicate = name && duplicateWeapon(currentSeries, name);
    entry.button.disabled = !product || balance < product.price || Boolean(entry.nameInput && (!name || duplicate));
    entry.feedback.textContent = duplicate ? 'Ya tienes un arma con ese nombre.'
      : product && balance < product.price ? 'Saldo insuficiente.' : '';
  }
}

function updateShop(currentSeries) {
  const weapon = ownedWeapons(currentSeries).find(item => item.id === weaponSelect.value);
  const slots = weapon ? purchasedSlots(currentSeries, weapon) : 0;
  const balance = walletBalance(currentSeries);
  document.querySelector('#wallet').textContent = euros.format(balance);
  document.querySelector('#slot-count').textContent = weapon ? slots + ' de ' + slotLimit + ' huecos comprados' : '';
  document.querySelector('#buy-slot').disabled = !weapon || slots >= slotLimit || balance < slotPrice;
  shopFeedback.textContent = weapon && slots < slotLimit && balance < slotPrice ? 'Saldo insuficiente.' : '';
  updateCatalog(currentSeries, balance);
}

function renderSeries(focusId) {
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  const firstIncomplete = currentSeries.episodes.findIndex(episode => !contractComplete(currentSeries, episode));
  const count = firstIncomplete === -1 ? currentSeries.episodes.length : firstIncomplete;
  updateShop(currentSeries);
  document.querySelector('#title').textContent = currentSeries.title;
  document.querySelector('#description').textContent = currentSeries.description;
  const list = document.querySelector('#episodes');
  list.replaceChildren();

  currentSeries.episodes.forEach((episode, index) => {
    const row = document.createElement('li');
    const number = document.createElement('span');
    number.className = 'number';
    number.textContent = episode.id;
    number.setAttribute('aria-hidden', 'true');
    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = episode.title || 'Contrato ' + episode.id;
    if (episode.id === '002') {
      title.id = 'contract-002';
      title.tabIndex = -1;
    }
    const previous = currentSeries.episodes[index - 1];
    const isRecruit = currentSeries.id === 'el-mercenario' && episode.id === '002';
    const canUnlock = isRecruit && index === count && !recruitUnlocked;
    const locked = index > count || canUnlock;
    row.dataset.state = locked ? 'locked' : index < count ? 'completed' : 'active';
    content.append(title);
    if (isRecruit && (canUnlock || !locked)) {
      const unlock = document.createElement('button');
      unlock.type = 'button';
      unlock.className = 'contract-action';
      unlock.textContent = canUnlock ? 'Desbloquear' : 'Ver escena';
      unlock.addEventListener('click', unlockRecruit);
      content.append(unlock);
    }
    if (!locked && episode.briefing) {
      const briefing = document.createElement('div');
      briefing.className = 'mission-brief';
      const heading = document.createElement('h4');
      heading.textContent = 'Informe de misión';
      const story = document.createElement('p');
      story.textContent = episode.briefing;
      briefing.append(heading, story);
      content.append(briefing);
    }
    if (!locked && episode.details) {
      const details = document.createElement('div');
      details.className = 'contract-details';
      for (const group of episode.details) {
        const heading = document.createElement('h4');
        heading.textContent = group.reward ? group.title + ' · +' + euros.format(group.reward) + ' por casilla' : group.title;
        const items = document.createElement('ul');
        const checkable = group.objectives || group.clauses;
        if (checkable) items.className = 'objectives';
        group.items.forEach((description, objectiveIndex) => {
          const item = document.createElement('li');
          if (checkable) {
            const key = checklistKey(currentSeries, episode, group, objectiveIndex);
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = (group.objectives ? 'objective-' : 'clause-') + episode.id + '-' + objectiveIndex;
            checkbox.checked = completed.has(key);
            checkbox.addEventListener('change', () => {
              if (checkbox.checked) completed.add(key);
              else completed.delete(key);
              try {
                localStorage.setItem(storageKey, JSON.stringify([...completed]));
              } catch {
                showStorageWarning();
              }
              renderSeries(checkbox.id);
            });
            const label = document.createElement('label');
            label.append(checkbox, description);
            item.append(label);
          } else {
            item.textContent = description;
          }
          items.append(item);
        });
        details.append(heading, items);
      }
      content.append(details);
    } else if (!canUnlock) {
      const rules = document.createElement('p');
      rules.textContent = locked ? 'Completa el contrato ' + previous.id + ' para desbloquearlo.' : (episode.rules || 'Objetivo pendiente de publicar.');
      content.append(rules);
    }

    if (!locked && episode.video) {
      const link = document.createElement('a');
      link.href = episode.video;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Ver vídeo en YouTube';
      content.append(link);
    }

    const status = document.createElement('span');
    status.className = 'contract-status';
    status.textContent = canUnlock ? 'Listo para desbloquear' : locked ? 'Bloqueado' : index < count ? 'Completado' : episode.details ? 'Disponible' : 'Pendiente de objetivos';
    row.append(number, content, status);
    list.append(row);
  });

  updateProgress(currentSeries, count);
  if (focusId) document.getElementById(focusId)?.focus();
}

for (const item of series) seriesSelect.add(new Option(item.title, item.id));
const home = document.querySelector('#home');
const seriesView = document.querySelector('#series-view');
const shopToggle = document.querySelector('#shop-toggle');
const hudToggles = [...seriesView.querySelectorAll('.hud-controls button')];

function showHudPanel(activeToggle) {
  for (const toggle of hudToggles) {
    const expanded = toggle === activeToggle;
    toggle.setAttribute('aria-expanded', String(expanded));
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !expanded;
  }
}

for (const toggle of hudToggles) {
  toggle.addEventListener('click', () => {
    showHudPanel(toggle.getAttribute('aria-expanded') === 'true' ? null : toggle);
  });
}
const seriesLoading = document.querySelector('#series-loading');
const storyStart = document.querySelector('#story-start');
const startStory = document.querySelector('#start-story');
const campaign = document.querySelector('#campaign');
const campaignIntro = document.querySelector('#campaign-intro');
const campaignAccessible = document.querySelector('#campaign-accessible');
const continueStory = document.querySelector('#continue-story');
const vegaScene = document.querySelector('#vega-scene');
const vegaDialogue = document.querySelector('#vega-dialogue');
const continueToContracts = document.querySelector('#continue-to-contracts');
const recruitScene = document.querySelector('#recruit-scene');
const recruitDialogue = document.querySelector('#recruit-dialogue');
const continueRecruit = document.querySelector('#continue-recruit');

function readDialogue(panel) {
  return [...panel.querySelectorAll('p')].map(line => {
    const speech = line.querySelector('span');
    return { line, speech, text: speech.textContent };
  });
}

const vegaLines = readDialogue(vegaDialogue);
const recruitLines = readDialogue(recruitDialogue);
let storyTimer;
seriesSelect.value = '';

const screenFade = document.createElement('div');
screenFade.id = 'screen-fade';
screenFade.setAttribute('aria-hidden', 'true');
screenFade.hidden = true;
document.body.append(screenFade);

async function changeScreen(from, to) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  from.inert = true;
  let cover;
  if (!reducedMotion) {
    screenFade.hidden = false;
    cover = screenFade.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 650, easing: 'ease-in-out', fill: 'forwards'
    });
    await cover.finished;
  }
  from.hidden = true;
  from.inert = false;
  to.inert = true;
  to.hidden = false;
  if (cover) {
    const reveal = screenFade.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 850, easing: 'ease-in-out'
    });
    await reveal.finished;
    screenFade.hidden = true;
    cover.cancel();
  }
  to.inert = false;
}

seriesSelect.addEventListener('change', async () => {
  if (!seriesSelect.value || home.inert) return;
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  weaponSelect.value = '';
  for (const entry of catalogForms) entry.form.reset();
  updateWeaponOptions(currentSeries);
  shopToggle.hidden = !currentSeries.weapons?.length;
  showHudPanel(null);
  renderSeries();
  document.querySelector('#story-title').textContent = currentSeries.title;
  startStory.disabled = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await changeScreen(home, storyStart);
  } else {
    await changeScreen(home, seriesLoading);
    await changeScreen(seriesLoading, storyStart);
  }
  home.classList.remove('home-intro');
  showStoryActions();
});

function showStoryActions() {
  storyStart.classList.add('show-actions');
  startStory.disabled = false;
  startStory.focus();
}

startStory.addEventListener('click', async () => {
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  if (!currentSeries || startStory.disabled) return;
  const intro = currentSeries.intro ?? '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  startStory.disabled = true;
  if (!intro) {
    await showSeriesContent(storyStart);
    return;
  }
  campaignAccessible.textContent = intro;
  campaignIntro.textContent = reducedMotion ? intro : '';
  continueStory.hidden = !reducedMotion;
  await changeScreen(storyStart, campaign);
  document.querySelector('#campaign-title').focus();
  if (reducedMotion) return;

  let length = 0;
  campaignIntro.classList.add('is-typing');
  function typeNext() {
    length += 1;
    campaignIntro.textContent = intro.slice(0, length);
    if (length < intro.length) {
      storyTimer = setTimeout(typeNext, 42);
    } else {
      campaignIntro.classList.remove('is-typing');
      continueStory.hidden = false;
    }
  }
  typeNext();
});

async function showSeriesContent(from, focusId = 'title') {
  seriesView.dataset.series = seriesSelect.value;
  await changeScreen(from, seriesView);
  document.getElementById(focusId).focus();
}

continueStory.addEventListener('click', async () => {
  if (seriesSelect.value !== 'el-mercenario') {
    await showSeriesContent(campaign);
    return;
  }
  await playDialogue(campaign, vegaScene, vegaDialogue, vegaLines, continueToContracts);
});
continueToContracts.addEventListener('click', () => showSeriesContent(vegaScene));

async function unlockRecruit() {
  recruitScene.classList.remove('radio-active');
  await playDialogue(seriesView, recruitScene, recruitDialogue, recruitLines, continueRecruit, async () => {
    await new Promise(resolve => setTimeout(resolve, 900));
    recruitScene.classList.add('radio-active');
  });
}

continueRecruit.addEventListener('click', async () => {
  recruitUnlocked = true;
  try {
    localStorage.setItem(recruitUnlockKey, 'true');
  } catch {
    showStorageWarning();
  }
  renderSeries();
  await showSeriesContent(recruitScene, 'contract-002');
});

async function playDialogue(from, scene, dialogue, dialogueLines, continueButton, beforeDialogue) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const { line, speech, text } of dialogueLines) {
    line.hidden = !reducedMotion;
    speech.textContent = reducedMotion ? text : '';
  }
  continueButton.hidden = !reducedMotion;
  dialogue.scrollTop = 0;
  await changeScreen(from, scene);
  if (beforeDialogue) await beforeDialogue();
  dialogue.focus();
  if (reducedMotion) return;

  function showLine(index) {
    if (index === dialogueLines.length) {
      continueButton.hidden = false;
      dialogue.scrollTop = dialogue.scrollHeight;
      return;
    }
    const { line, speech, text } = dialogueLines[index];
    line.hidden = false;
    let length = 0;
    function typeNext() {
      length += 1;
      speech.textContent = text.slice(0, length);
      dialogue.scrollTop = dialogue.scrollHeight;
      storyTimer = length < text.length
        ? setTimeout(typeNext, 32)
        : setTimeout(() => showLine(index + 1), 550);
    }
    typeNext();
  }

  showLine(0);
}

document.querySelector('#slot-price').textContent = euros.format(slotPrice);
weaponSelect.addEventListener('change', () => updateShop(series.find(item => item.id === seriesSelect.value)));

document.querySelector('#shop-form').addEventListener('submit', event => {
  event.preventDefault();
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  const weapon = currentSeries && ownedWeapons(currentSeries).find(item => item.id === weaponSelect.value);
  if (!weapon) return;
  const slots = purchasedSlots(currentSeries, weapon);
  if (slots >= slotLimit || walletBalance(currentSeries) < slotPrice) return;
  const updated = { ...purchases, [JSON.stringify([currentSeries.id, weapon.id])]: slots + 1 };
  try {
    localStorage.setItem(purchaseKey, JSON.stringify(updated));
  } catch {
    shopFeedback.textContent = 'No se pudo guardar la compra.';
    return;
  }
  purchases = updated;
  updateShop(currentSeries);
  shopFeedback.textContent = 'Hueco añadido a ' + weapon.name + '.';
});

function refreshCatalog() {
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  updateCatalog(currentSeries, walletBalance(currentSeries));
}

for (const entry of catalogForms) {
  if (entry.select) {
    for (const option of entry.select.options) {
      const product = catalog.find(item => item.id === option.value);
      if (product) option.textContent += ' · ' + euros.format(product.price);
    }
    entry.select.addEventListener('change', refreshCatalog);
  } else {
    entry.form.querySelector('[data-price]').textContent = euros.format(selectedProduct(entry).price);
  }
  entry.nameInput?.addEventListener('input', refreshCatalog);
  entry.form.addEventListener('submit', event => buyProduct(event, entry));
}

function buyProduct(event, entry) {
  event.preventDefault();
  const currentSeries = series.find(item => item.id === seriesSelect.value);
  const product = selectedProduct(entry);
  if (!currentSeries || !product || walletBalance(currentSeries) < product.price) return;
  const key = catalogKey(currentSeries, product);
  let quantity = (purchases[key] ?? 0) + 1;
  const name = entry.nameInput?.value.trim();
  if (product.id === 'weapon') {
    if (!name || duplicateWeapon(currentSeries, name)) return;
    quantity = [...(purchases[key] ?? []), name];
  }
  const updated = { ...purchases, [key]: quantity };
  try {
    localStorage.setItem(purchaseKey, JSON.stringify(updated));
  } catch {
    entry.feedback.textContent = 'No se pudo guardar la compra.';
    return;
  }
  purchases = updated;
  if (entry.nameInput) entry.nameInput.value = '';
  updateWeaponOptions(currentSeries);
  updateShop(currentSeries);
  entry.feedback.textContent = 'Compra registrada. ' + (product.id === 'weapon' ? name : product.name) + '.';
}

async function returnHome() {
  clearTimeout(storyTimer);
  await changeScreen(seriesView.hidden ? storyStart : seriesView, home);
  storyStart.classList.remove('show-actions');
  campaignIntro.classList.remove('is-typing');
  startStory.disabled = false;
  seriesSelect.value = '';
  seriesSelect.focus();
}

document.querySelector('#back-home').addEventListener('click', returnHome);
document.querySelector('#story-back').addEventListener('click', event => {
  event.preventDefault();
  returnHome();
});
