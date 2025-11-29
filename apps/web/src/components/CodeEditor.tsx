import Editor from "@monaco-editor/react";
import type { WebContainer } from "@webcontainer/api";
import { useEffect, useRef } from "react";

interface Props {
  container: WebContainer;
  path: string;
  content: string;
  onChange: (v: string | undefined) => void;
}

export default function CodeEditor({
  container,
  path,
  content,
  onChange,
}: Props) {
  const editorRef = useRef<any>(null);
  // 💡 1. Create a ref to store the latest 'path' prop value
  const pathRef = useRef(path);

  // 💡 2. Keep the pathRef updated whenever the 'path' prop changes
  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  async function dumpFolder() {
    const all: Record<string, string> = {};
    const entries = await container.fs.readdir("/project");
    console.log(entries, "entries");
    for (const e of entries) {
      if (!e.isDirectory) {
        const p = `/project/${e}`;
        // Use container.fs.readFile, but wrap in try/catch in case of permission/access error
        try {
          all[p] = await container.fs.readFile(p, "utf-8");
        } catch (error) {
          console.error(`Error reading file ${p} for dump:`, error);
        }
      }
    }
    localStorage.setItem("code_live_fs", JSON.stringify(all));
    console.log("[persist] saved");
  }

  // 💡 3. The main effect for the keydown listener
  useEffect(() => {
    async function save() {
      if (!editorRef.current) return;

      const value = editorRef.current.getValue();

      // Access the latest path from the ref
      const currentPath = pathRef.current;

      // Safety check just in case
      if (!currentPath) {
        console.error("Save failed: currentPath is undefined.");
        return;
      }

      console.log("Saving:", currentPath);

      // Use the stable path from the ref
      await container.fs.writeFile(currentPath, value);
      await dumpFolder();
    }

    const onKey = (e: KeyboardEvent) => {
      // Check for Ctrl+S or Cmd+S
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };

    window.addEventListener("keydown", onKey);
    // 💡 4. The effect now only depends on 'container', preventing save from becoming stale
    return () => window.removeEventListener("keydown", onKey);
  }, [container]);

  return (
    <Editor
      height="100%"
      // Determine language based on path extension for better syntax highlighting
      language={
        path.endsWith(".ts") || path.endsWith(".tsx")
          ? "typescript"
          : "javascript"
      }
      value={content}
      path={path}
      onChange={onChange}
      onMount={(editor) => {
        editorRef.current = editor;
      }}
      options={{ minimap: { enabled: false }, fontSize: 14 }}
    />
  );
}
