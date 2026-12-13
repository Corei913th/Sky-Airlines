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
import { useRegister } from "@/features/auth/hooks/queries/useAuthQueries";
import { RegisterDTO, RegisterSchema } from "@/features/auth/schemas/authSchema";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Submitting from "@/components/submitting";
import FormHeader from "../components/FormHeader";

export default function Register() {
  const {
    mutateAsync: register,
    isPending: isRegisterPending,
    isError,
    error,
  } = useRegister();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<RegisterDTO>({
    resolver: zodResolver(RegisterSchema),
  });

  const handleRegister = async (data: RegisterDTO) => {
    const response = await register(data);

    if (response.success) {
      toast.success(response.message ?? "Inscription réussie ! Veuillez vérifier votre adresse email !")
      navigate("/auth/login", {
        replace: true,
      });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-fit w-full bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">

          <FormHeader
            title="Bienvenue "
            message="Rejoignez-nous pour une expérience unique"
          />

          <Card className="border-0 shadow-xl">
            <CardContent className="p-8">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleRegister)}
                  className="space-y-6"
                >
                  {isError && error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <ErrorMessage message={error.message} />
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Name */}
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold text-gray-700">
                            Nom
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Nom"
                              className="h-12 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold text-gray-700">
                            Prenom
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Prenom"
                              className="h-12 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold text-gray-700">
                            Numéro de téléphone
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Numéro de téléphone"
                              className="h-12 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />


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
                              className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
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
                    disabled={isRegisterPending}
                    className="w-full h-12 bg-linear-to-r from-primary to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRegisterPending ? (
                      <Submitting title="Inscription ..." />
                    ) : (
                      "S' inscrire"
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
                    Déjà un compte ?
                  </span>
                </div>
              </div>

              {/* Sign up link */}
              <div className="text-center">
                <Link
                  to="/auth/login"
                  className="text-sm font-medium text-primary hover:text-primary-dark hover:underline"
                >
                  Se connecter
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Trust badges */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Connexion sécurisée</span>
            </div>
            <div className="flex items-center gap-2">
              <LockIcon className="w-4 h-4 text-blue-600" />
              <span>Données cryptées</span>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}