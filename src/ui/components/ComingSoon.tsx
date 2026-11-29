import { BrioAvatar } from './BrioAvatar';
import { Screen } from './Screen';
import { Text } from './Text';
import { colors } from '../tokens';

/** Placeholder for tabs that land in later phases. */
export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <Screen>
      <Text variant="tituloXL">{title}</Text>
      <BrioAvatar size={80} />
      <Text color={colors.textoSecundario}>{text}</Text>
    </Screen>
  );
}
