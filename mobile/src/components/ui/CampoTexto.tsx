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

import { useEstilos, useTheme } from "@/lib/theme";
import { fonts, radius, type Cores } from "@/theme";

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
  const { colors } = useTheme();
  const styles = useEstilos(criarEstilos);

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
            dark ? colors.whiteMuted : colors.inkMuted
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

const criarEstilos = (colors: Cores) =>
  StyleSheet.create({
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
      borderRadius: 10,
      borderWidth: 1,
      paddingHorizontal: 10,
      minHeight: 46,
      gap: 8,
    },
    caixaClara: {
      backgroundColor: colors.surface,
      borderColor: colors.lineStrong,
    },
    caixaDark: {
      backgroundColor: colors.whiteSoft,
      borderColor: colors.lineStrong,
    },
    caixaFocada: {
      borderColor: colors.sun700,
    },
    caixaErro: {
      borderColor: colors.danger,
    },
    caixaMultiline: {
      alignItems: "flex-start",
      minHeight: 112,
      paddingVertical: 9,
    },
    iconeMultiline: {
      marginTop: 3,
    },
    input: {
      flex: 1,
      minHeight: 44,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.ink,
      paddingVertical: 9,
    },
    inputDark: {
      color: colors.white,
    },
    inputMultiline: {
      minHeight: 94,
      lineHeight: 20,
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
