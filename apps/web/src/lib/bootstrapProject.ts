import type { WebContainer } from "@webcontainer/api";

const STARTER_FILES = {
  "README.md": "# CodeLive Task 3\nEdit me!",
  "index.js": 'console.log("hello from container")',
  "index.test.js": `import { expect, test } from 'vitest'
test('math', () => {
  expect(2 + 2).toBe(4)
})`,
};

const LS_KEY = "code_live_fs";

export async function bootstrapProject(container: WebContainer) {
  const root = "/project";
  await container.fs.mkdir(root, { recursive: true });

  // ----------  localStorage restore  ----------
  const saved = localStorage.getItem(LS_KEY);
  if (saved) {
    const map: Record<string, string> = JSON.parse(saved);
    for (const [path, content] of Object.entries(map)) {
      await container.fs.writeFile(path, content);
    }
    console.log("[bootstrap] restored from localStorage");
    return root;
  }

  // ----------  fallback starter  ----------
  for (const [name, content] of Object.entries(STARTER_FILES)) {
    await container.fs.writeFile(`${root}/${name}`, content);
  }
  console.log("[bootstrap] created starter files");
  return root;
}
