import sanitizeHtml from "sanitize-html";

// Deja pasar solo el HTML que genera el editor (Tiptap) y quita todo lo demás
// (scripts, iframes, estilos, atributos on*, javascript: en enlaces, etc.).
const opciones = {
  allowedTags: [
    "p", "div", "br", "hr",
    "strong", "b", "em", "i", "u", "s", "del", "code",
    "h1", "blockquote", "pre",
    "ul", "ol", "li",
    "a",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  // Los enlaces que escriba una empresa no deben tener acceso a la página
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer nofollow",
    }),
  },
};

export const sanitizarHtml = (html) =>
  typeof html === "string" ? sanitizeHtml(html, opciones).trim() : "";
