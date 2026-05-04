import { CHEAT_SHEETS } from "@/content/cheatsheets";
import { CheatSheetView } from "@/components/cheatsheets/CheatSheetView";

export default function CheatSheetsPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 lg:px-8">
      <header className="mb-6">
        <div className="text-xs uppercase tracking-ops text-cyber-green mb-1">Reference</div>
        <h1 className="text-3xl font-semibold">Cheat Sheets</h1>
        <p className="text-sm text-ink-muted mt-1 max-w-3xl">
          Quick reference for the commands, flags, ports, and frameworks you'll touch most often.
        </p>
      </header>
      <CheatSheetView sheets={CHEAT_SHEETS} />
    </div>
  );
}
