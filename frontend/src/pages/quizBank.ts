// To add a question: [text, CORRECT option, wrong, wrong, wrong, explanation]
type Row = [string, string, string, string, string, string];

const BANK: Record<string, Row[]> = {
  Physics: [
    ["A wire of resistance R is stretched uniformly to double its length. Its new resistance is:", "4R", "2R", "R/2", "R", "Volume is constant, so area halves. R = ρL/A becomes 4R."],
    ["The escape velocity from Earth’s surface is about:", "11.2 km/s", "7.9 km/s", "9.8 km/s", "3.0 km/s", "v = √(2gR) ≈ 11.2 km/s."],
    ["At the mean position of a particle in SHM:", "Speed is maximum, acceleration is zero", "Speed is zero, acceleration is maximum", "Both are maximum", "Both are zero", "Displacement is zero, so a = −ω²x = 0."],
    ["In Young’s experiment, if slit separation is halved, fringe width:", "Doubles", "Halves", "Stays the same", "Becomes four times", "β = λD/d, so β is inversely proportional to d."],
    ["A charged, disconnected capacitor is filled with a dielectric K. Its energy becomes:", "U/K", "KU", "U", "K²U", "Charge is fixed and C becomes KC, so Q²/2C is divided by K."],
    ["At the same speed, a projectile at 30° has the same range as one at:", "60°", "45°", "90°", "15°", "Range depends on sin 2θ, and sin 60° = sin 120°."],
  ],
  Chemistry: [
    ["The hybridisation of sulphur in SF₆ is:", "sp³d²", "sp³d", "sp³", "dsp²", "Six bond pairs give an octahedral shape."],
    ["The pH of 0.001 M HCl is:", "3", "1", "11", "7", "[H⁺] = 10⁻³ M, so pH = 3."],
    ["The unit of a first order rate constant is:", "s⁻¹", "mol L⁻¹ s⁻¹", "L mol⁻¹ s⁻¹", "mol s⁻¹", "Rate (mol L⁻¹ s⁻¹) divided by concentration (mol L⁻¹)."],
    ["Moles of an ideal gas in 11.2 L at STP (22.4 L per mole):", "0.5", "1", "2", "0.25", "11.2 / 22.4 = 0.5."],
    ["The oxidation state of Cr in K₂Cr₂O₇ is:", "+6", "+3", "+7", "+5", "2 + 2x − 14 = 0, so x = +6."],
    ["The most electronegative element is:", "Fluorine", "Oxygen", "Chlorine", "Nitrogen", "Fluorine is 4.0 on the Pauling scale."],
  ],
  Mathematics: [
    ["Evaluate ∫₀^(π/2) sin x / (sin x + cos x) dx", "π/4", "π/2", "1", "0", "Replace x with π/2 − x and add: 2I = π/2."],
    ["The derivative of sin²x is:", "sin 2x", "cos²x", "2 sin x", "cos 2x", "2 sin x cos x = sin 2x."],
    ["lim (x→0) sin 3x / x equals:", "3", "1", "1/3", "0", "3 · (sin 3x / 3x) → 3."],
    ["The determinant of the matrix [2 3; 1 4] is:", "5", "11", "8", "−5", "2·4 − 3·1 = 5."],
    ["The value of i²⁰²⁶ is:", "−1", "1", "i", "−i", "2026 leaves remainder 2 on division by 4, so it equals i²."],
    ["The slope of the line 3x + 4y = 7 is:", "−3/4", "3/4", "−4/3", "4/3", "y = −(3/4)x + 7/4."],
  ],
};

const KEY = "cet_last_quiz";

/** One random question per subject, not the same as last time, options shuffled. */
export function pickQuestions() {
  let last: string[] = [];
  try { last = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { /* storage blocked */ }

  const set = Object.entries(BANK).map(([sub, rows]) => {
    const fresh = rows.filter((r) => !last.includes(r[0]));
    const [q, right, w1, w2, w3, why] = fresh[Math.floor(Math.random() * fresh.length)];
    const o = [right, w1, w2, w3];
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
    return { sub, q, o, a: o.indexOf(right), why };
  });

  try { localStorage.setItem(KEY, JSON.stringify(set.map((x) => x.q))); } catch { /* ignore */ }
  return set;
}
