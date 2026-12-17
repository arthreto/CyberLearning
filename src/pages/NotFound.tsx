import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="page narrow center">
      <span className="eyebrow">Erreur 404</span>
      <h1>Page introuvable</h1>
      <p className="lead">Ce contenu n'existe pas ou a été déplacé.</p>
      <Link to="/" className="btn btn-primary">
        Retour à l'accueil
      </Link>
    </div>
  );
}
