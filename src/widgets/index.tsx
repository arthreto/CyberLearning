import { lazy, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';
import { Icon, type AnyIcon } from '../components/Icon';
import type { WidgetId } from '../content/types';

export const widgets: Record<WidgetId, LazyExoticComponent<ComponentType>> = {
  vehicle3d: lazy(() => import('./Vehicle3D')),
  'can-bus': lazy(() => import('./CanBusLab')),
  'keyless-relay': lazy(() => import('./KeylessRelay')),
  'password-entropy': lazy(() => import('./PasswordLab')),
  'hash-lab': lazy(() => import('./HashLab')),
  'cipher-lab': lazy(() => import('./CipherLab')),
  'sqli-lab': lazy(() => import('./SqliLab')),
  'xss-lab': lazy(() => import('./XssLab')),
  'jwt-lab': lazy(() => import('./JwtLab')),
  'phishing-lab': lazy(() => import('./PhishingLab')),
  'subnet-lab': lazy(() => import('./SubnetLab')),
  'port-scan-lab': lazy(() => import('./PortScanLab')),
};

export interface WidgetMeta {
  title: string;
  description: string;
  icon: AnyIcon;
  module: string;
}

export const widgetMeta: Record<WidgetId, WidgetMeta> = {
  vehicle3d: {
    title: 'Véhicule 3D : surfaces d\'attaque',
    description: 'Explorez un véhicule en 3D et cliquez sur chaque point d\'entrée : pourquoi il est exposé, attaques connues, protections.',
    icon: 'car',
    module: 'automobile',
  },
  'can-bus': {
    title: 'Simulateur de bus CAN',
    description: 'Observez le trafic, injectez une trame et constatez l\'absence d\'authentification, puis activez SecOC.',
    icon: 'car',
    module: 'automobile',
  },
  'keyless-relay': {
    title: 'Attaque par relais sur clé mains libres',
    description: 'Visualisez comment deux boîtiers relais trompent un véhicule PKES, et ce que change la mesure de distance UWB.',
    icon: 'radio',
    module: 'automobile',
  },
  'password-entropy': {
    title: 'Robustesse d\'un mot de passe',
    description: 'Entropie, temps de cassage hors ligne selon l\'algorithme de hachage, motifs faibles détectés.',
    icon: 'lock',
    module: 'crypto',
  },
  'hash-lab': {
    title: 'Laboratoire de hachage',
    description: 'SHA-256 en direct, effet avalanche et rôle du sel contre les tables précalculées.',
    icon: 'key',
    module: 'crypto',
  },
  'cipher-lab': {
    title: 'Chiffrements classiques',
    description: 'César, Vigenère et XOR : chiffrez, puis cassez par force brute et analyse de fréquences.',
    icon: 'key',
    module: 'crypto',
  },
  'sqli-lab': {
    title: 'Injection SQL',
    description: 'Un formulaire de connexion vulnérable : voyez la requête construite, puis la version avec requête préparée.',
    icon: 'globe',
    module: 'web',
  },
  'xss-lab': {
    title: 'Cross-Site Scripting',
    description: 'Comparez un rendu non échappé, un rendu échappé et l\'effet d\'une Content Security Policy.',
    icon: 'globe',
    module: 'web',
  },
  'jwt-lab': {
    title: 'Décodeur JWT',
    description: 'Décodez un JSON Web Token, modifiez ses claims et comprenez pourquoi la signature doit être vérifiée.',
    icon: 'key',
    module: 'web',
  },
  'phishing-lab': {
    title: 'Détecteur de phishing',
    description: 'Repérez les indices dans de vrais modèles d\'e-mails frauduleux.',
    icon: 'user',
    module: 'social',
  },
  'subnet-lab': {
    title: 'Calculateur de sous-réseaux',
    description: 'Notation CIDR, masque, adresse réseau, broadcast et nombre d\'hôtes.',
    icon: 'network',
    module: 'reseau',
  },
  'port-scan-lab': {
    title: 'Simulation de scan de ports',
    description: 'Comprenez les états open, closed et filtered à partir des réponses TCP.',
    icon: 'radar',
    module: 'reseau',
  },
};

export function WidgetFrame({ id, caption, children }: { id: WidgetId; caption?: string; children: ReactNode }) {
  const meta = widgetMeta[id];
  return (
    <section className="widget">
      <header className="widget-head">
        <span className="widget-kicker">
          <Icon name="flask" size={14} /> Lab interactif
        </span>
        <span className="widget-title">{meta.title}</span>
      </header>
      <div className="widget-body">{children}</div>
      {caption && <p className="widget-caption">{caption}</p>}
    </section>
  );
}
