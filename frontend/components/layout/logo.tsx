import Image from 'next/image';

export function Logo() {
  return (
    <Image
      src="/logo-removebg-preview.png"
      alt="Sky Airlines"
      width={40}
      height={40}
      className="h-full w-full object-cover"
      priority
    />
  );
}
