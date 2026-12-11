import { z } from "zod";
import type { PluginServerContext } from "@getpaseo/plugin/server";
import { createFixtureProvider } from "./server/fixture-provider";

export default function contribute(server: PluginServerContext) {
  for (const id of ["fixture-planner", "fixture-builder", "fixture-broken", "fixture-spare"]) {
    server.registerProvider(createFixtureProvider(id));
  }
  // The spare has known headroom when a test puts the builder over its limit.
  for (const [id, usedPct] of [["fixture-builder", 60], ["fixture-spare", 10]] as const) {
    server.registerUsageSource({
      id,
      label: `${id} (test)`,
      providers: [id],
      input: z.object({}),
      async discover() {
        return [{ key: "fixture", label: "Fixture account", provider: id, input: {} }];
      },
      async fetch() {
        return {
          status: "available",
          planLabel: "Fixture",
          windows: [{ id: "five_hour", label: "5-hour", shortLabel: "5h", usedPct, remainingPct: 100 - usedPct, durationSeconds: 18_000 }],
        };
      },
    });
  }
  return () => {};
}
