/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as assignments from "../assignments.js";
import type * as auth from "../auth.js";
import type * as choices from "../choices.js";
import type * as contentSync from "../contentSync.js";
import type * as feedback from "../feedback.js";
import type * as flashcards from "../flashcards.js";
import type * as http from "../http.js";
import type * as lessons from "../lessons.js";
import type * as lib from "../lib.js";
import type * as limits from "../limits.js";
import type * as plans from "../plans.js";
import type * as quiz from "../quiz.js";
import type * as shareRules from "../shareRules.js";
import type * as studentAuth from "../studentAuth.js";
import type * as students from "../students.js";
import type * as topicSets from "../topicSets.js";
import type * as users from "../users.js";
import type * as visits from "../visits.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  assignments: typeof assignments;
  auth: typeof auth;
  choices: typeof choices;
  contentSync: typeof contentSync;
  feedback: typeof feedback;
  flashcards: typeof flashcards;
  http: typeof http;
  lessons: typeof lessons;
  lib: typeof lib;
  limits: typeof limits;
  plans: typeof plans;
  quiz: typeof quiz;
  shareRules: typeof shareRules;
  studentAuth: typeof studentAuth;
  students: typeof students;
  topicSets: typeof topicSets;
  users: typeof users;
  visits: typeof visits;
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

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
};
