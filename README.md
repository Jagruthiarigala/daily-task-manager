# Task & Deadline Manager (PWA)

A mobile-first **Progressive Web App (PWA)** for tracking tasks by deadline so nothing gets forgotten. Tasks are saved locally on your device using `localStorage`, and the app works offline with a Service Worker.

## Live App (Use on Mobile & Desktop)

Open the live app here: **[https://jagruthiarigala.github.io/daily-task-manager/](https://jagruthiarigala.github.io/daily-task-manager/)**

### Install on Your Phone
- **Android (Chrome):** Open the link → tap **⋮** → **Add to Home screen** → **Install**
- **iPhone (Safari):** Open the link → tap **Share** (`↑`) → **Add to Home Screen** → **Add**

*(Each device stores its own tasks locally in the browser—no account or backend required.)*

---

## Features

- **Home Overview:** Shows live counts for **Pending Tasks** and **Completed Tasks** as soon as you open the app.
- **Side Menu (`☰`):** Switch between **Create Task**, **Pending Tasks**, and **Completed Tasks**.
- **Sorted by Deadline:** Pending tasks are ordered by nearest deadline date with **Overdue** and **Due Today** indicators.
- **View Task Info:** Inspect full task details including Title, Deadline, Status, Category, **Created On**, **Completed On**, and Notes (or delete the task).
- **Edit Pending Tasks:** Update pending tasks anytime (completed tasks are locked from editing and remain view-only).
- **Offline Support:** Installable to your home screen via `manifest.json` and `sw.js`.

---

## Project Structure

```text
Daily_Task_Manager/
├── index.html     
├── style.css     
├── app.js          
├── manifest.json   
├── sw.js           
├── icon-192.png   
└── icon-512.png   
```

---

## Run Locally

Start a local HTTP server inside the project folder (Service Workers require HTTP/HTTPS, not `file://`):

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080` in your browser.
