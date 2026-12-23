import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluk, yaricap, golge } from '../constants/theme';

export default function AramaCubugu({ value, onChangeText, placeholder = 'Ara...', style }) {
  return (
    <View style={[styles.kapsayici, style]}>
      <Ionicons name="search" size={18} color={renkler.yaziIkincil} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={renkler.yaziIkincil}
        style={styles.girdi}
        autoCorrect={false}
        returnKeyType="search"
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Aramayı temizle">
          <Ionicons name="close-circle" size={18} color={renkler.yaziIkincil} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renkler.kart,
    borderRadius: yaricap.tam,
    paddingHorizontal: bosluk.l,
    ...golge,
    gap: bosluk.s,
  },
  girdi: { flex: 1, paddingVertical: 12, fontSize: 16, color: renkler.yazi },
});
