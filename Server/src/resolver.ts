import { promises as fs } from "fs";
import path from "path";
//Resolver - is responsible for resolving the actual data for a field

type AnyObj = { [k: string]: any };

// Data now comes from a local JSON file instead of Mock API.
// Resolved from the project root so it works with both ts-node and compiled dist/.
const DATA_FILE = path.join(process.cwd(), "src", "data", "foods.json");

async function readFoods(): Promise<AnyObj[]> {
  const data = JSON.parse(await fs.readFile(DATA_FILE, "utf-8"));
  return Array.isArray(data) ? data : [];
}

async function writeFoods(foods: AnyObj[]): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(foods, null, 2), "utf-8");
}

function nextId(foods: AnyObj[]): string {
  return String(Math.max(0, ...foods.map((f) => Number(f.id) || 0)) + 1);
}

async function fetchAllFoods(): Promise<AnyObj[]> {
  return readFoods();
}

async function fetchFoodById(id: string): Promise<AnyObj | null> {
  const foods = await readFoods();
  return foods.find((f) => String(f.id) === String(id)) ?? null;
}

// ✅ Mutation Helper Functions

async function addFoodToAPI(food: AnyObj): Promise<AnyObj> {
  const foods = await readFoods();
  const { categoryId, ...rest } = food;
  let category = null;
  if (categoryId) {
    category =
      foods.find((f) => String(f.category?.id) === String(categoryId))
        ?.category ?? null;
  }
  const created = {
    id: nextId(foods),
    ...rest,
    category,
    ingredients: rest.ingredients ?? [],
    reviews: rest.reviews ?? [],
  };
  foods.push(created);
  await writeFoods(foods);
  return created;
}

async function updateFoodInAPI(id: string, updates: AnyObj): Promise<AnyObj> {
  const foods = await readFoods();
  const idx = foods.findIndex((f) => String(f.id) === String(id));
  if (idx === -1) throw new Error(`Failed to update food: ${id} not found`);
  // ignore undefined/null fields so partial updates don't wipe data
  const clean = Object.fromEntries(
    Object.entries(updates).filter(([, v]) => v !== undefined && v !== null)
  );
  foods[idx] = { ...foods[idx], ...clean, id: foods[idx].id };
  await writeFoods(foods);
  return foods[idx];
}

async function deleteFoodFromAPI(id: string): Promise<boolean> {
  const foods = await readFoods();
  const remaining = foods.filter((f) => String(f.id) !== String(id));
  if (remaining.length === foods.length) {
    throw new Error(`Failed to delete food: ${id} not found`);
  }
  await writeFoods(remaining);
  return true;
}

//========================Nested mutations ======================================
async function addFoodWithCategoryToAPI(
  categoryInput: AnyObj,
  foodInput: AnyObj
): Promise<AnyObj> {
  const foods = await readFoods();
  const created = {
    id: nextId(foods),
    ...foodInput,
    category: categoryInput,
    ingredients: [],
    reviews: [],
  };
  foods.push(created);
  await writeFoods(foods);
  return created;
}
//==========================bulk update mutation==============
async function bulkUpdateFoodInAPI(updates: AnyObj[]): Promise<AnyObj[]> {
  const results = [];
  for (const update of updates) {
    const { id, ...rest } = update;
    results.push(await updateFoodInAPI(id, rest));
  }
  return results;
}
//Because GraphQL resolvers always receive 4 parameters, automatically.
// Their order is FIXED: (parent, args, context, info) 
//But you ONLY want args.
//Still, GraphQL forces the resolver to follow the order.


//end - helper function for mutations

export const resolvers = {
  Query: {
    foods: async (
      _: any,
      args: {
        limit?: number;
        offset?: number;
        orderBy?: string;
        order?: string;
        where?: { categoryName?: string; minPrice?: number; maxPrice?: number };
      }
    ) => {
      const { limit, offset, orderBy, order, where } = args; //destructuring 
      let allFoods = await fetchAllFoods();

      // --- Filter (WHERE clause) ---
      if (where) {
        if (where.categoryName) {
          allFoods = allFoods.filter(
            (f: any) =>
              f.category?.name?.toLowerCase() ===
              where.categoryName.toLowerCase()
          );
        }
        if (where.minPrice !== undefined) {
          allFoods = allFoods.filter((f: any) => f.price >= where.minPrice);
        }
        if (where.maxPrice !== undefined) {
          allFoods = allFoods.filter((f: any) => f.price <= where.maxPrice);
        }
      }

      // --- Sort (ORDER BY) ---
      if (orderBy) {
        const dir = order?.toLowerCase() === "desc" ? -1 : 1;
        allFoods.sort((a: any, b: any) => {
          if (a[orderBy] < b[orderBy]) return -1 * dir;
          if (a[orderBy] > b[orderBy]) return 1 * dir;
          return 0;
        });
      }

      // --- Pagination ---
      const start = offset ?? 0;
      if (typeof limit === "number") {
        return allFoods.slice(start, start + limit);
      }
      return allFoods.slice(start);
    },

    getAllFoods: async (_: any, args: { limit?: number; offset?: number }) => {
      const { limit, offset } = args;
      const foods = await fetchAllFoods();
      const off = offset ?? 0;
      if (typeof limit === "number") return foods.slice(off, off + limit);
      return foods.slice(off);
    },

    getFoodById: async (_: any, { id }: { id: string }) => {
      return (await fetchFoodById(id)) ?? null;
    },

    getFoodsByCategory: async (
      _: any,
      {
        categoryName,
        limit,
        offset,
      }: { categoryName: string; limit?: number; offset?: number }
    ) => {
      const foods = await fetchAllFoods();
      const filtered = foods.filter(
        (f: AnyObj) =>
          f.category?.name?.toLowerCase() === categoryName.toLowerCase()
      );
      const off = offset ?? 0;
      if (typeof limit === "number") return filtered.slice(off, off + limit);
      return filtered.slice(off);
    },

    categoriesList: async () => {
      const foods = await fetchAllFoods();
      const map: Record<string, AnyObj> = {};
      for (const f of foods) {
        if (f.category?.id) map[f.category.id] = f.category;
      }
      return Object.values(map);
    },

    reviewsByFood: async (_: any, { foodId }: { foodId: string }) => {
      const food = await fetchFoodById(foodId);
      if (!food) return [];
      return Array.isArray(food.reviews) ? food.reviews : [];
    },
  },

  Food: {
    category: (parent: AnyObj) => parent.category ?? null,
    reviews: (parent: AnyObj) =>
      Array.isArray(parent.reviews) ? parent.reviews : [],
    ingredients: (parent: AnyObj) =>
      Array.isArray(parent.ingredients) ? parent.ingredients : [],
  },
  //resolver for mutation
  Mutation: {
    // ✅ 1. Add Food
    addFood: async (_: any, args: AnyObj) => {
      return await addFoodToAPI(args);
    },

    // ✅ 2. Update Food
    updateFood: async (_: any, args: AnyObj) => {
      const { id, ...rest } = args;
      return await updateFoodInAPI(id, rest);
    },

    // ✅ 3. Delete Food
    deleteFood: async (_: any, { id }: { id: string }) => {
      return await deleteFoodFromAPI(id);
    },

    //========================================Nested mutation========================
    addFoodWithCategory: async (
      _: any, //_ Unused parameter -Required by GraphQL resolver signature
      { categoryInput, foodInput }: { categoryInput: AnyObj; foodInput: AnyObj }
    ) => {
      return await addFoodWithCategoryToAPI(categoryInput, foodInput);
    },
    //==============================bulk update mutation============================
    bulkUpdateFood: async (_: any, { updates }: { updates: AnyObj[] }) => {
      return await bulkUpdateFoodInAPI(updates);
    },
  },
};

//Subscription: The GraphQL operation used when a client wants real-time data updates is called subscription