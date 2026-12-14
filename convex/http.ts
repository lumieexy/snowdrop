// Public HTTP endpoints. POST /hit counts one visit to a page of the public site (body: the page id as plain text).
// Sign-in needs no routes here: the username/password auth runs as Convex functions, and token keys are the deployment's own.
import { httpRouter, makeFunctionReference } from "convex/server";
import { httpAction } from "./_generated/server";

// Typed by hand so this compiles before `convex deploy` regenerates _generated/api; same as internal.visits.hit.
const hitRef = makeFunctionReference<"mutation", { page: string }, null>("visits:hit");

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Headers": "Content-Type",
};

const http = httpRouter();

http.route({
  path: "/hit",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const page = (await req.text()).trim();
    if (!/^[a-z0-9-]{1,40}$/.test(page)) return new Response("bad page", { status: 400, headers: cors });
    await ctx.runMutation(hitRef, { page });
    return new Response(null, { status: 204, headers: cors });
  }),
});

http.route({
  path: "/hit",
  method: "OPTIONS",
  handler: httpAction(async () => new Response(null, { status: 204, headers: cors })),
});

export default http;
