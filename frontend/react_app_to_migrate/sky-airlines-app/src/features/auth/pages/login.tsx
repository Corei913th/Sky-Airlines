import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageTransition from "@/components/animate/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ErrorMessage } from "@/components/error-message";
import { useLogin } from "@/features/auth/hooks/queries/useAuthQueries";
import { LoginDTO, LoginSchema } from "@/features/auth/schemas/authSchema";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { extractUserFromAccessToken } from "@/utils/jwt";
import Submitting from "@/components/submitting";
import { useAuthContext } from "../contexts/authContext";
import { User } from "@/features/users/schemas/userSchema";
import FormHeader from "../components/FormHeader";

export default function Login() {
  const {
    mutateAsync: login,
    isPending: isLoginPending,
    isError,
    error,
  } = useLogin();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { updateUser } = useAuthContext();

  const form = useForm<LoginDTO>({
    resolver: zodResolver(LoginSchema),
  });

  const handleLogin = async (data: LoginDTO) => {
    const response = await login(data);

    if (response.ok) {
      const userFromToken = extractUserFromAccessToken(response.data.accessToken);
      if (userFromToken) updateUser(userFromToken as User);
      navigate("/", {
        replace: true,
      });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-fit w-full bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo et titre */}
          <FormHeader
            title="Bon retour"
            message="Connectez-vous pour accéder à vos réservations"
          />

          <Card className="border-0 shadow-xl">
            <CardContent className="p-8">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleLogin)}
                  className="space-y-6"
                >
                  {isError && error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <ErrorMessage message={error.message} />
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Email */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold text-gray-700">
                            Adresse email
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <MailIcon className="w-5 h-5" />
                              </div>
                              <Input
                                type="email"
                                placeholder="vous@exemple.com"
                                className="pl-11 h-12 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {/* Password */}
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between mb-2">
                            <FormLabel className="text-sm font-semibold text-gray-700">
                              Mot de passe
                            </FormLabel>
                            <Link
                              to="/forgot-password"
                              className="text-xs font-medium text-primary hover:text-blue-700 hover:underline"
                            >
                              Mot de passe oublié ?
                            </Link>
                          </div>
                          <FormControl>
                            <div className="relative">
                              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <LockIcon className="w-5 h-5" />
                              </div>
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                className="pl-11 pr-11 h-12 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                {...field}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                              >
                                {showPassword ? (
                                  <EyeOffIcon className="w-5 h-5" />
                                ) : (
                                  <EyeIcon className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoginPending}
                    className="w-full h-12 bg-linear-to-r from-primary to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoginPending ? (
                      <Submitting title="Connexion ..." />

                    ) : (
                      "Se connecter"
                    )}
                  </Button>
                </form>
              </Form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-gray-500">
                    Pas encore de compte ?
                  </span>
                </div>
              </div>

              {/* Sign up link */}
              <div className="text-center">
                <Link
                  to="/auth/signup"
                  className="text-sm font-medium text-primary hover:text-primary-dark hover:underline"
                >
                  Créer un compte gratuitement
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Trust badges */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>Connexion sécurisée</span>
            </div>
            <div className="flex items-center gap-2">
              <LockIcon className="w-4 h-4 text-primary" />
              <span>Données cryptées</span>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}