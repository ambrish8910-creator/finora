import {Component} from 'react';
import type {ReactNode} from 'react';
export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<main className="recovery-screen"><section className="panel" role="alert"><h1>Finora could not display this workspace.</h1><p>Your saved records have not been intentionally cleared. Reload the application to try again. Do not clear browser storage unless you have a verified backup.</p><button className="primary" onClick={()=>window.location.reload()}>Reload Finora</button></section></main>:this.props.children;}
}
