
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createApp } from "../server.js";

const savedFile = new URL("../saved-jobs.json", import.meta.url);

test("Saved Jobs API", async (t) => {
  // Preserve the original saved jobs before testing.
  const originalData = await readFile(savedFile, "utf8");

  const server = createApp();

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  // Restore the original data and close the server after testing.
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await writeFile(savedFile, originalData);
  });

  // Start every test with an empty saved-job list.
  async function resetSavedJobs() {
    await writeFile(savedFile, "[]");
  }

  async function save(jobId) {
    return fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId })
    });
  }

  await t.test("saves a valid job", async () => {
    await resetSavedJobs();

    const response = await save("j1");
    const result = await response.json();

    assert.equal(response.status, 201);
    assert.equal(result.jobId, "j1");
  });

  await t.test("lists saved jobs with complete details", async () => {
    await resetSavedJobs();
    await save("j1");

    const response = await fetch(`${baseUrl}/api/saved`);
    const jobs = await response.json();

    assert.equal(response.status, 200);
    assert.equal(jobs.length, 1);
    assert.equal(jobs[0].id, "j1");
    assert.equal(jobs[0].title, "Data Analyst Intern");
  });

  await t.test("prevents duplicate saved jobs", async () => {
    await resetSavedJobs();

    await save("j1");
    await save("j1");

    const response = await fetch(`${baseUrl}/api/saved`);
    const jobs = await response.json();

    assert.equal(jobs.length, 1);
  });

  await t.test("removes a saved job", async () => {
    await resetSavedJobs();
    await save("j1");

    const response = await fetch(`${baseUrl}/api/saved/j1`, {
      method: "DELETE"
    });

    const result = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(result.savedIds, []);

    const listResponse = await fetch(`${baseUrl}/api/saved`);
    const jobs = await listResponse.json();

    assert.equal(jobs.length, 0);
  });

  await t.test("rejects an unknown job ID", async () => {
    await resetSavedJobs();

    const response = await save("unknown-job");
    const result = await response.json();

    assert.equal(response.status, 404);
    assert.equal(result.error, "Job not found");
  });

  await t.test("rejects a missing job ID", async () => {
    await resetSavedJobs();

    const response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });

    const result = await response.json();

    assert.equal(response.status, 400);
    assert.equal(result.error, "A valid jobId is required");
  });
});
