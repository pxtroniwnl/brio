/** Design tokens copied from the Figma file's variables (page "Sistema de diseño"). */
export const colors = {
  fondo: '#121212',
  superficie: '#1E1E1E',
  destacado: '#2A2A2A',
  borde: '#303030',
  texto: '#F5F1E6',
  textoSecundario: '#B0ACA3',
  principal: '#FFE391',
  sobrePrincipal: '#141414',
  cielo: '#B7DDF2',
  coral: '#FF5E5C',
  sobreAcento: '#1A1A1A',
} as const;

export const fonts = {
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  black: 'Figtree_900Black',
} as const;

/** Figma text styles. Letter spacing in Figma is % of size; converted to px here. */
export const type = {
  tituloXL: { fontFamily: fonts.black, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  tituloL: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.33 },
  tituloM: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, letterSpacing: -0.17 },
  cuerpoFuerte: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  cuerpo: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
  cifra: { fontFamily: fonts.black, fontSize: 30, lineHeight: 34, letterSpacing: -0.6 },
  etiqueta: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17 },
  pestana: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
} as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24 } as const;
export const radius = { s: 12, m: 16, l: 24, pill: 999 } as const;
/** Minimum touch target. */
export const touch = 44;
