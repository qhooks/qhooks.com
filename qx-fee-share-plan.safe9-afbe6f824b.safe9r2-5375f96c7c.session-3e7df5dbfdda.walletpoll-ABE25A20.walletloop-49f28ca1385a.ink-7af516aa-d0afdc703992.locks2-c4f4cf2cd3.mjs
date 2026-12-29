import{keccakHex}from'./qdrops-core.safe9-c427fd7866.mjs';import{staticCallData,addressWord}from"/qx-flywheel2-setup.safe9-866b29a5f9.safe9r2-1ec8d54c79.session-3918fb352749.walletpoll-FCFE1D28.walletloop-edae6c01eda1.ink-7af516aa-abf7749ec737.locks2-c4f4cf2cd3.mjs";import{RETIRED_FEE_SHARE,LIVE_FEE_SHARE,FEE_SHARE_SAFE,RH_WETH,decodeMultiSend,decodeApproval}from'./qx-retired-approvals.safe9-5d1144ac62.mjs';const ZERO='0x'+'0'.repeat(40),ONE=10n**18n,same=(a,b)=>a?.toLowerCase()===b?.toLowerCase(),bytes=h=>Uint8Array.from(h.slice(2).match(/../g)||[],b=>parseInt(b,16));
export function verifyAdaptivePlan(art) {if(String(art?.address).toLowerCase()!==LIVE_FEE_SHARE||String(art?.constructor?.safe).toLowerCase()!==FEE_SHARE_SAFE||String(art?.safeBatch?.calls?.[0]?.to).toLowerCase()!==RH_WETH||String(art?.replaces?.feeShare).toLowerCase()!==RETIRED_FEE_SHARE)throw Error('Unrecognized fee-share plan');
  if (String(art?.chainId) !== '4663' || !/^0x[0-9a-f]{40}$/i.test(art.deployer) || !/^0x[0-9a-f]{64}$/i.test(art.salt) || !/^0x(?:[0-9a-f]{2}){33,}$/i.test(art.calldata)) throw Error('Invalid setup details');
  // The fee share: CREATE2 through the deterministic deployer.
  if (!same(art.calldata.slice(0, 66), art.salt)) throw Error('Setup salt differs');
  const initCodeHash = keccakHex(bytes('0x' + art.calldata.slice(66)));
  if (!same(initCodeHash, art.initCodeHash)) throw Error('Setup code hash differs');
  const address = '0x' + keccakHex(bytes('0xff' + art.deployer.slice(2) + art.salt.slice(2) + initCodeHash.slice(2))).slice(-40);
  if (!same(address, art.address)) throw Error('Setup address differs');
  // The constructor's destination is the range (last 9 words of the init code: safe, dest, launch, manager, key x5, lo, hi, share).
  const tail = art.calldata.slice(-64 * 12).match(/.{64}/g);
  if (!same('0x' + tail[0].slice(24), art.constructor.safe) || !same('0x' + tail[1].slice(24), art.range.address) || BigInt('0x' + tail[11]) !== BigInt(art.constructor.shareBps)) throw Error('Setup destination differs');
  // The range: a clone of the maker's implementation at its CREATE2 address for (launch, id, no wallet, 10000).
  const r = art.range;
  if (!same(r.creatorWallet, ZERO) || r.rangeBps !== 10000 || !same(r.make.to, r.maker) || r.make.fn !== 'make(address,bytes32,address,uint16)') throw Error('Range details differ');
  if (!same(r.make.data, staticCallData(r.make.fn, r.make.args)) || !same(r.make.args[0], r.launch) || !same(r.make.args[1], r.launchId) || !same(r.make.args[2], ZERO) || r.make.args[3] !== '10000') throw Error('Range call differs');
  const rsalt = keccakHex(bytes('0x' + addressWord(r.launch) + r.launchId.slice(2) + addressWord(ZERO) + (10000).toString(16).padStart(64, '0')));
  const clone = '0x3d602d80600a3d3981f3363d3d373d3d3d363d73' + r.implementation.slice(2).toLowerCase() + '5af43d82803e903d91602b57fd5bf3';
  const raddr = '0x' + keccakHex(bytes('0xff' + r.maker.slice(2) + rsalt.slice(2) + keccakHex(bytes(clone)).slice(2))).slice(-40);
  if (!same(raddr, r.address)) throw Error('Range address differs');
  // The Safe batch: approve the new share for 1 WETH, the old share for 0. Nothing else.
  const batch = art.safeBatch, stop = art.safeTap_stop;
  if (!batch || batch.operation !== 1 || batch.value !== '0' || batch.signers !== 'both' || batch.calls?.length !== 2) throw Error('Safe batch details differ');
  const [approve, revoke] = batch.calls;
  if (approve.fn !== 'approve(address,uint256)' || !same(approve.args[0], art.address) || BigInt(approve.args[1]) !== ONE) throw Error('Safe approval details differ');
  if (revoke.fn !== 'approve(address,uint256)' || !same(revoke.to, approve.to) || !same(revoke.args[0], art.replaces.feeShare) || BigInt(revoke.args[1]) !== 0n) throw Error('Safe stop-previous details differ');
  if (stop.fn !== 'approve(address,uint256)' || !same(stop.to, approve.to) || !same(stop.args[0], art.address) || BigInt(stop.args[1]) !== 0n) throw Error('Safe stop details differ');
  const decoded=decodeMultiSend(batch.data);if(decoded.length!==2)throw Error('Safe batch data differs');for(const [i,c]of decoded.entries()){const meta=batch.calls[i],a=decodeApproval(c.data);if(!same(c.to,meta.to)||BigInt(c.value)!==0n||!same(a.spender,meta.args[0])||BigInt(a.amount)!==BigInt(meta.args[1]))throw Error('Safe batch data differs');}
  return {address, range: raddr};
}
export function verifyFeeShareDeployment(art){if(String(art?.address).toLowerCase()===RETIRED_FEE_SHARE)throw Error('This fee-share contract is retired.');return verifyAdaptivePlan(art);}
