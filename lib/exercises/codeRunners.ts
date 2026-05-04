/**
 * Sandboxed code runners for the CodeExercise variant.
 * Uses `new Function` for JS code — runs in the same context but in a
 * function scope. Test runners are registered by name.
 */

interface RunResult {
  output: string;
  passed: boolean;
}

type Runner = (userCode: string) => RunResult;

const runners: Record<string, Runner> = {};

function reg(name: string, fn: Runner) {
  runners[name] = fn;
}

export function runCode(runner: string, userCode: string): RunResult {
  const r = runners[runner];
  if (!r) return { output: `No runner registered for "${runner}"`, passed: false };
  try {
    return r(userCode);
  } catch (e: any) {
    return { output: `Runtime error: ${e.message ?? e}`, passed: false };
  }
}

reg("hexConverter", (code) => {
  // expect: function toHex(n) { ... }
  let fn: any;
  try {
    fn = new Function(`${code}; return typeof toHex === 'function' ? toHex : null;`)();
  } catch (e: any) {
    return { output: `Compile error: ${e.message}`, passed: false };
  }
  if (!fn) return { output: "Define a function `toHex(n)` that returns a hex string.", passed: false };
  const cases: [number, string][] = [
    [0, "0"],
    [10, "a"],
    [255, "ff"],
    [4096, "1000"],
  ];
  const lines: string[] = [];
  let ok = true;
  for (const [input, expected] of cases) {
    let actual;
    try {
      actual = String(fn(input)).toLowerCase();
    } catch (e: any) {
      lines.push(`toHex(${input}) threw: ${e.message}`);
      ok = false;
      continue;
    }
    const pass = actual === expected;
    lines.push(`toHex(${input}) = ${actual} ${pass ? "✓" : `✗ (expected ${expected})`}`);
    if (!pass) ok = false;
  }
  return { output: lines.join("\n"), passed: ok };
});

reg("caesarShift", (code) => {
  let fn: any;
  try {
    fn = new Function(`${code}; return typeof caesar === 'function' ? caesar : null;`)();
  } catch (e: any) {
    return { output: `Compile error: ${e.message}`, passed: false };
  }
  if (!fn) return { output: "Define a function `caesar(text, shift)`.", passed: false };
  const cases: [string, number, string][] = [
    ["abc", 1, "bcd"],
    ["xyz", 2, "zab"],
    ["Hello", 3, "Khoor"],
    ["Cyber", 13, "Plore"],
  ];
  const lines: string[] = [];
  let ok = true;
  for (const [text, shift, expected] of cases) {
    let actual;
    try {
      actual = String(fn(text, shift));
    } catch (e: any) {
      lines.push(`caesar(${JSON.stringify(text)}, ${shift}) threw: ${e.message}`);
      ok = false;
      continue;
    }
    const pass = actual === expected;
    lines.push(
      `caesar(${JSON.stringify(text)}, ${shift}) = ${JSON.stringify(actual)} ${pass ? "✓" : `✗ (expected ${JSON.stringify(expected)})`}`,
    );
    if (!pass) ok = false;
  }
  return { output: lines.join("\n"), passed: ok };
});

reg("logParser", (code) => {
  // expect: function countFailedLogins(log) { return number }
  let fn: any;
  try {
    fn = new Function(`${code}; return typeof countFailedLogins === 'function' ? countFailedLogins : null;`)();
  } catch (e: any) {
    return { output: `Compile error: ${e.message}`, passed: false };
  }
  if (!fn) return { output: "Define `countFailedLogins(log)` that returns a number.", passed: false };
  const sample = `May 03 09:14:21 server sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:24 server sshd[1234]: Failed password for root from 10.0.0.5 port 49232
May 03 09:14:30 server sshd[1240]: Accepted password for operator from 10.0.0.6 port 49250
May 03 09:14:42 server sshd[1245]: Failed password for admin from 10.0.0.7 port 49260
May 03 09:14:49 server sshd[1250]: Connection closed by 10.0.0.5 port 49232`;
  const expected = 3;
  let actual;
  try {
    actual = fn(sample);
  } catch (e: any) {
    return { output: `Threw: ${e.message}`, passed: false };
  }
  const pass = actual === expected;
  return {
    output: `countFailedLogins(...) = ${actual} ${pass ? "✓" : `✗ (expected ${expected})`}`,
    passed: pass,
  };
});
