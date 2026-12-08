# Job Board -- Saved Jobs Feature

## 1. Assignment

The task was to extend the existing InsiderOne job-board work sample by
adding the ability to:

-   Save a job.
-   List saved jobs.
-   Remove a saved job.
-   Add tests for the new functionality.
-   Document the work in this README.

The implementation extends the existing application while keeping its
original job listing and search features.

## 2. What I Built

I added a Saved Jobs feature that works across the backend, file
storage, and browser interface.

A user can select **Save** beside a job listing. The job then appears in
a separate **Saved Jobs** section. The user can remove it from that
section. Saved jobs remain available after refreshing the page because
their IDs are stored in `saved-jobs.json`.

## 3. Project Structure

``` text
job-board-starter/
├── server.js
├── lib/
│   ├── jobs.js
│   └── saved.js
├── public/
│   ├── index.html
│   └── app.js
├── test/
│   ├── jobs.test.js
│   └── saved.test.js
├── jobs.json
├── saved-jobs.json
├── package.json
└── README.md
```

### Files used or updated

  -----------------------------------------------------------------------
  File                                What it does
  ----------------------------------- -----------------------------------
  `server.js`                         Runs the HTTP server and handles
                                      the Saved Jobs API requests.

  `lib/saved.js`                      Reads, saves, and removes job IDs
                                      in the saved-jobs JSON file.

  `saved-jobs.json`                   Stores the IDs of saved jobs. It
                                      starts as an empty array (`[]`).

  `public/index.html`                 Adds the Saved Jobs heading and
                                      list to the webpage.

  `public/app.js`                     Displays jobs, sends API requests,
                                      and handles Save and Remove button
                                      clicks.

  `test/saved.test.js`                Tests the Saved Jobs API.

  `test/jobs.test.js`                 Contains the original job loading,
                                      search, and lookup tests.

  `jobs.json`                         Contains the available job
                                      listings.

  `package.json`                      Defines the start and test
                                      commands.
  -----------------------------------------------------------------------

## 4. How I Implemented the Feature

### Step 1 -- Reviewed the existing application

I first examined the project structure and existing code.

The application already had: - Job listings stored in `jobs.json`. - A
`GET /api/jobs` endpoint to return job listings. - Search functionality
for job title, company, and location. - A basic frontend that displayed
the jobs.

I kept this existing functionality and added the Saved Jobs feature
around it.

### Step 2 -- Created persistent storage

I used `saved-jobs.json` to store saved job IDs.

Initial content:

``` json
[]
```

For example, if jobs `j1` and `j5` are saved, the file contains:

``` json
[
  "j1",
  "j5"
]
```

I chose to store IDs instead of copying complete job objects. This
avoids duplicating job information because the full details can be
retrieved from `jobs.json`.

### Step 3 -- Added saved-job functions

I implemented three functions in `lib/saved.js`:

-   `getSavedJobs()` reads and returns the saved job IDs.
-   `saveJob(jobId)` adds a job ID if it is not already saved.
-   `removeJob(jobId)` removes the specified ID and updates the JSON
    file.

The file-handling logic is kept separate from the HTTP server so that
the server can call these functions when it receives API requests.

### Step 4 -- Connected the functions to the backend

I imported the saved-job functions into `server.js` and added three API
endpoints.

  HTTP method   Endpoint              Purpose
  ------------- --------------------- -----------------------------------------
  GET           `/api/saved`          Returns the full details of saved jobs.
  POST          `/api/saved`          Saves a job using its ID.
  DELETE        `/api/saved/:jobId`   Removes a job using its ID.

**How listing works**

1.  The server loads the available jobs.
2.  It reads the saved IDs from `saved-jobs.json`.
3.  It filters the available jobs to find matching IDs.
4.  It returns the matching job objects as JSON.

**How saving works**

1.  The server reads the JSON request body.
2.  It checks that a job ID was provided as a string.
3.  It checks whether that ID exists in the available job listings.
4.  It calls `saveJob(jobId)`.
5.  It returns a success response.

An unknown job ID returns HTTP `404`. A missing or invalid job ID
returns HTTP `400`.

**How removing works**

1.  The server reads the job ID from the URL.
2.  It calls `removeJob(jobId)`.
3.  It returns the updated list of saved IDs.

### Step 5 -- Updated the webpage

I updated `public/index.html` to add a separate Saved Jobs section:

``` html
<h2>Saved Jobs</h2>
<ul id="saved-jobs"></ul>
```

I updated `public/app.js` to connect the interface to the API.

The frontend now uses these functions:

-   `show()` loads and displays jobs and adds a Save button to each
    listing.
-   `saveJob(jobId)` sends a POST request to save a job.
-   `showSavedJobs()` requests the saved jobs and displays their
    details.
-   `removeSavedJob(jobId)` sends a DELETE request to remove a job.

The page calls `show()` and `showSavedJobs()` when it loads. After a
save or remove action, the saved list is refreshed so that the displayed
information is up to date.

The existing search input continues to filter the available jobs.

## 5. API Examples

### Save a job

Request:

``` http
POST /api/saved
Content-Type: application/json
```

Body:

``` json
{
  "jobId": "j1"
}
```

Successful response:

``` json
{
  "message": "Job saved successfully",
  "jobId": "j1"
}
```

### List saved jobs

Request:

``` http
GET /api/saved
```

The response is an array containing the full details of each saved job.

### Remove a saved job

Request:

``` http
DELETE /api/saved/j1
```

Successful response:

``` json
{
  "message": "Job removed successfully",
  "savedIds": []
}
```

## 6. Tests Added

I used Node.js's built-in test runner (`node:test`), which was already
configured in `package.json`. No additional testing package was needed.

I created `test/saved.test.js` to test the Saved Jobs API. The tests
start the application on a temporary local port and make HTTP requests
to its endpoints.

The new tests cover:

1.  Saving a valid job returns HTTP `201`.
2.  Listing saved jobs returns complete job details.
3.  Saving the same job twice does not create a duplicate.
4.  Removing a saved job removes it from the list.
5.  Saving an unknown job ID returns HTTP `404`.
6.  Sending a request without a job ID returns HTTP `400`.

The test setup preserves the original contents of `saved-jobs.json` and
restores them after the tests finish.

The original tests in `test/jobs.test.js` were retained. They cover
loading the jobs file, searching jobs, and looking up a job by ID.

### Running the tests

From the project directory, run:

``` bash
npm test
```

### Latest test result

``` text
ℹ tests 10
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

All 10 tests passed: - 3 existing job-functionality tests. - 6 Saved
Jobs API tests.

The test runner also reports the parent `Saved Jobs API` test group,
which is why the total is 10 rather than 9.

## 7. How to Run the Application

**Requirements:** Node.js 20 or later and npm.

1.  Extract the project ZIP.

2.  Open a terminal in the extracted project directory.

3.  Run the following command if dependencies need to be installed:

    ``` bash
    npm install
    ```

    The application uses Node.js built-in modules and does not require
    third-party packages.

4.  Start the server:

    ``` bash
    npm start
    ```

5.  Open the application at:

    `http://localhost:3000`

6.  Use the Save and Remove buttons to try the feature.

To run the tests, open a terminal in the project directory and run:

``` bash
npm test
```

## 8. One Technical Decision and Why

**Decision: Store saved job IDs rather than complete job objects.**

I chose this because the job details already exist in `jobs.json`.
Storing only IDs avoids maintaining duplicate copies of the same job
data. When the saved jobs are requested, the backend looks up the IDs in
the main job list and returns the corresponding job details.

I also kept the saved-job file operations in `lib/saved.js` rather than
putting all the logic directly into `server.js`. This separates storage
responsibilities from HTTP request handling.

------------------------------------------------------------------------

**Summary:** I extended the existing job board with Save, List, and
Remove functionality, connected the feature to the frontend and backend,
and added automated API tests. The latest test run completed with 10
tests and 0 failures.
