import { isInside } from "./inside";

const base = { type: "Entrada", exited: false };

test("visitante com entrada sem saída está no interior", () => {
  expect(isInside({ ...base, isVisitor: true })).toBe(true);
});

test("visitante agendado (isScheduled true) não aparece", () => {
  expect(isInside({ ...base, isVisitor: true, isScheduled: true })).toBe(false);
});

test("isScheduled falso, nulo ou ausente não esconde o visitante", () => {
  expect(isInside({ ...base, isVisitor: true, isScheduled: false })).toBe(true);
  expect(isInside({ ...base, isVisitor: true, isScheduled: null })).toBe(true);
});

test("permissionário aparece mesmo se isScheduled for true", () => {
  expect(isInside({ ...base, isPermissionario: true, isScheduled: true })).toBe(true);
});

test("permissionário exige isPermissionario === true", () => {
  expect(isInside({ ...base, isPermissionario: "true" })).toBe(false);
});

test("quem saiu ou não é Entrada não aparece", () => {
  expect(isInside({ ...base, isVisitor: true, exited: true })).toBe(false);
  expect(isInside({ ...base, isPermissionario: true, exited: true })).toBe(false);
  expect(isInside({ ...base, isVisitor: true, type: "Saída" })).toBe(false);
});

test("nem visitante nem permissionário não aparece", () => {
  expect(isInside({ ...base })).toBe(false);
});
