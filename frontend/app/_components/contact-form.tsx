'use client';

import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const CONTACT_EMAIL = 'contact@skyairlines.com';

// No contact backend exists — submitting opens the visitor's own email client with the message
// pre-filled, a real action rather than a form that silently goes nowhere.
export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const body = `${message}\n\n— ${name} (${email})`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  }

  return (
    <Card className="p-8">
      <h3 className="mb-6 text-2xl font-bold text-card-foreground">Envoyez-nous un message</h3>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="text-sm font-semibold">
            Nom complet <span className="text-destructive">*</span>
          </Label>
          <Input
            id="contact-name"
            placeholder="Mbarga Jean"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email" className="text-sm font-semibold">
            Adresse email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="mbarga.jean@exemple.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-subject" className="text-sm font-semibold">
            Sujet <span className="text-destructive">*</span>
          </Label>
          <Input
            id="contact-subject"
            placeholder="Question sur ma réservation"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-message" className="text-sm font-semibold">
            Message <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="contact-message"
            placeholder="Décrivez votre demande en détail…"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-32 resize-none"
          />
        </div>

        <Button type="submit" size="lg" className="h-12 w-full gap-2">
          <Send className="h-4 w-4" />
          Envoyer le message
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Ouvre votre client email avec le message déjà prérempli.
        </p>
      </form>
    </Card>
  );
}
