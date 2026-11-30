const fs = require("fs");
const path = require("path");

// Arquivos que ainda usam cor fixa, emoji ou react-icons/md. Cada tarefa
// seguinte remove entradas daqui; caminhos relativos a src, com "/".
const PENDING = [
  "components/CsvImport.jsx",
  "components/FrontControl/AccessModeToggle.jsx",
  "components/FrontControl/PersonPicker.jsx",
  "components/FrontControl/RecentScans.jsx",
  "components/FrontControl/ScanResult.jsx",
  "components/FrontControl/ScannerModeToggle.jsx",
  "components/Navbar/InsidePopup.jsx",
  "components/Navbar/index.js",
  "components/Navbar/navButtons.js",
  "components/QRCodeInput/index.js",
  "components/Report/ReportFilters.jsx",
  "components/Report/ReportTable.jsx",
  "components/Report/ReportTableRow.jsx",
  "components/Settings/DestinationManager.jsx",
  "components/Settings/index.js",
  "components/Unauthorized/index.js",
  "components/features/Form/ColorSelect.jsx",
  "components/features/Form/DestinationSelect.jsx",
  "components/features/Person/PersonForm.jsx",
  "components/features/Person/PersonList.jsx",
  "components/features/Person/PersonVehicles.jsx",
  "components/features/Unauthorized/ImageUpload.jsx",
  "components/features/Unauthorized/PessoaNaoAutorizadaForm.jsx",
  "components/features/Unauthorized/PhotoCapture.jsx",
  "components/features/Unauthorized/UnauthorizedPersonCard.jsx",
  "components/features/Vehicle/OwnerPicker.jsx",
  "components/features/Vehicle/VehicleForm.jsx",
  "components/features/Visitor/ImageCapture.jsx",
  "components/features/Visitor/InputField.jsx",
  "components/features/Visitor/ScheduleVisitorForm.jsx",
  "components/features/Visitor/ScheduledVisitorCard.jsx",
  "components/features/Visitor/UnauthorizedPanel.jsx",
  "components/features/Visitor/VisitorForm.jsx",
  "config/branding.ts",
  "context/AuthContext.js",
  "routes/CarCreate.js",
  "routes/ChangePassword.js",
  "routes/Dashboard.js",
  "routes/FrontControl.js",
  "routes/ListVehicles.js",
  "routes/ManageScheduledVisitors.js",
  "routes/PessoasNaoAutorizadas.js",
  "routes/Report.js",
  "routes/ScheduleVisitor.js",
  "routes/ScheduledVisitors.js",
  "routes/Users.js",
  "routes/VehicleReport.js",
  "routes/Visitors.js",
];

const C = "red|blue|green|orange|yellow|teal|purple|pink|indigo";
const RULES = [
  new RegExp(`["'](${C})(\\.\\d+)?["']`),
  new RegExp(`-(${C}|black)-\\d{2,3}\\b`),
  /#[0-9a-f]{6}\b/i,
  /\p{Extended_Pictographic}/u,
  /react-icons\/md/,
];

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
      return RULES.some((r) => r.test(text));
    })
    .sort();
}

test("cor fixa ou emoji só nos arquivos pendentes", () =>
  expect(offenders()).toEqual([...PENDING].sort()));
