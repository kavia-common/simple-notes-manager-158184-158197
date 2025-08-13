import { Component, EventEmitter, Input, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, startWith } from 'rxjs/operators';
import { toObservable } from '@angular/core/rxjs-interop';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  @Input() selectedNoteId: string | null = null;
  @Output() selectNote = new EventEmitter<string>();
  @Output() createRequested = new EventEmitter<void>();
  @Output() deleteRequested = new EventEmitter<string>();

  protected query = signal<string>('');

  protected allNotes$: Observable<Note[]>;
  protected filteredNotes$: Observable<Note[]>;

  private notesSvc = inject(NoteService);

  constructor() {
    this.allNotes$ = this.notesSvc.listNotes();

    const query$ = toObservable(this.query).pipe(
      map((q) => q.trim()),
      distinctUntilChanged(),
      debounceTime(150),
      startWith('')
    );

    this.filteredNotes$ = combineLatest([this.allNotes$, query$]).pipe(
      map(([notes, q]) => {
        if (!q) return notes;
        const s = q.toLowerCase();
        return notes.filter(
          (n) => n.title.toLowerCase().includes(s) || n.content.toLowerCase().includes(s)
        );
      })
    );
  }

  onSearchChange(value: string) {
    this.query.set(value);
  }

  onSelect(note: Note) {
    this.selectNote.emit(note.id);
  }

  onCreate() {
    this.createRequested.emit();
  }

  onDelete(note: Note, ev: MouseEvent) {
    ev.stopPropagation();
    this.deleteRequested.emit(note.id);
  }

  trackById(_: number, item: Note) {
    return item.id;
  }
}
