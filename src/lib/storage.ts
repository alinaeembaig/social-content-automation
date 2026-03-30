import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { env } from "@/env";

export async function ensureStoragePath() {
  const root = path.resolve(env.STORAGE_ROOT);
  await mkdir(root, { recursive: true });
  return root;
}

export async function storeUpload(buffer: Buffer, originalName: string) {
  const root = await ensureStoragePath();
  const safeName = originalName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const fileName = `${Date.now()}-${randomUUID()}-${safeName}`;
  const relativePath = path.join("originals", fileName);
  const fullPath = path.join(root, relativePath);

  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, buffer);

  return {
    relativePath: relativePath.replaceAll("\\", "/"),
    fullPath
  };
}

export async function reserveProcessedPath(fileName: string) {
  const root = await ensureStoragePath();
  const relativePath = path.join("processed", `${Date.now()}-${randomUUID()}-${fileName}`);
  const fullPath = path.join(root, relativePath);
  await mkdir(path.dirname(fullPath), { recursive: true });
  return {
    relativePath: relativePath.replaceAll("\\", "/"),
    fullPath
  };
}

