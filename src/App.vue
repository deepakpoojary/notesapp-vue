<template>
  <div class="container">
    <h1>NoteKeeper</h1>
    <input v-model="searchQuery" placeholder="Search notes..." />
    <form @submit.prevent="submitNote">
      <input v-model="newNoteTitle" placeholder="Note title" />
      <textarea v-model="newNoteContent" placeholder="Write your note..." />
      <div class="color-picker">
        <div
          v-for="color in colorOptions"
          :key="color"
          :style="{ backgroundColor: color }"
          :class="['color-swatch', { selected: newNoteColor === color }]"
          @click="newNoteColor = color"
          role="button"
          aria-label="Select color"
        ></div>
      </div>
      <button>{{ isEditing ? "Update Note" : "Add Note" }}</button>
      <button
        v-if="isEditing"
        type="button"
        @click="cancelEdit"
        style="margin-left: 10px; background: #999"
      >
        Cancel
      </button>
    </form>

    <div class="notes">
      <div
        v-for="note in filteredNotes"
        :key="note.id"
        :style="{ backgroundColor: note.color }"
        class="note"
      >
        <h3>{{ note.title }}</h3>
        <p v-html="marked(note.content)"></p>
        <button
          @click="startEdit(note)"
          class="icon-btn"
          aria-label="Edit note"
        >
          <i class="fas fa-edit"></i>
        </button>
        <button
          @click="deleteNote(note.id)"
          class="icon-btn"
          aria-label="Delete note"
        >
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useNoteStore } from "./stores/noteStore";
import { marked } from "marked";

const store = useNoteStore();

const newNoteTitle = ref("");
const newNoteContent = ref("");
const newNoteColor = ref("#f5f5f5");
const searchQuery = ref("");
const editId = ref(null);
const isEditing = computed(() => editId.value !== null);

const colorOptions = [
  "#fef3bd",
  "#d4f1f4",
  "#aed9e0",
  "#ffaaa7",
  "#ffd6e0",
  "#c7ceea",
  "#b5ead7",
  "#ffdac1",
];

function submitNote() {
  if (!newNoteTitle.value && !newNoteContent.value) return;
  if (isEditing.value) {
    store.updateNote({
      id: editId.value,
      title: newNoteTitle.value,
      content: newNoteContent.value,
      color: newNoteColor.value,
    });
    editId.value = null;
  } else {
    store.addNote({
      title: newNoteTitle.value,
      content: newNoteContent.value,
      color: newNoteColor.value,
    });
  }
  resetForm();
}

function startEdit(note) {
  editId.value = note.id;
  newNoteTitle.value = note.title;
  newNoteContent.value = note.content;
  newNoteColor.value = note.color;
}

function cancelEdit() {
  editId.value = null;
  resetForm();
}

function resetForm() {
  newNoteTitle.value = "";
  newNoteContent.value = "";
  newNoteColor.value = "#f5f5f5";
}

function deleteNote(id) {
  if (isEditing.value && id === editId.value) {
    cancelEdit(); // Cancel editing if deleting the note currently edited
  }
  store.deleteNote(id);
}

const filteredNotes = computed(() => {
  function stripHtml(html) {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  }

  const query = searchQuery.value.toLowerCase().trim();

  return store.notes.filter((note) => {
    const titleMatch = note.title.toLowerCase().includes(query);
    const contentText = stripHtml(marked(note.content)).toLowerCase();
    const contentMatch = contentText.includes(query);
    return titleMatch || contentMatch;
  });
});
</script>

<style>
body {
  background: linear-gradient(135deg, #74abe2, #5563de);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  margin: 0;
  padding: 40px 20px;
  color: #333;
}
.note button {
  align-self: flex-start;
  background: #ff6b6b;
  padding: 6px 12px;
  font-size: 0.9rem; /* make text visible */
  border-radius: 10px;
  color: white;
  border: none;
  cursor: pointer;
  margin-right: 8px;
  transition: background 0.3s ease;
}

.note button:hover {
  background: #ff5252;
}

/* Style for additional "Edit" button if needed */
.note button:first-of-type {
  background: #5a9bf6;
}

.note button:first-of-type:hover {
  background: #357ae8;
}

.container {
  max-width: 900px;
  margin: auto;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

h1 {
  text-align: center;
  font-size: 3rem;
  color: #fff;
  user-select: none;
}

input,
textarea {
  width: 100%;
  padding: 10px 15px;
  border-radius: 10px;
  border: none;
  outline: none;
  font-size: 1rem;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  margin-bottom: 15px;
  transition: background 0.3s ease;
}

input::placeholder,
textarea::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

input:focus,
textarea:focus {
  background: rgba(255, 255, 255, 0.35);
}

form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

input[type="color"] {
  width: 50px;
  height: 50px;
  padding: 0;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}

button {
  padding: 10px 20px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(90deg, #6772e5, #5e72e4);
  color: #fff;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s ease;
}

button:hover {
  background: linear-gradient(90deg, #5e72e4, #6772e5);
}

.notes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.note {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 20px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  color: #111;
  display: flex;
  flex-direction: column;
  gap: 15px;
  user-select: none;
}

.icon-btn i {
  font-size: 18px;
  color: #1a202c;
}
.icon-btn:hover i {
  color: #3182ce;
}
.note h3 {
  margin: 0;
}

.note p {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.note button {
  align-self: flex-start;
  background: #ff6b6b;
  padding: 6px 12px;
  font-size: 0;
}
.color-picker {
  display: flex;
  gap: 12px;
  margin-bottom: 15px;
}

.color-swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.color-swatch:hover {
  transform: scale(1.2);
}

.color-swatch.selected {
  border-color: #fff;
  box-shadow: 0 0 8px 2px rgba(255, 255, 255, 0.7);
  transform: scale(1.3);
}
</style>
