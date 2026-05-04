import type { Path } from "@/lib/types";
import { module1_1 } from "./tier1/1-1-computing";
import { module1_2 } from "./tier1/1-2-linux";
import { module1_3 } from "./tier1/1-3-networking";
import { module1_4 } from "./tier1/1-4-windows";
import { module1_5 } from "./tier1/1-5-crypto";

export const tier1: Path[] = [
  {
    id: "tier1-foundations",
    tier: 1,
    title: "Foundations",
    shortTitle: "Foundations",
    summary:
      "Computing, Linux, networking, Windows, and cryptography fundamentals. The base layer everything else stands on.",
    accent: "blue",
    modules: [module1_1, module1_2, module1_3, module1_4, module1_5],
  },
];
