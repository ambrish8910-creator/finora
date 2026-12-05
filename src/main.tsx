import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './app/App';
import {FinanceProvider} from './app/store';
import './styles.css';
const root=document.getElementById('root');
if(!root)throw new Error('Root element missing');
createRoot(root).render(<StrictMode><FinanceProvider><App/></FinanceProvider></StrictMode>);
