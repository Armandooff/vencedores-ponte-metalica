import Feather from "@expo/vector-icons/Feather";
import {
  useState,
  type ComponentProps,
  type ComponentRef,
  type RefObject,
} from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { colors, fonts, radius } from "@/theme";

type InstanciaTextInput = ComponentRef<typeof TextInput>;

export function CampoTexto({
  label,
  valor,
  onChangeText,
  placeholder,
  erro,
  icone,
  dark = false,
  multiline = false,
  maxLength,
  inputRef,
  rightElement,
  accessibilityHint,
  ...rest
}: {
  label: string;
  valor: string;
  onChangeText: (valor: string) => void;
  placeholder?: string;
  erro?: string | null;
  icone?: ComponentProps<typeof Feather>["name"];
  dark?: boolean;
  multiline?: boolean;
  maxLength?: number;
  inputRef?: RefObject<InstanciaTextInput | null>;
  rightElement?: React.ReactNode;
  accessibilityHint?: string;
} & Pick<
  TextInputProps,
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
  | "secureTextEntry"
  | "returnKeyType"
  | "onSubmitEditing"
  | "textContentType"
  | "autoCorrect"
  | "editable"
  | "maxLength"
>) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={styles.campo}>
      <Text style={[styles.label, dark && styles.labelDark]}>{label}</Text>
      <View
        style={[
          styles.caixa,
          dark ? styles.caixaDark : styles.caixaClara,
          focado && styles.caixaFocada,
          Boolean(erro) && styles.caixaErro,
          multiline && styles.caixaMultiline,
        ]}
      >
        {icone ? (
          <Feather
            name={icone}
            size={17}
            color={dark ? colors.whiteMuted : colors.inkSoft}
            style={multiline ? styles.iconeMultiline : undefined}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          value={valor}
          onChangeText={onChangeText}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          placeholder={placeholder}
          placeholderTextColor={dark ? "rgba(255,255,255,0.38)" : "rgba(10,10,11,0.38)"}
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          style={[
            styles.input,
            dark && styles.inputDark,
            multiline && styles.inputMultiline,
            rightElement ? styles.inputComBotao : null,
          ]}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          maxLength={maxLength}
          {...rest}
        />
        {rightElement ? <View style={styles.direita}>{rightElement}</View> : null}
      </View>
      {erro ? (
        <Text style={styles.erro} accessibilityLiveRegion="polite">
          {erro}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  campo: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.inkMuted,
  },
  labelDark: {
    color: colors.whiteMuted,
  },
  caixa: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    minHeight: 52,
    gap: 10,
  },
  caixaClara: {
    backgroundColor: colors.white,
    borderColor: colors.inkLineStrong,
  },
  caixaDark: {
    backgroundColor: "rgba(255,255,255,0.055)",
    borderColor: "rgba(255,255,255,0.16)",
  },
  caixaFocada: {
    borderColor: colors.sun,
  },
  caixaErro: {
    borderColor: colors.danger,
  },
  caixaMultiline: {
    alignItems: "flex-start",
    minHeight: 132,
    paddingVertical: 12,
  },
  iconeMultiline: {
    marginTop: 3,
  },
  input: {
    flex: 1,
    minHeight: 48,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 12,
  },
  inputDark: {
    color: colors.white,
  },
  inputMultiline: {
    minHeight: 106,
    lineHeight: 21,
  },
  inputComBotao: {
    paddingRight: 0,
  },
  direita: {
    alignItems: "center",
    justifyContent: "center",
  },
  erro: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.danger,
  },
});
