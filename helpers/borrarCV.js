import { unlink } from "node:fs/promises";
export const borrarCV = (archivo) =>
  archivo ? unlink(archivo.path).catch(() => {}) : undefined;
