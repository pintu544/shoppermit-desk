// Registers ShopPermit Desk operations with the agent runtime.
// Only names in agent-manifest.json actions.agentTools become website_* tools.
import { App } from "./js/desk.js";

const BIZ = { type: "string", enum: ["kirana", "cafe", "salon", "pharmacy", "clothing"], description: "Shop type." };
const EMP = { type: "integer", minimum: 0, maximum: 500, description: "Number of employees." };
const FOOD = { type: "boolean", description: "Whether food or drink is served/sold." };
const planSchema = { type: "object", additionalProperties: false, required: ["businessType", "employees", "servesFood"], properties: { businessType: BIZ, employees: EMP, servesFood: FOOD } };

class SiteActions {
  static registerActions(actions) {
    actions.register({ name: "get_desk_state", description: "Read the public demo permit catalog, business types, and any saved plan on this page. Call before answering about permits. Synthetic demo data.", effect: "read", inputSchema: { type: "object", properties: {}, additionalProperties: false }, execute: () => App.getState() });
    actions.register({ name: "search_permits", description: "List permits that apply to a shop type, employee count, and food service, in sequence order. Synthetic demo ranges, not legal advice.", effect: "read", inputSchema: planSchema, execute: (a) => App.searchPermits(a) });
    actions.register({ name: "build_checklist", description: "Build the ordered registration checklist with deduplicated documents for a shop. Call for document or order questions.", effect: "read", inputSchema: planSchema, execute: (a) => App.buildChecklist(a) });
    actions.register({ name: "estimate_plan", description: "Estimate total demo fee range (INR) and timeline days for a shop's registrations.", effect: "read", inputSchema: planSchema, execute: (a) => App.estimatePlan(a) });
    actions.register({ name: "save_plan", description: "Save the current checklist plan on this page only (reversible, nothing is filed). Call only when the visitor asks to save.", effect: "write", inputSchema: planSchema, execute: (a) => App.savePlan(a) });
  }
}
export const registerActions = SiteActions.registerActions;
