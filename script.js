const API_KEY = "11b58d66204c4c14a09e04c4ed4acd39";

const searchBtn = document.getElementById("searchBtn");
const searchBox = document.getElementById("searchBox");
const recipeListEl = document.getElementById("recipe-list");
const noRecipes = document.getElementById("no-recipes");
const paginationDiv = document.getElementById("pagination");

const filterDiet = document.getElementById("filterDiet");
const filterCuisine = document.getElementById("filterCuisine");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

let currentPage = 1;
const recipesPerPage = 6;
let totalResults = 0;

let loggedIn = false;

function showAppropriateSection() {
  if (loggedIn) {
    document.getElementById("loginModal").style.display = "none";
    document.getElementById("homeSection").style.display = "block";
    document.getElementById("aboutSection").style.display = "none";
    searchBtn.disabled = false;
  } else {
    document.getElementById("loginModal").style.display = "block";
    document.getElementById("homeSection").style.display = "none";
    document.getElementById("aboutSection").style.display = "none";
    searchBtn.disabled = true;
  }
}

showAppropriateSection();

searchBtn.addEventListener("click", () => {
  currentPage = 1;
  searchBtn.disabled = true;
  searchBtn.textContent = "Searching...";
  performSearch();
});

searchBox.addEventListener("keypress", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    currentPage = 1;
    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";
    performSearch();
  }
});

[filterDiet, filterCuisine, filterType, filterCategory].forEach(elem => {
  elem.addEventListener("change", () => {
    currentPage = 1;
    performSearch();
  });
});

const recipeModal = document.getElementById("recipeModal");
const modalRecipeContent = document.getElementById("modalRecipeContent");
document.getElementById("closeRecipe").onclick = () => {
  recipeModal.style.display = "none";
};
window.onclick = e => {
  if (e.target === recipeModal) recipeModal.style.display = "none";
};

const loginModal = document.getElementById("loginModal");
const loginClose = document.getElementById("loginClose");
const authBtn = document.getElementById("authBtn");
const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");

authBtn.onclick = () => {
  loginModal.style.display = "block";
  loginResult.innerText = "";
};
loginClose.onclick = () => {
  loginModal.style.display = "none";
};
window.addEventListener("click", e => {
  if (e.target === loginModal) loginModal.style.display = "none";
});

loginForm.onsubmit = e => {
  e.preventDefault();
  const user = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  if (user && pass) {
    loggedIn = true;
    loginResult.style.color = "green";
    loginResult.innerText = "Login successful!";
    setTimeout(() => {
      showAppropriateSection();
    }, 800);
  } else {
    loginResult.style.color = "#c0392b";
    loginResult.innerText = "Please enter both username and password.";
  }
};

document.getElementById("navHome").onclick = e => {
  e.preventDefault();
  showAppropriateSection();
  document.getElementById("homeSection").scrollIntoView({ behavior: "smooth" });
  setActiveNavLink("navHome");
};

document.getElementById("navAbout").onclick = e => {
  e.preventDefault();
  document.getElementById("homeSection").style.display = "none";
  document.getElementById("aboutSection").style.display = "block";
  document.getElementById("loginModal").style.display = "none";
  setActiveNavLink("navAbout");
};

document.getElementById("navContact").onclick = e => {
  e.preventDefault();
  document.getElementById("footerContact").scrollIntoView({ behavior: "smooth" });
  setActiveNavLink("navContact");
};

function setActiveNavLink(id) {
  document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
  const activeLink = document.getElementById(id);
  if (activeLink) activeLink.classList.add("active");
}

async function performSearch() {
  recipeListEl.innerHTML = "";
  noRecipes.style.display = "none";
  paginationDiv.innerHTML = "";

  const query = searchBox.value.trim();
  if (!query) {
    noRecipes.textContent = "Please enter a search term.";
    noRecipes.style.display = "block";
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
    return;
  }
  try {
    const url = new URL("https://api.spoonacular.com/recipes/complexSearch");
    url.searchParams.append("apiKey", API_KEY);
    url.searchParams.append("query", query);
    url.searchParams.append("number", recipesPerPage);
    url.searchParams.append("offset", (currentPage - 1) * recipesPerPage);
    url.searchParams.append("addRecipeInformation", "true");

    if (filterDiet.value) url.searchParams.append("diet", filterDiet.value);
    if (filterCuisine.value) url.searchParams.append("cuisine", filterCuisine.value);
    if (filterType.value) url.searchParams.append("type", filterType.value);
    if (filterCategory.value) url.searchParams.append("tags", filterCategory.value);

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status} - ${response.statusText}`);

    const data = await response.json();
    recipesData = data.results || [];
    totalResults = data.totalResults || 0;

    if (recipesData.length > 0) {
      displayRecipes(recipesData);
      renderPagination();
    } else {
      noRecipes.textContent = "No recipes found.";
      noRecipes.style.display = "block";
    }
  } catch (err) {
    noRecipes.textContent = `Error fetching recipes: ${err.message}`;
    noRecipes.style.display = "block";
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

async function openRecipeModal(recipe) {
  try {
    const url = `https://api.spoonacular.com/recipes/${recipe.id}/information?apiKey=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch recipe details: ${res.status} ${res.statusText}`);
    const fullRecipe = await res.json();

    const ingredients = fullRecipe.extendedIngredients?.map(i => `- ${i.original}`).join("<br>") || "Ingredients info not available";

    let instructions = "";
    if (fullRecipe.instructions && fullRecipe.instructions.trim().length > 0) {
      instructions = fullRecipe.instructions;
    } else if (fullRecipe.analyzedInstructions && fullRecipe.analyzedInstructions.length > 0) {
      instructions = fullRecipe.analyzedInstructions[0].steps.map((step, idx) => `${idx + 1}. ${step.step}`).join("<br>");
    } else {
      instructions = "Instructions not available.";
    }

    modalRecipeContent.innerHTML = `
      <span class="close" id="closeRecipe">&times;</span>
      <h2>${fullRecipe.title}</h2>
      <img src="${fullRecipe.image}" alt="${fullRecipe.title}">
      <div class="ingredients"><strong>Ingredients:</strong><br>${ingredients}</div>
      <div class="instructions"><strong>Instructions:</strong><br>${instructions}</div>
      <a href="${fullRecipe.sourceUrl}" target="_blank" rel="noopener">Original Recipe Link</a>
    `;
    recipeModal.style.display = "block";
    document.getElementById("closeRecipe").onclick = () => { recipeModal.style.display = "none"; };

  } catch (error) {
    alert("Failed to load recipe details. Please try again later.");
    console.error(error);
  }
}

function displayRecipes(recipes) {
  recipeListEl.innerHTML = "";
  recipes.forEach(recipe => {
    const ingredients = recipe.extendedIngredients && recipe.extendedIngredients.length > 0
      ? recipe.extendedIngredients.map(i => i.original).join(", ")
      : "Ingredients info not available";
    const li = document.createElement("li");
    li.className = "recipe-item";
    li.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.title}">
      <h2>${recipe.title}</h2>
      <p><strong>Ingredients:</strong> ${ingredients}</p>
      <button class="view-recipe-btn">View Recipe</button>
    `;
    li.querySelector(".view-recipe-btn").onclick = () => openRecipeModal(recipe);
    recipeListEl.appendChild(li);
  });
}

function renderPagination() {
  paginationDiv.innerHTML = "";
  const maxPage = Math.ceil(totalResults / recipesPerPage);
  if (maxPage < 2) return;
  for (let i = 1; i <= maxPage && i <= 10; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    if (i === currentPage) btn.classList.add("active");
    btn.addEventListener("click", () => {
      if (i !== currentPage) {
        currentPage = i;
        performSearch();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    paginationDiv.appendChild(btn);
  }
}
