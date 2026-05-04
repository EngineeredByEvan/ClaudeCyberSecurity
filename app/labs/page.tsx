import Link from "next/link";
import { LABS } from "@/content/labs";
import { ProgressHydrator } from "@/components/ProgressHydrator";
import { LabsList } from "@/components/labs/LabsList";

export default function LabsPage() {
  return (
    <>
      <ProgressHydrator />
      <div className="mx-auto max-w-[1100px] px-4 py-8 lg:px-8">
        <header className="mb-6">
          <div className="text-xs uppercase tracking-ops text-cyber-green mb-1">Project Lab Library</div>
          <h1 className="text-3xl font-semibold">Hands-on Builds</h1>
          <p className="text-sm text-ink-muted mt-1 max-w-3xl">
            Real-world labs you can actually deploy. Each entry lists hardware, software, step-by-step
            setup, and rough cost. Tick off labs as you complete them.
          </p>
        </header>
        <LabsList labs={LABS} />
      </div>
    </>
  );
}
