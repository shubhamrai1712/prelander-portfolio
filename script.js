let allData = [];
let wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

fetch("data.json")
  .then(res => res.json())
  .then(data => {
    allData = data;
    renderPortfolio(data);
  });

function renderPortfolio(data) {
  const portfolio = document.getElementById("portfolio");
  portfolio.innerHTML = "";
  const verticals = groupBy(data, "vertical");

  for (const [vertical, vItems] of Object.entries(verticals)) {
    const section = document.createElement("section");
    section.className = "vertical";
    const h2 = document.createElement("h2");
    h2.textContent = capitalize(vertical);
    section.appendChild(h2);

    const categories = groupBy(vItems, "category");
    for (const [cat, cItems] of Object.entries(categories)) {
      const block = document.createElement("div");
      block.className = "category-block";
      const h3 = document.createElement("h3");
      h3.textContent = cat;
      block.appendChild(h3);

      const grid = document.createElement("div");
      grid.className = "card-grid";
      cItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        const isWishlisted = wishlist.includes(item.id);

        card.innerHTML = `
          <button class="wishlist-btn ${isWishlisted ? "active" : ""}" data-id="${item.id}">❤️</button>
          <img src="${item.image}" alt="${item.title}">
          <div class="card-content">
            <h4>${item.title}</h4>
            <p>${item.vertical} | ${item.category}</p>
          </div>
          <a href="${item.url}" target="_blank">Preview →</a>
        `;

        grid.appendChild(card);
      });
      block.appendChild(grid);
      section.appendChild(block);
    }
    portfolio.appendChild(section);
  }

  // Attach heart click events
  document.querySelectorAll(".wishlist-btn").forEach(btn => {
    btn.addEventListener("click", () => toggleWishlist(btn.dataset.id, btn));
  });
}

// Toggle wishlist
function toggleWishlist(id, btn) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    btn.classList.remove("active");
  } else {
    wishlist.push(id);
    btn.classList.add("active");
  }
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

// Show only wishlist
document.getElementById("viewWishlist").addEventListener("click", () => {
  const saved = allData.filter(item => wishlist.includes(item.id));
  renderPortfolio(saved);
});

// Reset view
document.getElementById("resetView").addEventListener("click", () => {
  renderPortfolio(allData);
});
// ✅ Search functionality
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const filtered = allData.filter(item =>
    item.title.toLowerCase().includes(query) ||
    item.vertical.toLowerCase().includes(query) ||
    item.category.toLowerCase().includes(query)
  );
  renderPortfolio(filtered);
});

function groupBy(arr, key) {
  return arr.reduce((acc, obj) => {
    (acc[obj[key]] = acc[obj[key]] || []).push(obj);
    return acc;
  }, {});
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
