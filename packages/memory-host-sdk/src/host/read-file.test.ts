import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { OpenClawConfig } from "./config-utils.js";
import * as configUtils from "./config-utils.js";
import { readAgentMemoryFile, readMemoryFile } from "./read-file.js";

vi.mock("./config-utils.js", async (importOriginal) => {
  const mod = await importOriginal<typeof import("./config-utils.js")>();
  return {
    ...mod,
    resolveMemorySearchConfig: vi.fn(),
    resolveAgentContextLimits: vi.fn(),
    resolveAgentWorkspaceDir: vi.fn(),
  };
});

async function createDirectorySymlink(target: string, linkPath: string): Promise<boolean> {
  try {
    await fs.symlink(target, linkPath, "dir");
    return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EPERM" || code === "EACCES") {
      return false;
    }
    throw err;
  }
}

describe("readMemoryFile", () => {
  it("returns empty text for missing files under extra path directories", async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "memory-read-file-"));
    try {
      const workspaceDir = path.join(tmpRoot, "workspace");
      const extraDir = path.join(tmpRoot, "extra");
      const missingPath = path.join(extraDir, "missing.md");
      await fs.mkdir(workspaceDir, { recursive: true });
      await fs.mkdir(extraDir, { recursive: true });

      const result = await readMemoryFile({
        workspaceDir,
        extraPaths: [extraDir],
        relPath: missingPath,
      });

      expect(result).toEqual({
        text: "",
        path: path.relative(workspaceDir, missingPath).replace(/\\/g, "/"),
      });

      const nonDirectoryParentPath = path.join(extraDir, "note.md", "child.md");
      await fs.writeFile(path.join(extraDir, "note.md"), "note", "utf-8");
      await expect(
        readMemoryFile({
          workspaceDir,
          extraPaths: [extraDir],
          relPath: nonDirectoryParentPath,
        }),
      ).resolves.toEqual({
        text: "",
        path: path.relative(workspaceDir, nonDirectoryParentPath).replace(/\\/g, "/"),
      });
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });

  it("rejects extra path reads through symlinked directory components", async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "memory-read-file-"));
    try {
      const workspaceDir = path.join(tmpRoot, "workspace");
      const extraDir = path.join(tmpRoot, "extra");
      const outsideDir = path.join(tmpRoot, "outside");
      await fs.mkdir(workspaceDir, { recursive: true });
      await fs.mkdir(extraDir, { recursive: true });
      await fs.mkdir(outsideDir, { recursive: true });
      await fs.writeFile(path.join(extraDir, "inside.md"), "inside", "utf-8");
      await fs.writeFile(path.join(outsideDir, "private.md"), "private", "utf-8");

      const inside = await readMemoryFile({
        workspaceDir,
        extraPaths: [extraDir],
        relPath: path.join(extraDir, "inside.md"),
      });
      expect(inside.text).toBe("inside");

      const insideLinkPath = path.join(extraDir, "inside-link");
      if (!(await createDirectorySymlink(extraDir, insideLinkPath))) {
        return;
      }
      await expect(
        readMemoryFile({
          workspaceDir,
          extraPaths: [extraDir],
          relPath: path.join(insideLinkPath, "inside.md"),
        }),
      ).rejects.toThrow("path required");

      const outsideLinkPath = path.join(extraDir, "link");
      if (!(await createDirectorySymlink(outsideDir, outsideLinkPath))) {
        return;
      }

      await expect(
        readMemoryFile({
          workspaceDir,
          extraPaths: [extraDir],
          relPath: path.join(outsideLinkPath, "private.md"),
        }),
      ).rejects.toThrow("path required");
      await expect(
        readMemoryFile({
          workspaceDir,
          extraPaths: [extraDir],
          relPath: path.join(outsideLinkPath, "missing.md"),
        }),
      ).rejects.toThrow("path required");
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });

  it("reads memory file within workspace directory", async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "memory-read-file-"));
    try {
      const workspaceDir = path.join(tmpRoot, "workspace");
      const memoryDir = path.join(workspaceDir, "memory");
      await fs.mkdir(memoryDir, { recursive: true });
      await fs.writeFile(path.join(memoryDir, "notes.md"), "notes content", "utf-8");

      const result = await readMemoryFile({
        workspaceDir,
        relPath: "memory/notes.md",
      });

      expect(result).toEqual(
        expect.objectContaining({
          text: "notes content",
          path: "memory/notes.md",
        }),
      );
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });

  it("rejects path without .md extension", async () => {
    await expect(
      readMemoryFile({
        workspaceDir: "/tmp/workspace",
        relPath: "memory/notes.txt",
      }),
    ).rejects.toThrow("path required");
  });
});

describe("readAgentMemoryFile", () => {
  it("throws if memory search is disabled", async () => {
    vi.mocked(configUtils.resolveMemorySearchConfig).mockReturnValueOnce(undefined);

    await expect(
      readAgentMemoryFile({
        cfg: {} as OpenClawConfig,
        agentId: "agent-1",
        relPath: "memory/notes.md",
      }),
    ).rejects.toThrow("memory search disabled");
  });

  it("delegates to readMemoryFile with correct resolved config", async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "memory-read-agent-file-"));
    try {
      const workspaceDir = path.join(tmpRoot, "workspace");
      const memoryDir = path.join(workspaceDir, "memory");
      await fs.mkdir(memoryDir, { recursive: true });
      await fs.writeFile(path.join(memoryDir, "notes.md"), "test memory", "utf-8");

      vi.mocked(configUtils.resolveMemorySearchConfig).mockReturnValueOnce({
        enabled: true,
        extraPaths: [],
      });
      vi.mocked(configUtils.resolveAgentWorkspaceDir).mockReturnValueOnce(workspaceDir);
      vi.mocked(configUtils.resolveAgentContextLimits).mockReturnValueOnce({
        memoryGetDefaultLines: 50,
        memoryGetMaxChars: 500,
      });

      const result = await readAgentMemoryFile({
        cfg: {} as OpenClawConfig,
        agentId: "agent-1",
        relPath: "memory/notes.md",
      });

      expect(result).toEqual(
        expect.objectContaining({
          text: "test memory",
          path: "memory/notes.md",
          lines: 1,
        }),
      );

      expect(configUtils.resolveMemorySearchConfig).toHaveBeenCalled();
      expect(configUtils.resolveAgentWorkspaceDir).toHaveBeenCalled();
      expect(configUtils.resolveAgentContextLimits).toHaveBeenCalled();
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });
});
