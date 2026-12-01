import { Pressable, type PressableProps } from "react-native";

/**
 * Ponto único para botões e links do app. O anel de foco visível no web é
 * aplicado pelo CSS global (`src/styles/web.css`) com :focus-visible, para
 * aparecer no teclado sem poluir o clique com mouse.
 */
export function PressableFoco(props: PressableProps) {
  return <Pressable {...props} />;
}
