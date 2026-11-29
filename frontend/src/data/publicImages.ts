import automobile from '../assets/images/automobile.webp'
import habitation from '../assets/images/habitation.webp'
import home from '../assets/images/home.webp'
import particuliers from '../assets/images/particuliers.webp'
import professionnelle from '../assets/images/professionnelle.webp'
import professionnels from '../assets/images/professionnels.webp'
import responsabiliteCivile from '../assets/images/responsabilite-civile.webp'
import sante from '../assets/images/sante.webp'
import voyage from '../assets/images/voyage.webp'
import type { ProductSlug } from '../config/navigation'

export type PublicImage = { src: string; alt: string; position?: string }

export const homeImage = { src: home, alt: 'Un conseiller en assurance échange avec deux clients dans son bureau.' }
export const individualsImage = { src: particuliers, alt: 'Une famille réunie sur un canapé.' }
export const professionalsImage = { src: professionnels, alt: 'Deux commerçants travaillent sur un ordinateur à côté de colis.' }

export const insuranceImages: Record<ProductSlug, PublicImage> = {
  automobile: { src: automobile, alt: 'Une voiture bleue stationnée devant une maison.' },
  habitation: { src: habitation, alt: 'Une maison à deux étages bordée d’arbres et de fleurs.' },
  sante: { src: sante, alt: 'Un médecin reçoit une patiente en consultation.', position: 'object-[50%_20%]' },
  voyage: { src: voyage, alt: 'Un voyageur avec une valise dans un aéroport.', position: 'object-[50%_25%]' },
  professionnelle: { src: professionnelle, alt: 'Une équipe se réunit autour d’un ordinateur portable.', position: 'object-[50%_15%]' },
  'responsabilite-civile': { src: responsabiliteCivile, alt: 'Deux personnes se serrent la main au-dessus d’un bureau.' },
}
