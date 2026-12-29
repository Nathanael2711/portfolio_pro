"use strict";

const SKILLS = [
  { id: "css-layout", name: "CSS Flexbox & Grid", category: "development", categoryLabel: "Développement", price: 100, description: "Créez des mises en page flexibles et responsives.", symbol: "{ }" },
  { id: "javascript", name: "JavaScript moderne", category: "development", categoryLabel: "Développement", price: 200, description: "Manipulez le DOM et rendez vos interfaces interactives.", symbol: "JS" },
  { id: "figma", name: "Design avec Figma", category: "design", categoryLabel: "Design", price: 150, description: "Concevez des maquettes et des prototypes interactifs.", symbol: "✳" },
  { id: "git", name: "Git", category: "tools", categoryLabel: "Outils", price: 120, description: "Suivez les versions de vos projets et gérez vos modifications avec Git.", symbol: "⌘" },
  { id: "html-semantic", name: "HTML sémantique", category: "development", categoryLabel: "Développement", price: 80, description: "Structurez des pages claires avec les bonnes balises.", symbol: "</>" },
  { id: "ux-research", name: "Recherche UX", category: "design", categoryLabel: "Design", price: 180, description: "Identifiez les besoins réels grâce aux entretiens et aux tests.", symbol: "◎" },
  { id: "accessibility", name: "Accessibilité web", category: "development", categoryLabel: "Développement", price: 160, description: "Créez des interfaces utilisables au clavier et au lecteur d’écran.", symbol: "◉" },
  { id: "design-system", name: "Design system", category: "design", categoryLabel: "Design", price: 240, description: "Organisez couleurs, règles typographiques et composants réutilisables.", symbol: "▦" },
  { id: "devtools", name: "Référencement & SEO", category: "tools", categoryLabel: "Outils", price: 90, description: "Améliorez la visibilité de vos pages dans les moteurs de recherche.", symbol: "SEO" },
  { id: "css-animation", name: "Animation CSS", category: "development", categoryLabel: "Développement", price: 140, description: "Animez vos interfaces avec des transitions et des images clés.", symbol: "↝" },
  { id: "typography", name: "CMS : WordPress & Bootstrap", category: "tools", categoryLabel: "Outils", price: 110, description: "Créez et personnalisez des sites avec WordPress et Bootstrap.", symbol: "CMS" },
  { id: "deployment", name: "Communication digitale & réseaux sociaux", category: "tools", categoryLabel: "Outils", price: 130, description: "Préparez des contenus et développez votre présence sur les réseaux sociaux.", symbol: "@" }
];

const STORAGE_KEY = "portfolio-skill-shop-v1";
const INITIAL_STATE = { credits: 500, cart: [], acquired: [] };
const skillById = new Map(SKILLS.map((skill) => [skill.id, skill]));

const elements = {
  balance: document.querySelector("#wallet-balance"),
  ownedBalance: document.querySelector("#owned-balance"),
  walletOwnedCount: document.querySelector("#wallet-owned-count"),
  walletOwnedPlural: document.querySelector("#wallet-owned-plural"),
  walletOwnedWordPlural: document.querySelector("#wallet-owned-word-plural"),
  catalogue: document.querySelector("#skill-catalogue"),
  catalogueCount: document.querySelector("#catalogue-count"),
  filters: document.querySelector(".shop-filters"),
  cartItems: document.querySelector("#cart-items"),
  cartEmpty: document.querySelector("#cart-empty"),
  cartCount: document.querySelector("#cart-count"),
  cartTotal: document.querySelector("#cart-total"),
  checkoutButton: document.querySelector("#checkout-button"),
  clearCartButton: document.querySelector("#clear-cart"),
  cartMessage: document.querySelector("#cart-message"),
  ownedSkills: document.querySelector("#owned-skills"),
  ownedEmpty: document.querySelector("#owned-empty"),
  ownedCount: document.querySelector("#owned-count"),
  productionForm: document.querySelector("#production-form"),
  productionHours: document.querySelector("#production-hours"),
  productionPreview: document.querySelector("#production-preview"),
  productionButton: document.querySelector("#production-button"),
  productionMessage: document.querySelector("#production-message"),
  cartPanel: document.querySelector("#cart-panel"),
  showCartButton: document.querySelector("#show-cart"),
  bonusNotice: document.querySelector("#bonus-notice"),
  bonusButton: document.querySelector("#bonus-button")
};

function isValidIdList(value) {
  return Array.isArray(value)
    && value.every((id) => typeof id === "string" && skillById.has(id))
    && new Set(value).size === value.length;
}

function isValidState(value) {
  return value !== null
    && typeof value === "object"
    && Number.isSafeInteger(value.credits)
    && value.credits >= 0
    && isValidIdList(value.cart)
    && isValidIdList(value.acquired)
    && value.cart.every((id) => !value.acquired.includes(id));
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return { state: { ...INITIAL_STATE, cart: [], acquired: [] }, warning: "", isNew: true };
    }

    const parsed = JSON.parse(stored);
    if (isValidState(parsed)) {
      return {
        state: { credits: parsed.credits, cart: [...parsed.cart], acquired: [...parsed.acquired] },
        warning: "",
        isNew: false
      };
    }
  } catch {
    return {
      state: { ...INITIAL_STATE, cart: [], acquired: [] },
      warning: "Les données sauvegardées sont illisibles ou inaccessibles. Une nouvelle partie a été chargée en mémoire.",
      isNew: false
    };
  }

  return {
    state: { ...INITIAL_STATE, cart: [], acquired: [] },
    warning: "Les données sauvegardées ne sont pas valides. Une nouvelle partie a été chargée en mémoire.",
    isNew: false
  };
}

let { state, warning: storageWarning, isNew: isNewState } = loadState();
let activeFilter = "all";
let bonusHideTimeout;

function saveState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    state = nextState;
    return true;
  } catch {
    showMessage(elements.cartMessage, "La progression n’a pas pu être enregistrée dans ce navigateur.", true);
    return false;
  }
}

function showMessage(target, message, isError) {
  target.textContent = message;
  target.classList.toggle("is-error", isError);
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderCatalogue() {
  const visibleSkills = SKILLS.filter((skill) => activeFilter === "all" || skill.category === activeFilter);
  elements.catalogue.replaceChildren();
  elements.catalogueCount.textContent = `${visibleSkills.length} compétence${visibleSkills.length > 1 ? "s" : ""}`;

  visibleSkills.forEach((skill) => {
    const inCart = state.cart.includes(skill.id);
    const acquired = state.acquired.includes(skill.id);
    const card = createElement("article", `skill-card${acquired ? " is-acquired" : ""}`);
    card.dataset.skillId = skill.id;

    const top = createElement("div", "skill-card-top");
    top.append(createElement("span", "skill-symbol", skill.symbol));
    top.append(createElement("span", "skill-category", skill.categoryLabel));
    card.append(top);
    card.append(createElement("h3", "", skill.name));
    card.append(createElement("p", "", skill.description));

    const bottom = createElement("div", "skill-card-bottom");
    bottom.append(createElement("span", "skill-price", `${skill.price} crédits`));
    const addButton = createElement(
      "button",
      "skill-add",
      acquired ? "Acquise" : inCart ? "Dans le panier" : "Ajouter"
    );
    addButton.type = "button";
    addButton.disabled = acquired || inCart;
    addButton.setAttribute("aria-label", `${acquired ? "Compétence acquise" : inCart ? "Déjà dans le panier" : "Ajouter"} : ${skill.name}`);
    addButton.addEventListener("click", () => addToCart(skill.id));
    bottom.append(addButton);
    card.append(bottom);

    card.addEventListener("pointerenter", () => card.classList.add("is-peeked"));
    card.addEventListener("pointerleave", () => card.classList.remove("is-peeked"));
    elements.catalogue.append(card);
  });
}

function renderCart() {
  const cartSkills = state.cart.map((id) => skillById.get(id));
  const total = cartSkills.reduce((sum, skill) => sum + skill.price, 0);
  elements.cartItems.replaceChildren();
  elements.cartCount.textContent = String(cartSkills.length);
  elements.cartTotal.textContent = String(total);
  elements.cartEmpty.hidden = cartSkills.length > 0;
  elements.cartItems.hidden = cartSkills.length === 0;
  elements.checkoutButton.disabled = cartSkills.length === 0;
  elements.clearCartButton.disabled = cartSkills.length === 0;

  cartSkills.forEach((skill) => {
    const item = createElement("div", "cart-item");
    item.append(createElement("span", "cart-item-name", skill.name));
    item.append(createElement("span", "cart-item-price", `${skill.price} crédits`));
    const removeButton = createElement("button", "cart-remove", "Retirer");
    removeButton.type = "button";
    removeButton.setAttribute("aria-label", `Retirer ${skill.name} du panier`);
    removeButton.addEventListener("click", () => removeFromCart(skill.id));
    item.append(removeButton);
    elements.cartItems.append(item);
  });
}

function renderOwned() {
  const acquiredSkills = state.acquired.map((id) => skillById.get(id));
  elements.ownedSkills.replaceChildren();
  elements.ownedCount.textContent = String(acquiredSkills.length);
  elements.walletOwnedCount.textContent = String(acquiredSkills.length);
  elements.walletOwnedPlural.textContent = acquiredSkills.length === 1 ? "" : "s";
  elements.walletOwnedWordPlural.textContent = acquiredSkills.length === 1 ? "" : "s";
  elements.ownedEmpty.hidden = acquiredSkills.length > 0;

  acquiredSkills.forEach((skill) => {
    const item = createElement("div", "owned-skill");
    item.append(createElement("span", "owned-skill-symbol", "✓"));
    item.append(createElement("span", "", skill.name));
    elements.ownedSkills.append(item);
  });
}

function renderState() {
  elements.balance.textContent = String(state.credits);
  elements.ownedBalance.textContent = String(state.credits);
  renderCatalogue();
  renderCart();
  renderOwned();
}

function commit(nextState) {
  if (!saveState(nextState)) return false;
  renderState();
  return true;
}

function addToCart(skillId) {
  if (state.cart.includes(skillId) || state.acquired.includes(skillId)) return;
  const nextState = { ...state, cart: [...state.cart, skillId] };
  if (!commit(nextState)) return;
  showMessage(elements.cartMessage, "Compétence ajoutée au panier.", false);
  const updatedCard = elements.catalogue.querySelector(`[data-skill-id="${skillId}"]`);
  if (updatedCard) {
    updatedCard.classList.add("is-added-flash");
    window.setTimeout(() => updatedCard.classList.remove("is-added-flash"), 420);
  }
  if (window.matchMedia("(max-width: 800px)").matches) {
    elements.cartPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function removeFromCart(skillId) {
  const nextState = { ...state, cart: state.cart.filter((id) => id !== skillId) };
  if (commit(nextState)) showMessage(elements.cartMessage, "Compétence retirée du panier.", false);
}

function clearCart() {
  if (state.cart.length === 0) return;
  if (commit({ ...state, cart: [] })) showMessage(elements.cartMessage, "Panier vidé.", false);
}

elements.filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  elements.filters.querySelectorAll("[data-filter]").forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle("is-active", isActive);
    filterButton.setAttribute("aria-pressed", String(isActive));
  });
  renderCatalogue();
});

elements.clearCartButton.addEventListener("click", clearCart);
elements.checkoutButton.addEventListener("click", () => {
  if (state.cart.length === 0) return;
  const total = state.cart.reduce((sum, id) => sum + skillById.get(id).price, 0);
  if (state.credits < total) {
    showMessage(elements.cartMessage, `Solde insuffisant : il manque ${total - state.credits} crédits.`, true);
    return;
  }

  const nextState = {
    credits: state.credits - total,
    cart: [],
    acquired: [...state.acquired, ...state.cart]
  };
  if (commit(nextState)) {
    elements.checkoutButton.classList.add("is-pulsing");
    window.setTimeout(() => elements.checkoutButton.classList.remove("is-pulsing"), 420);
    showMessage(elements.cartMessage, "Achat validé : vos compétences ont été ajoutées à votre collection.", false);
  }
});

function updateProductionPreview() {
  const hours = Number(elements.productionHours.value);
  elements.productionPreview.textContent = Number.isInteger(hours) && hours >= 1 && hours <= 24
    ? `+${hours * 20} crédits`
    : "1 à 24 heures";
}

elements.productionHours.addEventListener("input", updateProductionPreview);
elements.productionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!elements.productionForm.reportValidity()) return;
  const hours = Number(elements.productionHours.value);
  const creditsEarned = hours * 20;
  if (!Number.isSafeInteger(creditsEarned)) {
    showMessage(elements.productionMessage, "Veuillez saisir un nombre d’heures valide.", true);
    return;
  }
  const updatedBalance = state.credits + creditsEarned;
  if (!Number.isSafeInteger(updatedBalance)) {
    showMessage(elements.productionMessage, "Le solde maximal de crédits est atteint.", true);
    return;
  }

  if (!commit({ ...state, credits: updatedBalance })) return;
  showMessage(elements.productionMessage, `Production terminée : +${creditsEarned} crédits.`, false);
  elements.productionButton.disabled = true;
  elements.productionButton.textContent = "Production en cours…";
  window.setTimeout(() => {
    elements.productionButton.disabled = false;
    elements.productionButton.innerHTML = "Lancer la production <span aria-hidden=\"true\">↗</span>";
  }, 3000);
});

function canUseShortcut(event) {
  const target = event.target;
  return !event.ctrlKey && !event.metaKey && !event.altKey
    && !(target instanceof HTMLElement && (
      target.isContentEditable
      || target.matches("input, textarea, select, button")
    ));
}

document.addEventListener("keydown", (event) => {
  if (!canUseShortcut(event)) return;
  if (event.key.toLowerCase() === "c") {
    event.preventDefault();
    clearCart();
  } else if (event.key.toLowerCase() === "p") {
    event.preventDefault();
    const isHidden = elements.cartPanel.hidden;
    elements.cartPanel.hidden = !isHidden;
    elements.showCartButton.hidden = isHidden;
  }
});

elements.showCartButton.addEventListener("click", () => {
  elements.cartPanel.hidden = false;
  elements.showCartButton.hidden = true;
});

function scheduleBonus() {
  const delay = 30000 + Math.floor(Math.random() * 30001);
  window.setTimeout(() => {
    elements.bonusNotice.hidden = false;
    bonusHideTimeout = window.setTimeout(() => {
      elements.bonusNotice.hidden = true;
      scheduleBonus();
    }, 10000);
  }, delay);
}

elements.bonusButton.addEventListener("click", () => {
  if (elements.bonusNotice.hidden) return;
  window.clearTimeout(bonusHideTimeout);
  elements.bonusNotice.hidden = true;
  const bonus = 10 + Math.floor(Math.random() * 31);
  const updatedBalance = state.credits + bonus;
  if (!Number.isSafeInteger(updatedBalance)) {
    showMessage(elements.cartMessage, "Le solde maximal de crédits est atteint.", true);
  } else if (commit({ ...state, credits: updatedBalance })) {
    showMessage(elements.cartMessage, `Bonus récolté : +${bonus} crédits !`, false);
  }
  scheduleBonus();
});

renderState();
if (storageWarning) {
  showMessage(elements.cartMessage, storageWarning, true);
} else if (isNewState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showMessage(elements.cartMessage, "La progression ne peut pas être enregistrée dans ce navigateur.", true);
  }
}
scheduleBonus();
