mutation {
  addFood(
    name: "Cheese Pizza",
    description: "Delicious mozzarella pizza",
    price: 12.99,
    available: true,
    categoryId: "1"
    
  ) {
    id
    name
    price
    description
    available
  }
}

mutation {
  updateFood(
    id: "3"
    name: "Updated Paneer Pizza"
    price: 220.5
    available: false
  ) {
    id
    name
    price
    available
  }
}


mutation {
  deleteFood(id: "32") 
}
=====================================================================================
mutation with variables:
mutation AddFood($name: String!, $description: String, $price: Float, $available: Boolean, $categoryId: ID) {
  addFood(name: $name, description: $description, price: $price, available: $available, categoryId: $categoryId) {
    id
    name
    description
    price
    available
  }
}

{
  "name": "Burger",
  "description": "Grilled chicken burger with cheese",
  "price": 149.99,
  "available": true,
  "categoryId": "2"
}


for update:
mutation UpdateFood($id: ID!, $name: String, $price: Float, $available: Boolean) {
  updateFood(id: $id, name: $name, price: $price, available: $available) {
    id
    name
    price
    available
  }
}
{
  "id": "58",
  "name": "Burger Supreme",
  "price": 179.99,
  "available": true
}

for delete food:
mutation DeleteFood($id: ID!) {
  deleteFood(id: $id)
}

{
  "id": "58"
}

=========================================

Nested mutations:
mutation AddFoodWithCategory($category: CategoryInput!, $food: FoodInput!) {
  addFoodWithCategory(categoryInput: $category, foodInput: $food) {
    id
    name
    price
    available
    category {
      id
      name
      description
      imageUrl
    }
  }
}
variables for the above mutations
{
  "category": {
    "id": "c101",
    "name": "Burgers",
    "description": "Delicious homemade burgers",
    "imageUrl": "https://cdn-icons-png.flaticon.com/512/1046/1046784.png"
  },
  "food": {
    "name": "Veggie Delight",
    "description": "A healthy burger with fresh veggies and cheese",
    "price": 199,
    "available": true
  }
}

####################Bulk update
mutation BulkUpdateFood($updates: [FoodUpdateInput!]!) {
  bulkUpdateFood(updates: $updates) {
    id
    name
    price
    available
  }
}
variables for the above query
{
  "updates": [
    {
      "id": "1",
      "price": 250,
      "available": true
    },
    {
      "id": "2",
      "name": "Spicy Veggie Burger",
      "price": 220
    }
  ]
}
