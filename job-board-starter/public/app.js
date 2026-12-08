
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const filePath = path.join(currentDirectory, "../saved-jobs.json");

export function getSavedJobs() {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function saveJob(jobId) {
  const saved = getSavedJobs();

  // Prevent saving the same job more than once.
  if (!saved.includes(jobId)) {
    saved.push(jobId);
    fs.writeFileSync(filePath, JSON.stringify(saved, null, 2));
  }

  return saved;
}

export function removeJob(jobId) {
  const saved = getSavedJobs();

  const updated = saved.filter((id) => id !== jobId);

  fs.writeFileSync(filePath, JSON.stringify(updated, null, 2));

  return updated;
}
