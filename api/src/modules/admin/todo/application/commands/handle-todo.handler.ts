import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { type HandleTodoDto, TodoCase } from '@sky-airlines/contracts';
import { TodoRepository } from '../../domain/todo.repository';
import { OpenTodosReader } from '../queries/open-todos.reader';

// The recovery job looks for a lost order this long: before that, a ticket may still be issued.
const SEARCH_ENDS_MS = 24 * 60 * 60_000;

@Injectable()
export class HandleTodoHandler {
  constructor(
    private readonly openTodos: OpenTodosReader,
    private readonly todos: TodoRepository,
  ) {}

  // Only a case that is open now can be closed: nobody silences a problem that has not happened yet.
  async execute(bookingId: string, authorId: string, dto: HandleTodoDto): Promise<void> {
    const open = await this.openTodos.read();
    const found = open.find((todo) => todo.bookingId === bookingId && todo.case === dto.case);
    if (!found) throw new NotFoundException('No such case to handle');
    if (
      dto.case === TodoCase.ORDER_UNKNOWN &&
      Date.now() - Date.parse(found.since) < SEARCH_ENDS_MS
    ) {
      throw new ConflictException('The order is still being looked for');
    }
    await this.todos.close(bookingId, authorId, dto);
  }
}
