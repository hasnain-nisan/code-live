import { useContainer } from "./hooks/useContainer";
import { bootstrapProject } from "./lib/bootstrapProject";
import FileTree from "./components/FileTree";
import CodeEditor from "./components/CodeEditor";
import { useEffect, useState } from "react";

export default function App() {
  const container = useContainer();
  const [files, setFiles] = useState<Record<string, string>>({});
  const [activePath, setActivePath] = useState<string | null>(null);

  useEffect(() => {
    if (!container) return;

    async function load() {
      const root = await bootstrapProject(container); // '/project'
      const list = await container.fs.readdir(root);

      console.log(list, "list");

      const map: Record<string, string> = {};

      for (const f of list) {
        if (!f.isDirectory) {
          const path = `${root}/${f}`;
          console.log(path, "path");
          map[path] = await container.fs.readFile(path, "utf-8");
        }
      }

      console.log(map, "map");

      setFiles(map);
      setActivePath(Object.keys(map)[0] ?? null);
    }

    load();
  }, [container]);

  if (!container) return <p className="p-8">Booting WebContainer…</p>;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r p-4">
        <h2 className="font-bold mb-2">Files</h2>
        <FileTree
          container={container}
          root="/project"
          onSelect={setActivePath}
          activePath={activePath}
        />
      </aside>

      {/* Editor */}
      <main className="flex-1 flex flex-col">
        <header className="border-b px-4 py-2 text-sm text-gray-600">
          {activePath}
        </header>

        <div className="flex-1">
          {activePath && (
            <CodeEditor
              container={container}
              path={activePath}
              content={files[activePath] || ""}
              onChange={(val) =>
                setFiles((f) => ({ ...f, [activePath]: val || "" }))
              }
            />
          )}
        </div>
      </main>
    </div>
  );
}
