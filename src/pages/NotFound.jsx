import React from "react";
import { Link } from "react-router-dom";
import "./NotFound.css";

export const NotFound = () => {
  return (
    <div className="notfound-page fade-in">
      <div className="notfound-content">
        <h1 className="notfound-code">404</h1>
        <h2 className="notfound-title">PÁGINA NO ENCONTRADA</h2>
        <p className="notfound-desc">
          El lookbook o producto que estás buscando no existe, ha cambiado de colección o ha sido archivado.
        </p>
        <Link to="/" className="btn-primary">
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
};
export default NotFound;
