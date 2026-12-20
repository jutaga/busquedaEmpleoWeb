import { useEffect } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

// Atributos del área editable: se enlaza con la etiqueta, la ayuda y el error
// del <Campo> igual que un input normal.
const atributos = (id, ariaInvalid, ariaDescribedby) => ({
  class: "editor-contenido texto-rico",
  role: "textbox",
  "aria-multiline": "true",
  "aria-labelledby": `${id}-label`,
  ...(ariaInvalid ? { "aria-invalid": "true" } : {}),
  ...(ariaDescribedby ? { "aria-describedby": ariaDescribedby } : {}),
});

// Editor de texto con formato para la descripción de la vacante.
// Devuelve HTML (o "" si está vacío). El backend lo limpia con sanitize-html.
export const EditorDescripcion = ({
  id,
  value,
  onChange,
  onBlur,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
    ],
    content: value || "",
    editorProps: { attributes: atributos(id, ariaInvalid, ariaDescribedby) },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    onBlur: () => onBlur?.(),
  });

  // Si aparece o se corrige un error, actualiza los atributos sin recrear el editor
  useEffect(() => {
    editor?.setOptions({
      editorProps: { attributes: atributos(id, ariaInvalid, ariaDescribedby) },
    });
  }, [editor, id, ariaInvalid, ariaDescribedby]);

  // Estado de los botones (activo / deshabilitado) que se actualiza al escribir
  const estado = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      negrita: e.isActive("bold"),
      cursiva: e.isActive("italic"),
      titulo: e.isActive("heading", { level: 1 }),
      lista: e.isActive("bulletList"),
      numerada: e.isActive("orderedList"),
      cita: e.isActive("blockquote"),
      codigo: e.isActive("codeBlock"),
      enlace: e.isActive("link"),
      deshacer: e.can().undo(),
      rehacer: e.can().redo(),
    }),
  });

  const ponerEnlace = () => {
    if (estado.enlace) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const href = window.prompt("Dirección del enlace (https://…)");
    if (href?.trim()) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
    }
  };

  const cadena = () => editor.chain().focus();

  const botones = [
    { texto: "N", titulo: "Negrita", activo: estado.negrita, accion: () => cadena().toggleBold().run(), clase: "negrita" },
    { texto: "C", titulo: "Cursiva", activo: estado.cursiva, accion: () => cadena().toggleItalic().run(), clase: "cursiva" },
    { texto: "Título", titulo: "Título de sección", activo: estado.titulo, accion: () => cadena().toggleHeading({ level: 1 }).run() },
    { separador: "s1" },
    { texto: "Lista", titulo: "Lista con viñetas", activo: estado.lista, accion: () => cadena().toggleBulletList().run() },
    { texto: "Lista numerada", titulo: "Lista numerada", activo: estado.numerada, accion: () => cadena().toggleOrderedList().run() },
    { texto: "Cita", titulo: "Cita", activo: estado.cita, accion: () => cadena().toggleBlockquote().run() },
    { texto: "Código", titulo: "Bloque de código", activo: estado.codigo, accion: () => cadena().toggleCodeBlock().run() },
    { texto: "Enlace", titulo: estado.enlace ? "Quitar enlace" : "Agregar enlace", activo: estado.enlace, accion: ponerEnlace },
    { separador: "s2" },
    { texto: "↶", titulo: "Deshacer", deshabilitado: !estado.deshacer, accion: () => cadena().undo().run() },
    { texto: "↷", titulo: "Rehacer", deshabilitado: !estado.rehacer, accion: () => cadena().redo().run() },
  ];

  return (
    <div className="editor">
      <div className="editor-barra" role="toolbar" aria-label="Formato del texto">
        {botones.map((b) =>
          b.separador ? (
            <span key={b.separador} className="editor-separador" aria-hidden="true" />
          ) : (
            <button
              key={b.titulo}
              type="button"
              title={b.titulo}
              aria-label={b.titulo}
              aria-pressed={b.activo ?? undefined}
              disabled={b.deshabilitado}
              className={b.clase}
              onClick={b.accion}
            >
              {b.texto}
            </button>
          ),
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};
