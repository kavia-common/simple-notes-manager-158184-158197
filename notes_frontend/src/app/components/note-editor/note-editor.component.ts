import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-note-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './note-editor.component.html',
  styleUrl: './note-editor.component.css'
})
export class NoteEditorComponent implements OnChanges {
  @Input() noteId: string | null = null;

  private noteService = inject(NoteService);

  protected note$?: Observable<Note | undefined>;

  titleModel = '';
  contentModel = '';
  lastLoadedId: string | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if ('noteId' in changes) {
      this.loadNote();
    }
  }

  private loadNote() {
    if (!this.noteId) {
      this.note$ = undefined;
      this.titleModel = '';
      this.contentModel = '';
      this.lastLoadedId = null;
      return;
    }
    this.note$ = this.noteService.getNote(this.noteId);
    // Snapshot the current values for the simple form
    this.note$.subscribe((n) => {
      if (!n) return;
      if (this.lastLoadedId !== n.id) {
        this.titleModel = n.title;
        this.contentModel = n.content;
        this.lastLoadedId = n.id;
      }
    });
  }

  onSave() {
    if (!this.noteId) return;
    this.noteService.getNote(this.noteId).subscribe((n) => {
      if (!n) return;
      const updated: Note = {
        ...n,
        title: this.titleModel,
        content: this.contentModel,
      };
      this.noteService.updateNote(updated).subscribe();
    });
  }
}
