import { BaggageType } from '@sky-airlines/contracts';
import { MAIL_THEME } from '@/infrastructure/mail/ressources/mail-theme.constants';
import type { CabinClass } from '../../../flights/domain/search-criteria';
import type { ETicketData, TicketSegment, TicketSlice } from '../../domain/ticket-pdf-generator';
import { airplaneIcon, shieldIcon } from './ticket-icons';
import { TICKET_LOGO_DATA_URI } from './ticket-logo';

const { PRIMARY, PRIMARY_DARK, SECONDARY, TEXT_BODY, BORDER, SURFACE } = MAIL_THEME.COLORS;
const { FONT_FAMILY } = MAIL_THEME.TYPOGRAPHY;
const PAGE_BACKGROUND = '#F4F6FB';

const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Économique',
  premium_economy: 'Éco Premium',
  business: 'Affaires',
  first: 'Première',
};

const BAG_LABELS: Record<BaggageType, string> = {
  [BaggageType.CHECKED]: 'Soute',
  [BaggageType.CARRY_ON]: 'Cabine',
};

const IMPORTANT_INFO = [
  "Présentez-vous à l'enregistrement au moins 2 heures avant le départ",
  "Une pièce d'identité valide est obligatoire pour l'embarquement",
  "L'embarquement ferme 30 minutes avant le départ",
  'Gardez ce billet électronique sur vous durant tout le voyage',
];

const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`);

const time = (iso: string): string =>
  new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short', timeZone: 'UTC' }).format(
    new Date(`${iso}Z`),
  );

const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
};

// No real ticket number exists (Duffel doesn't issue one at this stage): the booking id stands in for it,
// reformatted into a boarding-pass-style code so it reads as one, not as a database identifier.
const humanTicketNumber = (id: string): string => {
  const code = id.replaceAll('-', '').slice(0, 12).toUpperCase();
  return `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`;
};

function baggageLabel(segment: TicketSegment, type: 'checked' | 'carry_on'): string {
  // A ticket rebuilt without the order does not know the allowance: never claim there is none.
  if (!segment.baggages) return '—';
  const quantity = segment.baggages
    .filter((b) => b.type === type)
    .reduce((sum, b) => sum + b.quantity, 0);
  return quantity > 0 ? String(quantity) : 'Aucun';
}

// One card carries every traveller, so each seat is named once there is more than one.
function seatFact({ seats }: TicketSegment): string {
  if (!seats?.length) return '';
  const text = seats
    .map((s) => (seats.length > 1 ? `${s.designator} ${s.traveller}` : s.designator))
    .join(', ');
  return `<div><span class="label">Siège</span><strong>${escape(text)}</strong></div>`;
}

function addedBagsFact({ bags }: TicketSegment): string {
  if (!bags?.length) return '';
  const text = bags
    .map((b) => {
      const weight = b.maxWeightKg === null ? '' : ` ${b.maxWeightKg} kg`;
      return `${BAG_LABELS[b.type]}${weight} × ${b.quantity} ${b.traveller}`;
    })
    .join(', ');
  return `<div><span class="label">Bagages ajoutés</span><strong>${escape(text)}</strong></div>`;
}

interface PassContext {
  passengerLabel: string;
  names: string;
  reference: string;
  ticketNumber: string;
  qrImg: string;
  barcodeImg: string;
}

// One boarding-pass card per segment (a segment is always non-stop by definition): a connecting
// itinerary is several cards linked by `connector`, not one card stretched over several airports.
function passCard(segment: TicketSegment, ctx: PassContext): string {
  return `
    <section class="pass">
      <div class="pass-header">
        <div class="pass-header-brand"><span class="pass-header-logo"></span> Sky Airlines</div>
        <div class="pass-header-cell"><span>Classe</span><strong>${segment.cabinClass ? CABIN_LABELS[segment.cabinClass] : 'Non précisée'}</strong></div>
        <div class="pass-header-cell pass-header-stub"><span>Vol</span><strong>${escape(segment.flightNumber)}</strong></div>
      </div>
      <div class="pass-body">
        <div class="pass-main">
          <div class="pass-passenger"><span class="label">${ctx.passengerLabel}</span><strong>${escape(ctx.names)}</strong></div>
          <div class="pass-route">
            <div class="pass-airport">
              <div class="pass-code">${escape(segment.origin)}</div>
              <div class="pass-city-name">${escape(segment.originName)}</div><div class="pass-time">${time(segment.departingAt)}</div>
              ${segment.originTerminal ? `<div class="pass-terminal">Terminal ${escape(segment.originTerminal)}</div>` : ''}
            </div>
            <div class="pass-path">
              <div class="pass-path-line"></div>
              ${airplaneIcon(16, PRIMARY)}
              <span>${formatDuration(segment.durationMinutes)}</span>
            </div>
            <div class="pass-airport">
              <div class="pass-code">${escape(segment.destination)}</div>
              <div class="pass-city-name">${escape(segment.destinationName)}</div><div class="pass-time">${time(segment.arrivingAt)}</div>
              ${segment.destinationTerminal ? `<div class="pass-terminal">Terminal ${escape(segment.destinationTerminal)}</div>` : ''}
            </div>
          </div>
          <div class="pass-facts">
            ${seatFact(segment)}
            <div><span class="label">Bagage cabine</span><strong>${baggageLabel(segment, 'carry_on')}</strong></div>
            <div><span class="label">Bagage soute</span><strong>${baggageLabel(segment, 'checked')}</strong></div>
            ${addedBagsFact(segment)}
          </div>
          <div class="pass-barcode-box">
            ${ctx.barcodeImg}
            <div class="value">${escape(ctx.reference)}</div>
          </div>
        </div>
        <div class="pass-stub">
          <span class="label">Embarquement</span>
          <div class="pass-stub-route">${escape(segment.origin)} → ${escape(segment.destination)}</div>
          <div class="pass-stub-grid">
            <div><span class="label">PNR</span><strong>${escape(ctx.reference)}</strong></div>
            <div><span class="label">Billet</span><strong>${ctx.ticketNumber}</strong></div>
          </div>
          <div class="pass-qr-box">
            ${ctx.qrImg}
          </div>
        </div>
      </div>
    </section>`;
}

// The layover airport is the next segment's origin (= the previous segment's destination). No duration
// shown: each segment's times are that airport's own local clock, so subtracting them across a timezone
// change would not give the real layover length.
function connector(nextSegment: TicketSegment): string {
  return `
  <div class="connector">
    <div class="connector-line"></div>
    <span class="connector-label">${airplaneIcon(11, TEXT_BODY)} Correspondance à ${escape(nextSegment.originName)} (${escape(nextSegment.origin)})</span>
    <div class="connector-line"></div>
  </div>`;
}

function sliceCards(slice: TicketSlice, ctx: PassContext): string {
  return slice.segments
    .map((segment, i) => (i === 0 ? '' : connector(segment)) + passCard(segment, ctx))
    .join('');
}

/** Builds the e-ticket page, ready for Puppeteer to print to PDF. Plain HTML and inline CSS: no build step, easy to restyle. */
export function buildTicketHtml(ticket: ETicketData, qrCode: Buffer, barcode: Buffer): string {
  const names = ticket.travellers.map((t) => `${t.firstName} ${t.lastName}`).join(', ');
  const bookedAt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeZone: 'UTC' }).format(
    ticket.bookedAt,
  );
  const ctx: PassContext = {
    passengerLabel: ticket.travellers.length > 1 ? 'Passagers' : 'Passager',
    names,
    reference: ticket.reference,
    ticketNumber: humanTicketNumber(ticket.ticketNumber),
    qrImg: `<img src="data:image/png;base64,${qrCode.toString('base64')}" alt="QR code">`,
    barcodeImg: `<img src="data:image/png;base64,${barcode.toString('base64')}" alt="Code-barres">`,
  };

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; font-family: ${FONT_FAMILY}; }
  body { color: ${SECONDARY}; background: ${PAGE_BACKGROUND}; padding: 48px 44px; }
  .sheet { max-width: 620px; margin: 0 auto; background: ${SURFACE}; border-radius: 4px; }
  .label { display: block; font-size: 8px; text-transform: uppercase; letter-spacing: 0.07em; color: ${TEXT_BODY}; opacity: 0.75; }

  .pass { border-radius: 14px; overflow: hidden; margin-bottom: 20px; }
  .pass-header { display: flex; align-items: center; gap: 16px; background: linear-gradient(100deg, ${PRIMARY}, ${PRIMARY_DARK}); color: #fff; padding: 14px 20px; }
  .pass-header-brand { display: flex; align-items: center; gap: 9px; font-weight: 700; font-size: 12px; letter-spacing: 0.02em; flex: 1; }
  .pass-header-logo { width: 24px; height: 24px; border-radius: 7px; background: #fff; background-image: url(${TICKET_LOGO_DATA_URI}); background-size: cover; background-position: center; background-repeat: no-repeat; flex-shrink: 0; }
  .pass-header-cell { flex: 1; }
  .pass-header-cell span { color: rgba(255,255,255,0.75); }
  .pass-header-cell strong { display: block; font-size: 13px; margin-top: 1px; }
  .pass-header-stub { flex: none; width: 138px; text-align: center; border-left: 1px solid rgba(255,255,255,0.28); padding-left: 18px; }

  .pass-body { display: flex; background: ${SURFACE}; border: 1px solid ${BORDER}; border-top: none; }
  .pass-main { flex: 1; padding: 18px 22px 16px; }
  .pass-stub { width: 138px; padding: 16px; border-left: 2px dashed #cbd5e1; text-align: center; position: relative; }
  .pass-stub::before, .pass-stub::after { content: ''; position: absolute; left: -9px; width: 18px; height: 18px; border-radius: 50%; background: ${PAGE_BACKGROUND}; }
  .pass-stub::before { top: 8px; }
  .pass-stub::after { bottom: -9px; }

  .pass-passenger strong { display: block; font-size: 14px; margin-top: 2px; }

  .pass-route { display: flex; align-items: center; gap: 14px; padding: 16px 0 14px; }
  .pass-airport { flex: 1; text-align: center; }
  .pass-code { font-size: 30px; font-weight: 800; color: ${PRIMARY}; letter-spacing: 0.01em; line-height: 1; }
  .pass-city-name { font-size: 12px; font-weight: 600; color: ${SECONDARY}; margin-top: 6px; }
  .pass-time { font-size: 11px; color: ${TEXT_BODY}; margin-top: 2px; }
  .pass-terminal { font-size: 10px; font-weight: 700; color: ${PRIMARY}; margin-top: 3px; }
  .pass-path { flex: none; width: 92px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #64748b; }
  .pass-path-line { width: 100%; height: 1px; background: repeating-linear-gradient(90deg, #cbd5e1 0 5px, transparent 5px 9px); }
  .pass-path svg { transform: rotate(45deg); margin-top: -12px; background: ${SURFACE}; padding: 0 2px; }
  .pass-path span { font-size: 9px; color: ${TEXT_BODY}; }

  .pass-facts { display: flex; gap: 26px; border-top: 1px dashed ${BORDER}; margin-top: 6px; padding-top: 12px; }
  .pass-facts strong { display: block; font-size: 12px; margin-top: 2px; }

  .pass-barcode-box { margin-top: 14px; border: 1px solid ${BORDER}; border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .pass-barcode-box img { height: 32px; }
  .pass-barcode-box .value { font-size: 11px; font-weight: 700; }

  .pass-stub-route { font-size: 14px; font-weight: 800; margin: 4px 0 14px; color: ${SECONDARY}; }
  .pass-stub-grid { display: flex; flex-direction: column; gap: 12px; text-align: left; margin-bottom: 14px; }
  .pass-stub-grid strong { display: block; font-size: 11px; margin-top: 2px; }
  .pass-qr-box { border: 1px solid ${BORDER}; border-radius: 8px; padding: 8px; }
  .pass-qr-box img { display: block; width: 74px; height: 74px; margin: 0 auto; }

  .connector { display: flex; align-items: center; gap: 10px; margin: -10px 0 18px; padding: 0 6px; }
  .connector-line { flex: 1; height: 1px; background: ${BORDER}; }
  .connector-label { display: inline-flex; align-items: center; gap: 6px; font-size: 10px; color: ${TEXT_BODY}; background: ${SURFACE}; border: 1px solid ${BORDER}; padding: 5px 14px; border-radius: 20px; white-space: nowrap; }

  .important { background: #fff8e6; border: 1px solid #f5c542; border-radius: 10px; padding: 16px 18px; margin: 0 auto 28px; width: 95%; }
  .important h2 { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #91400d; margin-bottom: 6px; }
  .important li { font-size: 10px; color: #91400d; margin-left: 16px; margin-top: 3px; list-style: none; position: relative; }
  .important li::before { content: '•'; position: absolute; left: -12px; }

  footer { display: flex; justify-content: space-between; align-items: flex-start; font-size: 10px; color: ${TEXT_BODY}; border-top: 1px solid ${BORDER}; padding: 16px; line-height: 1.7; }
  footer .brand-name { font-weight: 700; color: ${SECONDARY}; font-size: 11px; margin-bottom: 2px; }
  footer .right { text-align: right; }
</style>
</head>
<body>
<div class="sheet">
  ${ticket.slices.map((slice) => sliceCards(slice, ctx)).join('')}
  <div class="important">
    <h2>${shieldIcon(14, '#91400d')} Informations importantes</h2>
    <ul>${IMPORTANT_INFO.map((line) => `<li>${escape(line)}</li>`).join('')}</ul>
  </div>
  <footer>
    <div>
      <p>Réservé le ${bookedAt} · Billet ${ctx.ticketNumber}</p>
      <p>Billet électronique valide • Ne pas jeter</p>
    </div>
    <div class="right">
      <p class="brand-name">Sky Airlines</p>
      <p>Support 24/7 : +237 6XX XXX XXX</p>
      <p>www.skyairlines.com</p>
    </div>
  </footer>
</div>
</body>
</html>`;
}
