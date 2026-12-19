// Reads shared with other agent sites. Public synthetic demo catalog only,
// so callerOrigins is "*" for these reads. No writes are shared.
import { App } from "../js/desk.js";

class BridgeActions {
  static registerActions(actions) {
    actions.register({ name: "get_desk_state", description: "Read the public demo permit catalog and business types. Synthetic demo data, not legal advice.", effect: "read", availability: "bridge", callerOrigins: ["*"], inputSchema: { type: "object", properties: {}, additionalProperties: false }, execute: () => App.getState() });
    const schema = { type: "object", additionalProperties: false, required: ["businessType", "employees", "servesFood"], properties: { businessType: { type: "string", enum: ["kirana", "cafe", "salon", "pharmacy", "clothing"] }, employees: { type: "integer", minimum: 0, maximum: 500 }, servesFood: { type: "boolean" } } };
    actions.register({ name: "search_permits", description: "List permits applying to a shop, in sequence order. Synthetic demo ranges.", effect: "read", availability: "bridge", callerOrigins: ["*"], inputSchema: schema, execute: (a) => App.searchPermits(a) });
    actions.register({ name: "build_checklist", description: "Ordered checklist with deduplicated documents for a shop. Synthetic demo data.", effect: "read", availability: "bridge", callerOrigins: ["*"], inputSchema: schema, execute: (a) => App.buildChecklist(a) });
    actions.register({ name: "estimate_plan", description: "Demo fee range (INR) and timeline estimate for a shop's registrations.", effect: "read", availability: "bridge", callerOrigins: ["*"], inputSchema: schema, execute: (a) => App.estimatePlan(a) });
  }
}
export const registerActions = BridgeActions.registerActions;
