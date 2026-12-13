import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AccountStatsProps {
  user: {
    bookingCount?: number;
    upcomingFlights?: number;
    created_at?: string;
  };
}

const AccountStats: React.FC<AccountStatsProps> = ({ user }) => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-bold text-foreground mb-4">
        Activité du compte
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Réservations totales</span>
          <span className="text-xl font-bold text-foreground">
            {user?.bookingCount || 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Vols à venir</span>
          <span className="text-xl font-bold text-primary">
            {user?.upcomingFlights || 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Membre depuis</span>
          <span className="text-sm font-semibold text-foreground">
            {user?.created_at
              ? new Date(user.created_at).toLocaleDateString('fr-FR')
              : 'N/A'
            }
          </span>
        </div>
      </div>

      <Button className="w-full mt-6" variant="outline">
        Voir mes réservations
      </Button>
    </Card>
  );
};

export default AccountStats;