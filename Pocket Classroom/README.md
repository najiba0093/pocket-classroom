

# Pocket Classroom - Offline Learning Capsules
Single-page app built with HTML, Bootstrap, and modular Vanilla JS. Uses LocalStorage for persistence.

Folder structure (included):
- index.html
- css/style.css
- js/*.js (main, storage, ui, library, author, learn, exportImport, utils)
- data/sample-capsule.json

How to run:
- Open `index.html` in a modern browser (no server required).
- Use 'New Capsule' to author, 'Import JSON' to import sample files, and 'Learn' to study.

LocalStorage keys:
- pc_capsules_index
- pc_capsule_<id>
- pc_progress_<id>

Evaluation notes:
- This deliverable focuses on a fully functional frontend SPA with Author → Learn → Export/Import flows.
