import { MailLayoutHelper } from '../ressources/templates/mail-layout.helper';

describe('MailLayoutHelper', () => {
  const html = MailLayoutHelper.wrap('Titre', '<p>Corps</p>', 'Nouveau');

  it('embeds title, content, badge and the logo', () => {
    expect(html).toContain('<h2');
    expect(html).toContain('Titre');
    expect(html).toContain('<p>Corps</p>');
    expect(html).toContain('Nouveau');
    expect(html).toContain('/logo.jpg');
  });

  it('uses no CSS that mail clients drop', () => {
    expect(html).not.toContain('<style');
    expect(html).not.toContain('flex');
    expect(html).not.toContain('class=');
  });

  it('builds a button around the link', () => {
    expect(MailLayoutHelper.button('Go', 'https://x.test/a?b=c')).toContain(
      '<a href="https://x.test/a?b=c"',
    );
  });
});
