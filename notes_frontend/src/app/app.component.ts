import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { NoteEditorComponent } from './components/note-editor/note-editor.component';
import { NoteService } from './services/note.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SidebarComponent, NoteEditorComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  selectedId: string | null = null;

  // Use inject() to avoid unused constructor parameter lint errors
  private noteSvc = inject(NoteService);

  onSelect(id: string) {
    this.selectedId = id;
  }

  onCreateNote() {
    this.noteSvc.createNote({ title: 'Untitled', content: '' }).subscribe((note) => {
      this.selectedId = note.id;
    });
  }

  onDeleteNote(id: string) {
    this.noteSvc.deleteNote(id).subscribe(() => {
      if (this.selectedId === id) {
        this.selectedId = null;
      }
    });
  }
}
