import React from "react";

// Si la vista de un juego falla, la sala sigue en pie: se puede recargar o cerrar.
export default class Atasco extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() {
    return { roto: true };
  }
  render() {
    if (!this.state.roto) return this.props.children;
    return (
      <div className="abriendo" role="alert">
        <p>
          Se ha atascado la mesa. La partida está guardada: recarga y sigues.
        </p>
        <button className="button primary" onClick={() => location.reload()}>
          Recargar
        </button>
      </div>
    );
  }
}
