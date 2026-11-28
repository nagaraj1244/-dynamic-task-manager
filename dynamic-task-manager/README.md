# TaskFlow — Dynamic Task Manager & Productivity Tracker

A responsive task manager built with **HTML, CSS and vanilla JavaScript**. Tasks are saved in browser `localStorage`, so they remain after refreshes in the same browser.

## Features
- Create, view, edit and delete tasks (CRUD).
- Categories: Work, Personal and Study.
- Optional due dates, with overdue dates highlighted.
- Mark tasks complete or active.
- Filter by All, Active or Completed.
- Filter by category and search task titles.
- Drag and drop to reorder tasks.
- Progress statistics and completion progress bar.
- Completion animation and toast messages.
- Responsive layout for desktop, tablet and mobile.

## Run the project
1. Extract the ZIP file.
2. Open the `dynamic-task-manager` folder.
3. Double-click `index.html` to open it in Chrome, Edge or Firefox.

No installation, server, database or API key is required.

## Project structure
```text
dynamic-task-manager/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How storage works
The JavaScript stores the task array under the localStorage key `taskflow_tasks_v1`. Data is local to the browser and device. Clearing browser site data or using a different browser/profile can remove or hide these tasks.

## Customization
- Add or change categories in the category selector in `index.html`.
- Update colors and layout in `style.css`.
- Task creation, editing, filtering, sorting and storage logic are in `script.js`.
