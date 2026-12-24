import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Braces, Code2, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Strikethrough, Table2, Underline as UnderlineIcon, Undo2, UploadCloud, X } from "lucide-react";
import { notifyError } from "../../common/notifications.js";
import Loader from "./Loader.jsx";
import "./RichTextEditor.css";

const extensions = [
  StarterKit.configure({ link: { openOnClick: false } }),
  Image.configure({ inline: false, allowBase64: false, resize: { enabled: true, alwaysPreserveAspectRatio: true, minWidth: 80, minHeight: 60 } }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right", "justify"] }),
  Table.configure({ resizable: true }), TableRow, TableHeader, TableCell,
];

function ToolButton({ title, active, disabled, onClick, children }) {
  return <button type="button" className={`rte__tool ${active ? "is-active" : ""}`} title={title} aria-label={title} disabled={disabled} onClick={onClick}>{children}</button>;
}

export default function RichTextEditor({ value = "", onChange, onUploadImage, label = "Description", height = 360, disabled = false, name = "richText", statusText = "Changes save automatically with this item" }) {
  const fileInputRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onUploadImageRef = useRef(onUploadImage);
  const [sourceMode, setSourceMode] = useState(false);
  const [source, setSource] = useState(value || "");
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    onChangeRef.current = onChange;
    onUploadImageRef.current = onUploadImage;
  }, [onChange, onUploadImage]);

  const editor = useEditor({
    extensions,
    content: value || "",
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor: activeEditor }) => {
      onChangeRef.current?.(activeEditor.getHTML());
    },
  }, []);

  useEffect(() => {
    if (!editor || sourceMode) return;
    const current = editor.getHTML();
    if ((value || "") !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value, sourceMode]);

  useEffect(() => { editor?.setEditable(!disabled); }, [editor, disabled]);

  const run = (command) => { if (!disabled) command(); editor?.commands.focus(); };
  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUploadImageRef.current || !editor) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
      notifyError("Choose a JPG, PNG or WebP image smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const src = await onUploadImageRef.current(file);
      if (!src) throw new Error("The image upload did not return an image URL.");
      editor.chain().focus().setImage({ src, alt: file.name.replace(/\.[^.]+$/, "").slice(0, 160) }).run();
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "The image could not be uploaded.");
    } finally { setUploading(false); }
  };

  const toggleSource = () => {
    if (!editor) return;
    if (sourceMode) {
      editor.commands.setContent(source, { emitUpdate: false });
      const html = editor.getHTML();
      onChangeRef.current?.(html);
      setSource(html);
      setSourceMode(false);
      return;
    }
    setSource(editor.getHTML());
    setSourceMode(true);
  };

  if (!editor) return <div className="rte">{label && <label className="rte__label" htmlFor={`${name}-editor`}>{label}</label>}<div className="rte__loading"><Loader variant="inline" label="Loading rich text editor" /></div></div>;
  const isDisabled = disabled || uploading;
  const setLink = () => {
    const current = editor.getAttributes("link").href || "";
    const href = window.prompt("Enter a URL (https://, mailto: or tel:)", current);
    if (href === null) return;
    if (!/^(https?:\/\/|mailto:|tel:)/i.test(href.trim())) { notifyError("Enter a valid https, email or phone link."); return; }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };

  return <div className="rte">
    {label && <label className="rte__label" htmlFor={`${name}-editor`}>{label}</label>}
    <div className={`rte__shell ${disabled ? "is-disabled" : ""}`}>
      <div className="rte__toolbar" role="toolbar" aria-label="Rich text formatting">
        <ToolButton title="Undo" disabled={disabled || !editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 /></ToolButton>
        <ToolButton title="Redo" disabled={disabled || !editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 /></ToolButton>
        <span className="rte__divider" />
        <ToolButton title="Paragraph" active={editor.isActive("paragraph")} disabled={isDisabled} onClick={() => run(() => editor.chain().setParagraph().run())}><span className="rte__text-tool">¶</span></ToolButton>
        <ToolButton title="Heading 2" active={editor.isActive("heading", { level: 2 })} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleHeading({ level: 2 }).run())}><Heading2 /></ToolButton>
        <span className="rte__divider" />
        <ToolButton title="Bold" active={editor.isActive("bold")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleBold().run())}><Bold /></ToolButton>
        <ToolButton title="Italic" active={editor.isActive("italic")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleItalic().run())}><Italic /></ToolButton>
        <ToolButton title="Underline" active={editor.isActive("underline")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleUnderline().run())}><UnderlineIcon /></ToolButton>
        <ToolButton title="Strikethrough" active={editor.isActive("strike")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleStrike().run())}><Strikethrough /></ToolButton>
        <span className="rte__divider" />
        <ToolButton title="Bulleted list" active={editor.isActive("bulletList")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleBulletList().run())}><List /></ToolButton>
        <ToolButton title="Numbered list" active={editor.isActive("orderedList")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleOrderedList().run())}><ListOrdered /></ToolButton>
        <ToolButton title="Block quote" active={editor.isActive("blockquote")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleBlockquote().run())}><Quote /></ToolButton>
        <ToolButton title="Code block" active={editor.isActive("codeBlock")} disabled={isDisabled} onClick={() => run(() => editor.chain().toggleCodeBlock().run())}><Code2 /></ToolButton>
        <span className="rte__divider" />
        <ToolButton title="Align left" active={editor.isActive({ textAlign: "left" })} disabled={isDisabled} onClick={() => run(() => editor.chain().setTextAlign("left").run())}><AlignLeft /></ToolButton>
        <ToolButton title="Align center" active={editor.isActive({ textAlign: "center" })} disabled={isDisabled} onClick={() => run(() => editor.chain().setTextAlign("center").run())}><AlignCenter /></ToolButton>
        <ToolButton title="Align right" active={editor.isActive({ textAlign: "right" })} disabled={isDisabled} onClick={() => run(() => editor.chain().setTextAlign("right").run())}><AlignRight /></ToolButton>
        <ToolButton title="Justify" active={editor.isActive({ textAlign: "justify" })} disabled={isDisabled} onClick={() => run(() => editor.chain().setTextAlign("justify").run())}><AlignJustify /></ToolButton>
        <span className="rte__divider" />
        <ToolButton title="Add link" active={editor.isActive("link")} disabled={isDisabled} onClick={setLink}><Link2 /></ToolButton>
        <ToolButton title="Insert image" disabled={isDisabled || !onUploadImage} onClick={() => fileInputRef.current?.click()}><ImagePlus /></ToolButton>
        <ToolButton title="Insert table" disabled={isDisabled} onClick={() => run(() => editor.chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}><Table2 /></ToolButton>
        <ToolButton title="Horizontal line" disabled={isDisabled} onClick={() => run(() => editor.chain().setHorizontalRule().run())}><Minus /></ToolButton>
        <span className="rte__toolbar-spacer" />
        <ToolButton title={sourceMode ? "Close source" : "Edit HTML source"} active={sourceMode} disabled={disabled} onClick={toggleSource}>{sourceMode ? <X /> : <Braces />}</ToolButton>
      </div>
      {onUploadImage && <div className="rte__upload-row"><button type="button" className="rte__upload" disabled={isDisabled} onClick={() => fileInputRef.current?.click()}><UploadCloud size={15} />{uploading ? "Uploading image…" : "Upload image"}</button><span>JPG, PNG or WebP · up to 5 MB · resize images after inserting</span><input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" disabled={isDisabled} onChange={uploadImage} /></div>}
      {sourceMode ? <textarea className="rte__source" id={`${name}-editor`} name={name} value={source} onChange={(event) => { setSource(event.target.value); onChangeRef.current?.(event.target.value); }} disabled={disabled} spellCheck={false} aria-label={`${label} HTML source`} style={{ minHeight: height }} /> : <EditorContent editor={editor} id={`${name}-editor`} className="rte__content" style={{ minHeight: height }} />}
      <div className="rte__status">{sourceMode ? "HTML source" : "Rich text"}<span>{statusText}</span></div>
    </div>
  </div>;
}
