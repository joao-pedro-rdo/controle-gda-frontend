// Quem aparece na Home ("No interior do quartel"). Condição copiada da Home
// original: visitante não agendado OU permissionário, sempre com entrada e sem saída.
export const isInside = (el) =>
  (el.isVisitor &&
    el.isScheduled != true &&
    !el.exited &&
    el.type === "Entrada") ||
  (el.isPermissionario === true && !el.exited && el.type === "Entrada");
