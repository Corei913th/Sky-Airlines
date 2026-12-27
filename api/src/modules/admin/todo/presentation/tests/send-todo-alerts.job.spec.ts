import { LoggerService } from '@/infrastructure/logger/logger';
import { Test } from '@nestjs/testing';
import { type AdminTodo, TodoCase } from '@sky-airlines/contracts';
import {
  AbstractMailService,
  type SendMailOptions,
} from '@/infrastructure/mail/abstracts/mail-service';
import { TodoRepository } from '../../domain/todo.repository';
import { OpenTodosReader } from '../../application/queries/open-todos.reader';
import { SendTodoAlertsJob } from '../jobs/send-todo-alerts.job';

describe('SendTodoAlertsJob', () => {
  const openTodos = { read: jest.fn() };
  const todos = {
    alertRecipients: jest.fn(),
    alertSent: jest.fn(),
    recordAlert: jest.fn(),
  };
  const mail = { sendMail: jest.fn<Promise<void>, [SendMailOptions]>(), isAvailable: jest.fn() };
  const logger = { error: jest.fn() };
  let job: SendTodoAlertsJob;

  const todo = (overrides: Partial<AdminTodo> = {}): AdminTodo => ({
    bookingId: 'booking-1',
    case: TodoCase.PAID_TWICE,
    reference: 'ABC123',
    customer: { id: 'user-1', name: 'Ada', email: 'ada@example.com' },
    total: { amount: '72156', currency: 'XAF' },
    since: '2026-12-25T10:00:00.000Z',
    ...overrides,
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    todos.alertRecipients.mockResolvedValue(['boss@example.com', 'ops@example.com']);
    openTodos.read.mockResolvedValue([todo()]);
    todos.alertSent.mockResolvedValue(false);
    mail.isAvailable.mockReturnValue(true);
    const module = await Test.createTestingModule({
      providers: [
        SendTodoAlertsJob,
        { provide: TodoRepository, useValue: todos },
        { provide: OpenTodosReader, useValue: openTodos },
        { provide: AbstractMailService, useValue: mail },
        { provide: LoggerService, useValue: logger },
      ],
    }).compile();
    job = module.get(SendTodoAlertsJob);
  });

  /**
   * A booking was paid twice.
   * Objective: every admin gets one mail, which leads to that booking.
   */
  it('mails the admins a link to the booking', async () => {
    await job.send();
    expect(mail.sendMail).toHaveBeenCalledTimes(1);
    const [sent] = mail.sendMail.mock.calls[0];
    expect(sent.to).toBe('boss@example.com, ops@example.com');
    expect(sent.subject).toContain('ABC123');
    expect(sent.text).toContain('/bookings/booking-1');
    expect(todos.recordAlert).toHaveBeenCalledWith('booking-1', TodoCase.PAID_TWICE);
  });

  /**
   * The case is still open five minutes later.
   * Objective: the admins are not mailed again.
   */
  it('stays silent about a case already sent', async () => {
    todos.alertSent.mockResolvedValue(true);
    await job.send();
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  /**
   * The mail server is down and the service skips the message without an error.
   * Objective: the alert is not marked as sent, so a later run sends it.
   */
  it('records nothing when the mail did not leave', async () => {
    mail.isAvailable.mockReturnValue(false);
    await job.send();
    expect(todos.recordAlert).not.toHaveBeenCalled();
  });

  /**
   * The server refuses the oldest mail, again and again.
   * Objective: it is retried later and never hides the cases after it.
   */
  it('goes on to the next case after a refused mail', async () => {
    openTodos.read.mockResolvedValue([todo(), todo({ bookingId: 'booking-2' })]);
    mail.sendMail.mockRejectedValueOnce(new Error('refused'));
    await job.send();
    expect(todos.recordAlert).toHaveBeenCalledTimes(1);
    expect(todos.recordAlert).toHaveBeenCalledWith('booking-2', TodoCase.PAID_TWICE);
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('booking-1'),
      expect.any(String),
    );
  });

  /**
   * A payer never confirmed, and nothing was taken.
   * Objective: no alarm for what costs nobody anything.
   */
  it('does not mail a payment that is only stuck', async () => {
    openTodos.read.mockResolvedValue([todo({ case: TodoCase.PAYMENT_STUCK })]);
    await job.send();
    expect(todos.recordAlert).not.toHaveBeenCalled();
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  /**
   * No account is an admin yet.
   * Objective: nothing is marked as sent, so the first admin still hears about it.
   */
  it('marks nothing when there is nobody to tell', async () => {
    todos.alertRecipients.mockResolvedValue([]);
    await job.send();
    expect(todos.recordAlert).not.toHaveBeenCalled();
  });

  /**
   * A customer writes HTML in their name.
   * Objective: it reaches the admins as text, never as markup or a link of the customer's choosing.
   */
  it('escapes what the customer typed', async () => {
    const name = '<a href="https://evil.example">clic</a>';
    openTodos.read.mockResolvedValue([
      todo({ customer: { id: 'u', name, email: 'ada@example.com' } }),
    ]);
    await job.send();
    expect(mail.sendMail.mock.calls[0][0].html).not.toContain('<a href="https://evil.example">');
  });
});
