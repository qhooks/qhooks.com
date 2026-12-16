// Sitewide shell. Every page shares one: the System A shell, mountShell() in /qx-a/shell.mjs. Converted pages
// (body[data-a-shell]) mount it themselves; on every other page /qx-a/bridge.mjs mounts it over the old chrome
// (wallet button, theme, every section link, search, footer). Also loads Copy address and the account menu for the
// connected wallet (Edit profile, My QHooks, Portfolio, balances), the RepoProof entry points and the Get the app
// links. All of this also runs on converted pages that keep this module; only the old header chrome is gone.
import "/qx-wallet-copy.orders-32e140e859.safe9-c0a33ada8b.session-803295bfb6c6.walletpoll-31E4EA0F.walletloop-ce831c49b0ef.ink-7af516aa-70e06ed7a13a.mjs";
import "/qx-repoproof-entrypoints.safe9-1e8cbfb93c.session-39165eed025e.walletpoll-1BF2AE45.walletloop-d4ebe7111eb5.ink-7af516aa-82e4e144eccc.mjs";
import '/qx-getapp.mjs';
import "/qx-a/bridge.orders-a9d67a2f06.safe9-1f76776a2c.safe9r2-96cb8bab5f.session-0f74325034d3.walletpoll-B803F223.walletloop-2891ad27f084.ink-7af516aa-70c21dc9c65c.mjs";
