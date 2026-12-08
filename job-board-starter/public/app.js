const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");

// Display all jobs matching the search
async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();

  list.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");

    const details = document.createElement("p");
    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const saveButton = document.createElement("button");
    saveButton.textContent = "Save";
    saveButton.addEventListener("click", () => saveJob(job.id));

    li.append(details, saveButton);
    list.append(li);
  }
}

// Save a job
async function saveJob(jobId) {
  const res = await fetch("/api/saved", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId })
  });

  const result = await res.json();

  if (!res.ok) {
    alert(result.error || "Could not save job");
    return;
  }

  await showSavedJobs();
}

// Display saved jobs
async function showSavedJobs() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();

  savedList.innerHTML = "";

  if (jobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No saved jobs yet.";
    savedList.append(li);
    return;
  }

  for (const job of jobs) {
    const li = document.createElement("li");

    const details = document.createElement("p");
    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removeSavedJob(job.id));

    li.append(details, removeButton);
    savedList.append(li);
  }
}

// Remove a saved job
async function removeSavedJob(jobId) {
  const res = await fetch(`/api/saved/${encodeURIComponent(jobId)}`, {
    method: "DELETE"
  });

  if (!res.ok) {
    alert("Could not remove job");
    return;
  }

  await showSavedJobs();
}

// Search jobs as the user types
search.addEventListener("input", () => show(search.value));

// Load jobs and saved jobs when the page opens
show();
showSavedJobs();