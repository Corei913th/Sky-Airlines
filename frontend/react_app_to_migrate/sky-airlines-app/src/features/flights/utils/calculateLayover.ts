export const calculateLayoverTime = (arrivalTime: string, departureTime: string): string => {
  try {
    // Les temps sont au format HH:MM
    const [arrHour, arrMin] = arrivalTime.split(':').map(Number);
    const [depHour, depMin] = departureTime.split(':').map(Number);

    // Convertir en minutes depuis minuit
    const arrTotal = arrHour * 60 + arrMin;
    const depTotal = depHour * 60 + depMin;

    // Calculer la différence (en supposant que le départ est le lendemain si nécessaire)
    let diff = depTotal - arrTotal;
    if (diff < 0) {
      diff += 24 * 60; // Ajouter 24 heures si départ le lendemain
    }

    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;

    if (hours === 0) {
      return `${minutes}min`;
    } else if (minutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${minutes}min`;
    }
  } catch (_error) {
    // En cas d'erreur, retourner une valeur par défaut
    return "2h 30";
  }
};
