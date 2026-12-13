import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface AccountStatusProps {
  user: {
    phone?: string;
    firstName?: string;
    lastName?: string;
    nationality?: string;
  };
}

const AccountStatus: React.FC<AccountStatusProps> = ({ user }) => {
  const isProfileComplete = user?.firstName && user?.lastName && user?.nationality;
  const isPhoneVerified = !!user?.phone;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-bold text-foreground mb-4">
        Statut du compte
      </h3>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-success" />
          <span className="text-sm text-foreground">Email vérifié</span>
        </div>
        <div className="flex items-center gap-3">
          {isPhoneVerified ? (
            <CheckCircle2 className="w-5 h-5 text-success" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground" />
          )}
          <span className={`text-sm ${isPhoneVerified ? 'text-foreground' : 'text-muted-foreground'}`}>
            Téléphone vérifié
          </span>
        </div>
        <div className="flex items-center gap-3">
          {isProfileComplete ? (
            <CheckCircle2 className="w-5 h-5 text-success" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground" />
          )}
          <span className={`text-sm ${isProfileComplete ? 'text-foreground' : 'text-muted-foreground'}`}>
            Profil complété
          </span>
        </div>
      </div>
    </Card>
  );
};

export default AccountStatus;