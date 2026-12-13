import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import Input from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";

export const Footer = () => {
  return (
    <footer
      className="bg-white border sticky top-0 z-50 w-full shadow-md backdrop-blur-0
    transition-all duration-200 ease-in-out text-primary"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Partie principale */}
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* À propos */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-transparent rounded-xl flex items-center justify-center ">
                <Logo />
              </div>
              <span className="text-xl font-bold bg-linear-to-r from-primary to-blue-700 bg-clip-text text-transparent">
                Sky Airlines
              </span>
            </div>
            <p className="text-slate-400 mb-6 text-sm">
              Votre partenaire de confiance pour réserver vos vols au meilleur
              prix. Service premium, support 24/7.
            </p>
            <div className="flex gap-3">
              {[FaFacebook, FaTwitter, FaInstagram, FaLinkedin].map(
                (Icon, index) => (
                  <a
                    key={index}
                    href="#"
                    className="w-10 h-10 bg-white/10 hover:bg-primary hover:*:text-white  rounded-lg flex items-center justify-center transition-colors"
                  >
                    {""}
                    <Icon className="w-5 h-5 text-primary  " />
                  </a>
                )
              )}
            </div>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 className="font-bold text-lg mb-6">Liens rapides</h3>
            <ul className="space-y-3">
              {[
                "Rechercher un vol",
                "Mes réservations",
                "Destinations",
                "Offres spéciales",
                "FAQ",
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="text-slate-400 hover:text-primary transition-colors text-sm"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-lg mb-6">Support</h3>
            <ul className="space-y-3">
              {[
                "Centre d'aide",
                "Nous contacter",
                "Politique d'annulation",
                "Conditions générales",
                "Confidentialité",
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="text-slate-400 hover:text-primary transition-colors text-sm"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-6">Newsletter</h3>
            <p className="text-slate-400 mb-4 text-sm">
              Recevez nos meilleures offres et promotions directement par email.
            </p>
            <div className="space-y-3">
              <Input
                type="email"
                placeholder="Votre email"
                className="h-11 bg-white/10 text-gray-600 placeholder:text-slate-400"
              />
              <Button className="w-full h-11">S'abonner</Button>
            </div>
          </div>
        </div>

        {/* Barre de copyright */}
        <div className="border-t border-white/10 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-sm">
              © 2025 Sky Airlines. Tous droits réservés.
            </p>
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <a href="#" className="hover:text-primary transition-colors">
                Mentions légales
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                Cookies
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                Plan du site
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
