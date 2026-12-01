import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  darkColors,
  lightColors,
  type Cores,
  type TemaModo,
} from "@/theme";

const CHAVE_TEMA = "@vencedores/tema";

type ContextoTema = {
  modo: TemaModo;
  colors: Cores;
  carregado: boolean;
  definirTema: (modo: TemaModo) => void;
  alternarTema: () => void;
};

const Contexto = createContext<ContextoTema | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<TemaModo>("light");
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;

    AsyncStorage.getItem(CHAVE_TEMA)
      .then((salvo) => {
        if (!ativo) return;
        if (salvo === "light" || salvo === "dark") {
          setModo(salvo);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (ativo) setCarregado(true);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const definirTema = useCallback((novo: TemaModo) => {
    setModo(novo);
    AsyncStorage.setItem(CHAVE_TEMA, novo).catch(() => undefined);
  }, []);

  const alternarTema = useCallback(() => {
    definirTema(modo === "dark" ? "light" : "dark");
  }, [definirTema, modo]);

  const valor = useMemo(
    () => ({
      modo,
      colors: modo === "dark" ? darkColors : lightColors,
      carregado,
      definirTema,
      alternarTema,
    }),
    [alternarTema, carregado, definirTema, modo],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useTheme() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useTheme precisa ser usado dentro de <ThemeProvider>.");
  }
  return contexto;
}

export function useEstilos<T>(criar: (colors: Cores) => T): T {
  const { colors } = useTheme();
  return useMemo(() => criar(colors), [colors, criar]);
}
