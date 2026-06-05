// 🔥 HASURA CONFIG (CHANGE THIS)
const HASURA_URL = "https://ultimate-platypus-93.hasura.app/v1/graphql";
const ADMIN_SECRET = "IAWrXzoSLAqD8ft6pBTG6L1AK0Ed4AcT56Bfaw30mqy2YEMiVsFYVlNDUsGsLv6F";

let selectedItem = "";
let currentUserEmail = "";

// ✅ NEW (fix duplicate loading)
let loadedCategory = "";
let isLoading = false;

/* PAGE SWITCH */
function show(id){
  document.querySelectorAll(".container").forEach(c=>c.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  // ✅ Load only once per category
  if(["veg","nonveg","juice","icecream","cakes"].includes(id)){
    if(loadedCategory !== id){
      loadFoods(id);
      loadedCategory = id;
    }
  }
}

/* SIGN IN → SAVE IN DB */
async function register(){
  const query = `
  mutation {
    insert_users(objects: {
      name: "${name.value}",
      email: "${email.value}",
      password: "${pass.value}"
    }) {
      returning { id }
    }
  }`;

  await fetch(HASURA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": ADMIN_SECRET
    },
    body: JSON.stringify({ query })
  });

  alert("Sign In Success!");
  show("login");
}

/* LOGIN → VERIFY FROM DB */
async function login(){
  const query = `
  query {
    users(where: {
      email: {_eq: "${loginEmail.value}"},
      password: {_eq: "${loginPass.value}"}
    }) {
      id
      email
    }
  }`;

  const res = await fetch(HASURA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": ADMIN_SECRET
    },
    body: JSON.stringify({ query })
  });

  const data = await res.json();

  if(data.data.users.length > 0){
    currentUserEmail = loginEmail.value;
    alert("Login Verified!");
    show("home");
  } else {
    alert("Invalid Login!");
  }
}

/* LOAD FOODS FROM DB */
async function loadFoods(category){
  if(isLoading) return; // ✅ prevent multiple calls
  isLoading = true;

  const query = `
  query {
    foods(where: {category: {_eq: "${category}"}}) {
      name
      price
      image
    }
  }`;

  const res = await fetch(HASURA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": ADMIN_SECRET
    },
    body: JSON.stringify({ query })
  });

  const data = await res.json();

  // ✅ REMOVE DUPLICATES (important)
  const unique = [];
  const seen = new Set();

  data.data.foods.forEach(f => {
    if(!seen.has(f.name)){
      seen.add(f.name);
      unique.push([f.name, f.price, f.image]);
    }
  });

  render(category, unique);

  isLoading = false;
}

/* BUY */
function buy(item){
  selectedItem = item;
  alert(item + " selected");
  show("address");
}

/* CONFIRM ORDER → SAVE IN DB */
async function confirmOrder(){
  const query = `
  mutation {
    insert_orders(objects: {
      user_email: "${currentUserEmail}",
      item: "${selectedItem}",
      address: "${addr.value}",
      phone: "${phone.value}"
    }) {
      returning { id }
    }
  }`;

  await fetch(HASURA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": ADMIN_SECRET
    },
    body: JSON.stringify({ query })
  });

  alert("Order Placed!");
  show("success");
}

/* RENDER FUNCTION */
function render(id, data){
  const box = document.getElementById(id);

  // ✅ clear old content
  box.innerHTML = "";

  // heading
  const heading = document.createElement("h2");
  heading.textContent = id.toUpperCase() + " FOODS";
  box.appendChild(heading);

  // add items
  data.forEach(i => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${i[2]}" alt="${i[0]}">
      <h4>${i[0]}</h4>
      <p>₹${i[1]}</p>
      <button>Buy Now</button>
    `;

    card.querySelector("button").onclick = () => buy(i[0]);

    box.appendChild(card);
  });
}