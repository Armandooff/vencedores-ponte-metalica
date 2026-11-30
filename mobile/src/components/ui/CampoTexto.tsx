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
          placeholderTextColor={
            dark ? "rgba(255,255,255,0.52)" : "rgba(10,10,11,0.58)"
          }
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
    fontFamily: fonts.medium,
    fontSize: 12,
    letterSpacing: 0,
    color: colors.inkMuted,
  },
  labelDark: {
    color: colors.whiteMuted,
  },
  caixa: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: 48,
    gap: 9,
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
    borderColor: colors.sun700,
  },
  caixaErro: {
    borderColor: colors.danger,
  },
  caixaMultiline: {
    alignItems: "flex-start",
    minHeight: 124,
    paddingVertical: 10,
  },
  iconeMultiline: {
    marginTop: 4,
  },
  input: {
    flex: 1,
    minHeight: 46,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 11,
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
