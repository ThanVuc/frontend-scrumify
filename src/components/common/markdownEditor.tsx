import { useEffect, useRef } from "react";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "@/lib/utils";

const MARKDOWN_TABLE_SEPARATOR_RE = /^\s*\|?[\s:-]+\|[\s|:-]*$/m;

type MarkdownEditorProps = {
  id?: string;
  value: string;
  onChange: (markdown: string) => void;
  onBlur?: () => void;
  onSubmitShortcut?: () => void;
  onCancel?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  className?: string;
  editorClassName?: string;
};

export const MarkdownEditor = ({
  id,
  value,
  onChange,
  onBlur,
  onSubmitShortcut,
  onCancel,
  placeholder = "",
  ariaLabel,
  autoFocus = false,
  className,
  editorClassName,
}: MarkdownEditorProps) => {
  const lastEmittedRef = useRef(value);
  const onBlurRef = useRef(onBlur);
  const onSubmitShortcutRef = useRef(onSubmitShortcut);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onBlurRef.current = onBlur;
    onSubmitShortcutRef.current = onSubmitShortcut;
    onCancelRef.current = onCancel;
  });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          autolink: true,
        },
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder,
      }),
      Markdown,
    ],
    content: value,
    contentType: "markdown",
    autofocus: autoFocus ? "end" : false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
        class: cn("outline-none", editorClassName),
      },
      handlePaste: (_view, event) => {
        const html = event.clipboardData?.getData("text/html");
        const text = event.clipboardData?.getData("text/plain");
        if (!html && text && MARKDOWN_TABLE_SEPARATOR_RE.test(text) && editor) {
          event.preventDefault();
          editor.commands.insertContent(text, { contentType: "markdown" });
          return true;
        }
        return false;
      },
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          onSubmitShortcutRef.current?.();
          return true;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          onCancelRef.current?.();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const markdown = currentEditor.getMarkdown();
      lastEmittedRef.current = markdown;
      onChange(markdown);
    },
    onBlur: () => {
      onBlurRef.current?.();
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== lastEmittedRef.current) {
      lastEmittedRef.current = value;
      editor.commands.setContent(value, {
        contentType: "markdown",
        emitUpdate: false,
      });
    }
  }, [editor, value]);

  return (
    <div className={cn("markdown-content", className)}>
      <EditorContent editor={editor} />
    </div>
  );
};
