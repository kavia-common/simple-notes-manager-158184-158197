import { Injectable, Inject, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Note } from '../models/note.model';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root',
})
export class NoteService {
  private readonly storageKey = 'notes_app_data_v1';
  private readonly isBrowser: boolean;

  private notesSubject = new BehaviorSubject<Note[]>([]);
  private initialized = false;

  private config = inject(ConfigService);
  private apiBaseUrl: string | null = null;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.apiBaseUrl = this.config.getApiBaseUrl();
    this.init();
  }

  /**
   * Initialize service state: load from localStorage or seed with a sample note.
   * If a backend is configured, this is the place to fetch from the server (placeholder).
   */
  private init(): void {
    if (this.initialized) return;
    this.initialized = true;

    // Placeholder for backend integration:
    // If apiBaseUrl is set, you can load notes from the backend here using HttpClient.
    // Example (uncomment and implement when backend is available):
    // if (this.apiBaseUrl) {
    //   this.http.get<Note[]>(`${this.apiBaseUrl}/notes`).subscribe({
    //     next: (notes) => this.notesSubject.next(this.sortByUpdated(notes)),
    //     error: () => this.loadFromLocalStorageFallback(),
    //   });
    //   return;
    // }

    // Local fallback (no backend configured)
    this.loadFromLocalStorageFallback();
  }

  private loadFromLocalStorageFallback(): void {
    if (this.isBrowser) {
      const raw = globalThis.localStorage?.getItem(this.storageKey);
      if (raw) {
        try {
          const notes: Note[] = JSON.parse(raw);
          this.notesSubject.next(this.sortByUpdated(notes));
          return;
        } catch {
          // If parse fails, seed
        }
      }
    }
    const now = new Date().toISOString();
    const welcome: Note = {
      id: this.generateId(),
      title: 'Welcome to Notes',
      content:
        'This is your first note. Use the sidebar to create, search, and navigate your notes. Happy writing!',
      createdAt: now,
      updatedAt: now,
    };
    this.notesSubject.next([welcome]);
    this.persist();
  }

  private persist(): void {
    if (!this.isBrowser) return;
    try {
      globalThis.localStorage?.setItem(this.storageKey, JSON.stringify(this.notesSubject.value));
    } catch {
      // Ignore storage errors (e.g., SSR or private mode restrictions)
    }
  }

  private generateId(): string {
    const c: typeof globalThis.crypto | undefined = (globalThis as any).crypto;
    if (c && 'randomUUID' in c) {
      // @ts-ignore
      return c.randomUUID();
    }
    return 'id-' + Math.random().toString(36).slice(2, 11);
  }

  private sortByUpdated(notes: Note[]): Note[] {
    return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  // PUBLIC_INTERFACE
  /** Returns an observable stream of all notes, sorted by last update descending. */
  listNotes(): Observable<Note[]> {
    // Placeholder for backend integration:
    // If using backend, replace with HTTP call returning observable
    // return this.http.get<Note[]>(`${this.apiBaseUrl}/notes`);
    return this.notesSubject.asObservable();
  }

  // PUBLIC_INTERFACE
  /** Returns an observable for a single note by its id. Emits undefined if not found. */
  getNote(id: string): Observable<Note | undefined> {
    return this.notesSubject.pipe(map((list) => list.find((n) => n.id === id)));
  }

  // PUBLIC_INTERFACE
  /**
   * Creates a new note with optional initial values.
   * Returns an observable of the created note.
   */
  createNote(initial?: Partial<Pick<Note, 'title' | 'content'>>): Observable<Note> {
    const now = new Date().toISOString();
    const note: Note = {
      id: this.generateId(),
      title: (initial?.title ?? 'Untitled'),
      content: (initial?.content ?? ''),
      createdAt: now,
      updatedAt: now,
    };

    // Placeholder for backend integration:
    // if (this.apiBaseUrl) {
    //   return this.http.post<Note>(`${this.apiBaseUrl}/notes`, { title: note.title, content: note.content });
    // }

    const updated = this.sortByUpdated([note, ...this.notesSubject.value]);
    this.notesSubject.next(updated);
    this.persist();
    return of(note);
  }

  // PUBLIC_INTERFACE
  /**
   * Updates an existing note.
   * Returns an observable of the updated note.
   */
  updateNote(note: Note): Observable<Note> {
    const now = new Date().toISOString();
    const updatedNote: Note = { ...note, updatedAt: now };

    // Placeholder for backend integration:
    // if (this.apiBaseUrl) {
    //   return this.http.put<Note>(`${this.apiBaseUrl}/notes/${note.id}`, updatedNote);
    // }

    const next = this.notesSubject.value.map((n) => (n.id === note.id ? updatedNote : n));
    this.notesSubject.next(this.sortByUpdated(next));
    this.persist();
    return of(updatedNote);
  }

  // PUBLIC_INTERFACE
  /**
   * Deletes a note by id.
   * Returns an observable that completes when done.
   */
  deleteNote(id: string): Observable<void> {
    // Placeholder for backend integration:
    // if (this.apiBaseUrl) {
    //   return this.http.delete<void>(`${this.apiBaseUrl}/notes/${id}`);
    // }

    const next = this.notesSubject.value.filter((n) => n.id !== id);
    this.notesSubject.next(this.sortByUpdated(next));
    this.persist();
    return of(void 0);
  }

  // PUBLIC_INTERFACE
  /**
   * Finds notes whose title or content include the search term (case-insensitive).
   * Returns an observable derived from the main notes stream.
   */
  search(term: string): Observable<Note[]> {
    const q = term.trim().toLowerCase();
    if (!q) return this.listNotes();
    return this.listNotes().pipe(
      map((notes) =>
        notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q)
        )
      )
    );
  }
}
