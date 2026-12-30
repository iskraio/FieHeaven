// Only for the Home page (index.html).
// Load it after homes.js, and before effects.js so that the cards get animated.


// ---------- Featured homes ----------

const featuredHomes = homes.slice(0, 3);
document.getElementById("featured-homes").innerHTML = featuredHomes.map(homeCard).join("");


// ---------- Search ----------

const search = document.getElementById("search");
const searchResult = document.getElementById("search-result");

// The areas come from layout.js, and the types from homes.js
search.area.innerHTML += areas.map(area => `<option>${area}</option>`).join("");
search.type.innerHTML += homeTypes.map(type => `<option>${type}</option>`).join("");

// Says how many homes match, before the person even presses the button
function showResultCount() {
  const found = findHomes({
    area: search.area.value,
    type: search.type.value,
    price: search.price.value
  }).length;

  searchResult.textContent = found > 0
    ? `${count(found, "home")} available for this search.`
    : "No homes match yet. Try another area or a wider price.";
}

search.addEventListener("change", showResultCount);
showResultCount();
