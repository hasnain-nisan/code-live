import { useState, useEffect } from "react";
import { WebContainer } from "@webcontainer/api";

let webcontainer: WebContainer | null = null; // global singleton

function App() {
  const [bootLog, setBootLog] = useState("Booting WebContainer...\n");

  useEffect(() => {
    async function bootWebContainer() {
      webcontainer ??= await WebContainer.boot();

      const proc = await webcontainer.spawn("node", [
        "-e",
        'console.log("Node run inside browser!!!")',
      ]);

      proc.output.pipeTo(
        new WritableStream({
          write(data) {
            setBootLog((log) => log + data);
          },
        })
      );
    }

    bootWebContainer();
  }, []);

  return (
    <pre style={{ padding: 32, fontSize: 14 }}>
      {bootLog}
    </pre>
  );
}

export default App;