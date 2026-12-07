// Provider identifiers are selection hints. Safe ownership and chain checks remain authoritative.
// Accept the site's dedicated MetaMask Mobile SDK bridge and normal MetaMask discovery.
export const isMetaMaskEntry=entry=>!!entry?.provider&&['io.metamask','io.qhooks.metamask-mobile'].includes(entry.rdns);
export const isEmailEntry=entry=>entry?.rdns==='io.qhooks.privy';
export function requireMetaMask(conn,current=conn){
 if(!isMetaMaskEntry(conn?.entry)||!isMetaMaskEntry(current?.entry))throw Error('Switch to the MetaMask Safe owner wallet before approving. The QHooks email wallet cannot send this transfer.');
 if(current.entry.provider!==conn.entry.provider||String(current.owner).toLowerCase()!==String(conn.owner).toLowerCase())throw Error('Your MetaMask account changed. Review it and try again.');
 return conn;
}
