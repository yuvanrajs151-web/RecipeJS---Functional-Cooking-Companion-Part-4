const RecipeApp = (function(){

/* ---------------- STATE ---------------- */

let currentFilter = "all"
let searchQuery = ""
let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || []

let debounceTimer


/* ---------------- DATA ---------------- */

const recipes = [

{
id:1,
title:"Pasta",
difficulty:"easy",
ingredients:["pasta","salt","garlic","tomato sauce"],
steps:[
"Boil water",
"Add pasta",
{
text:"Prepare sauce",
substeps:[
"Heat oil",
"Add garlic",
"Add tomato sauce"
]
},
"Mix and serve"
]
},

{
id:2,
title:"Fried Rice",
difficulty:"easy",
ingredients:["rice","egg","soy sauce","vegetables"],
steps:[
"Cook rice",
"Heat oil",
{
text:"Cook egg",
substeps:[
"Break egg",
"Scramble egg"
]
},
"Add rice and soy sauce"
]
},

{
id:3,
title:"Pancakes",
difficulty:"medium",
ingredients:["flour","milk","egg","sugar"],
steps:[
"Mix ingredients",
"Pour batter",
"Flip pancake",
"Serve"
]
},

{
id:4,
title:"Salad",
difficulty:"easy",
ingredients:["lettuce","tomato","cucumber","olive oil"],
steps:[
"Chop vegetables",
"Mix bowl",
"Add dressing"
]
}

]


/* ---------------- DOM ---------------- */

const recipeContainer = document.getElementById("recipeContainer")
const searchInput = document.getElementById("searchInput")
const clearSearch = document.getElementById("clearSearch")
const recipeCounter = document.getElementById("recipeCounter")


/* ---------------- RECURSION ---------------- */

function renderSteps(steps){

let html = "<ol>"

steps.forEach(step=>{

if(typeof step === "string"){

html += `<li>${step}</li>`

}else{

html += `<li>${step.text}`

if(step.substeps){

html += `<div class="substeps">`
html += renderSteps(step.substeps)
html += `</div>`

}

html += `</li>`

}

})

html += "</ol>"

return html

}


/* ---------------- CREATE CARD ---------------- */

function createRecipeCard(recipe){

const isFav = favorites.includes(recipe.id)

return `

<div class="recipe-card">

<button
class="favorite-btn ${isFav ? "favorite" : ""}"
data-recipe-id="${recipe.id}">
♥
</button>

<h3>${recipe.title}</h3>

<button class="toggle-btn" data-toggle="steps" data-recipe-id="${recipe.id}">
Show Steps
</button>

<button class="toggle-btn" data-toggle="ingredients" data-recipe-id="${recipe.id}">
Show Ingredients
</button>

<div class="steps-container" data-recipe-id="${recipe.id}">
${renderSteps(recipe.steps)}
</div>

<div class="ingredients-container" data-recipe-id="${recipe.id}">
<ul>
${recipe.ingredients.map(i=>`<li>${i}</li>`).join("")}
</ul>
</div>

</div>

`

}


/* ---------------- SEARCH ---------------- */

function applySearch(list){

if(!searchQuery) return list

return list.filter(recipe=>{

const titleMatch = recipe.title.toLowerCase().includes(searchQuery)

const ingredientMatch = recipe.ingredients.some(i =>
i.toLowerCase().includes(searchQuery)
)

return titleMatch || ingredientMatch

})

}


/* ---------------- FILTER ---------------- */

function applyFilter(list){

if(currentFilter === "favorites"){
return list.filter(r => favorites.includes(r.id))
}

if(currentFilter === "easy"){
return list.filter(r => r.difficulty === "easy")
}

return list

}


/* ---------------- UPDATE DISPLAY ---------------- */

function updateDisplay(){

let filtered = applySearch(recipes)

filtered = applyFilter(filtered)

recipeCounter.textContent =
`Showing ${filtered.length} of ${recipes.length} recipes`

recipeContainer.innerHTML =
filtered.map(createRecipeCard).join("")

}


/* ---------------- FAVORITES ---------------- */

function toggleFavorite(id){

id = Number(id)

if(favorites.includes(id)){

favorites = favorites.filter(f=>f!==id)

}else{

favorites.push(id)

}

localStorage.setItem(
"recipeFavorites",
JSON.stringify(favorites)
)

updateDisplay()

}


/* ---------------- TOGGLE ---------------- */

function handleToggleClick(e){

const btn = e.target.closest(".toggle-btn")

if(!btn) return

const id = btn.dataset.recipeId
const type = btn.dataset.toggle

const container =
document.querySelector(`.${type}-container[data-recipe-id="${id}"]`)

container.classList.toggle("visible")

}


/* ---------------- SEARCH HANDLER ---------------- */

function handleSearch(){

clearTimeout(debounceTimer)

debounceTimer = setTimeout(()=>{

searchQuery = searchInput.value.toLowerCase()

updateDisplay()

},300)

}


/* ---------------- CLICK HANDLER ---------------- */

function handleClick(e){

if(e.target.classList.contains("favorite-btn")){
toggleFavorite(e.target.dataset.recipeId)
}

handleToggleClick(e)

}


/* ---------------- FILTER BUTTONS ---------------- */

document.querySelectorAll("[data-filter]").forEach(btn=>{

btn.addEventListener("click",()=>{

currentFilter = btn.dataset.filter

updateDisplay()

})

})


/* ---------------- EVENT LISTENERS ---------------- */

function setupEventListeners(){

recipeContainer.addEventListener("click",handleClick)

searchInput.addEventListener("input",handleSearch)

clearSearch.addEventListener("click",()=>{

searchInput.value = ""
searchQuery = ""

updateDisplay()

})

}


/* ---------------- INIT ---------------- */

function init(){

console.log("RecipeApp starting")

setupEventListeners()

updateDisplay()

console.log("RecipeApp ready")

}


/* ---------------- PUBLIC API ---------------- */

return{
init
}

})()

document.addEventListener("DOMContentLoaded",RecipeApp.init)