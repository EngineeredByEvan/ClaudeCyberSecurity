import type { Path } from "@/lib/types";
import { module2_1 } from "./tier2/2-1-principles";
import { module2_2 } from "./tier2/2-2-threats";
import { module2_3 } from "./tier2/2-3-vulns";
import { module2_4 } from "./tier2/2-4-tooling";
import { module2_5 } from "./tier2/2-5-nmap";
import { module2_6 } from "./tier2/2-6-wireshark";

export const tier2: Path[] = [
  {
    id: "tier2-security",
    tier: 2,
    title: "Security Foundations",
    shortTitle: "Security Foundations",
    summary:
      "Principles, threat landscape, common vulnerabilities, and the core tooling (Nmap, Wireshark) every operator must know.",
    accent: "amber",
    prereqs: ["tier1-foundations"],
    modules: [module2_1, module2_2, module2_3, module2_4, module2_5, module2_6],
  },
];
