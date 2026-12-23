import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import { ENV } from '@/config/env';
import type { ETicketData } from '../../domain/ticket-pdf-generator';
import { TicketPdfGenerator } from '../../domain/ticket-pdf-generator';
import { generateBarcode, generateQrCode } from './ticket-pdf-codes';
import { buildTicketHtml } from './ticket-html.template';

/** Renders the e-ticket from plain HTML/CSS (`ticket-html.template.ts`) with a headless Chromium: restyling the ticket is a CSS change, not a redraw. */
@Injectable()
export class PuppeteerTicketPdfGenerator extends TicketPdfGenerator {
  async generate(ticket: ETicketData): Promise<Buffer> {
    const [qrCode, barcode] = await Promise.all([
      generateQrCode(ticket.reference),
      generateBarcode(ticket.reference),
    ]);
    const html = buildTicketHtml(ticket, qrCode, barcode);

    // --no-sandbox: needed to run Chromium in most containers;
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox'],
      executablePath: ENV.PUPPETEER_EXECUTABLE_PATH || undefined,
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      const pdf = await page.pdf({ format: 'a4', printBackground: true });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
