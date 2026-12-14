import { ApolloClient, HttpLink, InMemoryCache, gql } from "@apollo/client";
import fetch from "cross-fetch";

interface Food {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

interface FoodsQueryResult {
  foods: Food[];
}

// Apollo Client Setup
const client = new ApolloClient({
  link: new HttpLink({
    uri: "http://localhost:4000",
    fetch,
  }),
  cache: new InMemoryCache(),
});

// A sample query
const GET_FOODS = gql`
  query {
    foods(limit: 5, offset: 3) {
      id
      name
      price
    }
  }
`;

async function run() {
  try {

    const response = await client.query<FoodsQueryResult>({
      query: GET_FOODS,
    });
    console.log("Foods:", response?.data?.foods);
  } catch (error) {
    console.error("Error:", error);
  }
}

run();
