import type { AdminTodo, HandleTodoDto } from '@sky-airlines/contracts';

/** The cases a person has to settle, and the notes that close them. */
export abstract class TodoRepository {
  /**
   * Lists the cases where money or a ticket is at risk and no one has noted them as handled.
   *
   * @returns {Promise<AdminTodo[]>} Oldest first, at most 100 of each case.
   */
  abstract findOpen(): Promise<AdminTodo[]>;

  /**
   * Keeps the note that closes a case. No-op when that case of that booking already has one.
   *
   * @param bookingId The booking's identifier.
   * @param authorId Who handled it.
   * @param dto The case and the note.
   */
  abstract close(bookingId: string, authorId: string, dto: HandleTodoDto): Promise<void>;
}
