/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as guests_mutations from "../guests/mutations.js";
import type * as guests_queries from "../guests/queries.js";
import type * as merchants_mutations from "../merchants/mutations.js";
import type * as merchants_queries from "../merchants/queries.js";
import type * as orders from "../orders.js";
import type * as products from "../products.js";
import type * as restaurant from "../restaurant.js";
import type * as tables from "../tables.js";
import type * as user from "../user.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  "guests/mutations": typeof guests_mutations;
  "guests/queries": typeof guests_queries;
  "merchants/mutations": typeof merchants_mutations;
  "merchants/queries": typeof merchants_queries;
  orders: typeof orders;
  products: typeof products;
  restaurant: typeof restaurant;
  tables: typeof tables;
  user: typeof user;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
