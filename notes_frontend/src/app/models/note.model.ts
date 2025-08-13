export interface Note {
  id: string;
  title: string;
  content: string;
  /**
   * ISO date string for when the note was created
   */
  createdAt: string;
  /**
   * ISO date string for last updated timestamp
   */
  updatedAt: string;
}
