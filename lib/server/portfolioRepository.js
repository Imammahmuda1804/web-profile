import "server-only";

import { separateDrafts, includeDrafts } from "../publication.mjs";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { defaultPortfolioData } from "@/data/portfolio";
import { migrateExperiencePhotos } from "@/lib/studioCollection.mjs";
import { mergePortfolio, validatePortfolio } from "@/lib/portfolioSchema.mjs";
import { supabaseServerKey } from "./adminConfiguration";

export const PORTFOLIO_ROW = "main";
const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;

export function createPortfolioClient(key = supabaseServerKey()) {
  if (!endpoint || !key) return null;
  return createClient(endpoint, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(8000) }) },
  });
}

export async function withPrivateProjects(client,document,revision) {
  if(!revision || !document?.hasProjectDrafts)return document;
  const {data,error}=await client.from("portfolio_data").select("data").eq("id","drafts-"+revision).single();
  if(error || !data?.data?.drafts)throw error || new Error("Draft data unavailable");
  return includeDrafts(document,data.data);
}

export async function loadPortfolio(client, withStorageState = false, editor=false) {
  const { data, error } = await client.from("portfolio_data")
    .select(withStorageState ? "data,revision,retired_assets" : "data,revision")
    .eq("id", PORTFOLIO_ROW).maybeSingle();
  if (error) throw error;
  const raw=editor || withStorageState?await withPrivateProjects(client,data?.data,data?.revision):data?.data;
  const merged = mergePortfolio(defaultPortfolioData, raw);
  const validated = validatePortfolio(merged);
  if (!validated.success) {
    if (data) throw new Error("Stored portfolio has invalid fields", { cause: validated.error.issues });
    throw new Error("Invalid default portfolio", { cause: validated.error.issues });
  }
  return {
    portfolio: validated.data, revision: data?.revision ?? null,
    ...(withStorageState ? { retiredAssets: data?.retired_assets ?? [] } : {}),
  };
}

export const getPublicPortfolio = cache(async () => {
  const readKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const client = readKey ? createPortfolioClient(readKey) : null;
  if (client) {
    try {
      // Retry a dropped public read once. Never retry writes or validation errors.
      const started = Date.now();
      const result = await loadPortfolio(client).catch(async error => {
        if (error.message !== "TypeError: fetch failed" || Date.now() - started > 2500) throw error;
        await new Promise(resolve => setTimeout(resolve, 300));
        return loadPortfolio(client);
      });
      return result.portfolio;
    } catch (error) {
      console.warn("Using bundled portfolio because the Supabase read failed:", error.code || error.message);
    }
  }
  return migrateExperiencePhotos(defaultPortfolioData);
});

export async function persistPortfolio(client, portfolio, revision, retiredAssets) {
  const next = crypto.randomUUID();
  // Stage a private, revision-specific document first. Only the successful
  // compare-and-swap on main selects which draft the editor can open.
  const {published,privateData}=separateDrafts(portfolio);
  if(privateData){
    const {error}=await client.from("portfolio_data").insert({
      id:"drafts-"+next,revision:crypto.randomUUID(),data:privateData,updated_at:new Date().toISOString()
    });
    if(error)throw error;
  }
  const row = { data: privateData?{...published,hasProjectDrafts:true}:published, revision: next, retired_assets: retiredAssets, updated_at: new Date().toISOString() };
  const table = client.from("portfolio_data");
  const operation = revision === null
    ? table.insert({ ...row, id: PORTFOLIO_ROW })
    : table.update(row).eq("id", PORTFOLIO_ROW).eq("revision", revision);
  const { data, error } = await operation.select("revision").maybeSingle();
  if (error?.code === "23505") return null;
  if (error) throw error;
  return data?.revision ?? null;
}
