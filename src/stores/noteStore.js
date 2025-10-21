import { defineStore } from "pinia";

export const useNoteStore = defineStore("notes", {
  state: () => ({
    notes: JSON.parse(localStorage.getItem("notes") || "[]"),
  }),
  actions: {
    addNote(note) {
      note.id = Date.now();
      this.notes.push(note);
      this.saveNotes();
    },
    deleteNote(id) {
      this.notes = this.notes.filter((n) => n.id !== id);
      this.saveNotes();
    },
    updateNote(updatedNote) {
      const index = this.notes.findIndex((n) => n.id === updatedNote.id);
      if (index !== -1) {
        this.notes[index] = updatedNote;
        this.saveNotes();
      }
    },
    saveNotes() {
      localStorage.setItem("notes", JSON.stringify(this.notes));
    },
  },
});
