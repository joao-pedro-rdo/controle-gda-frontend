const fs = require("fs");
const path = require("path");

// Arquivos que ainda usam cor fixa, emoji ou react-icons/md. Cada tarefa
// seguinte remove entradas daqui; caminhos relativos a src, com "/".
const PENDING = [];

const C =
  "red|blue|green|orange|yellow|teal|purple|pink|indigo|cyan|amber|emerald|rose|sky|lime|violet|fuchsia";
// "#abc" que não é cor: entidade (&#123;), âncora, seletor ou referência de SVG.
const NOT_COLOR = "(?<![&\\w/])(?<!(?:href|to)=\\{?[\"'`])(?<!querySelector(?:All)?\\([\"'`])(?<!url\\()";
const RULES = [
  new RegExp(`["'](${C})(\\.\\d+)?["']`),
  new RegExp(`-(${C}|black)-\\d{2,3}\\b`),
  new RegExp(`${NOT_COLOR}#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\\w-])`, "i"),
  /\brgba?\(\s*[\d.]/i,
  /\p{Extended_Pictographic}/u,
  /react-icons\/md/,
];

const isOffense = (text) => RULES.some((r) => r.test(text));

const toSlash = (p) => p.replace(/\\/g, "/");
const SRC = path.dirname(toSlash(__dirname));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = toSlash(path.join(dir, e.name));
    if (e.isDirectory()) return walk(full);
    return /\.(js|jsx|ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

function offenders() {
  return walk(SRC)
    .map((f) => f.slice(SRC.length + 1))
    .filter((rel) => !rel.startsWith("theme/") && !/\.test\./.test(rel))
    .filter((rel) => {
      const text = fs.readFileSync(`${SRC}/${rel}`, "utf8");
      return isOffense(text);
    })
    .sort();
}

test.each([
  'color="#fff"',
  "color: #1a2;",
  "bg-[#abc]",
  "border: 1px solid #ABCD",
  'fill="#1351b4"',
  "color: #1351b480;",
  "background: rgb(0, 0, 0)",
  "rgba(255,255,255,.5)",
  "bg-[rgb(0_0_0)]",
  'colorScheme="cyan"',
  'color="rose.500"',
  "text-amber-500",
  "hover:bg-emerald-50",
  "ring-sky-300 text-lime-700",
  "border-violet-200",
  "from-fuchsia-950",
])("a regra rejeita %s", (text) => expect(isOffense(text)).toBe(true));

test.each([
  'href="#abc"',
  "href='#faded'",
  "href={`#abc`}",
  'to="#add"',
  "&#123;",
  "&#x1F;",
  'document.querySelector("#abc")',
  "url(#abc)",
  "/pagina#abc",
  'id="#abc-titulo"',
  "#abcde",
  "rgb(var(--cor))",
  "skyline-100 primrose",
  "text-brand-500 bg-gray-50",
])("a regra aceita %s", (text) => expect(isOffense(text)).toBe(false));

test("cor fixa ou emoji só nos arquivos pendentes", () =>
  expect(offenders()).toEqual([...PENDING].sort()));
