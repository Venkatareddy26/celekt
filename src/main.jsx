import ReactDOM from 'react-dom/client';
import './styles.css';
import React,{useState} from 'react';
import {loadSession, clearSession} from './auth';
import {Login} from './Login';
import {App} from './App';

function Root(){
  const [user,setUser]=useState(loadSession);
  const out=()=>{clearSession();setUser(null)};
  return user?<App user={user} onLogout={out}/>:<Login onLogin={setUser}/>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><Root/></React.StrictMode>);
