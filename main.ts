// Pitch the 1 kg High-Protein Pizza — make.fun program/v1 entry.
//
// Writes one short pitch (at most 600 characters) for a 1 kg
// high-protein pizza to entry.txt in the output directory. No
// network, no secrets, no reads outside this repository. The pitch
// itself is the entry: what goes in the pizza, how a whole kilo
// still lands a high protein count, and why it is worth baking.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The pitch, authored in this session. Protein arithmetic, checked
// against ordinary nutrition values for shop-bought ingredients:
//   - dough: 250g strong bread flour (~12g protein/100g) = 30g
//   -        180g plain Greek yogurt (~10g/100g) = 18g
//   -        1 egg = 6g
//   - sauce: 100g tomato passata = ~1g
//   - cheese: 150g mozzarella (~22g/100g) = 33g
//   - topping: 250g chicken breast, raw (~23g/100g) = 58g
//   Total: 30 + 18 + 6 + 1 + 33 + 58 = 146g, stated as "about 145g"
//   (rounded down, never up). Total weight on the scales before
//   baking: 250 + 180 + 50 (egg) + 100 + 150 + 250 + ~20g oil, yeast,
//   salt and herbs = ~1,000g. Nothing exotic, nothing a home cook
//   cannot buy in one shop trip, and the oven is an ordinary 220C.
const ENTRY =
  "One kilo of pizza, about 145 grams of protein, and not one sad diet slice in it. The base is Greek-yogurt dough: 250g strong flour, 180g yogurt and one egg, kneaded in five minutes. Then 100g rich tomato sauce, 150g mozzarella that bubbles and browns, and 250g seasoned chicken breast. The maths: 30g from the flour, 18 from the yogurt, 33 from the cheese, 58 from the chicken. A 220°C oven, twelve minutes, and out comes a crust with bite and a topping that eats like a proper pizza. Bake it tonight.";

// Gate the pitch the same way the sealed scorer does: UTF-8 text of
// 1 to 600 characters, not whitespace-only, and no em dash. The cap
// is a named constant so the gate and the scorer's 600-character
// limit cannot drift apart, and a pitch padded with trailing space
// fails loudly instead of shipping dead words.
const MAX_CHARS = 600;

function checkGate(text: string): number {
  const count = [...text].length;
  if (count < 1 || count > MAX_CHARS) {
    throw new Error(
      `entry is ${count} characters, outside the 1-${MAX_CHARS} gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (text.includes("\u2014")) {
    throw new Error("entry contains an em dash");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  return count;
}

const chars = checkGate(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back and prove the file on disk is exactly the gated pitch:
// a stray newline or a partial write must fail loudly, not ship.
// Compare bytes as well as text so an encoding drift between the
// in-memory string and the file cannot slip through unnoticed.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the gated entry");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("entry.txt byte length does not match the gated entry");
}
checkGate(written);
console.log(`wrote ${chars} characters to ${outPath}`);
