# -------------------------------------------------------
# 1) SIMPLE QUERY (basic)
# -------------------------------------------------------
# Fetch only the fields you need (no args, no variables)
query {
  foods {
    id
    name
    price
  }
}

# -------------------------------------------------------
# 2) QUERY WITH INLINE PARAMETERS (inline args)
# -------------------------------------------------------
# Pagination with inline arguments
query {
  foods(limit: 5, offset: 0) {
    id
    name
    price
  }
}

# -------------------------------------------------------
# 3) QUERY USING VARIABLES (recommended for frontends)
# -------------------------------------------------------
# Query using variables for limit & offset
query GetFoods($limit: Int, $offset: Int) {
  foods(limit: $limit, offset: $offset) {
    id
    name
    price
  }
}
# Variables (paste into Variables panel)
 {
   "limit": 5,
   "offset": 0
}

# -------------------------------------------------------
# 4) ALIASES (rename result fields in the response)
# -------------------------------------------------------
# Useful when calling the same query multiple times in one operation
query {
  cheapFoods: foods(limit: 3, orderBy: "price", order: "asc") {
    id
    name
    price
  }
  moreFoods: foods(limit: 3, offset: 3, orderBy: "price", order: "asc") {
    id
    name
    price
  }
}


# -------------------------------------------------------
# 5) FRAGMENTS (reuse field selections)
# -------------------------------------------------------
# Define a fragment and reuse it across queries
fragment FoodFields on Food {
  id
  name
  price
  category { name }
}

query q1 {
  foods(limit: 3) {
    ...FoodFields
    review
  }
}

# Reusing the same fragment for another query (example)
query UseFragment2 {
  getFoodById(id: "1") {
    ...FoodFields
  }
}

# -------------------------------------------------------
# 6) DIRECTIVES (@include / @skip) — conditional fields
# -------------------------------------------------------
# Use a variable to control whether reviews are included
query GetFoodsWithOptionalReviews($showReviews: Boolean!) {
  foods(limit: 3) {
    id
    name
    price
    reviews @include(if: $showReviews) {
      user
      comment
      rating
    }
  }
}
# Variables:
# { "showReviews": true }

# -------------------------------------------------------
# 7) WHERE (filtering) + ORDER BY (sorting) + pagination
# -------------------------------------------------------
# Inline filter + sort (all inline)
query {
  foods(
    where: { categoryName: "Burgers" },
    orderBy: "price",
    order: "asc",
    limit: 5,
    offset: 0
  ) {
    id
    name
    price
    category { name }
  }
}

# Same with variables (preferred)
query FilterSortVars(
  $where: FoodFilter,
  $orderBy: String,
  $order: String,
  $limit: Int,
  $offset: Int
) {
  foods(where: $where, orderBy: $orderBy, order: $order, limit: $limit, offset: $offset) {
    id
    name
    price
    category { name }
  }
}
# Variables:
 {
   "where": { "categoryName": "Burger", "minPrice": 100, "maxPrice": 400 },
   "orderBy": "price",
   "order": "asc",
   "limit": 5,
   "offset": 0
 }

# -------------------------------------------------------
# 8) NESTED QUERIES (fetch nested objects)
# -------------------------------------------------------
query {
  foods(limit: 2) {
    id
    name
    price
    category {
      id
      name
      description
    }
    reviews {
      user
      comment
      rating
      date
    }
    ingredients
  }
}

# -------------------------------------------------------
# 9) COMBINED EXAMPLE (filters, sort, variables, fragment)
# -------------------------------------------------------
fragment TEACH_Food on Food {
  id
  name
  price
  category { name }
}

query TeachCombined($filter: FoodFilter, $limit: Int, $orderBy: String) {
  foods(where: $filter, orderBy: $orderBy, order: "desc", limit: $limit) {
    ...TEACH_Food
  }
}
# Variables:
 {
   "filter": { "categoryName": "Pizza", "minPrice": 150 },
   "limit": 4,
   "orderBy": "price"
 }

# -------------------------------------------------------
# 10) INTROSPECTION (see what queries & args exist)
# -------------------------------------------------------
Basic view:
you can fetch meta data about queries in that graphql url. you can use intellisense to further extend and understand more detail on it.
{
  __schema {
    queryType {
      fields {
        name
        description
      }
    }
  }
}
you can fetch meta data about mutation type in that graphql url. you can use intellisense to further extend and understand more detail on it.
{
  __schema {
    mutationType {
      fields {
        name
        description
      }
    }
  }
}
detailed view. bit complex to understanding in the beginning

{
  __schema {
    queryType { name }
    mutationType { name }
    types {
      name
      kind
      fields {
        name
        args { name type { name kind ofType { name kind } } }
        type { name kind ofType { name kind } }
      }
    }
  }
}


