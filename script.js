import products from "./utils/data.js";

//*select the dom elems
const productsWrapper = document.getElementById("products-wrapper");
const checkboxes = document.querySelectorAll(".check");
const filtersContainer = document.getElementById("filters-container");
const searchInput = document.getElementById("search");
const cartCount = document.getElementById("cart-count");
const noResultsMessage = document.querySelector("#no-results");
const cartIcon = document.getElementById("svg-cart");
const cartSummary = document.querySelector("#cart-summary");

//init cart item
let cartItemCount = 0;

//init product elem []
const productElems = [];

//event listener for filtering
filtersContainer.addEventListener("change", filterProducts);
searchInput.addEventListener("input", filterProducts);

//create product element
function createElement(type, className, innerHTML) {
  //create el
  const element = document.createElement(type);
  element.className = className;
  element.innerHTML = innerHTML;
  document.body.append(element);

  return element;
}

function getProductHTML(prod) {
  //<!--relative because i want to position the add to cart btn within, around the img-->
  //  <!--changing it based on the status, if it s in the cart add or remove-->
  return ` <div
            class="bg-zinc-100 flex justify-center relative overflow-hidden group cursor-pointer border rounded-xl"
          >
            <img
              src="${prod.url}"
              class="w-full h-full object-cover"
              alt="${prod.name}"
            />
         
            <button
class="status bg-black text-white absolute bottom-0 left-0 right-0 text-center py-2 translate-y-full transition group-hover:translate-y-0 cursor-pointer"
            >
              Add To Cart
            </button>
          </div>
          <p class="text-xl">${prod.name}</p>
          <strong>$${prod.price.toLocaleString()}</strong>
  `;
}

cartIcon.addEventListener("click", openOrder);

function openOrder(e) {
  e.stopPropagation(); // prevent click from bubbling to document
  cartSummary.classList.toggle("hidden");
}

// close when clicking outside
document.addEventListener("click", () => {
  cartSummary.classList.add("hidden");
});
//loop over the products and create an elem for each one
products.forEach((prod) => {
  //create an element of type div, for every product
  const product = createElement("div", "item space-y-2", getProductHTML(prod));
  const btn = product.querySelector(".status");

  //event listener on the btn, lidsten to a click
  btn.addEventListener("click", updateTheCart);

  productElems.push(product);
  productsWrapper.appendChild(product);
});

//add or remove item from cart
function updateTheCart(e) {
  const statusElement = e.target; //give me the actual el that i click on
  const productElem = statusElement.closest(".item"); // urcă la div-ul părinte
  const index = productElems.indexOf(productElem);
  const product = products[index];
  //check if has a class of added (toggle)
  if (statusElement.classList.contains("added")) {
    //already added and i want to remove it from cart
    statusElement.classList.remove("added");
    statusElement.innerText = "Add From Cart";
    statusElement.classList.remove("bg-red-600"); //remove the current color
    statusElement.classList.add("bg-black");

    cartItemCount--; //decrease the count
  } else {
    //add to cart
    statusElement.classList.add("added");
    statusElement.innerText = "Remove From Cart";
    statusElement.classList.remove("bg-zinc-800"); //remove the current color
    statusElement.classList.add("bg-red-600");

    cartItemCount++; //increase the count

    addToOrderSummary(product);
  }

  //update cart item ( update the count )
  cartCount.innerText = cartItemCount.toString();
}
//filter based on the category check and searching
function filterProducts() {
  //get the search term
  const searchT = searchInput.value.trim().toLowerCase();

  //get checked categories by id and put in [].

  const checkedCategories = Array.from(checkboxes) //  convert the nodelist checkboxes in []
    .filter(
      (check) =>
        //filter each check where it s actually checked
        check.checked,
    )
    .map((check) => check.id); //extract just the id prop from checkbox, after map ["cameras","smarthpones"]

  //loop over the products and check for matches (for each product elem)
  productElems.forEach((productElem, index) => {
    const product = products[index]; //imperecheaza

    //includes() the search term if whatever i pass is included in the search term
    const matchesSearch = product.name.toLowerCase().includes(searchT); //check to see if the product matches the search or the checked cat.

    //show the matches, verify the category
    const isInCheckedCategory =
      checkedCategories.length === 0 || // no checkbox checked
      checkedCategories.includes(product.category); //checks if the product's category string is present anywhere in the checkedCategories array

    //show or hide the product based on matches
    if (matchesSearch && isInCheckedCategory) {
      productElem.classList.remove("hidden");
    } else {
      //no match
      productElem.classList.add("hidden");
    }
  });

  //verify how many products are visible after filter.
  // keep the elem without class hidden
  const visibleProduct = productElems.filter(
    (elem) => !elem.classList.contains("hidden"),
  );

  //render the message remove the class
  if (visibleProduct.length === 0) {
    noResultsMessage.classList.remove("hidden");
  } else {
    //the message is gone add the class
    noResultsMessage.classList.add("hidden");
  }
}
function elementHTML(product) {
  return `
              <div class="flex justify-between items-center">
                <p class="text-gray-400 text-left text-sm">${product.name}</p>
                <p class="text-black text-left text-lg">$${product.price.toLocaleString()}</p>
              </div>
                    
  `;
}

function addToOrderSummary(product) {
  const cartItems = document.querySelector("#cart-items"); //find the container cart and select the id of the cart items.

  //delete the message "Your cart is empty"
  const emptyMsg = cartItems.querySelector(".empty-msg"); //remove the message
  if (emptyMsg) emptyMsg.remove(); //if its already exist the message "Your cart is empty"

  //create a new element row for product
  const item = document.createElement("div");
  item.className = "w-full";
  item.dataset.name = product.name; //ref for product name
  item.innerHTML = elementHTML(product);
  cartItems.appendChild(item); //add to the dom

  updateTotal();
}

//remove order function
function removeOrderSummary(product) {
  const cartItems = document.querySelector("#cart-items"); //find the elem in dom
  const item = cartItems.querySelector(`[data-name="${product.name}"]`); //use the data-name attribute

  //if its empty
  if (item) item.remove();

  //check if the cart is empty
  const remaining = cartItems.querySelectorAll("[data-name]"); //select all the data-name elems.

  if (remaining.length === 0) {
    //if its empty, reset it manually
    cartItems.innerHTML = `<p class="empty-msg text-gray-400 text-sm">Your cart is empty.</p>`;
    document.querySelector("#cart-total").innerText = "$0.00"; // reset total
    return; // oprește aici, nu mai apela updateTotal
  }
  updateTotal();
}

function updateTotal() {
  const cartItems = document.querySelector("#cart-items");
  const items = cartItems.querySelectorAll("[data-name]");
  let total = 0;

  items.forEach((item, index) => {
    const product = products.find((p) => p.name === item.dataset.name);
    if (product) total += product.price;
  });

  document.querySelector("#cart-total").innerText =
    `$${total.toLocaleString()}`;
}
