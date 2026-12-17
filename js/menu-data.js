/*
 * Menu information for Quick Bite Restaurant.
 * An array of category objects; every category holds an array of option objects.
 * All prices are in PKR. The page is generated from this data, so a price or item
 * is changed here only once.
 */
const MENU = [
  {
    id: "burger",
    category: "Burger",
    icon: "🍔",
    options: [
      { name: "Zinger", price: 450 },
      { name: "Beef", price: 550 },
      { name: "Chicken", price: 350 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "pizza",
    category: "Pizza",
    icon: "🍕",
    options: [
      { name: "Small", price: 600 },
      { name: "Medium", price: 950 },
      { name: "Large", price: 1400 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "fries",
    category: "Fries",
    icon: "🍟",
    options: [
      { name: "Regular", price: 150 },
      { name: "Loaded", price: 350 },
      { name: "Cheese", price: 300 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "beverage",
    category: "Beverage",
    icon: "🥤",
    options: [
      { name: "Pepsi", price: 100 },
      { name: "Juice", price: 200 },
      { name: "Shake", price: 300 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "dessert",
    category: "Dessert",
    icon: "🍨",
    options: [
      { name: "Ice Cream", price: 250 },
      { name: "Brownie", price: 300 },
      { name: "Cake", price: 350 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "sauce",
    category: "Sauce",
    icon: "🥫",
    options: [
      { name: "Garlic", price: 50 },
      { name: "Mayo", price: 40 },
      { name: "BBQ", price: 60 },
      { name: "None", price: 0 }
    ]
  }
];

/* Billing rules (Part C). Kept in one object so a rule can be changed in one place. */
const BILL_RULES = {
  discountSlabs: [                 // checked from the highest minimum down
    { min: 4000, rate: 0.15 },     // Rs. 4,000 or above  -> 15%
    { min: 2000, rate: 0.10 },     // Rs. 2,000 to < 4,000 -> 10%
    { min: 0, rate: 0 }            // below Rs. 2,000      -> no discount
  ],
  deliveryCharges: {
    "Home Delivery": 200,          // per order
    "Dine-in": 0,
    "Takeaway": 0
  },
  minMeals: 1,
  maxMeals: 10
};
