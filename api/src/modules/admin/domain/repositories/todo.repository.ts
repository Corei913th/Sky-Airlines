import type { AdminTodo, HandleTodoDto, TodoCase } from '@sky-airlines/contracts';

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

  /**
   * Lists who is told about a new case.
   *
   * @returns {Promise<string[]>} The e-mail addresses of every admin and super admin.
   */
  abstract alertRecipients(): Promise<string[]>;

  /**
   * Tells whether the admins were already mailed about a case.
   *
   * @param bookingId The booking's identifier.
   * @param todoCase The case.
   * @returns {Promise<boolean>} `true` once {@link recordAlert} was called for it.
   */
  abstract alertSent(bookingId: string, todoCase: TodoCase): Promise<boolean>;

  /**
   * Remembers that the mail of a case left. No-op when it already is.
   *
   * @param bookingId The booking's identifier.
   * @param todoCase The case.
   */
  abstract recordAlert(bookingId: string, todoCase: TodoCase): Promise<void>;
}
