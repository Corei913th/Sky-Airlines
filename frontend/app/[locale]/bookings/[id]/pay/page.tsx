import { PaymentPage } from '../_components/payment-page';

export default async function PayPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <PaymentPage id={id} />;
}
