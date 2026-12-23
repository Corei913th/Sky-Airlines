import { notFound } from 'next/navigation';

// Any unknown address shows the translated "not found" page.
export default function Unknown() {
  notFound();
}
