import { useEffect, useRef, useState } from "react";
import type { WebContainer } from "@webcontainer/api";

interface Props {
  container: WebContainer;
}

export default function Terminal({ container }: Props) {
  const [lines, setLines] = useState<string[]>([
    "$ node -e \"console.log('from container')\"",
  ]);
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    async function run() {
      const proc = await container.spawn("node", [
        "-e",
        'console.log("from container")',
      ]);
      const decoder = new TextDecoder();

      proc.output.pipeTo(
        new WritableStream({
          write(chunk) {
            const text = decoder.decode(chunk);
            setLines((prev) => [...prev, text]);
          },
        })
      );

      await proc.exit;
    }
    run();
  }, [container]);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  return (
    <pre
      ref={ref}
      className="
        bg-[#1e1e1e] text-[#d4d4d4]
        p-4 h-52 overflow-auto
        font-mono
      "
    >
      {lines.join("\n")}
    </pre>
  );
}
