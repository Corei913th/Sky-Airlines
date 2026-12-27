import type { AdminTodo } from '@sky-airlines/contracts';

/** The cases a person has to settle. */
export abstract class OpenTodosReader {
  /**
   * Lists the cases where money or a ticket is at risk and no one has noted them as handled.
   *
   * @returns {Promise<AdminTodo[]>} Oldest first, at most 100 of each case.
   */
  abstract read(): Promise<AdminTodo[]>;
}
