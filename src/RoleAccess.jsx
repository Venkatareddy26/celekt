import React from 'react';
import {ROLE_POLICIES,DEMO_ACCOUNTS,can} from './access';
import {Card,Section} from './ui';
const FEATURES=[['Analytics','analytics:view'],['Camera playback','camera:view'],['Camera setup','camera:configure'],['Store opening / closing','timings:view'],['Employee attendance and breaks (Manager only)','attendance:view'],['Daily reports','reports:view'],['CSV exports','reports:export'],['Entry / exit log','events:view'],['Access overview','access:view']];
export function Access({user}){
  if(!can(user,'access:view'))return null;
  return <Section id="sec-access" title="Access roles" sub="Demo permissions for Admin, Manager and Viewer."><Card>
    <p className="note" style={{marginBottom:16}}>This is a frontend demo, not server-enforced security. Before using live data, the backend must verify each session, role, store assignment and requested action.</p>
    <div className="tw"><table aria-label="Role permissions"><thead><tr><th>Access</th>{Object.values(ROLE_POLICIES).map(role=><th key={role.label}>{role.label}</th>)}</tr></thead><tbody>
      <tr><td>Stores</td><td>All stores</td><td>Assigned store only</td><td>Assigned stores, read only</td></tr>
      {FEATURES.map(([name,permission])=><tr key={permission}><td>{name}</td>{Object.keys(ROLE_POLICIES).map(roleId=><td key={roleId}>{can({roleId},permission)?'Allowed':'No access'}</td>)}</tr>)}
    </tbody></table></div>
    <div className="subhead">Demo accounts</div><div className="tw"><table aria-label="Demo accounts"><thead><tr><th>Email</th><th>Role</th><th>Stores</th></tr></thead><tbody>{DEMO_ACCOUNTS.map(account=><tr key={account.email}><td>{account.email}</td><td>{ROLE_POLICIES[account.roleId].label}</td><td>{account.storeIds.map(id=>id==='madhapur'?'Madhapur':'Vanastalipuram').join(', ')}</td></tr>)}</tbody></table></div>
    <p className="note" style={{marginTop:14}}>Demo password for these presentation accounts: Demo123. Sign out to try another role.</p>
  </Card></Section>;
}
