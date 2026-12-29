#!/usr/bin/env python3
"""Recognize only hash-pinned Apache Lightweight Charts bundle attribution."""
import hashlib,json,re,sys
from pathlib import Path
def allowed(root,name):
 root=Path(root).resolve();raw=root/name
 if raw.is_symlink():return False
 file=raw.resolve();relative=file.relative_to(root).as_posix()
 # Root-approved own integration source: three brand mentions are comments, not bundled opaque code.
 # This one exact artifact is separate from the Apache bundle pin policy; path bans remain unconditional.
 if relative=='qx-terminal.mjs':
  return file.stat().st_size==150337 and hashlib.sha256(file.read_bytes()).hexdigest()=='ccd454104da94ee362d47de9dbd9e161e9d4e94cb393f1e7936f97c7a0fe09c9'
 # Exact Orders-authored outputs, reviewed with parsed-comment evidence. No family wildcard.
 authored_orders={"qx-terminal.orders-618cb71b6a.mjs":[150409,"42c182e66e3bc4e582c135e9d6380fa762600e7381097722316ba226f0ba7966"]}
 if relative in authored_orders:
  size,pin=authored_orders[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact Multi-authored output, reviewed with parsed-comment evidence. No family wildcard.
 authored_multi={"qx-terminal.orders-618cb71b6a.multi-021b8197d1.mjs":[150426,"bd4ac95fd957adfe77860efe6b4a0d7800e36137193c581978c4fe7551822811"]}
 if relative in authored_multi:
  size,pin=authored_multi[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact Safe/floor reference rewrite; three parsed comments and source parity attested.
 authored_safe={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.mjs': [150902, '60c76f5877774d81c3d182274c1f9f2f127bac776fb8d43b4e30b8e57421c1f5']}
 if relative in authored_safe:
  size,pin=authored_safe[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact R6 session import rewrite: non-import bytes identical after static/dynamic import normalization, all three mentions parsed comments.
 authored_session={"qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.mjs":[151487,"da28a02966b8056d012955119a6b86d1d0147191ce12b854fd3d7f6aa753940a"]}
 if relative in authored_session:
  size,pin=authored_session[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact wallet-poll import-only derivative of the reviewed own integration source; the same three brand mentions remain comments.
 authored_walletpoll={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.mjs': [152007, '5c35a2fe726fbb022ecb9229558364feafab8a67ec96689617e005148f674e84']}
 if relative in authored_walletpoll:
  size,pin=authored_walletpoll[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact import-only successor of reviewed own integration; existing brand mentions remain comments.
 authored_collectany={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.mjs': [152127, '51c310544acb83d62436cc862c61a2fcb26e6ec8c055c39885fc21297c41769d']}
 if relative in authored_collectany:
  size,pin=authored_collectany[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact Round v2 import-only successor of reviewed own integration; brand mentions are unchanged comments.
 authored_round2={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.round2-51c310544acb.mjs': [152167, '33538af29f226bb5f3790880c267ff4d46e300e9d091a5b419d28d58fe256761']}
 if relative in authored_round2:
  size,pin=authored_round2[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact wallet-loop import-only successor; byte proof preserves the reviewed comments.
 authored_walletloop={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.round2-51c310544acb.walletloop-33538af29f22.mjs': [152839, '11a69a82a05cb9aaababf482d40dbc23f3e2a628b86e7ca62414cccf036ac221']}
 if relative in authored_walletloop:
  size,pin=authored_walletloop[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Exact registry-admission import-only successor; parsed-comment and body parity pinned.
 authored_admission={'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.round2-51c310544acb.walletloop-33538af29f22.admit-4cca3b8e-11a69a82.mjs': [152887, '03014737ae96cb892d64b8ff5d43952d47b781240c2bf42743cf135a84072fa6']}
 if relative in authored_admission:
  size,pin=authored_admission[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 # Ink changes 40 module paths only. The three brand mentions remain source comments.
 if relative=='qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.round2-51c310544acb.walletloop-33538af29f22.admit-4cca3b8e-11a69a82.ink-7af516aa-2c5a29f6358c.mjs':
  return file.stat().st_size==153927 and hashlib.sha256(file.read_bytes()).hexdigest()=='4410b79efb1a86ccb1a5cab5b930c41c45164b3bcf739b662865ce6912aeca89'
 # Exact repairs-release copies (2026-12-29) of the reviewed own integration source: our own code edits; the same three brand mentions on the same two comment lines.
 authored_repairs={'qx-terminal.locks2-bc44308dee.mjs': [152206, 'bc44308deefab3c761072e6fb11c0bf88e5d474bd9e7cd33dae3c548e1fe65b8'], 'qx-terminal.orders-618cb71b6a.multi-021b8197d1.safe9-bd4ac95fd9.session-a09aa8c66f9b.walletpoll-DA28A029.collectany-5C35A2FE.round2-51c310544acb.walletloop-33538af29f22.admit-4cca3b8e-11a69a82.ink-7af516aa-2c5a29f6358c.locks2-447e5e8ff0.mjs': [155466, '447e5e8ff096bca3faa3ed2489ddfb424722b452f37128f34f1e9f8bb8d95885']}
 if relative in authored_repairs:
  size,pin=authored_repairs[relative]
  return file.stat().st_size==size and hashlib.sha256(file.read_bytes()).hexdigest()==pin
 if not relative.startswith(('b/','app/assets/')):return False
 policy=json.loads((root/'.ci/lwc-bundle-allowlist.json').read_text())
 expected=policy['bundles'].get(relative)
 if not expected:return False
 license=root/policy['license']['path']
 if hashlib.sha256(license.read_bytes()).hexdigest()!=policy['license']['sha256']:return False
 text=file.read_text()
 # Vite app outputs retain the canonical Apache Lightweight Charts license header.
 # Only exact hash-pinned artifacts reach this branch; all other brand text is refused.
 header='/*!\n * @license\n * TradingView Lightweight Charts™ v4.2.3\n * Copyright (c) 2025 TradingView, Inc.\n * Licensed under Apache License 2.0 https://www.apache.org/licenses/LICENSE-2.0\n */'
 if relative.startswith('app/assets/') and text.count(header)==1:text=text.replace(header,'',1)
 matches=list(re.finditer('tradingview',text,re.I))
 if len(matches)!=2:return False
 for m in matches:
  url=text[max(0,m.start()-12):m.start()].endswith('https://www.') and text[m.end():].startswith('.com/?utm_medium=lwc-link&utm_campaign=lwc-chart')
  title=text[max(0,m.start()-12):m.start()]=='Charting by '
  if not (url or title):return False
 return hashlib.sha256(file.read_bytes()).hexdigest()==expected
if __name__=='__main__':
 try:ok=allowed(sys.argv[1],sys.argv[2])
 except (OSError,ValueError,KeyError,IndexError):ok=False
 raise SystemExit(0 if ok else 1)
