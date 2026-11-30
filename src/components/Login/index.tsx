import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FormEvent, useState } from "react";
import { DEFAULT_LOGO, useBranding } from "../../config/branding";
import { ICONS } from "../icons";

const Login: React.FC = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from: string =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/";
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { logo, background, title } = useBranding();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const data = {
      login: formData.get("user") as string,
      password: formData.get("password") as string,
    };

    try {
      const result = await auth.login(data);

      if (result.success) {
        navigate(from === "/login" ? "/" : from, { replace: true });
      } else {
      }
    } catch (error) {
      console.error("Erro no submit do login:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // react-icons devolve ReactNode; este tipo evita o conflito com o JSX do TS.
  type IconComp = React.FC<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  const UserIcon = ICONS.usuario as unknown as IconComp;
  const LockIcon = ICONS.senha as unknown as IconComp;
  const SignInIcon = ICONS.entrarUsuario as unknown as IconComp;
  const fieldClass =
    "w-full min-h-[44px] pl-10 pr-3 py-2 text-base text-gray-900 bg-white border border-gray-500 rounded focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500";
  const iconClass =
    "absolute left-3 top-1/2 -translate-y-1/2 text-brand-700 pointer-events-none";

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: `url(${background})` }}
    >
      {/* Camada escura sobre o fundo para manter o cartão legível */}
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>

      <div className="relative w-full max-w-[400px] bg-white rounded border border-gray-300 shadow-2xl p-6 sm:p-8 m-4">
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 mb-4 flex items-center justify-center">
            <img
              src={logo}
              alt="Logo do Sistema"
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(DEFAULT_LOGO)) {
                  e.currentTarget.src = DEFAULT_LOGO; // Fallback
                }
              }}
            />
          </div>
          <h1 className="text-2xl font-bold mb-1 text-center text-brand-700">{title}</h1>
          <p className="text-sm text-gray-700 text-center">
            Acesse sua conta para continuar
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="user" className="block text-sm font-semibold mb-1 text-gray-900">
              Usuário
            </label>
            <div className="relative">
              <UserIcon className={iconClass} aria-hidden="true" />
              <input
                type="text"
                id="user"
                name="user"
                required
                autoComplete="username"
                className={fieldClass}
                placeholder="Digite seu usuário"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold mb-1 text-gray-900">
              Senha
            </label>
            <div className="relative">
              <LockIcon className={iconClass} aria-hidden="true" />
              <input
                type="password"
                id="password"
                name="password"
                required
                autoComplete="current-password"
                className={fieldClass}
                placeholder="Digite sua senha"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 text-white font-bold hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <SignInIcon aria-hidden="true" />
            {isLoading ? "Bom serviço!" : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
