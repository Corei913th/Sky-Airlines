import { frontendUrl } from '@/config/frontend-url';
import { MAIL_THEME } from '../mail-theme.constants';

const { COLORS, TYPOGRAPHY, SPACING, RADIUS } = MAIL_THEME;
const FONT = `font-family: ${TYPOGRAPHY.FONT_FAMILY};`;

/**
 * Layout shared by every email. Mail clients ignore most modern CSS (flex, classes in a
 * `<style>` block, box-shadow), so this is nested tables with inline styles only.
 */
export class MailLayoutHelper {
  /**
   * Wraps the body of an email in the Sky Airlines layout.
   *
   * @param title - Heading shown above the content.
   * @param contentHtml - Body of the email (HTML).
   * @param statusLabel - Optional badge shown above the heading.
   */
  static wrap(title: string, contentHtml: string, statusLabel?: string): string {
    const badge = statusLabel
      ? `<p style="margin: 0 0 20px;"><span style="display: inline-block; padding: 4px 12px; background-color: ${COLORS.BORDER}; color: ${COLORS.PRIMARY}; border-radius: ${RADIUS.PILL}; font-size: 12px; font-weight: 700; letter-spacing: ${TYPOGRAPHY.TRACKING_LABEL}; text-transform: uppercase;">${statusLabel}</span></p>`
      : '';

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.BACKGROUND};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${COLORS.BACKGROUND};">
    <tr>
      <td align="center" style="padding: ${SPACING.COMPACT} 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; background-color: ${COLORS.SURFACE}; border-radius: ${RADIUS.DEFAULT};">
          <tr>
            <td style="padding: 0;">
              <img src="${frontendUrl('/logo.jpg')}" alt="Sky Airlines" width="600" style="display: block; width: 100%; height: 100px; border: 0; border-radius: ${RADIUS.DEFAULT} ${RADIUS.DEFAULT} 0 0;">
            </td>
          </tr>
          <tr>
            <td style="padding: ${SPACING.DEFAULT}; ${FONT} font-size: 16px; line-height: 1.6; color: ${COLORS.TEXT_BODY};">
              ${badge}
              <h2 style="margin: 0 0 20px; ${FONT} font-size: 20px; font-weight: 700; letter-spacing: ${TYPOGRAPHY.TRACKING_HEADLINE}; color: ${COLORS.SECONDARY};">${title}</h2>
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="padding: 30px ${SPACING.DEFAULT}; border-top: 1px solid ${COLORS.BORDER}; ${FONT} font-size: 12px; line-height: 1.5; color: ${COLORS.TEXT_BODY};">
              &copy; ${new Date().getFullYear()} Sky Airlines. Tous droits réservés.<br>
              Ceci est un message automatique, veuillez ne pas y répondre.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
  }

  /** One paragraph per line; lines are plain text, escaped here because customers type some of them. */
  static paragraphs(lines: string[]): string {
    return lines
      .map((line) => line.replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`))
      .map((line) => `<p style="margin: 0 0 8px;">${line}</p>`)
      .join('');
  }

  /** A call-to-action button that renders the same in Gmail, Outlook and Apple Mail. */
  static button(label: string, href: string): string {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 24px 0;"><tr><td bgcolor="${COLORS.PRIMARY}" style="border-radius: 8px;"><a href="${href}" style="display: inline-block; padding: 14px 28px; ${FONT} font-size: 16px; font-weight: 700; color: ${COLORS.TEXT_ON_PRIMARY}; text-decoration: none;">${label}</a></td></tr></table>`;
  }
}
