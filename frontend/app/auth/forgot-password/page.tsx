import { Clock, MailCheck, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '../_components/auth-layout';
import { ForgotPasswordForm } from './_components/forgot-password-form';

const BENEFITS = [
  { icon: MailCheck, label: 'Un lien envoyé directement dans votre boîte mail' },
  { icon: Clock, label: 'Valable une heure' },
  { icon: ShieldCheck, label: 'Rien ne change tant que vous n’avez pas choisi le nouveau' },
];

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      photo={{ src: '/photos/auth-sky.jpg', alt: 'Un avion en approche dans un ciel bleu' }}
      title="Un oubli ? Cela arrive à tout le monde."
      text="Indiquez votre e-mail, et vous serez bientôt de retour à bord."
      benefits={BENEFITS}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
