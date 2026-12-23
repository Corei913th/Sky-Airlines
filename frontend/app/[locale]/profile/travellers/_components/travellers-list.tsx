import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { PassengerProfile } from '@sky-airlines/contracts';
import { TravellerCard } from './traveller-card';

type TravellersListProps = Readonly<{
  passengers: PassengerProfile[];
  onEdit: (passenger: PassengerProfile) => void;
  onDelete: (passenger: PassengerProfile) => void;
}>;

export function TravellersList({ passengers, onEdit, onDelete }: TravellersListProps) {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="space-y-4">
      <AnimatePresence initial={false}>
        {passengers.map((passenger) => (
          <motion.li
            key={passenger.id}
            layout={!reduceMotion}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <TravellerCard
              passenger={passenger}
              onEdit={() => onEdit(passenger)}
              onDelete={() => onDelete(passenger)}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
