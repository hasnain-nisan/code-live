import type { WebContainer } from "@webcontainer/api";
import { useEffect, useState } from "react";

interface Props {
  container: WebContainer;
  root: string;
  onSelect: (path: string) => void;
  activePath: string | null;
}

export default function FileTree({
  container,
  root,
  onSelect,
  activePath,
}: Props) {
  const [files, setFiles] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    let interval: number;

    async function list() {
      try {
        const arr = await container.fs.readdir(root);
        if (!alive) return;

        const fileNames = arr;
        if (fileNames.length > 0) {
          setFiles(fileNames);
          clearInterval(interval); // ✅ stop polling once we have files
        }
      } catch (e: any) {
        if (e?.code !== "ENOENT") {
          console.error("Error reading dir:", e);
        }
      }
    }

    interval = setInterval(list, 500);

    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [container, root]);

  if (files.length === 0) {
    return <p className="text-xs text-gray-500 p-2">No files yet…</p>;
  }

  return (
    <ul className="space-y-1 text-sm">
      {files.map((f) => {
        const fullPath = `${root}/${f}`;
        return (
          <li
            key={fullPath}
            onClick={() => onSelect(fullPath)}
            className={`cursor-pointer px-2 py-1 rounded hover:bg-blue-100 ${
              activePath === fullPath ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            {f}
          </li>
        );
      })}
    </ul>
  );
}
